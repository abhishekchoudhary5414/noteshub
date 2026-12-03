import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { cleanText, estimateReadingTime, sanitizeContent, slugifyArticle } from '@/lib/articles';

function isAdmin(request: NextRequest) {
  return request.cookies.get('isAdminLoggedIn')?.value === 'true';
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const sp = request.nextUrl.searchParams;
  const search = sp.get('search')?.trim() || '';
  const status = sp.get('status') || '';
  const sort = sp.get('sort') === 'oldest' ? 'ASC' : 'DESC';
  const page = Math.max(1, Number(sp.get('page') || 1));
  const limit = Math.min(50, Math.max(1, Number(sp.get('limit') || 10)));
  const params: any[] = [];
  const conditions: string[] = [];
  if (search) { params.push(`%${search}%`); conditions.push(`(title ILIKE $${params.length} OR slug ILIKE $${params.length} OR category ILIKE $${params.length})`); }
  if (status === 'draft' || status === 'published') { params.push(status); conditions.push(`status = $${params.length}`); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const count = await query(`SELECT COUNT(*)::int AS total FROM public.articles ${where}`, params);
  params.push(limit, (page - 1) * limit);
  const result = await query(`SELECT * FROM public.articles ${where} ORDER BY created_at ${sort} LIMIT $${params.length - 1} OFFSET $${params.length}`, params);
  return NextResponse.json({ data: result.rows, pagination: { page, limit, total: count.rows[0].total } });
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json();
  const title = cleanText(body.title, 255);
  if (!title) return NextResponse.json({ error: 'Article title is required' }, { status: 400 });
  const content = sanitizeContent(body.content);
  const slug = slugifyArticle(cleanText(body.slug, 255) || title);
  if (!slug) return NextResponse.json({ error: 'Valid URL slug is required' }, { status: 400 });
  const status = body.status === 'published' ? 'published' : 'draft';
  const publishedAt = status === 'published' ? (body.published_at ? new Date(body.published_at).toISOString() : new Date().toISOString()) : null;
  const readingTime = Number(body.reading_time) > 0 ? Number(body.reading_time) : estimateReadingTime(content, cleanText(body.excerpt, 500));
  try {
    const result = await query(`INSERT INTO public.articles (
      title, slug, excerpt, featured_image, category_id, category, tags, content, author, reading_time,
      meta_title, meta_description, focus_keyword, canonical_url, og_title, og_description, og_image, robots_index,
      status, published_at
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
    RETURNING *`, [
      title, slug, cleanText(body.excerpt, 500), cleanText(body.featured_image, 2000), body.category_id || null,
      cleanText(body.category, 100), Array.isArray(body.tags) ? body.tags.slice(0, 30).map((v: unknown) => cleanText(v, 50)).filter(Boolean) : [],
      JSON.stringify(content), cleanText(body.author, 255), readingTime,
      cleanText(body.meta_title, 255), cleanText(body.meta_description, 500), cleanText(body.focus_keyword, 255),
      cleanText(body.canonical_url, 2000), cleanText(body.og_title, 255), cleanText(body.og_description, 500),
      cleanText(body.og_image, 2000), body.robots_index !== false, status, publishedAt,
    ]);
    const article = result.rows[0];
    await replaceRelations(article.id, body.faqs, body.note_ids);
    return NextResponse.json({ data: await getArticle(article.id) }, { status: 201 });
  } catch (error: any) {
    if (error?.code === '23505') return NextResponse.json({ error: 'This URL slug is already in use' }, { status: 409 });
    return NextResponse.json({ error: error?.message || 'Failed to create article' }, { status: 500 });
  }
}

async function replaceRelations(articleId: string, faqs: unknown, noteIds: unknown) {
  await query('DELETE FROM public.article_faqs WHERE article_id = $1', [articleId]);
  await query('DELETE FROM public.article_notes WHERE article_id = $1', [articleId]);
  if (Array.isArray(faqs)) {
    for (let i = 0; i < faqs.length; i++) {
      const faq: any = faqs[i];
      const question = cleanText(faq.question, 1000);
      const answer = cleanText(faq.answer, 5000);
      if (question && answer) await query('INSERT INTO public.article_faqs (article_id, question, answer, sort_order) VALUES ($1,$2,$3,$4)', [articleId, question, answer, i]);
    }
  }
  if (Array.isArray(noteIds)) {
    const uniqueIds = [...new Set(noteIds.map((id) => String(id)).filter(Boolean))];
    for (let i = 0; i < uniqueIds.length; i++) {
      await query('INSERT INTO public.article_notes (article_id, note_id, sort_order) SELECT $1, $2, $3 WHERE EXISTS (SELECT 1 FROM public.notes WHERE id = $2) ON CONFLICT (article_id, note_id) DO UPDATE SET sort_order = EXCLUDED.sort_order', [articleId, uniqueIds[i], i]);
    }
  }
}

async function getArticle(id: string) {
  const article = await query('SELECT * FROM public.articles WHERE id = $1', [id]);
  const faqs = await query('SELECT * FROM public.article_faqs WHERE article_id = $1 ORDER BY sort_order ASC', [id]);
  const notes = await query(`SELECT n.*, an.sort_order FROM public.article_notes an JOIN public.notes n ON n.id = an.note_id WHERE an.article_id = $1 ORDER BY an.sort_order ASC`, [id]);
  return { ...article.rows[0], faqs: faqs.rows, selected_notes: notes.rows };
}
