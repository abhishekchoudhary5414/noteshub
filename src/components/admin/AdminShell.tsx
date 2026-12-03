'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Dashboard,
  Analytics,
  People,
  WhatsApp,
  ContactMail,
  LibraryBooks,
  TravelExplore,
  Settings,
  Person,
  Logout,
  Menu,
  Close,
  ChevronLeft,
  ChevronRight,
  Notifications,
  MenuBook,
} from '@mui/icons-material';
import styles from './AdminShell.module.css';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: <Dashboard fontSize="small" /> },
      { id: 'analytics', label: 'Analytics', icon: <Analytics fontSize="small" /> },
    ],
  },
  {
    title: 'Content & Sales',
    items: [
      { id: 'notes', label: 'View Notes', icon: <MenuBook fontSize="small" /> },
      { id: 'upload-notes', label: 'Upload Notes', icon: <LibraryBooks fontSize="small" /> },
      { id: 'syllabuses', label: 'View Syllabuses', icon: <LibraryBooks fontSize="small" /> },
      { id: 'upload-syllabus', label: 'Upload Syllabus', icon: <LibraryBooks fontSize="small" /> },
      { id: 'sales', label: 'Notes Sales', icon: <ContactMail fontSize="small" /> },
      { id: 'transactions', label: 'Transactions', icon: <ContactMail fontSize="small" /> },
      { id: 'syllabus-downloads', label: 'Syllabus Downloads', icon: <ContactMail fontSize="small" /> },
      { id: 'bulk-email', label: 'Email Campaign', icon: <ContactMail fontSize="small" /> },
    ],
  },
  {
    title: 'Website Management',
    items: [
      { id: 'visitors', label: 'Visitors', icon: <People fontSize="small" /> },
      { id: 'whatsapp-clicks', label: 'WhatsApp Clicks', icon: <WhatsApp fontSize="small" /> },
      { id: 'leads', label: 'Leads & Enquiries', icon: <ContactMail fontSize="small" /> },
      { id: 'contacts', label: 'Contact Messages', icon: <ContactMail fontSize="small" /> },
      { id: 'seo', label: 'SEO Management', icon: <TravelExplore fontSize="small" /> },
      { id: 'notifications', label: 'Notifications', icon: <Notifications fontSize="small" /> },
    ],
  },
  {
    title: 'System',
    items: [
      { id: 'config', label: 'Config', icon: <Settings fontSize="small" /> },
      { id: 'settings', label: 'Settings', icon: <Settings fontSize="small" /> },
      { id: 'profile', label: 'Admin Profile', icon: <Person fontSize="small" /> },
    ],
  },
  {
    title: 'Articles',
    items: [
      { id: 'articles', label: 'Articles', icon: <MenuBook fontSize="small" /> },
    ],
  },
];

interface AdminShellProps {
  title: string;
  activeSection?: string;
  onSelectSection?: (id: string) => void;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  children: React.ReactNode;
}

export function AdminShell({ title, activeSection = 'dashboard', onSelectSection, breadcrumbs, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const onRead = () => setUnreadCount(0);
    window.addEventListener('nh_notif_read', onRead);
    fetch('/api/admin/notifications')
      .then((r) => r.json())
      .then((json) => {
        const list = json?.data || [];
        const lastSeen = typeof window !== 'undefined' ? localStorage.getItem('nh_notif_last_seen') : null;
        if (!lastSeen) {
          setUnreadCount(list.length);
        } else {
          const lastTime = new Date(lastSeen).getTime();
          setUnreadCount(list.filter((n: any) => new Date(n.created_at).getTime() > lastTime).length);
        }
      })
      .catch(() => {});
    return () => window.removeEventListener('nh_notif_read', onRead);
  }, [activeSection]);

  const handleOpenNotifications = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nh_notif_last_seen', new Date().toISOString());
    }
    setUnreadCount(0);
    onSelectSection?.('notifications');
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('isAdminLoggedIn');
      localStorage.removeItem('adminEmail');
      localStorage.removeItem('adminId');
    }
    router.push('/admin/login');
  };

  return (
    <div className={styles.shell}>
      {mobileOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''} ${
          mobileOpen ? styles.sidebarMobileOpen : ''
        }`}
        aria-label="Admin sidebar"
      >
        <div className={styles.brandRow}>
          <Link href="/admin/dashboard" className={styles.brand}>
            <span className={styles.brandIcon}>
              <MenuBook fontSize="small" />
            </span>
            {!collapsed && (
              <span className={styles.brandText}>
                <strong>NotesHub</strong>
                <small>Admin SaaS</small>
              </span>
            )}
          </Link>

          <button
            type="button"
            className={styles.collapseBtn}
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight fontSize="small" /> : <ChevronLeft fontSize="small" />}
          </button>

          <button
            type="button"
            className={styles.mobileCloseBtn}
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <Close fontSize="small" />
          </button>
        </div>

        <nav className={styles.nav}>
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className={styles.navGroup}>
              {!collapsed && <div className={styles.groupTitle}>{group.title}</div>}
              {group.items.map((item) => {
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={collapsed ? item.label : undefined}
                    onClick={() => {
                      onSelectSection?.(item.id);
                      setMobileOpen(false);
                    }}
                    className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
                    style={{ width: '100%', border: 'none', background: active ? undefined : 'transparent', textAlign: 'left', cursor: 'pointer' }}
                  >
                    <span className={styles.navIcon}>{item.icon}</span>
                    {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <button
            type="button"
            onClick={handleLogout}
            className={styles.logoutBtn}
            title={collapsed ? 'Logout' : undefined}
          >
            <Logout fontSize="small" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <div className={styles.mainWrap}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              type="button"
              className={styles.mobileMenuBtn}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu />
            </button>
            <div>
              {breadcrumbs && breadcrumbs.length > 0 && (
                <div className={styles.breadcrumbs}>
                  {breadcrumbs.map((b, i) => (
                    <React.Fragment key={b.label}>
                      {i > 0 && <span>/</span>}
                      {b.href ? <Link href={b.href}>{b.label}</Link> : <span>{b.label}</span>}
                    </React.Fragment>
                  ))}
                </div>
              )}
              <h1 className={styles.pageTitle}>{title}</h1>
            </div>
          </div>

          <div className={styles.topbarRight}>
            <button
              type="button"
              onClick={handleOpenNotifications}
              className={styles.iconBtn}
              style={{ position: 'relative' }}
              aria-label="Notifications"
            >
              <Notifications fontSize="small" />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    minWidth: '18px',
                    height: '18px',
                    padding: '0 4px',
                    borderRadius: '999px',
                    background: 'var(--error)',
                    color: '#ffffff',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                  }}
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelectSection?.('profile')}
              className={styles.profileChip}
              style={{ cursor: 'pointer' }}
            >
              <span className={styles.avatar}>A</span>
              <span className={styles.profileName}>Admin</span>
            </button>
            <button type="button" onClick={handleLogout} className={styles.topLogoutBtn} aria-label="Logout">
              <Logout fontSize="small" />
            </button>
          </div>
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
