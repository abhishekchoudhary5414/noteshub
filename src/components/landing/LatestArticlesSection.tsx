'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import styles from './LatestArticlesSection.module.css';

export function LatestArticlesSection() {
  const [articles,setArticles]=useState<any[]>([]);
  useEffect(()=>{fetch('/api/articles/latest').then(r=>r.json()).then(j=>setArticles(j.data||[])).catch(()=>setArticles([]));},[]);
  if(!articles.length) return null;
  return <section className={styles.section}><div className={styles.container}><div className={styles.header}><div><p className={styles.eyebrow}>Fresh from NotesHub</p><h2>Latest Articles</h2></div><Link href="/article">View all articles →</Link></div><div className={styles.grid}>{articles.map((article:any)=><article className={styles.card} key={article.id}><Link href={`/article/${article.slug}`} className={styles.image}>{article.featured_image?<Image src={(() => { const raw = String(article.featured_image); const m = raw.match(/[?&]id=([^&]+)/) || raw.match(/\/d\/([^/]+)/); return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200` : raw; })()} alt={article.title} fill sizes="(max-width:800px) 100vw,25vw" unoptimized/>:<div className={styles.placeholder}>NotesHub</div>}</Link><div className={styles.body}>{article.category&&<span className={styles.category}>{article.category}</span>}<h3><Link href={`/article/${article.slug}`}>{article.title}</Link></h3><p>{article.excerpt}</p><div className={styles.meta}><time>{article.published_at?new Date(article.published_at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):''}</time><span>{article.reading_time||1} min read</span></div><Link href={`/article/${article.slug}`} className={styles.read}>Read article →</Link></div></article>)}</div></div></section>;
}
