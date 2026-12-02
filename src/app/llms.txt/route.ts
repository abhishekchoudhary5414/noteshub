import { createClient } from '@supabase/supabase-js';
import { SITE_URL } from '@/config/site';

export const revalidate = 3600;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

function slugify(text?: string): string {
  if (!text) return '';
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug === 'b-tech' || slug === 'btech' ? 'btech' : slug;
}

export async function GET() {
  const { data: notes } = await supabase
    .from('notes')
    .select('title, university, course, subject, chapter_no')
    .order('updated_at', { ascending: false })
    .limit(25);

  const { data: syllabuses } = await supabase
    .from('syllabuses')
    .select('title, university, course, branch, semester')
    .eq('is_free', true)
    .order('updated_at', { ascending: false })
    .limit(15);

  const noteLines = (notes || [])
    .map((n) => {
      const u = slugify(n.university);
      const c = slugify(n.course);
      const s = slugify(n.subject);
      const ch = slugify(n.chapter_no);
      if (!u || !c || !s) return null;
      const path = ch ? `/student/notes/${u}/${c}/${s}/${ch}` : `/student/notes/${u}/${c}/${s}`;
      return `- [${n.title || `${n.subject} (${n.course})`}](${SITE_URL}${path}): ${n.university} · ${n.course} · ${n.subject}`;
    })
    .filter(Boolean)
    .join('\n');

  const syllabusLines = (syllabuses || [])
    .map(
      (s) =>
        `- ${s.title || `${s.course} ${s.branch} Sem ${s.semester}`} (${s.university || 'University'}) — ${SITE_URL}/student/syllabus`
    )
    .join('\n');

  const body = `# NotesHub

> NotesHub is a curated study notes marketplace and free university syllabus hub for students, featuring verified handwritten PDF notes, exam preparation materials, and instant digital downloads.

## Core Pages

- [Home](${SITE_URL}/): Overview of NotesHub, featured study notes, FAQs, and student testimonials.
- [Browse Study Notes](${SITE_URL}/student/browse): Search and filter verified handwritten PDF notes by university, course, subject, and semester.
- [Free University Syllabuses](${SITE_URL}/student/syllabus): Download free university syllabuses by university, course, branch, and semester.
- [FAQs (100+)](${SITE_URL}/faq): Answers on RGPV exams, M2, backlogs, 9+ CGPA, and instant PDF downloads.

## Latest Uploaded Study Notes

${noteLines || '- Browse all available notes at ' + SITE_URL + '/student/browse'}

## Latest Free Syllabuses

${syllabusLines || '- Browse all free syllabuses at ' + SITE_URL + '/student/syllabus'}

## Machine-Readable & Discovery

- [Full LLM Documentation](${SITE_URL}/llms-full.txt): Comprehensive dynamic catalog, RGPV exam FAQs, and platform reference.
- [XML Sitemap](${SITE_URL}/sitemap.xml): Dynamic sitemap of all public pages, study notes, and syllabuses.
- [Robots.txt](${SITE_URL}/robots.txt): Crawler directives for search engines and AI agents.
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
