import { MetadataRoute } from 'next';
import { SITE_URL } from '@/config/site';

const DISALLOWED_PATHS = [
  '/admin/',
  '/api/admin/',
  '/api/payment/',
  '/api/upload-notes/',
  '/api/upload-syllabus/',
  '/api/purchases/',
  '/api/debug/',
  '/student/download',
  '/student/syllabus-download',
  '/debug/',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/student/browse',
          '/student/syllabus',
          '/student/notes/',
          '/llms.txt',
          '/llms-full.txt',
          '/sitemap.xml',
        ],
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: DISALLOWED_PATHS,
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: DISALLOWED_PATHS,
      },
      // AI Search & Answer Engine Crawlers (GEO)
      {
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'OAI-SearchBot',
          'ClaudeBot',
          'Claude-Web',
          'anthropic-ai',
          'PerplexityBot',
          'Google-Extended',
          'Applebot-Extended',
        ],
        allow: [
          '/',
          '/student/browse',
          '/student/syllabus',
          '/student/notes/',
          '/llms.txt',
          '/llms-full.txt',
        ],
        disallow: DISALLOWED_PATHS,
      },
      // Block aggressive SEO scraper bots
      {
        userAgent: ['AhrefsBot', 'SemrushBot', 'MJ12bot', 'DotBot', 'MojeekBot'],
        disallow: '/',
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
