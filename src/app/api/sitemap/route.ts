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
    // Fetch all published notes from Neon
    const { data: notes, error: notesError } = await db
      .from('notes')
      .select('id, title, university, course, subject, chapter_no, created_at, updated_at')
      .order('updated_at', { ascending: false });

    // Fetch all syllabuses from Neon
    const { data: syllabuses, error: syllabusesError } = await db
      .from('syllabuses')
      .select('id, title, university, course, branch, semester, created_at, updated_at')
      .order('updated_at', { ascending: false });

    if (notesError) {
      console.error('Error fetching notes for sitemap:', notesError);
    }

    if (syllabusesError) {
      console.error('Error fetching syllabuses for sitemap:', syllabusesError);
    }

    const baseUrl = SITE_URL;

    // Generate sitemap XML
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n';
    xml += '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';

    // Add static pages with proper priorities
    const staticPages = [
      { loc: getCanonical('/'), changefreq: 'weekly', priority: 1.0, lastmod: new Date().toISOString().split('T')[0] },
      { loc: getCanonical('/student/browse'), changefreq: 'daily', priority: 0.95, lastmod: new Date().toISOString().split('T')[0] },
      { loc: getCanonical('/student/syllabuses'), changefreq: 'daily', priority: 0.95, lastmod: new Date().toISOString().split('T')[0] },
      { loc: getCanonical('/student/syllabus'), changefreq: 'daily', priority: 0.9, lastmod: new Date().toISOString().split('T')[0] },
    ];

    staticPages.forEach((page) => {
      const pageUrl = buildAbsoluteUrl(page.loc, baseUrl);
      if (!pageUrl) return;
      xml += '  <url>\n';
      xml += `    <loc>${pageUrl}</loc>\n`;
      xml += `    <lastmod>${page.lastmod}</lastmod>\n`;
      xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
      xml += `    <priority>${page.priority}</priority>\n`;
      xml += '  </url>\n';
    });

    // Add dynamic note pages with nested URL structure
    if (notes && notes.length > 0) {
      notes.forEach((note: any) => {
        const university = slugify(note.university);
        const course = slugify(note.course);
        const subject = slugify(note.subject);
        const chapter = slugify(note.chapter_no);

        if (university && course && subject && chapter) {
          const notePath = `/student/notes/${university}/${course}/${subject}/${chapter}`;
          const noteUrl = buildAbsoluteUrl(notePath, baseUrl);
          if (!noteUrl) return;

          xml += '  <url>\n';
          xml += `    <loc>${noteUrl}</loc>\n`;
          xml += `    <lastmod>${new Date(note.updated_at).toISOString().split('T')[0]}</lastmod>\n`;
          xml += '    <changefreq>monthly</changefreq>\n';
          xml += '    <priority>0.8</priority>\n';
          xml += '  </url>\n';
        }
      });
    }

    // Add dynamic syllabus pages using the actual syllabus download route
    if (syllabuses && syllabuses.length > 0) {
      syllabuses.forEach((syllabus: any) => {
        const slug = buildSyllabusSlug(syllabus);
        if (!syllabus.id || !slug) return;

        const syllabusPath = `/student/syllabus-download/${slug}`;
        const syllabusUrl = buildAbsoluteUrl(syllabusPath, baseUrl);
        if (!syllabusUrl) return;

        xml += '  <url>\n';
        xml += `    <loc>${syllabusUrl}</loc>\n`;
        xml += `    <lastmod>${new Date(syllabus.updated_at).toISOString().split('T')[0]}</lastmod>\n`;
        xml += '    <changefreq>monthly</changefreq>\n';
        xml += '    <priority>0.75</priority>\n';
        xml += '  </url>\n';
      });
    }

    xml += '</urlset>';

    // Return XML with proper headers
    return new Response(xml, {
      headers: {
        'Content-Type': 'application/xml',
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
    <priority>0.95</priority>
  </url>
  <url>
    <loc>https://noteshub.abhishekchoudhary.co.in/student/syllabuses</loc>
    <priority>0.95</priority>
  </url>
  <url>
    <loc>https://noteshub.abhishekchoudhary.co.in/student/syllabus</loc>
    <priority>0.9</priority>
  </url>
</urlset>`;

    return new Response(fallbackXml, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  }
}

