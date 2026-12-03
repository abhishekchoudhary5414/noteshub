'use client';

import ui from './AdminUI.module.css';
import { TableSkeleton } from './TableSkeleton';

import { useEffect, useState } from 'react';

const emptySection = () => ({ id: crypto.randomUUID?.() || String(Date.now()), heading: '', subheading: '', paragraphs: [''], bullets: [''], numbered: [''], important: '', image_url: '' });

async function compressArticleImage(file: File, mode: 'featured' | 'section' = 'section'): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const maxWidth = mode === 'featured' ? 1600 : 1400;
  const maxHeight = mode === 'featured' ? 900 : 1000;
  const scale = Math.min(1, maxWidth / bitmap.width, maxHeight / bitmap.height);
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Image compression is not supported by this browser');
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Failed to compress image')), 'image/webp', 0.82);
  });
  const name = file.name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'article-image';
  return new File([blob], `${name}.webp`, { type: 'image/webp' });
}

export default function ArticleManager() {
  const [articles, setArticles] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, limit: 10 });
  const [editing, setEditing] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [loadingList, setLoadingList] = useState(true);

  const load = () => {
    setLoadingList(true);
    return fetch(`/api/admin/articles?search=${encodeURIComponent(search)}&status=${status}&sort=${sort}&page=${page}&limit=10`)
      .then(r => r.json())
      .then(j => { setArticles(j.data || []); setPagination(j.pagination || { total: 0, limit: 10 }); })
      .catch(() => {})
      .finally(() => setLoadingList(false));
  };
  useEffect(() => { void load(); },[search,status,sort,page]);

  const newArticle = () => setEditing({ title:'',slug:'',excerpt:'',featured_image:'',category:'',tags:[],author:'',reading_time:1,content:[emptySection()],faqs:[{question:'',answer:''}],note_ids:[],selected_notes:[],meta_title:'',meta_description:'',focus_keyword:'',canonical_url:'',og_title:'',og_description:'',og_image:'',robots_index:true,status:'draft',published_at:'' });

  const edit = async (article: any) => {
    try {
      const r = await fetch(`/api/admin/articles/${article.id}`);
      if (r.ok) {
        const j = await r.json();
        setEditing(j.data || article);
      } else {
        setEditing(article);
      }
    } catch {
      setEditing(article);
    }
  };

  const remove = async (id:string) => { if(!confirm('Delete this article?')) return; await fetch(`/api/admin/articles/${id}`,{method:'DELETE'}); load(); };

  const save = async (publish?: boolean) => {
    if(!editing?.title?.trim()) { setMessage('Article title is required'); return; }
    setSaving(true); setMessage('');
    const payload={...editing,status:publish?'published':editing.status||'draft'};
    const r=await fetch(editing.id?`/api/admin/articles/${editing.id}`:'/api/admin/articles',{method:editing.id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const j=await r.json(); setSaving(false);
    if(!r.ok) { setMessage(j.error||'Failed to save article'); return; }
    setMessage(publish?'Article published':'Article saved'); setEditing(j.data); load();
  };

  const setField=(key:string,value:any)=>setEditing((e:any)=>({...e,[key]:value}));
  const setSection=(index:number,key:string,value:any)=>setEditing((e:any)=>{const content=[...(e.content||[])];content[index]={...content[index],[key]:value};return {...e,content};});
  const addSection = () => {
    setEditing((current: any) => ({
      ...current,
      content: [...(current.content || []), emptySection()],
    }));
  };

  const moveSection = (index: number, direction: number) => {
    setEditing((current: any) => {
      const content = [...(current.content || [])];
      const next = index + direction;
      if (next < 0 || next >= content.length) return current;
      [content[index], content[next]] = [content[next], content[index]];
      return { ...current, content };
    });
  };

  const [noteSearch,setNoteSearch]=useState('');
  const [noteResults,setNoteResults]=useState<any[]>([]);
  useEffect(()=>{if(!editing)return;const t=setTimeout(()=>fetch(`/api/admin/notes/search?search=${encodeURIComponent(noteSearch)}`).then(r=>r.json()).then(j=>setNoteResults(j.data||[])).catch(()=>{}),250);return()=>clearTimeout(t);},[noteSearch,editing]);

  const uploadArticleImage = async (file: File, mode: 'featured' | 'section' = 'section') => {
    setUploadingImage(true);
    setMessage('Compressing and uploading image...');
    try {
      const compressed = await compressArticleImage(file, mode);
      const form = new FormData();
      form.append('file', compressed);
      const response = await fetch('/api/admin/articles/upload-image', { method: 'POST', body: form });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || 'Failed to upload image');
      setMessage(`Image uploaded and compressed (${Math.round(compressed.size / 1024)} KB)`);
      return json.data.url as string;
    } catch (error: any) {
      setMessage(error?.message || 'Failed to upload image');
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  if(editing) return (
    <div className={`${ui.card} ${ui.editorCard}`}>
      <div className={ui.cardHeader}><h2 className={ui.cardTitle}>{editing.id?'Edit Article':'Create Article'}</h2><button type="button" className={ui.btnSecondary} onClick={()=>setEditing(null)}>← Back</button></div>
      <div className={ui.editorBody}>
            {message&&<div className={ui.alert}>{message}</div>}
            <div className={ui.basicGrid}>
              <label>Article Title<input className={ui.input} value={editing.title||''} onChange={e=>{const title=e.target.value;const toSlug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');setEditing((x:any)=>{const prevAuto=toSlug(x.title||'');const shouldSyncSlug=!x.slug||x.slug===prevAuto;return {...x,title,slug:shouldSyncSlug?toSlug(title):x.slug,meta_title:(!x.meta_title||x.meta_title===x.title)?title:x.meta_title,og_title:(!x.og_title||x.og_title===x.title)?title:x.og_title};});}} /></label>
              <label>URL Slug<input className={ui.input} value={editing.slug||''} onChange={e=>setField('slug',e.target.value)} /></label>
              <label>Category<input className={ui.input} value={editing.category||''} onChange={e=>setField('category',e.target.value)} /></label>
              <label>Author<input className={ui.input} value={editing.author||''} onChange={e=>setField('author',e.target.value)} /></label>
              <label>Reading Time (minutes)<input className={ui.input} type="number" min="1" value={editing.reading_time||1} onChange={e=>setField('reading_time',Number(e.target.value))} /></label>
            </div>
            <div>
                <label>Featured Article Image</label>
                <input
                  className={ui.input}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingImage}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadArticleImage(file, 'featured');
                    if (url) setEditing((current: any) => ({
                      ...current,
                      featured_image: url,
                      og_image: url,
                    }));
                  }}
                />
                {editing.featured_image && (() => {
                  const raw = String(editing.featured_image);
                  const driveMatch = raw.match(/[?&]id=([^&]+)/) || raw.match(/\/d\/([^/]+)/);
                  const previewSrc = driveMatch ? `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200` : raw;
                  return (
                    <div style={{ marginTop: '0.5rem', display: 'grid', gap: '0.5rem' }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={previewSrc} alt="Article featured preview" style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--neutral-200)' }} />
                      <div>
                        <button
                          type="button"
                          className={ui.btnSecondary}
                          style={{ color: 'var(--error)' }}
                          onClick={() => setEditing((current: any) => ({ ...current, featured_image: '', og_image: '' }))}
                        >
                          Delete Image
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            <label>Short Description<textarea className={ui.input} rows={3} value={editing.excerpt||''} onChange={e=>setField('excerpt',e.target.value)} /></label>
            <label>Tags (comma separated)<input className={ui.input} value={(editing.tags||[]).join(', ')} onChange={e=>setField('tags',e.target.value.split(',').map(v=>v.trim()).filter(Boolean))} /></label>

            <div><div className={ui.cardHeader}><h3 className={ui.cardTitle}>Article Content</h3><button type="button" className={ui.btnPrimary} onClick={addSection}>+ Add Section</button></div>
              {(editing.content||[]).map((section:any,index:number)=><div key={section.id||index} className={ui.sectionCard}>
                <div className={ui.sectionTop}><strong>Section {index+1}</strong><div className={ui.sectionActions}><button type="button" className={ui.btnSecondary} disabled={index===0} onClick={()=>moveSection(index,-1)}>↑</button><button type="button" className={ui.btnSecondary} disabled={index==(editing.content||[]).length-1} onClick={()=>moveSection(index,1)}>↓</button><button type="button" className={ui.btnSecondary} style={{color:'var(--error)'}} onClick={()=>setEditing((e:any)=>({...e,content:e.content.filter((_:any,i:number)=>i!==index)}))}>Delete</button></div></div>
                <input className={ui.input} placeholder="Section heading (H2)" value={section.heading||''} onChange={e=>setSection(index,'heading',e.target.value)} />
                <input className={ui.input} placeholder="Subheading (H3)" value={section.subheading||''} onChange={e=>setSection(index,'subheading',e.target.value)} />
                <div className={ui.paragraphGroup}>
                  <div className={ui.paragraphHeader}>
                    <strong>Paragraphs</strong>
                    <button type="button" className={ui.btnSecondary} onClick={()=>{
                      const paragraphs=[...((Array.isArray(section.paragraphs)?section.paragraphs:[section.paragraphs].filter(Boolean))||[]) ,''];
                      setSection(index,'paragraphs',paragraphs);
                    }}>+ Add Paragraph</button>
                  </div>
                  {(Array.isArray(section.paragraphs)?section.paragraphs:[section.paragraphs].filter(Boolean)).map((paragraph:string,paragraphIndex:number)=><div className={ui.paragraphRow} key={paragraphIndex}>
                    <textarea className={ui.input} rows={4} placeholder={`Paragraph ${paragraphIndex+1}`} value={paragraph||''} onChange={e=>{
                      const paragraphs=[...(Array.isArray(section.paragraphs)?section.paragraphs:[''])];
                      paragraphs[paragraphIndex]=e.target.value;
                      setSection(index,'paragraphs',paragraphs);
                    }} />
                    <div className={ui.paragraphActions}>
                      <button type="button" className={ui.btnSecondary} disabled={paragraphIndex===0} onClick={()=>{
                        const paragraphs=[...(Array.isArray(section.paragraphs)?section.paragraphs:[''])];
                        [paragraphs[paragraphIndex],paragraphs[paragraphIndex-1]]=[paragraphs[paragraphIndex-1],paragraphs[paragraphIndex]];
                        setSection(index,'paragraphs',paragraphs);
                      }}>↑</button>
                      <button type="button" className={ui.btnSecondary} disabled={paragraphIndex===section.paragraphs.length-1} onClick={()=>{
                        const paragraphs=[...(Array.isArray(section.paragraphs)?section.paragraphs:[''])];
                        [paragraphs[paragraphIndex],paragraphs[paragraphIndex+1]]=[paragraphs[paragraphIndex+1],paragraphs[paragraphIndex]];
                        setSection(index,'paragraphs',paragraphs);
                      }}>↓</button>
                      <button type="button" className={ui.btnSecondary} style={{color:'var(--error)'}} onClick={()=>{
                        const paragraphs=(Array.isArray(section.paragraphs)?section.paragraphs:['']).filter((_:string,i:number)=>i!==paragraphIndex);
                        setSection(index,'paragraphs',paragraphs.length?paragraphs:['']);
                      }}>Delete</button>
                    </div>
                  </div>)}
                </div>
              </div>)}
            </div>

            <div><h3 className={ui.cardTitle}>FAQs</h3>{(editing.faqs||[]).map((faq:any,index:number)=><div key={index} style={{display:'grid',gap:'0.5rem',border:'1px solid var(--neutral-200)',padding:'0.75rem',margin:'0.75rem 0',borderRadius:'10px'}}><input className={ui.input} placeholder="Question" value={faq.question||''} onChange={e=>setEditing((x:any)=>({...x,faqs:x.faqs.map((f:any,i:number)=>i===index?{...f,question:e.target.value}:f)}))}/><textarea className={ui.input} rows={2} placeholder="Answer" value={faq.answer||''} onChange={e=>setEditing((x:any)=>({...x,faqs:x.faqs.map((f:any,i:number)=>i===index?{...f,answer:e.target.value}:f)}))}/><button type="button" className={ui.btnSecondary} onClick={()=>setEditing((x:any)=>({...x,faqs:x.faqs.filter((_:any,i:number)=>i!==index)}))}>Delete FAQ</button></div>)}<button type="button" className={ui.btnSecondary} onClick={()=>setEditing((x:any)=>({...x,faqs:[...(x.faqs||[]),{question:'',answer:''}]}))}>+ Add FAQ</button></div>

            <div>
              <h3 className={ui.cardTitle}>Select Notes to Display</h3>
              <div style={{display:'grid',gap:'0.75rem'}}>
                <input
                  className={ui.input}
                  placeholder="Search existing NotesHub notes"
                  value={noteSearch}
                  onChange={(e) => setNoteSearch(e.target.value)}
                />
                <div
                  style={{
                    maxHeight: '260px',
                    overflowY: 'auto',
                    border: '1px solid var(--neutral-200)',
                    borderRadius: '10px',
                    background: 'var(--background)',
                    padding: '0.5rem',
                    display: 'grid',
                    gap: '0.4rem',
                  }}
                >
                  {noteResults
                    .filter((note) => {
                      if (!noteSearch.trim()) return true;
                      const query = noteSearch.trim().toLowerCase();
                      return [note.title, note.subject, note.university, note.course, note.author]
                        .filter(Boolean)
                        .some((value) => String(value).toLowerCase().includes(query));
                    })
                    .map((note) => {
                      const checked = (editing.note_ids || []).includes(note.id);
                      return (
                        <label
                          key={note.id}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.65rem',
                            padding: '0.6rem 0.75rem',
                            borderRadius: '8px',
                            border: checked ? '1px solid var(--tertiary)' : '1px solid var(--neutral-100)',
                            background: checked ? 'var(--tertiary-50)' : 'var(--neutral-50)',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            style={{ width: '16px', height: '16px', flexShrink: 0 }}
                            onChange={() => {
                              const current = editing.note_ids || [];
                              setField(
                                'note_ids',
                                checked ? current.filter((id: string) => id !== note.id) : [...current, note.id]
                              );
                            }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary)' }}>{note.title}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                              {[note.university, note.course, note.subject].filter(Boolean).join(' · ')}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                </div>
              </div>

              {(editing.note_ids || []).length > 0 && (
                <div style={{marginTop:'1rem',display:'grid',gap:'0.5rem'}}>
                  <strong>Selected notes ({editing.note_ids.length})</strong>
                  {(editing.note_ids || []).map((noteId: string, index: number) => {
                    const note = noteResults.find((item) => item.id === noteId)
                      || (editing.selected_notes || []).find((item: any) => item.id === noteId);
                    return (
                      <div key={noteId} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'0.75rem',border:'1px solid var(--neutral-200)',borderRadius:'8px',padding:'0.65rem'}}>
                        <span><strong>{index + 1}.</strong> {note?.title || noteId}</span>
                        <div style={{display:'flex',gap:'0.35rem',flexShrink:0}}>
                          <button type="button" className={ui.btnSecondary} disabled={index === 0} onClick={() => {
                            setEditing((current: any) => {
                              const ids = [...(current.note_ids || [])];
                              [ids[index], ids[index - 1]] = [ids[index - 1], ids[index]];
                              return {...current, note_ids: ids};
                            });
                          }}>↑</button>
                          <button type="button" className={ui.btnSecondary} disabled={index === editing.note_ids.length - 1} onClick={() => {
                            setEditing((current: any) => {
                              const ids = [...(current.note_ids || [])];
                              [ids[index], ids[index + 1]] = [ids[index + 1], ids[index]];
                              return {...current, note_ids: ids};
                            });
                          }}>↓</button>
                          <button type="button" className={ui.btnSecondary} style={{color:'var(--error)'}} onClick={() => setField('note_ids', (editing.note_ids || []).filter((id: string) => id !== noteId))}>Remove</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className={ui.seoPanel}>
              <h3 className={ui.cardTitle} style={{ marginBottom: '1rem' }}>SEO Configuration</h3>
              <div className={ui.seoGrid}>
                <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  Meta Title
                  <input className={ui.input} value={editing.meta_title || ''} onChange={(e) => setField('meta_title', e.target.value)} />
                </label>
                <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  Focus Keyword
                  <input className={ui.input} value={editing.focus_keyword || ''} onChange={(e) => setField('focus_keyword', e.target.value)} />
                </label>
                <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  Meta Description
                  <textarea className={ui.textarea} rows={2} value={editing.meta_description || ''} onChange={(e) => setField('meta_description', e.target.value)} />
                </label>
                <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  Canonical URL
                  <input className={ui.input} value={editing.canonical_url || ''} onChange={(e) => setField('canonical_url', e.target.value)} />
                </label>
                <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  OG Title
                  <input className={ui.input} value={editing.og_title || ''} onChange={(e) => setField('og_title', e.target.value)} />
                </label>
                <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  OG Description
                  <textarea className={ui.textarea} rows={2} value={editing.og_description || ''} onChange={(e) => setField('og_description', e.target.value)} />
                </label>
                <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  OG Image (auto-filled from Featured Image)
                  <input className={ui.input} value={editing.og_image || editing.featured_image || ''} onChange={(e) => setField('og_image', e.target.value)} />
                </label>
                <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  Indexing
                  <select className={ui.select} value={editing.robots_index === false ? 'noindex' : 'index'} onChange={(e) => setField('robots_index', e.target.value === 'index')}>
                    <option value="index">Index</option>
                    <option value="noindex">Noindex</option>
                  </select>
                </label>
              </div>
              <div className={ui.seoPreview}>
                <small style={{ color: '#1a73e8', fontWeight: 600 }}>{editing.meta_title || editing.title || 'Article title'} — NotesHub</small>
                <div style={{ color: '#4d7c0f', fontSize: '0.82rem', margin: '0.2rem 0', overflowWrap: 'anywhere' }}>{editing.canonical_url || `https://noteshub.abhishekchoudhary.co.in/article/${editing.slug || 'article-slug'}`}</div>
                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-light)' }}>{editing.meta_description || editing.excerpt || 'Article description preview'}</p>
              </div>
            </div>

            <div className={ui.saveActions}><button type="button" disabled={saving} className={ui.btnSecondary} onClick={()=>save(false)}>{saving?'Saving...':'Save Draft'}</button><button type="button" disabled={saving} className={ui.btnPrimary} onClick={()=>save(true)}>{editing.status==='published'?'Update Article':'Publish Article'}</button>{editing.status==='published'&&<button type="button" className={ui.btnSecondary} onClick={()=>setField('status','draft')}>Unpublish (save draft)</button>}</div>
      </div>
    </div>
  );

  return (
    <div className={`${ui.card} ${ui.articleListCard}`}>
      <div className={ui.cardHeader}>
        <h2 className={ui.cardTitle}>Articles ({pagination.total})</h2>
        <button type="button" className={ui.btnPrimary} onClick={newArticle}>+ Create New Article</button>
      </div>

      <div className={ui.filterBar}>
        <input
          className={`${ui.input} ${ui.filterInput}`}
          placeholder="Search articles"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select
          className={`${ui.select} ${ui.filterSelect}`}
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <select className={`${ui.select} ${ui.filterSelect}`} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>

      {loadingList ? (
        <TableSkeleton rows={6} cols={9} />
      ) : (
        <div className={ui.tableWrap}>
        <table className={ui.table}>
          <thead>
            <tr>
              <th>Title</th><th>Image</th><th>Slug</th><th>Category</th><th>Status</th>
              <th>Published</th><th>Updated</th><th>SEO</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((article) => (
              <tr key={article.id}>
                <td data-label="Title">{article.title}</td>
                <td data-label="Image">{article.featured_image ? '✓' : '—'}</td>
                <td data-label="Slug">{article.slug}</td>
                <td data-label="Category">{article.category || '—'}</td>
                <td data-label="Status"><span className={ui.badge}>{article.status}</span></td>
                <td data-label="Published">{article.published_at ? new Date(article.published_at).toLocaleDateString() : '—'}</td>
                <td data-label="Updated">{new Date(article.updated_at).toLocaleDateString()}</td>
                <td data-label="SEO">{article.meta_title && article.meta_description ? 'Ready' : 'Needs work'}</td>
                <td data-label="Actions">
                  <div className={ui.articleActions}>
                    <button type="button" className={ui.btnSecondary} onClick={() => edit(article)}>Edit</button>
                    {article.status === 'published' && (
                      <a className={ui.btnSecondary} href={`/article/${article.slug}`} target="_blank" rel="noreferrer">Preview</a>
                    )}
                    <button type="button" className={ui.btnSecondary} style={{color:'var(--error)'}} onClick={() => remove(article.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      {articles.length === 0 && (
        <div style={{padding:'2rem',textAlign:'center',color:'var(--text-light)'}}>No articles found.</div>
      )}

      <div className={ui.paginationBar}>
        <button type="button" className={ui.btnSecondary} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
        <span>Page {page}</span>
        <button type="button" className={ui.btnSecondary} disabled={page * pagination.limit >= pagination.total} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>
    </div>
  );
}
