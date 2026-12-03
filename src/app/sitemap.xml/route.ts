import { db as db } from '@/lib/db';
import { SITE_URL, getCanonical } from '@/config/site';

// Helper function to convert string to URL-friendly slug
function slugify(text: string | undefined): string {
  if (!text) return '';

  const normalized = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-');

  const slug = normalized.replace(/^-+|-+$/g, '');

  return slug === 'b-tech' || slug === 'btech' ? 'btech' : slug;
}

function buildAbsoluteUrl(path: string, baseUrl: string): string | null {
  try {
    const url = new URL(path, baseUrl);
    if (!['http:', 'https:'].includes(url.protocol)) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

function buildSyllabusSlug(syllabus: { university?: string; course?: string; branch?: string; semester?: string; title?: string; id?: string }) {
  const parts = [slugify(syllabus.university), slugify(syllabus.course), slugify(syllabus.branch), slugify(syllabus.semester), slugify(syllabus.title)].filter(Boolean);
  return parts.length > 0 ? parts.join('-') : syllabus.id || '';
}

export async function GET() {
  try {
    // Fetch all notes from Neon
    const { data: notes, error } = await db
      .from('notes')
      .select('id, title, university, course, subject, chapter_no, created_at, updated_at')
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error fetching notes for sitemap:', error);
      throw error;
    }

    // Fetch syllabuses
    const { data: syllabuses } = await db
      .from('syllabuses')
      .select('id, title, university, course, branch, semester, created_at, updated_at')
      .eq('is_free', true)
      .order('updated_at', { ascending: false });

    // Fetch published articles
    const { data: articles } = await db
      .from('articles')
      .select('slug, updated_at, created_at, published_at')
      .eq('status', 'published')
      .eq('robots_index', true)
      .order('published_at', { ascending: false });

    // Base URL (from site config)
    const baseUrl = SITE_URL || 'https://noteshub.abhishekchoudhary.co.in';

    // Generate sitemap XML
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n';
    xml += '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';

    // Add static pages (only public, indexable pages)
    const staticPages = [
      { loc: getCanonical('/'), changefreq: 'weekly', priority: 1.0 },
      { loc: getCanonical('/student/browse'), changefreq: 'daily', priority: 0.95 },
      { loc: getCanonical('/student/syllabus'), changefreq: 'daily', priority: 0.9 },
      { loc: getCanonical('/faq'), changefreq: 'weekly', priority: 0.85 },
      { loc: getCanonical('/article'), changefreq: 'daily', priority: 0.9 },
    ];

    staticPages.forEach((page) => {
      xml += '  <url>\n';
      xml += `    <loc>${page.loc}</loc>\n`;
      xml += `    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>\n`;
      xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
      xml += `    <priority>${page.priority}</priority>\n`;
      xml += '  </url>\n';
    });

    // Add dynamic note pages using the same slug-based route structure rendered by the app
    if (notes && notes.length > 0) {
      notes.forEach((note: any) => {
        const lastMod = note.updated_at || note.created_at || new Date().toISOString();
        const university = slugify(note.university);
        const course = slugify(note.course);
        const subject = slugify(note.subject);
        const chapter = slugify(note.chapter_no);

        if (university && course && subject) {
          // Add 4-segment URL with chapter if available
          if (chapter) {
            const notePath = `/student/notes/${university}/${course}/${subject}/${chapter}`;
            const noteUrl = buildAbsoluteUrl(notePath, baseUrl);
            if (noteUrl) {
              xml += '  <url>\n';
              xml += `    <loc>${noteUrl}</loc>\n`;
              xml += `    <lastmod>${new Date(lastMod).toISOString().split('T')[0]}</lastmod>\n`;
              xml += '    <changefreq>monthly</changefreq>\n';
              xml += '    <priority>0.8</priority>\n';
              xml += '  </url>\n';
            }
          }
        }
      });
    }

    // Add dynamic syllabus pages
    if (syllabuses && syllabuses.length > 0) {
      syllabuses.forEach((syllabus: any) => {
        const lastMod = syllabus.updated_at || syllabus.created_at || new Date().toISOString();
        const syllabusSlug = buildSyllabusSlug(syllabus);
        if (!syllabus.id || !syllabusSlug) return;

        const syllabusUrl = buildAbsoluteUrl(`/student/syllabus-download/${syllabusSlug}`, baseUrl);
        if (!syllabusUrl) return;

        xml += '  <url>\n';
        xml += `    <loc>${syllabusUrl}</loc>\n`;
        xml += `    <lastmod>${new Date(lastMod).toISOString().split('T')[0]}</lastmod>\n`;
        xml += '    <changefreq>monthly</changefreq>\n';
        xml += '    <priority>0.7</priority>\n';
        xml += '  </url>\n';
      });
    }

    // Add dynamic article pages
    if (articles && articles.length > 0) {
      articles.forEach((article: any) => {
        const lastMod = article.updated_at || article.created_at || new Date().toISOString();
        const articleSlug = slugify(article.slug);
        if (!article.slug) return;

        const articleUrl = buildAbsoluteUrl(`/article/${articleSlug}`, baseUrl);
        if (!articleUrl) return;

        xml += '  <url>\n';
        xml += `    <loc>${articleUrl}</loc>\n`;
        xml += `    <lastmod>${new Date(lastMod).toISOString().split('T')[0]}</lastmod>\n`;
        xml += '    <changefreq>monthly</changefreq>\n';
        xml += '    <priority>0.6</priority>\n';
        xml += '  </url>\n';
      });
    }

    xml += '</urlset>';

    // Return XML with proper headers
    return new Response(xml, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('Sitemap generation error:', error);

    // Return fallback sitemap on error
    const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://noteshub.abhishekchoudhary.co.in/</loc>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://noteshub.abhishekchoudhary.co.in/student/browse</loc>
    <priority>0.9</priority>
  </url>
</urlset>`;

    return new Response(fallbackXml, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
      },
    });
  }
}
