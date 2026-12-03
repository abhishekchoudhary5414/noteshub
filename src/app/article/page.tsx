import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { query } from '@/lib/db';
import { HeaderSection } from '@/components/landing/HeaderSection';
import { FooterSection } from '@/components/landing/FooterSection';
import { BreadcrumbBar } from '@/components/BreadcrumbBar';
import styles from './article.module.css';

export const metadata: Metadata = {
  title: 'Articles | NotesHub',
  description: 'Read practical study guides, exam preparation articles, and educational resources from NotesHub.',
  alternates: { canonical: 'https://noteshub.abhishekchoudhary.co.in/article' },
};

export const revalidate = 300;

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ limit?: string; category?: string; search?: string }>;
}) {
  const sp = await searchParams;
  const limit = Math.max(8, Number(sp.limit || 8));
  const search = (sp.search || '').trim();
  const category = (sp.category || '').trim();
  const values: any[] = [];
  const where = ["status='published'", 'robots_index=TRUE'];
  if (category) {
    values.push(category);
    where.push(`category=$${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    where.push(`(title ILIKE $${values.length} OR excerpt ILIKE $${values.length})`);
  }
  const whereSql = where.join(' AND ');
  const [list, countRes, categories] = await Promise.all([
    query(
      `SELECT id,title,slug,excerpt,featured_image,category,reading_time,published_at FROM public.articles WHERE ${whereSql} ORDER BY published_at DESC NULLS LAST, created_at DESC LIMIT $${values.length + 1}`,
      [...values, limit]
    ),
    query(`SELECT COUNT(*)::int AS total FROM public.articles WHERE ${whereSql}`, values),
    query("SELECT DISTINCT category FROM public.articles WHERE status='published' AND category IS NOT NULL AND category<>'' ORDER BY category"),
  ]);
  const total = countRes.rows[0]?.total || 0;
  const articles = list.rows;

  return (
    <>
      <HeaderSection />
      <main className={styles.main}>
        <div className={styles.container}>
          <BreadcrumbBar items={[{ label: 'Home', href: '/' }, { label: 'Articles' }]} backHref="/" />
          <header className={styles.header}>
            <p className={styles.eyebrow}>Learn with NotesHub</p>
            <h1>Articles &amp; Study Guides</h1>
            <p>Practical resources to help you learn, revise, and prepare confidently.</p>
          </header>

          <form className={styles.filters}>
            <input name="search" defaultValue={search} placeholder="Search articles" />
            <select name="category" defaultValue={category}>
              <option value="">All categories</option>
              {categories.rows.map((c: any) => (
                <option key={c.category} value={c.category}>
                  {c.category}
                </option>
              ))}
            </select>
            <button type="submit">Search</button>
          </form>

          {articles.length === 0 ? (
            <div className={styles.empty}>No articles found. Try another search or category.</div>
          ) : (
            <div className={styles.grid}>
              {articles.map((a: any) => (
                <article className={styles.card} key={a.id}>
                  <Link href={`/article/${a.slug}`} className={styles.imageLink}>
                    {a.featured_image ? (
                      <Image
                        src={(() => {
                          const raw = String(a.featured_image);
                          const m = raw.match(/[?&]id=([^&]+)/) || raw.match(/\/d\/([^/]+)/);
                          return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200` : raw;
                        })()}
                        alt={a.title}
                        fill
                        sizes="(max-width: 800px) 100vw, 33vw"
                        unoptimized
                      />
                    ) : (
                      <div className={styles.imagePlaceholder}>NotesHub</div>
                    )}
                  </Link>
                  <div className={styles.cardBody}>
                    {a.category && <span className={styles.category}>{a.category}</span>}
                    <h2>
                      <Link href={`/article/${a.slug}`}>{a.title}</Link>
                    </h2>
                    <p>{a.excerpt}</p>
                    <div className={styles.meta}>
                      <time>
                        {a.published_at
                          ? new Date(a.published_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : ''}
                      </time>
                      <span>{a.reading_time || 1} min read</span>
                    </div>
                    <Link className={styles.read} href={`/article/${a.slug}`}>
                      Read article →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {total > articles.length && (
            <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
              <Link
                href={`/article?limit=${limit + 8}&category=${encodeURIComponent(category)}&search=${encodeURIComponent(search)}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0.85rem 1.75rem',
                  borderRadius: '999px',
                  background: 'linear-gradient(135deg, var(--primary), var(--tertiary))',
                  color: 'var(--background)',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                Show More Articles ({total - articles.length} remaining)
              </Link>
            </div>
          )}
        </div>
      </main>
      <FooterSection />
    </>
  );
}
