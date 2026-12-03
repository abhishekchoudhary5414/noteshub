-- NotesHub dynamic article system
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.article_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  excerpt TEXT,
  featured_image TEXT,
  category_id UUID REFERENCES public.article_categories(id) ON DELETE SET NULL,
  category TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  content JSONB NOT NULL DEFAULT '[]'::jsonb,
  author VARCHAR(255),
  reading_time INTEGER NOT NULL DEFAULT 1,
  meta_title VARCHAR(255),
  meta_description TEXT,
  focus_keyword VARCHAR(255),
  canonical_url TEXT,
  og_title VARCHAR(255),
  og_description TEXT,
  og_image TEXT,
  robots_index BOOLEAN NOT NULL DEFAULT TRUE,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.article_faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.article_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id UUID NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  note_id UUID NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(article_id, note_id)
);

CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_status_published_at ON public.articles(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_category ON public.articles(category_id);
CREATE INDEX IF NOT EXISTS idx_article_faqs_article_sort ON public.article_faqs(article_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_article_notes_article_sort ON public.article_notes(article_id, sort_order);

INSERT INTO public.article_categories (name, slug, description)
VALUES
  ('Study Tips', 'study-tips', 'Practical study techniques and exam guidance'),
  ('Subject Guides', 'subject-guides', 'Educational guides and subject introductions'),
  ('Exam Preparation', 'exam-preparation', 'Preparation strategies for university examinations'),
  ('Career & Skills', 'career-skills', 'Career and professional skill resources')
ON CONFLICT (slug) DO NOTHING;
