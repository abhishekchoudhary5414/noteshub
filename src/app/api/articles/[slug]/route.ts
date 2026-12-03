import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const articleResult = await query(`SELECT * FROM public.articles WHERE slug=$1 AND status='published' AND robots_index=TRUE LIMIT 1`, [slug]);
  if (!articleResult.rows[0]) return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  const article = articleResult.rows[0];
  const [faqs, notes, related] = await Promise.all([
    query('SELECT * FROM public.article_faqs WHERE article_id=$1 ORDER BY sort_order ASC', [article.id]),
    query(`SELECT n.*, an.sort_order FROM public.article_notes an JOIN public.notes n ON n.id=an.note_id
      WHERE an.article_id=$1 ORDER BY an.sort_order ASC`, [article.id]),
    article.category ? query(`SELECT id,title,slug,excerpt,featured_image,author,reading_time,published_at FROM public.articles
      WHERE status='published' AND robots_index=TRUE AND category=$1 AND id<>$2
      ORDER BY published_at DESC LIMIT 3`, [article.category, article.id]) : { rows: [] },
  ]);
  return NextResponse.json({ data: { ...article, faqs: faqs.rows, selected_notes: notes.rows, related: related.rows } }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=1800' } });
}
