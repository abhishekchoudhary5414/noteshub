'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './BreadcrumbBar.module.css';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbBarProps {
  items: BreadcrumbItem[];
  backHref?: string;
  backLabel?: string;
  alwaysUseBackHref?: boolean;
}

export function BreadcrumbBar({
  items,
  backHref = '/',
  backLabel = 'Back',
  alwaysUseBackHref = false,
}: BreadcrumbBarProps) {
  const router = useRouter();

  const handleBack = () => {
    if (!alwaysUseBackHref && typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(backHref);
    }
  };

  return (
    <div className={styles.bar}>
      <button type="button" onClick={handleBack} className={styles.backBtn}>
        <span aria-hidden="true">←</span> {backLabel}
      </button>

      <nav aria-label="Breadcrumb" className={styles.nav}>
        <ol className={styles.list}>
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <li key={`${item.label}-${idx}`} className={styles.item}>
                {idx > 0 && (
                  <span className={styles.separator} aria-hidden="true">
                    /
                  </span>
                )}
                {item.href && !isLast ? (
                  <Link href={item.href} className={styles.link}>
                    {item.label}
                  </Link>
                ) : (
                  <span className={styles.current} aria-current={isLast ? 'page' : undefined}>
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
