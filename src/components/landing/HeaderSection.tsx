'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Close, Menu, MenuBook, Search, WhatsApp } from '@mui/icons-material';
import { Notes } from '@/types';
import { trackWhatsAppClick } from '@/lib/tracking';
import styles from './HeaderSection.module.css';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Download Notes', href: '/student/browse' },
  { label: 'Download Syllabus', href: '/student/syllabus' },
  { label: 'Articles', href: '/article' },
  { label: 'FAQs', href: '/faq' },
  { label: 'Contact', href: '/contact' },
];

function slugify(text?: string): string {
  if (!text) return '';
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug === 'b-tech' || slug === 'btech' ? 'btech' : slug;
}

function getNoteHref(note: Notes): string {
  const u = slugify(note.university);
  const c = slugify(note.course);
  const s = slugify(note.subject);
  const ch = slugify(note.chapter_no);
  if (u && c && s) {
    return ch ? `/student/notes/${u}/${c}/${s}/${ch}` : `/student/notes/${u}/${c}/${s}`;
  }
  return `/student/browse?search=${encodeURIComponent(note.title || '')}`;
}

export function HeaderSection() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchBarOpen, setIsSearchBarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notes, setNotes] = useState<Notes[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const phoneNumber = '919285248504';
  const message = 'Hello! I want to know more about NotesHub and the available study resources.';

  const handleWhatsAppClick = () => {
    trackWhatsAppClick(phoneNumber, 'floating_button');
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank', 'noopener,noreferrer');
  };

  const loadNotes = async () => {
    if (hasLoaded) return;
    try {
      const res = await fetch('/api/notes');
      if (res.ok) {
        const json = await res.json();
        const list = Array.isArray(json) ? json : json?.data || json?.notes || [];
        setNotes(list);
      }
    } catch {
      // ignore network errors in navbar search
    } finally {
      setHasLoaded(true);
    }
  };

  useEffect(() => {
    if (isSearchBarOpen) {
      loadNotes();
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isSearchBarOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setIsSearchBarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return notes.filter((n) =>
      [n.title, n.subject, n.course, n.university, n.chapter_no, n.author]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q))
    );
  }, [searchQuery, notes]);

  return (
    <>
      <header className={styles.header} ref={headerRef}>
        <div className={styles.container}>
          <Link href="/" className={styles.logo} onClick={() => setIsMenuOpen(false)}>
            <div className={styles.logoIcon}>
              <MenuBook sx={{ fontSize: '1.4rem', color: 'var(--background)' }} />
            </div>
            <div className={styles.logoTextGroup}>
              <span className={styles.logoText}>NotesHub</span>
              <span className={styles.logoSubtext}>Study resources</span>
            </div>
          </Link>

          <div className={styles.desktopNav}>
            {navLinks.map((item) => (
              <Link key={item.label} href={item.href} className={styles.desktopNavLink}>
                {item.label}
              </Link>
            ))}
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={`${styles.searchIconBtn} ${isSearchBarOpen ? styles.searchIconBtnActive : ''}`}
              onClick={() => {
                setIsSearchBarOpen((prev) => !prev);
                setIsMenuOpen(false);
              }}
              aria-label="Search notes"
              aria-expanded={isSearchBarOpen}
            >
              <Search sx={{ fontSize: '1.25rem' }} />
            </button>

            <button
              type="button"
              className={styles.mobileToggle}
              onClick={() => {
                setIsMenuOpen((prev) => !prev);
                setIsSearchBarOpen(false);
              }}
              aria-label="Toggle navigation"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <Close sx={{ fontSize: '1.25rem' }} /> : <Menu sx={{ fontSize: '1.25rem' }} />}
            </button>
          </div>
        </div>

        {isSearchBarOpen && (
          <div className={styles.searchDrawer}>
            <div className={styles.searchDrawerInner}>
              <div className={styles.searchBarRow}>
                <div className={styles.searchInputWrap}>
                  <Search sx={{ fontSize: '1.15rem', color: 'var(--primary)', flexShrink: 0 }} />
                  <input
                    ref={inputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search notes, subjects, RGPV..."
                    aria-label="Search study notes"
                    className={styles.searchInput}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className={styles.clearInputBtn}
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                    >
                      <Close sx={{ fontSize: '1rem' }} />
                    </button>
                  )}
                </div>

                <Link
                  href={`/student/browse${searchQuery.trim() ? `?search=${encodeURIComponent(searchQuery.trim())}` : ''}`}
                  className={styles.viewAllBtn}
                  onClick={() => setIsSearchBarOpen(false)}
                >
                  View All →
                </Link>

                <button
                  type="button"
                  className={styles.closeDrawerBtn}
                  onClick={() => setIsSearchBarOpen(false)}
                  aria-label="Close search"
                >
                  <Close sx={{ fontSize: '1.1rem' }} />
                </button>
              </div>

              {searchQuery.trim().length > 0 && (
                <div className={styles.resultsCard}>
                  <div className={styles.resultsHeader}>
                    <span>MATCHING STUDY NOTES</span>
                    <span>{filteredNotes.length} RESULTS</span>
                  </div>

                  <div className={styles.resultsList}>
                    {filteredNotes.length > 0 ? (
                      filteredNotes.map((note) => {
                        const displayPrice = note.discounted_price ?? note.price ?? 0;
                        return (
                          <Link
                            key={note.id}
                            href={getNoteHref(note)}
                            className={styles.resultRow}
                            onClick={() => setIsSearchBarOpen(false)}
                          >
                            <div className={styles.resultThumb}>
                              {note.image_url ? (
                                <img src={note.image_url} alt={note.title} className={styles.resultImg} />
                              ) : (
                                <MenuBook sx={{ fontSize: '1.35rem', color: 'var(--primary)' }} />
                              )}
                            </div>

                            <div className={styles.resultInfo}>
                              <span className={styles.resultTitle}>{note.title}</span>
                              <span className={styles.resultMeta}>
                                {[note.university, note.course, note.subject]
                                  .filter(Boolean)
                                  .join(' · ')
                                  .toUpperCase()}
                              </span>
                            </div>

                            <div className={styles.resultRight}>
                              <span className={styles.resultPrice}>₹{displayPrice}</span>
                              <span className={styles.resultArrow} aria-hidden="true">›</span>
                            </div>
                          </Link>
                        );
                      })
                    ) : (
                      <div className={styles.searchEmpty}>No matching notes found</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <nav className={`${styles.nav} ${isMenuOpen ? styles.navOpen : ''}`} aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Close menu"
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              width: '36px',
              height: '36px',
              borderRadius: '999px',
              border: '1px solid var(--neutral-200)',
              background: 'var(--neutral-50)',
              color: 'var(--primary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Close fontSize="small" />
          </button>
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={styles.navLink}
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <button
        type="button"
        className={styles.whatsappFloat}
        onClick={handleWhatsAppClick}
        aria-label="Contact us on WhatsApp"
      >
        <div className={styles.whatsappBubble}>Need help?</div>
        <WhatsApp sx={{ fontSize: '1.4rem' }} />
      </button>
    </>
  );
}
