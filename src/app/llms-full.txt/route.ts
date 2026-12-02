import { createClient } from '@supabase/supabase-js';
import { SITE_URL } from '@/config/site';
import { ALL_FAQS } from '@/data/faqs';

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
    .select('title, university, course, subject, chapter_no, price, author')
    .order('updated_at', { ascending: false })
    .limit(100);

  const { data: syllabuses } = await supabase
    .from('syllabuses')
    .select('title, university, course, branch, semester')
    .eq('is_free', true)
    .order('updated_at', { ascending: false })
    .limit(50);

  const universities = Array.from(
    new Set((notes || []).map((n) => n.university).filter(Boolean))
  );
  const courses = Array.from(
    new Set((notes || []).map((n) => n.course).filter(Boolean))
  );
  const subjects = Array.from(
    new Set((notes || []).map((n) => n.subject).filter(Boolean))
  );

  const notesCatalog = (notes || [])
    .map((n) => {
      const u = slugify(n.university);
      const c = slugify(n.course);
      const s = slugify(n.subject);
      const ch = slugify(n.chapter_no);
      if (!u || !c || !s) return null;
      const path = ch ? `/student/notes/${u}/${c}/${s}/${ch}` : `/student/notes/${u}/${c}/${s}`;
      return `- **${n.title || n.subject}** | ${n.university} · ${n.course} · ${n.subject}${n.chapter_no ? ` · ${n.chapter_no}` : ''} | ₹${n.price ?? 0} | ${SITE_URL}${path}`;
    })
    .filter(Boolean)
    .join('\n');

  const syllabusCatalog = (syllabuses || [])
    .map(
      (s) =>
        `- **${s.title || `${s.course} ${s.branch} Sem ${s.semester}`}** | ${s.university || 'University'} · ${s.course || ''} · ${s.branch || ''} · Sem ${s.semester || ''} | Free PDF`
    )
    .join('\n');

  const faqSection = ALL_FAQS.slice(0, 20)
    .map((f) => `**Q: ${f.question}**\nA: ${f.answer}`)
    .join('\n\n');

  const body = `# NotesHub — Dynamic Platform, SEO, AEO & GEO Reference

> NotesHub is a secure, student-focused digital marketplace for buying verified handwritten study notes (PDF) and downloading free university syllabuses.

Website: ${SITE_URL}
Contact: notesmarketplace07@gmail.com
Location: Vijay Nagar, Indore, Madhya Pradesh 452010, India

---

## 1. Live Academic Coverage

- **Universities**: ${universities.join(', ') || 'RGPV and Indian Universities'}
- **Courses**: ${courses.join(', ') || 'B.Tech, Engineering'}
- **Subjects**: ${subjects.slice(0, 30).join(', ') || 'Computer Science, Engineering Mathematics, Data Mining, Software Engineering'}

## 2. Live Study Notes Catalog

${notesCatalog || `Browse all notes at ${SITE_URL}/student/browse`}

## 3. Live Free Syllabuses

${syllabusCatalog || `Download free syllabuses at ${SITE_URL}/student/syllabus`}

## 4. Key FAQs (AEO / GEO)

${faqSection}

Full 100+ FAQs: ${SITE_URL}/faq
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
