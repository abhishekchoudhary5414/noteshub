'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ALL_FAQS } from '@/data/faqs';
import styles from './FAQSection.module.css';

const HOME_FAQS = ALL_FAQS.slice(0, 4);

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section className={styles.section} id="faq" aria-labelledby="faq-heading">
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.badge}>FAQ</span>
          <h2 id="faq-heading" className={styles.title}>
            Frequently Asked Questions
          </h2>
          <p className={styles.subtitle}>
            Everything you need to know about NotesHub, RGPV exam preparation, and instant PDF downloads.
          </p>
        </div>

        <div className={styles.list}>
          {HOME_FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className={`${styles.item} ${isOpen ? styles.itemOpen : ''}`}
              >
                <button
                  type="button"
                  className={styles.question}
                  onClick={() => toggle(index)}
                  aria-expanded={isOpen}
                >
                  <span>{faq.question}</span>
                  <span className={styles.icon} aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>
                {isOpen && (
                  <div className={styles.answer}>
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className={styles.showMoreWrap}>
          <Link href="/faq" className={styles.showMoreBtn}>
            Show More FAQs ({ALL_FAQS.length}) →
          </Link>
        </div>
      </div>
    </section>
  );
}
