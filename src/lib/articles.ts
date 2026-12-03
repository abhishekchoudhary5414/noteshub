export type ArticleSection = {
  id?: string;
  heading?: string;
  subheading?: string;
  paragraphs?: string[];
  bullets?: string[];
  numbered?: string[];
  important?: string;
  image_url?: string;
};

export type ArticleFaq = { id?: string; question: string; answer: string; sort_order?: number };

export function slugifyArticle(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 255);
}

export function estimateReadingTime(content: ArticleSection[], excerpt = '') {
  const sectionText = content.flatMap((section) => [
    section.heading || '',
    section.subheading || '',
    section.important || '',
    ...(section.paragraphs || []),
    ...(section.bullets || []),
    ...(section.numbered || []),
  ]).join(' ');
  const words = `${excerpt} ${sectionText}`.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function cleanText(value: unknown, max = 10000) {
  return typeof value === 'string' ? value.replace(/\u0000/g, '').trim().slice(0, max) : '';
}

export function sanitizeContent(value: unknown): ArticleSection[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 100).map((item: any) => ({
    id: cleanText(item?.id, 100) || undefined,
    heading: cleanText(item?.heading, 255),
    subheading: cleanText(item?.subheading, 255),
    paragraphs: Array.isArray(item?.paragraphs) ? item.paragraphs.slice(0, 100).map((v: unknown) => cleanText(v, 5000)).filter(Boolean) : [],
    bullets: Array.isArray(item?.bullets) ? item.bullets.slice(0, 100).map((v: unknown) => cleanText(v, 2000)).filter(Boolean) : [],
    numbered: Array.isArray(item?.numbered) ? item.numbered.slice(0, 100).map((v: unknown) => cleanText(v, 2000)).filter(Boolean) : [],
    important: cleanText(item?.important, 3000),
    image_url: cleanText(item?.image_url, 2000),
  }));
}
