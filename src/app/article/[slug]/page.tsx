import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { query } from '@/lib/db';
import { createUrl, SITE_NAME } from '@/config/site';
import styles from './article-detail.module.css';
import { BreadcrumbBar } from '@/components/BreadcrumbBar';
import { HeaderSection } from '@/components/landing/HeaderSection';
import { FooterSection } from '@/components/landing/FooterSection';

export const revalidate = 300;

async function getArticle(slug: string) {
  const articleResult = await query("SELECT * FROM public.articles WHERE slug=$1 AND status='published' AND robots_index=TRUE LIMIT 1", [slug]);
  if (!articleResult.rows[0]) return null;
  const article = articleResult.rows[0];
  const [faqs, selectedNotes, related] = await Promise.all([
    query('SELECT * FROM public.article_faqs WHERE article_id=$1 ORDER BY sort_order ASC', [article.id]),
    query(`SELECT n.*,an.sort_order FROM public.article_notes an JOIN public.notes n ON n.id=an.note_id WHERE an.article_id=$1 ORDER BY an.sort_order ASC`, [article.id]),
    query(`SELECT id,title,slug,excerpt,featured_image,author,reading_time,published_at FROM public.articles
      WHERE status='published' AND robots_index=TRUE AND id<>$1 AND ($2='' OR category=$2)
      ORDER BY published_at DESC LIMIT 3`, [article.id, article.category || '']),
  ]);
  return { article, faqs: faqs.rows, selectedNotes: selectedNotes.rows, related: related.rows };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getArticle(slug);
  if (!data) return { title: 'Article Not Found | NotesHub', robots: { index: false, follow: false } };
  const { article } = data;
  const title = article.meta_title || article.title;
  const description = article.meta_description || article.excerpt || `${article.title} — NotesHub article`;
  const canonical = article.canonical_url || createUrl(`/article/${article.slug}`);
  const image = article.og_image || article.featured_image || `${createUrl('/')}og-image.jpg`;
  return { title, description, keywords: article.focus_keyword?[article.focus_keyword]:article.tags||[], alternates:{canonical}, openGraph:{type:'article',title:article.og_title||title,description:article.og_description||description,url:canonical,siteName:SITE_NAME,publishedTime:article.published_at||undefined,authors:article.author?[article.author]:undefined,images:[{url:image,alt:article.title}]}, twitter:{card:'summary_large_image',title:article.og_title||title,description:article.og_description||description,images:[image]}, robots:{index:article.robots_index!==false,follow:true} };
}

function noteUrl(note:any) {
  const slug=(v:any)=>String(v||'unknown').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return `/student/notes/${slug(note.university)}/${slug(note.course)}/${slug(note.subject)}/${slug(note.chapter_no)||'chapter1'}`;
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getArticle(slug);
  if (!data) notFound();
  const { article, faqs, selectedNotes, related } = data;
  const content = Array.isArray(article.content) ? article.content : [];
  const canonical = article.canonical_url || createUrl(`/article/${article.slug}`);
  const articleSchema:any={
    '@context':'https://schema.org','@type':'Article',headline:article.title,description:article.meta_description||article.excerpt||article.title,
    datePublished:article.published_at||article.created_at,dateModified:article.updated_at||article.created_at,
    author:{'@type':'Person',name:article.author||SITE_NAME},publisher:{'@type':'Organization',name:SITE_NAME,url:createUrl('/')},mainEntityOfPage:canonical
  };
  if(article.featured_image) articleSchema.image=article.featured_image;
  const breadcrumbSchema={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:createUrl('/')},{'@type':'ListItem',position:2,name:'Articles',item:createUrl('/article')},{'@type':'ListItem',position:3,name:article.title,item:canonical}]};
  const faqSchema=faqs.length?{'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map((faq:any)=>({'@type':'Question',name:faq.question,acceptedAnswer:{'@type':'Answer',text:faq.answer}}))}:null;
  const toc=content.filter((s:any)=>s.heading);
  return <><HeaderSection /><main className={styles.main}><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(articleSchema)}}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(breadcrumbSchema)}}/>{faqSchema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema)}}/>}
    <article className={styles.article}>
      <BreadcrumbBar
        items={[
          { label: 'Home', href: '/' },
          { label: 'Articles', href: '/article' },
          { label: article.title },
        ]}
        backHref="/article"
        backLabel="All Articles"
        alwaysUseBackHref
      />
      <header className={styles.header}>{article.category&&<span className={styles.category}>{article.category}</span>}<h1>{article.title}</h1>{article.excerpt&&<p className={styles.excerpt}>{article.excerpt}</p>}<div className={styles.meta}><span>By {article.author||SITE_NAME}</span><time>{article.published_at?new Date(article.published_at).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}):''}</time><span>{article.reading_time||1} min read</span></div></header>
      {article.featured_image&&(() => {
        const raw = String(article.featured_image);
        const driveMatch = raw.match(/[?&]id=([^&]+)/) || raw.match(/\/d\/([^/]+)/);
        const imgSrc = driveMatch ? `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200` : raw;
        return <div className={styles.featured}><Image src={imgSrc} alt={article.title} fill sizes="(max-width: 900px) 100vw, 900px" priority unoptimized/></div>;
      })()}
      {toc.length>0&&<aside className={styles.toc}><h2>Table of Contents</h2><ol>{toc.map((section:any,index:number)=><li key={index}><a href={`#section-${index+1}`}>{section.heading}</a></li>)}</ol></aside>}
      <div className={styles.content}>{content.map((section:any,index:number)=><section id={`section-${index+1}`} key={section.id||index}>{section.heading&&<h2>{section.heading}</h2>}{section.subheading&&<h3>{section.subheading}</h3>}{(section.paragraphs||[]).map((p:string,i:number)=><p key={i}>{p}</p>)}{(section.bullets||[]).length>0&&<ul className={styles.pointList}>{section.bullets.map((v:string,i:number)=><li className={styles.pointItem} key={i}><span className={styles.pointMarker} aria-hidden="true"/><span>{v}</span></li>)}</ul>}{(section.numbered||[]).length>0&&<ol className={styles.numberList}>{section.numbered.map((v:string,i:number)=><li className={styles.numberItem} key={i}><span className={styles.numberMarker} aria-hidden="true">{i+1}</span><span>{v}</span></li>)}</ol>}{section.important&&<aside className={styles.important}><strong>Important:</strong> {section.important}</aside>}{section.image_url&&<div className={styles.sectionImage}><Image src={section.image_url} alt={section.heading||article.title} fill sizes="(max-width: 900px) 100vw, 800px"/></div>}</section>)}</div>
      {selectedNotes.length>0&&<section className={styles.notesSection}><h2>Selected Study Notes</h2><div className={styles.noteGrid}>{selectedNotes.map((note:any)=><Link href={noteUrl(note)} className={styles.noteCard} key={note.id}><span className={styles.noteSubject}>{note.subject||'Study Notes'}</span><h3>{note.title}</h3><p>{note.description}</p><span className={styles.noteLink}>View note →</span></Link>)}</div></section>}
      {faqs.length>0&&<section className={styles.faqSection}><h2>Frequently Asked Questions</h2>{faqs.map((faq:any,index:number)=><details key={faq.id||index}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</section>}
      {related.length>0&&<section className={styles.related}><h2>Related Articles</h2><div className={styles.relatedGrid}>{related.map((a:any)=><Link href={`/article/${a.slug}`} key={a.id} className={styles.relatedCard}>{a.featured_image&&<div className={styles.relatedImage}><Image src={a.featured_image} alt={a.title} fill sizes="(max-width: 900px) 100vw, 300px"/></div>}<h3>{a.title}</h3><p>{a.excerpt}</p></Link>)}</div></section>}
      <Link href="/article" className={styles.back}>← Back to all articles</Link>
    </article></main><FooterSection /></>;
}
