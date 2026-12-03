import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { cleanText, estimateReadingTime, sanitizeContent, slugifyArticle } from '@/lib/articles';

function isAdmin(request: NextRequest) { return request.cookies.get('isAdminLoggedIn')?.value === 'true'; }

async function articleWithRelations(id: string) {
  const article = await query('SELECT * FROM public.articles WHERE id = $1', [id]);
  if (!article.rows[0]) return null;
  const faqs = await query('SELECT * FROM public.article_faqs WHERE article_id = $1 ORDER BY sort_order ASC', [id]);
  const notes = await query(`SELECT n.*, an.sort_order FROM public.article_notes an JOIN public.notes n ON n.id = an.note_id WHERE an.article_id = $1 ORDER BY an.sort_order ASC`, [id]);
  return { ...article.rows[0], faqs: faqs.rows, note_ids: notes.rows.map((n: any) => n.id), selected_notes: notes.rows };
}

async function replaceRelations(articleId: string, faqs: unknown, noteIds: unknown) {
  await query('DELETE FROM public.article_faqs WHERE article_id = $1', [articleId]);
  await query('DELETE FROM public.article_notes WHERE article_id = $1', [articleId]);
  if (Array.isArray(faqs)) for (let i = 0; i < faqs.length; i++) { const faq: any = faqs[i]; const q = cleanText(faq.question, 1000); const a = cleanText(faq.answer, 5000); if (q && a) await query('INSERT INTO public.article_faqs (article_id, question, answer, sort_order) VALUES ($1,$2,$3,$4)', [articleId,q,a,i]); }
  if (Array.isArray(noteIds)) for (let i = 0; i < [...new Set(noteIds.map(String))].length; i++) { const id = [...new Set(noteIds.map(String))][i]; await query('INSERT INTO public.article_notes (article_id, note_id, sort_order) SELECT $1,$2,$3 WHERE EXISTS (SELECT 1 FROM public.notes WHERE id=$2) ON CONFLICT (article_id,note_id) DO UPDATE SET sort_order=EXCLUDED.sort_order', [articleId,id,i]); }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const article = await articleWithRelations(id);
  if (!article) return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  return NextResponse.json({ data: article });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const title = cleanText(body.title, 255);
  if (!title) return NextResponse.json({ error: 'Article title is required' }, { status: 400 });
  const content = sanitizeContent(body.content);
  const slug = slugifyArticle(cleanText(body.slug, 255) || title);
  const status = body.status === 'published' ? 'published' : 'draft';
  const publishedAt = status === 'published' ? (body.published_at ? new Date(body.published_at).toISOString() : new Date().toISOString()) : null;
  const readingTime = Number(body.reading_time) > 0 ? Number(body.reading_time) : estimateReadingTime(content, cleanText(body.excerpt, 500));
  try {
    const result = await query(`UPDATE public.articles SET title=$1,slug=$2,excerpt=$3,featured_image=$4,category_id=$5,category=$6,tags=$7,content=$8,author=$9,reading_time=$10,meta_title=$11,meta_description=$12,focus_keyword=$13,canonical_url=$14,og_title=$15,og_description=$16,og_image=$17,robots_index=$18,status=$19,published_at=$20,updated_at=NOW() WHERE id=$21 RETURNING *`, [title,slug,cleanText(body.excerpt,500),cleanText(body.featured_image,2000),body.category_id||null,cleanText(body.category,100),Array.isArray(body.tags)?body.tags.map((v:any)=>cleanText(v,50)).filter(Boolean):[],JSON.stringify(content),cleanText(body.author,255),readingTime,cleanText(body.meta_title,255),cleanText(body.meta_description,500),cleanText(body.focus_keyword,255),cleanText(body.canonical_url,2000),cleanText(body.og_title,255),cleanText(body.og_description,500),cleanText(body.og_image,2000),body.robots_index!==false,status,publishedAt,id]);
    if (!result.rows[0]) return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    await replaceRelations(id, body.faqs, body.note_ids);
    return NextResponse.json({ data: await articleWithRelations(id) });
  } catch (error: any) {
    if (error?.code === '23505') return NextResponse.json({ error: 'This URL slug is already in use' }, { status: 409 });
    return NextResponse.json({ error: error?.message || 'Failed to update article' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  await query('DELETE FROM public.articles WHERE id=$1', [id]);
  return NextResponse.json({ success: true });
}
