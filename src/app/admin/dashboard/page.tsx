'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  People,
  Visibility,
  WhatsApp,
  ContactMail,
  TrendingUp,
  CurrencyRupee,
  CloudUpload,
  MenuBook,
  LibraryBooks,
  ReceiptLong,
  Download,
  Search,
  Edit,
  Delete,
  Mail,
  Call,
} from '@mui/icons-material';
import { AdminShell } from '@/components/admin/AdminShell';
import { Pagination } from '@/components/admin/Pagination';
import { TableSkeleton, DashboardSkeleton } from '@/components/admin/TableSkeleton';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import UploadNotesForm from '@/components/UploadNotesForm';
import EditNotesForm from '@/components/EditNotesForm';
import UploadSyllabusForm from '@/components/UploadSyllabusForm';
import SyllabusDashboard from '@/components/SyllabusDashboard';
import ArticleManager from '@/components/admin/ArticleManager';
import ui from '@/components/admin/AdminUI.module.css';

const COLORS = ['#1E3A5F', '#2A9D8F', '#F4A261', '#6b7280', '#E63946'];

function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) return 'Unlimited';
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, index);
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

const SECTION_TITLES: Record<string, string> = {
  dashboard: 'Dashboard Overview',
  analytics: 'Analytics',
  notes: 'View Notes',
  'upload-notes': 'Upload Notes',
  syllabuses: 'View Syllabuses',
  'upload-syllabus': 'Upload Syllabus',
  sales: 'Notes Sales',
  transactions: 'Transactions & Refunds',
  'syllabus-downloads': 'Syllabus Downloads',
  'bulk-email': 'Email Campaign',
  visitors: 'Visitors',
  'whatsapp-clicks': 'WhatsApp Clicks',
  leads: 'Leads & Enquiries',
  contacts: 'Contact Messages',
  notifications: 'Notifications',
  config: 'Dropdown Config',
  seo: 'SEO Management',
  settings: 'Settings',
  profile: 'Admin Profile',
  articles: 'Articles',
};

export default function AdminDashboardPage() {
  const [section, setSection] = useState<string>('dashboard');
  const [range, setRange] = useState<'today' | '7d' | '30d' | '90d' | 'all'>('all');
  const [analytics, setAnalytics] = useState<any>(null);
  const [waData, setWaData] = useState<any>(null);
  const [waSearch, setWaSearch] = useState('');
  const [waRange, setWaRange] = useState<'today' | '7d' | 'all'>('all');
  const [waPage, setWaPage] = useState(1);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [seoRows, setSeoRows] = useState<any[]>([]);
  const [seoForm, setSeoForm] = useState({
    page_path: '/',
    title: '',
    description: '',
    canonical_url: '',
    og_title: '',
    og_description: '',
    robots: 'index, follow',
  });
  const [seoStatus, setSeoStatus] = useState('');
  const [adminEmail, setAdminEmail] = useState('notesmarketplace07@gmail.com');
  const [notesList, setNotesList] = useState<any[]>([]);
  const [notesPage, setNotesPage] = useState(1);
  const [notesPageSize, setNotesPageSize] = useState(10);
  const [notesSearch, setNotesSearch] = useState('');
  const [notesUniFilter, setNotesUniFilter] = useState('');
  const [notesSort, setNotesSort] = useState<'newest' | 'title' | 'downloads' | 'price'>('newest');
  const [leadsPage, setLeadsPage] = useState(1);
  const [leadsPageSize, setLeadsPageSize] = useState(10);
  const [downloadsPage, setDownloadsPage] = useState(1);
  const [downloadsPageSize, setDownloadsPageSize] = useState(10);
  const [syllabusesList, setSyllabusesList] = useState<any[]>([]);
  const [syllabusesPage, setSyllabusesPage] = useState(1);
  const [syllabusesPageSize, setSyllabusesPageSize] = useState(10);
  const [syllabusSearch, setSyllabusSearch] = useState('');
  const [syllabusUniFilter, setSyllabusUniFilter] = useState('');
  const [syllabusSort, setSyllabusSort] = useState<'newest' | 'title' | 'downloads'>('newest');
  const [salesSearch, setSalesSearch] = useState('');
  const [salesStatusFilter, setSalesStatusFilter] = useState('');
  const [downloadsSearch, setDownloadsSearch] = useState('');
  const [notificationsList, setNotificationsList] = useState<any[]>([]);
  const [notifFilter, setNotifFilter] = useState<'all' | 'purchase' | 'whatsapp' | 'syllabus' | 'contact'>('all');
  const [notifPage, setNotifPage] = useState(1);
  const [notifPageSize, setNotifPageSize] = useState(10);
  const [contactsList, setContactsList] = useState<any[]>([]);
  const [contactsSearch, setContactsSearch] = useState('');
  const [contactsPage, setContactsPage] = useState(1);
  const [contactsPageSize, setContactsPageSize] = useState(10);
  const [configItems, setConfigItems] = useState<any[]>([]);
  const [configCategory, setConfigCategory] = useState<'university' | 'course' | 'branch' | 'semester' | 'subject' | 'chapter'>('university');
  const [configValue, setConfigValue] = useState('');
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [customSubject, setCustomSubject] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [tableLoading, setTableLoading] = useState(false);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [syllabusDownloads, setSyllabusDownloads] = useState<any[]>([]);
  const [driveStorage, setDriveStorage] = useState<any>(null);
  const [driveStorageLoading, setDriveStorageLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('adminEmail');
      if (stored) setAdminEmail(stored);
    }
  }, []);

  useEffect(() => {
    if (section === 'dashboard' || section === 'analytics' || section === 'visitors') {
      setAnalyticsLoading(true);
      fetch(`/api/admin/analytics?range=${range}`)
        .then((r) => r.json())
        .then((json) => setAnalytics(json))
        .catch(() => {})
        .finally(() => setAnalyticsLoading(false));
    }
  }, [section, range]);

  useEffect(() => {
    if (section === 'whatsapp-clicks') {
      setTableLoading(true);
      fetch(`/api/admin/whatsapp-clicks?search=${encodeURIComponent(waSearch)}&range=${waRange}&page=${waPage}&limit=20`)
        .then((r) => r.json())
        .then((json) => setWaData(json))
        .catch(() => {})
        .finally(() => setTableLoading(false));
    }
  }, [section, waSearch, waRange, waPage]);

  useEffect(() => {
    if (section === 'leads' || section === 'sales' || section === 'transactions' || section === 'bulk-email') {
      setTableLoading(true);
      fetch('/api/admin/purchases')
        .then((r) => r.json())
        .then((json) => setPurchases(json?.data || []))
        .catch(() => {})
        .finally(() => setTableLoading(false));
    }
  }, [section]);

  const loadNotes = () => {
    setTableLoading(true);
    Promise.all([
      fetch('/api/notes').then((r) => r.json()),
      fetch('/api/admin/purchases').then((r) => r.json()),
    ])
      .then(([notesJson, purchasesJson]) => {
        const list = Array.isArray(notesJson) ? notesJson : notesJson?.data || [];
        const orders = purchasesJson?.data || [];
        const counts: Record<string, number> = {};
        for (const o of orders) {
          if (o.notes_id && o.status === 'completed') {
            counts[o.notes_id] = (counts[o.notes_id] || 0) + 1;
          }
        }
        setNotesList(list.map((n: any) => ({ ...n, download_count: counts[n.id] || 0 })));
      })
      .catch(() => {})
      .finally(() => setTableLoading(false));
  };

  useEffect(() => {
    if (section === 'notes') {
      loadNotes();
    }
  }, [section]);

  const loadSyllabuses = () => {
    setTableLoading(true);
    fetch('/api/syllabuses')
      .then((r) => r.json())
      .then((json) => setSyllabusesList(Array.isArray(json) ? json : json?.data || []))
      .catch(() => {})
      .finally(() => setTableLoading(false));
  };

  useEffect(() => {
    if (section === 'syllabuses') {
      loadSyllabuses();
    }
  }, [section]);

  const handleRefund = (p: any) => {
    if (!p.razorpay_payment_id) return;
    setModalState({
      open: true,
      title: 'Initiate Razorpay Refund',
      message: `Refund ₹${p.amount ?? 0} to ${p.customer_email || 'customer'} (Payment ID: ${p.razorpay_payment_id})?`,
      confirmLabel: 'Initiate Refund',
      variant: 'danger',
      showCancel: true,
      loading: false,
      onConfirm: async () => {
        setModalState((prev) => ({ ...prev, loading: true }));
        try {
          const res = await fetch('/api/admin/refund', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              purchaseId: p.id,
              paymentId: p.razorpay_payment_id,
              amount: p.amount,
            }),
          });
          const json = await res.json();
          if (res.ok) {
            setPurchases((prev) =>
              prev.map((item) =>
                item.id === p.id
                  ? { ...item, status: 'refunded', refund_id: json.refundId, refund_status: json.refundStatus }
                  : item
              )
            );
            closeModal();
          } else {
            setModalState({
              open: true,
              title: 'Refund Failed',
              message: json.error || 'Failed to initiate refund',
              confirmLabel: 'OK',
              variant: 'danger',
              showCancel: false,
              loading: false,
              onConfirm: closeModal,
            });
          }
        } catch {
          closeModal();
        }
      },
    });
  };

  const handleDeleteSyllabus = (id: string) => {
    setModalState({
      open: true,
      title: 'Delete Syllabus',
      message: 'Are you sure you want to delete this syllabus? This action cannot be undone.',
      confirmLabel: 'Delete',
      variant: 'danger',
      showCancel: true,
      loading: false,
      onConfirm: async () => {
        setModalState((prev) => ({ ...prev, loading: true }));
        try {
          const res = await fetch(`/api/syllabuses/${id}`, { method: 'DELETE' });
          if (res.ok) {
            closeModal();
            loadSyllabuses();
          } else {
            const j = await res.json().catch(() => ({}));
            setModalState({
              open: true,
              title: 'Delete Failed',
              message: j.error || 'Failed to delete syllabus.',
              confirmLabel: 'OK',
              variant: 'danger',
              showCancel: false,
              loading: false,
              onConfirm: closeModal,
            });
          }
        } catch {
          closeModal();
        }
      },
    });
  };

  useEffect(() => {
    if (section === 'syllabus-downloads') {
      setTableLoading(true);
      fetch('/api/syllabuses/downloads')
        .then((r) => r.json())
        .then((json) => setSyllabusDownloads(json?.data || []))
        .catch(() => {})
        .finally(() => setTableLoading(false));
    }
  }, [section]);

  const loadConfig = () => {
    setTableLoading(true);
    fetch('/api/admin/config')
      .then((r) => r.json())
      .then((json) => setConfigItems(json?.data || []))
      .catch(() => {})
      .finally(() => setTableLoading(false));
  };

  useEffect(() => {
    if (section === 'config') {
      loadConfig();
    }
  }, [section]);

  const handleAddConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configValue.trim()) return;
    const res = await fetch('/api/admin/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: configCategory, value: configValue.trim() }),
    });
    if (res.ok) {
      setConfigValue('');
      loadConfig();
    }
  };

  const handleDeleteConfig = async (id: string) => {
    const res = await fetch('/api/admin/config', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) loadConfig();
  };

  useEffect(() => {
    if (section === 'contacts') {
      setTableLoading(true);
      fetch('/api/contact')
        .then((r) => r.json())
        .then((json) => setContactsList(json?.data || []))
        .catch(() => {})
        .finally(() => setTableLoading(false));
    }
  }, [section]);

  useEffect(() => {
    if (section === 'notifications') {
      setTableLoading(true);
      fetch('/api/admin/notifications')
        .then((r) => r.json())
        .then((json) => setNotificationsList(json?.data || []))
        .catch(() => {})
        .finally(() => setTableLoading(false));
    }
  }, [section]);

  useEffect(() => {
    if (section === 'seo') {
      fetch('/api/admin/seo')
        .then((r) => r.json())
        .then((json) => setSeoRows(json?.data || []))
        .catch(() => {});
    }
  }, [section]);

  const handleDeleteNote = (id: string) => {
    setModalState({
      open: true,
      title: 'Delete Note',
      message: 'Are you sure you want to delete this note? This action cannot be undone.',
      confirmLabel: 'Delete',
      variant: 'danger',
      showCancel: true,
      loading: false,
      onConfirm: async () => {
        setModalState((prev) => ({ ...prev, loading: true }));
        try {
          const res = await fetch(`/api/notes/${id}`, {
            method: 'DELETE',
          });
          if (res.ok) {
            closeModal();
            loadNotes();
          } else {
            const j = await res.json().catch(() => ({}));
            setModalState({
              open: true,
              title: 'Delete Failed',
              message: j.error || 'Failed to delete note.',
              confirmLabel: 'OK',
              variant: 'danger',
              showCancel: false,
              loading: false,
              onConfirm: closeModal,
            });
          }
        } catch {
          closeModal();
        }
      },
    });
  };

  const handleSaveEditNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote) return;
    const res = await fetch(`/api/notes/${editingNote.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingNote),
    });
    if (res.ok) {
      setEditingNote(null);
      loadNotes();
    }
  };

  const [sendingMailId, setSendingMailId] = useState<string | null>(null);
  const [modalState, setModalState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    variant?: 'danger' | 'primary' | 'info';
    showCancel?: boolean;
    loading?: boolean;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const closeModal = () => setModalState((prev) => ({ ...prev, open: false, loading: false }));

  const handleSendPurchaseMail = (p: any) => {
    if (!p.customer_email) return;
    setModalState({
      open: true,
      title: 'Send PDF via Email',
      message: `Send "${p.notes?.title || 'Study Notes'}" to ${p.customer_email}?`,
      confirmLabel: 'Send Email',
      variant: 'info',
      showCancel: true,
      loading: false,
      onConfirm: async () => {
        setModalState((prev) => ({ ...prev, loading: true }));
        setSendingMailId(p.id);
        try {
          const res = await fetch('/api/admin/send-purchase-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: p.customer_email,
              studentName: p.customer_name,
              noteTitle: p.notes?.title || 'Study Notes',
              university: p.notes?.university,
              course: p.notes?.course,
              subject: p.notes?.subject,
              amount: p.amount,
              paymentId: p.razorpay_payment_id,
              orderId: p.razorpay_order_id,
              pdfUrl: p.download_url,
            }),
          });
          if (res.ok) {
            closeModal();
          } else {
            const json = await res.json();
            setModalState({
              open: true,
              title: 'Email Failed',
              message: json.error || 'Failed to send email',
              confirmLabel: 'OK',
              variant: 'danger',
              showCancel: false,
              loading: false,
              onConfirm: closeModal,
            });
          }
        } catch {
          setModalState({
            open: true,
            title: 'Email Failed',
            message: 'Failed to send email. Please try again.',
            confirmLabel: 'OK',
            variant: 'danger',
            showCancel: false,
            loading: false,
            onConfirm: closeModal,
          });
        } finally {
          setSendingMailId(null);
        }
      },
    });
  };

  const s = analytics?.summary || {};
  const c = analytics?.charts || {};

  const exportWaCsv = () => {
    const rows = waData?.clicks || [];
    if (!rows.length) return;
    const headers = ['id', 'created_at', 'page_url', 'phone_number', 'button_location', 'device_type', 'browser', 'os'];
    const csv = [
      headers.join(','),
      ...rows.map((r: any) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsapp-clicks-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSeoStatus('Saving...');
    const res = await fetch('/api/admin/seo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(seoForm),
    });
    if (res.ok) {
      setSeoStatus('Saved to Neon!');
      const updated = await fetch('/api/admin/seo').then((r) => r.json());
      setSeoRows(updated?.data || []);
    } else {
      setSeoStatus('Failed to save');
    }
  };

  useEffect(() => {
    if (section === 'settings') {
      setDriveStorageLoading(true);
      fetch('/api/admin/drive-storage')
        .then((res) => res.json())
        .then((json) => setDriveStorage(json))
        .catch(() => setDriveStorage({ error: 'Failed to load Google Drive storage' }))
        .finally(() => setDriveStorageLoading(false));
    }
  }, [section]);

  return (
    <AdminShell
      title={SECTION_TITLES[section] || 'Dashboard'}
      activeSection={section}
      onSelectSection={setSection}
      breadcrumbs={[{ label: 'Admin' }, { label: SECTION_TITLES[section] || 'Dashboard' }]}
    >
      {(section === 'dashboard' || section === 'analytics') && (
        <div className={ui.toolbar}>
          <div className={ui.filterGroup}>
            {(['today', '7d', '30d', '90d', 'all'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`${ui.filterBtn} ${range === r ? ui.filterBtnActive : ''}`}
              >
                {r === 'today' ? 'Today' : r === 'all' ? 'All' : r.toUpperCase()}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setSection('upload-notes')} className={ui.btnPrimary}>
              <CloudUpload fontSize="small" /> Upload Notes
            </button>
            <button type="button" onClick={() => setSection('upload-syllabus')} className={ui.btnSecondary}>
              Upload Syllabus
            </button>
          </div>
        </div>
      )}

      {section === 'dashboard' && (analyticsLoading ? <DashboardSkeleton /> : (
        <>
          <div className={ui.statsGrid}>
            <div className={ui.statCard}>
              <div className={ui.statTop}><span>Unique Visitors</span><span className={ui.statIcon}><People fontSize="small" /></span></div>
              <div className={ui.statValue}>{s.uniqueVisitors ?? 0}</div>
              <div className={ui.statSub}>Most visited: {s.mostVisitedPage || '/'}</div>
            </div>
            <div className={ui.statCard}>
              <div className={ui.statTop}><span>Total Page Views</span><span className={ui.statIcon}><Visibility fontSize="small" /></span></div>
              <div className={ui.statValue}>{s.totalPageViews ?? 0}</div>
              <div className={ui.statSub}>Tracked across public pages</div>
            </div>
            <div className={ui.statCard}>
              <div className={ui.statTop}><span>WhatsApp Clicks</span><span className={ui.statIcon}><WhatsApp fontSize="small" /></span></div>
              <div className={ui.statValue}>{s.whatsappClicks ?? 0}</div>
              <div className={ui.statSub}>Real-time click tracking</div>
            </div>
            <div className={ui.statCard}>
              <div className={ui.statTop}><span>Total Leads &amp; Orders</span><span className={ui.statIcon}><ContactMail fontSize="small" /></span></div>
              <div className={ui.statValue}>{s.totalLeads ?? 0}</div>
              <div className={ui.statSub}>{s.completedOrders ?? 0} orders · {s.syllabusLeads ?? 0} syllabus</div>
            </div>
            <div className={ui.statCard}>
              <div className={ui.statTop}><span>Conversion Rate</span><span className={ui.statIcon}><TrendingUp fontSize="small" /></span></div>
              <div className={ui.statValue}>{s.conversionRate ?? 0}%</div>
              <div className={ui.statSub}>Leads / Unique Visitors</div>
            </div>
            <div className={ui.statCard}>
              <div className={ui.statTop}><span>Completed Revenue</span><span className={ui.statIcon}><CurrencyRupee fontSize="small" /></span></div>
              <div className={ui.statValue}>₹{s.totalRevenue ?? 0}</div>
              <div className={ui.statSub}>Razorpay verified</div>
            </div>
          </div>

          <div className={ui.chartsGrid}>
            <div className={ui.card}>
              <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Website Traffic Overview</h2></div>
              <div className={ui.chartBox}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={c.dailyTraffic || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="views" stroke="#1E3A5F" strokeWidth={2} name="Page Views" />
                    <Line type="monotone" dataKey="visitors" stroke="#2A9D8F" strokeWidth={2} name="Visitors" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={ui.card}>
              <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Daily Visitors (Area)</h2></div>
              <div className={ui.chartBox}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={c.dailyTraffic || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Area type="monotone" dataKey="visitors" stroke="#2A9D8F" fill="rgba(42,157,143,0.2)" name="Visitors" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={ui.card}>
              <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Orders &amp; Revenue Trend</h2></div>
              <div className={ui.chartBox}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={c.dailyOrders || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="orders" fill="#1E3A5F" radius={[6, 6, 0, 0]} name="Orders" />
                    <Bar dataKey="revenue" fill="#F4A261" radius={[6, 6, 0, 0]} name="Revenue (₹)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={ui.card}>
              <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Device Distribution</h2></div>
              <div className={ui.chartBox}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={c.deviceDist || []} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                      {(c.deviceDist || []).map((_: any, i: number) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      ))}

      {section === 'analytics' && (analyticsLoading ? <DashboardSkeleton /> : (
        <div className={ui.chartsGrid}>
          <div className={ui.card}>
            <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Traffic Sources</h2></div>
            <div className={ui.chartBox}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={c.trafficSources || []} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>
                    {(c.trafficSources || []).map((_: any, i: number) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={ui.card}>
            <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Monthly Syllabus Leads</h2></div>
            <div className={ui.chartBox}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={c.monthlyLeads || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="leads" fill="#F4A261" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className={ui.card}>
            <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Top Performing Pages</h2></div>
            <div className={ui.chartBox}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={c.topPages || []} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" fontSize={12} />
                  <YAxis dataKey="page" type="category" width={140} fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="views" fill="#1E3A5F" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ))}

      {section === 'visitors' && (analyticsLoading ? <DashboardSkeleton /> : (
        <>
          <div className={ui.statsGrid}>
            <div className={ui.statCard}>
              <div className={ui.statTop}><span>Unique Visitors (30d)</span></div>
              <div className={ui.statValue}>{s.uniqueVisitors ?? 0}</div>
            </div>
            <div className={ui.statCard}>
              <div className={ui.statTop}><span>Total Page Views (30d)</span></div>
              <div className={ui.statValue}>{s.totalPageViews ?? 0}</div>
            </div>
          </div>
          <div className={ui.card}>
            <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Top Visited Pages</h2></div>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <thead><tr><th>Page URL</th><th>Views</th></tr></thead>
                <tbody>
                  {(c.topPages || []).map((p: any) => (
                    <tr key={p.page}><td>{p.page}</td><td><span className={ui.badge}>{p.views}</span></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ))}

      {section === 'whatsapp-clicks' && (
        <>
          <div className={ui.toolbar}>
            <div className={ui.filterGroup}>
              {(['today', '7d', 'all'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => { setWaRange(r); setWaPage(1); }}
                  className={`${ui.filterBtn} ${waRange === r ? ui.filterBtnActive : ''}`}
                >
                  {r === 'today' ? '1 Day' : r === '7d' ? '7 Days' : 'All'}
                </button>
              ))}
            </div>
          </div>
          <div className={ui.statsGrid}>
            <div className={ui.statCard}><div className={ui.statTop}><span>Total WhatsApp Clicks</span></div><div className={ui.statValue}>{waData?.summary?.total_clicks ?? 0}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Clicks Today</span></div><div className={ui.statValue}>{waData?.summary?.clicks_today ?? 0}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Clicks This Month</span></div><div className={ui.statValue}>{waData?.summary?.clicks_month ?? 0}</div></div>
          </div>
          <div className={ui.card}>
            <div className={ui.cardHeader}>
              <h2 className={ui.cardTitle}>Recent WhatsApp Clicks ({waData?.pagination?.total ?? 0})</h2>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', border: '1px solid var(--neutral-300)', borderRadius: '10px', padding: '0 0.65rem' }}>
                  <Search fontSize="small" />
                  <input type="search" value={waSearch} onChange={(e) => { setWaSearch(e.target.value); setWaPage(1); }} placeholder="Search..." style={{ border: 'none', outline: 'none', padding: '0.45rem 0', fontSize: '0.85rem' }} />
                </div>
                <button type="button" onClick={exportWaCsv} className={ui.btnSecondary}><Download fontSize="small" /> Export CSV</button>
              </div>
            </div>
            {tableLoading ? (
              <TableSkeleton rows={6} cols={5} />
            ) : (
              <div className={ui.tableWrap}>
                <table className={ui.table}>
                  <thead><tr><th>Time</th><th>Page URL</th><th>Location</th><th>Device</th><th>Browser / OS</th></tr></thead>
                  <tbody>
                    {(waData?.clicks || []).map((w: any) => (
                      <tr key={w.id}>
                        <td>{new Date(w.created_at).toLocaleString()}</td>
                        <td>{w.page_url}</td>
                        <td><span className={ui.badge}>{w.button_location || 'floating_button'}</span></td>
                        <td>{w.device_type}</td>
                        <td>{w.browser} · {w.os}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {section === 'notes' && (
        <>
          <div className={ui.statsGrid}>
            <div className={ui.statCard}><div className={ui.statTop}><span>Total Notes</span></div><div className={ui.statValue}>{notesList.length}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Universities</span></div><div className={ui.statValue}>{new Set(notesList.map((n) => n.university).filter(Boolean)).size}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Subjects</span></div><div className={ui.statValue}>{new Set(notesList.map((n) => n.subject).filter(Boolean)).size}</div></div>
          </div>
          <div className={ui.card}>
          <div className={ui.cardHeader}>
            <h2 className={ui.cardTitle}>All Study Notes ({notesList.length})</h2>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <input className={ui.input} style={{ width: '190px' }} type="search" value={notesSearch} onChange={(e) => { setNotesSearch(e.target.value); setNotesPage(1); }} placeholder="Search notes..." />
              <select className={ui.select} style={{ width: 'auto' }} value={notesUniFilter} onChange={(e) => { setNotesUniFilter(e.target.value); setNotesPage(1); }}>
                <option value="">All Universities</option>
                {Array.from(new Set(notesList.map((n) => n.university).filter(Boolean))).map((u) => (<option key={u} value={u}>{u}</option>))}
              </select>
              <select className={ui.select} style={{ width: 'auto' }} value={notesSort} onChange={(e) => setNotesSort(e.target.value as any)}>
                <option value="newest">Sort: Newest</option>
                <option value="title">Sort: Title A–Z</option>
                <option value="downloads">Sort: Most Purchases</option>
                <option value="price">Sort: Highest Price</option>
              </select>
              <button type="button" onClick={() => setSection('upload-notes')} className={ui.btnPrimary}>
                <CloudUpload fontSize="small" /> Upload Notes
              </button>
            </div>
          </div>

          {tableLoading ? (
            <TableSkeleton rows={8} cols={6} />
          ) : (
            <>
              <div className={ui.tableWrap}>
                <table className={ui.table}>
                  <thead><tr><th>Title</th><th>University</th><th>Course</th><th>Subject</th><th>Price</th><th>Purchases</th><th>Actions</th></tr></thead>
                  <tbody>
                    {(() => {
                      const q = notesSearch.trim().toLowerCase();
                      const filtered = notesList
                        .filter((n) => {
                          const matchUni = !notesUniFilter || n.university === notesUniFilter;
                          const matchQ = !q || [n.title, n.subject, n.course, n.university].filter(Boolean).some((f) => String(f).toLowerCase().includes(q));
                          return matchUni && matchQ;
                        })
                        .sort((a, b) => {
                          if (notesSort === 'title') return String(a.title || '').localeCompare(String(b.title || ''));
                          if (notesSort === 'downloads') return (b.download_count ?? 0) - (a.download_count ?? 0);
                          if (notesSort === 'price') return Number(b.discounted_price ?? b.price ?? 0) - Number(a.discounted_price ?? a.price ?? 0);
                          return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
                        });
                      return (notesPageSize <= 0 ? filtered : filtered.slice((notesPage - 1) * notesPageSize, notesPage * notesPageSize));
                    })().map((n) => (
                      <tr key={n.id}>
                        <td>{n.title}</td>
                        <td>{n.university}</td>
                        <td>{n.course}</td>
                        <td>{n.subject}</td>
                        <td>₹{n.discounted_price ?? n.price ?? 0}</td>
                        <td><span className={ui.badge}>{n.download_count ?? 0}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            {n.download_url && (
                              <a href={n.download_url} target="_blank" rel="noreferrer" className={ui.btnSecondary} style={{ padding: '0.3rem 0.55rem' }} title="Download PDF">
                                <Download fontSize="small" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNote({ ...n });
                                setSection('upload-notes');
                              }}
                              className={ui.btnSecondary}
                              style={{ padding: '0.3rem 0.55rem' }}
                              title="Edit Note"
                            >
                              <Edit fontSize="small" />
                            </button>
                            <button type="button" onClick={() => handleDeleteNote(n.id)} className={ui.btnSecondary} style={{ padding: '0.3rem 0.55rem', color: 'var(--error)' }} title="Delete Note">
                              <Delete fontSize="small" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={notesPage} pageSize={notesPageSize} total={notesList.length} onPageChange={setNotesPage} onPageSizeChange={setNotesPageSize} />
            </>
          )}
          </div>
        </>
      )}

      {section === 'upload-notes' && (
        <div className={ui.card}>
          {editingNote ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 className={ui.cardTitle}>Edit Note &amp; Replace PDF</h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingNote(null);
                    setSection('notes');
                  }}
                  className={ui.btnSecondary}
                >
                  ← Back to Notes
                </button>
              </div>
              <EditNotesForm
                noteId={editingNote.id}
                onSuccess={() => {
                  setEditingNote(null);
                  setSection('notes');
                  loadNotes();
                }}
              />
            </div>
          ) : (
            <UploadNotesForm />
          )}
        </div>
      )}

      {section === 'syllabuses' && (() => {
        const sq = syllabusSearch.trim().toLowerCase();
        const filteredSyllabuses = syllabusesList
          .filter((sy) => {
            const matchUni = !syllabusUniFilter || sy.university === syllabusUniFilter;
            const matchQ = !sq || [sy.title, sy.university, sy.course, sy.branch, sy.semester].filter(Boolean).some((f) => String(f).toLowerCase().includes(sq));
            return matchUni && matchQ;
          })
          .sort((a, b) => {
            if (syllabusSort === 'title') return String(a.title || '').localeCompare(String(b.title || ''));
            if (syllabusSort === 'downloads') return (b.download_count ?? 0) - (a.download_count ?? 0);
            return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
          });
        const uniqueSyUnis = Array.from(new Set(syllabusesList.map((s) => s.university).filter(Boolean)));
        const pagedSyllabuses = syllabusesPageSize <= 0 ? filteredSyllabuses : filteredSyllabuses.slice((syllabusesPage - 1) * syllabusesPageSize, syllabusesPage * syllabusesPageSize);

        return (
          <>
            <div className={ui.statsGrid}>
              <div className={ui.statCard}><div className={ui.statTop}><span>Total Syllabuses</span></div><div className={ui.statValue}>{syllabusesList.length}</div></div>
              <div className={ui.statCard}><div className={ui.statTop}><span>Universities</span></div><div className={ui.statValue}>{uniqueSyUnis.length}</div></div>
              <div className={ui.statCard}><div className={ui.statTop}><span>Branches</span></div><div className={ui.statValue}>{new Set(syllabusesList.map((s) => s.branch).filter(Boolean)).size}</div></div>
            </div>
            <div className={ui.card}>
              <div className={ui.cardHeader}>
                <h2 className={ui.cardTitle}>All Syllabuses ({filteredSyllabuses.length})</h2>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input className={ui.input} style={{ width: '190px' }} type="search" value={syllabusSearch} onChange={(e) => { setSyllabusSearch(e.target.value); setSyllabusesPage(1); }} placeholder="Search syllabuses..." />
                  <select className={ui.select} style={{ width: 'auto' }} value={syllabusUniFilter} onChange={(e) => { setSyllabusUniFilter(e.target.value); setSyllabusesPage(1); }}>
                    <option value="">All Universities</option>
                    {uniqueSyUnis.map((u) => (<option key={u} value={u}>{u}</option>))}
                  </select>
                  <select className={ui.select} style={{ width: 'auto' }} value={syllabusSort} onChange={(e) => setSyllabusSort(e.target.value as any)}>
                    <option value="newest">Sort: Newest</option>
                    <option value="title">Sort: Title A–Z</option>
                    <option value="downloads">Sort: Most Downloads</option>
                  </select>
                  <button type="button" onClick={() => setSection('upload-syllabus')} className={ui.btnPrimary}>
                    <CloudUpload fontSize="small" /> Upload Syllabus
                  </button>
                </div>
              </div>
              {tableLoading ? (
                <TableSkeleton rows={6} cols={8} />
              ) : (
                <>
                  <div className={ui.tableWrap}>
                    <table className={ui.table}>
                      <thead><tr><th>Title</th><th>University</th><th>Course</th><th>Branch</th><th>Semester</th><th>Size</th><th>Downloads</th><th>Actions</th></tr></thead>
                      <tbody>
                        {pagedSyllabuses.map((sy) => (
                          <tr key={sy.id}>
                            <td>{sy.title}</td>
                            <td>{sy.university}</td>
                            <td>{sy.course}</td>
                            <td>{sy.branch}</td>
                            <td>{sy.semester}</td>
                            <td>{Number(sy.file_size_mb || 0).toFixed(2)} MB</td>
                            <td><span className={ui.badge}>{sy.download_count ?? 0}</span></td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.35rem' }}>
                                {sy.download_url && (
                                  <a href={sy.download_url} target="_blank" rel="noreferrer" className={ui.btnSecondary} style={{ padding: '0.3rem 0.55rem' }} title="Download PDF">
                                    <Download fontSize="small" />
                                  </a>
                                )}
                                <button type="button" onClick={() => handleDeleteSyllabus(sy.id)} className={ui.btnSecondary} style={{ padding: '0.3rem 0.55rem', color: 'var(--error)' }} title="Delete Syllabus">
                                  <Delete fontSize="small" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination page={syllabusesPage} pageSize={syllabusesPageSize} total={filteredSyllabuses.length} onPageChange={setSyllabusesPage} onPageSizeChange={setSyllabusesPageSize} />
                </>
              )}
            </div>
          </>
        );
      })()}

      {section === 'upload-syllabus' && (
        <div className={ui.card}>
          <UploadSyllabusForm />
        </div>
      )}

      {(section === 'leads' || section === 'sales') && (
        <>
          <div className={ui.statsGrid}>
            <div className={ui.statCard}><div className={ui.statTop}><span>Total Orders</span></div><div className={ui.statValue}>{purchases.length}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Completed</span></div><div className={ui.statValue}>{purchases.filter((p) => p.status === 'completed').length}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Total Revenue</span></div><div className={ui.statValue}>₹{purchases.filter((p) => p.status === 'completed').reduce((acc, p) => acc + Number(p.amount || 0), 0)}</div></div>
          </div>
          <div className={ui.card}>
            <div className={ui.cardHeader}>
              <h2 className={ui.cardTitle}>Student Orders &amp; Enquiries ({purchases.length})</h2>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input className={ui.input} style={{ width: '190px' }} type="search" value={salesSearch} onChange={(e) => { setSalesSearch(e.target.value); setLeadsPage(1); }} placeholder="Search student, email..." />
                <select className={ui.select} style={{ width: 'auto' }} value={salesStatusFilter} onChange={(e) => { setSalesStatusFilter(e.target.value); setLeadsPage(1); }}>
                  <option value="">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
            {tableLoading ? (
              <TableSkeleton rows={6} cols={6} />
            ) : (
              <>
                <div className={ui.tableWrap}>
                  <table className={ui.table}>
                    <thead><tr><th>Student</th><th>Email</th><th>Notes</th><th>Amount</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                    <tbody>
                      {(leadsPageSize <= 0 ? purchases : purchases.slice((leadsPage - 1) * leadsPageSize, leadsPage * leadsPageSize)).map((p) => (
                        <tr key={p.id}>
                          <td>{p.customer_name || 'Student'}</td>
                          <td>{p.customer_email || '-'}</td>
                          <td>{p.notes?.title || '-'}</td>
                          <td>₹{p.amount ?? 0}</td>
                          <td><span className={ui.badge}>{p.status}</span></td>
                          <td>{new Date(p.created_at).toLocaleDateString()}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.35rem' }}>
                              {p.download_url && (
                                <a href={p.download_url} target="_blank" rel="noreferrer" className={ui.btnSecondary} style={{ padding: '0.3rem 0.55rem' }} title="Download PDF">
                                  <Download fontSize="small" />
                                </a>
                              )}
                              {p.customer_email && (
                                <button
                                  type="button"
                                  disabled={sendingMailId === p.id}
                                  onClick={() => handleSendPurchaseMail(p)}
                                  className={ui.btnSecondary}
                                  style={{ padding: '0.3rem 0.55rem' }}
                                  title="Send PDF via Email"
                                >
                                  <Mail fontSize="small" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination page={leadsPage} pageSize={leadsPageSize} total={purchases.length} onPageChange={setLeadsPage} onPageSizeChange={setLeadsPageSize} />
              </>
            )}
          </div>
        </>
      )}

      {section === 'transactions' && (
        <>
          <div className={ui.statsGrid}>
            <div className={ui.statCard}><div className={ui.statTop}><span>Total Transactions</span></div><div className={ui.statValue}>{purchases.length}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Completed</span></div><div className={ui.statValue}>{purchases.filter((p) => p.status === 'completed').length}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Refunded</span></div><div className={ui.statValue}>{purchases.filter((p) => p.status === 'refunded' || p.refund_status).length}</div></div>
          </div>
          <div className={ui.card}>
            <div className={ui.cardHeader}>
              <h2 className={ui.cardTitle}>All Transactions ({purchases.length})</h2>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <input className={ui.input} style={{ width: '200px' }} type="search" value={salesSearch} onChange={(e) => { setSalesSearch(e.target.value); setLeadsPage(1); }} placeholder="Search email, tx id..." />
                <select className={ui.select} style={{ width: 'auto' }} value={salesStatusFilter} onChange={(e) => { setSalesStatusFilter(e.target.value); setLeadsPage(1); }}>
                  <option value="">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
            {tableLoading ? (
              <TableSkeleton rows={6} cols={7} />
            ) : (
              <>
                <div className={ui.tableWrap}>
                  <table className={ui.table}>
                    <thead><tr><th>Student</th><th>Email</th><th>Transaction ID</th><th>Amount</th><th>Status</th><th>Refund Status</th><th>Action</th></tr></thead>
                    <tbody>
                      {(leadsPageSize <= 0 ? purchases : purchases.slice((leadsPage - 1) * leadsPageSize, leadsPage * leadsPageSize)).map((p) => (
                        <tr key={p.id}>
                          <td>{p.customer_name || 'Student'}</td>
                          <td>{p.customer_email || '-'}</td>
                          <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{p.razorpay_payment_id || p.razorpay_order_id || '-'}</td>
                          <td>₹{p.amount ?? 0}</td>
                          <td><span className={ui.badge}>{p.status}</span></td>
                          <td>
                            {p.refund_status ? (
                              <span className={ui.badge}>
                                {p.refund_status === 'processed'
                                  ? 'completed'
                                  : p.refund_status === 'pending'
                                    ? 'processing'
                                    : p.refund_status}
                              </span>
                            ) : (
                              '-'
                            )}
                          </td>
                          <td>
                            {p.razorpay_payment_id && p.status !== 'refunded' && !p.refund_status ? (
                              <button
                                type="button"
                                onClick={() => handleRefund(p)}
                                className={ui.btnSecondary}
                                style={{ padding: '0.3rem 0.65rem', color: 'var(--error)' }}
                              >
                                Refund
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination page={leadsPage} pageSize={leadsPageSize} total={purchases.length} onPageChange={setLeadsPage} onPageSizeChange={setLeadsPageSize} />
              </>
            )}
          </div>
        </>
      )}

      {section === 'syllabus-downloads' && (
        <>
          <div className={ui.statsGrid}>
            <div className={ui.statCard}><div className={ui.statTop}><span>Total Syllabus Downloads</span></div><div className={ui.statValue}>{syllabusDownloads.length}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Unique Students</span></div><div className={ui.statValue}>{new Set(syllabusDownloads.map((d) => d.student_email).filter(Boolean)).size}</div></div>
            <div className={ui.statCard}><div className={ui.statTop}><span>Syllabuses</span></div><div className={ui.statValue}>{new Set(syllabusDownloads.map((d) => d.syllabuses?.title).filter(Boolean)).size}</div></div>
          </div>
          <div className={ui.card}>
            <div className={ui.cardHeader}>
              <h2 className={ui.cardTitle}>Syllabus Downloads ({syllabusDownloads.length})</h2>
              <input className={ui.input} style={{ width: '210px' }} type="search" value={downloadsSearch} onChange={(e) => { setDownloadsSearch(e.target.value); setDownloadsPage(1); }} placeholder="Search student, email..." />
            </div>
            {tableLoading ? (
              <TableSkeleton rows={6} cols={6} />
            ) : (
              <>
                <div className={ui.tableWrap}>
                  <table className={ui.table}>
                    <thead><tr><th>Student</th><th>Email</th><th>Syllabus</th><th>University / Branch</th><th>Date</th><th>Actions</th></tr></thead>
                    <tbody>
                      {(downloadsPageSize <= 0 ? syllabusDownloads : syllabusDownloads.slice((downloadsPage - 1) * downloadsPageSize, downloadsPage * downloadsPageSize)).map((d) => (
                        <tr key={d.id}>
                          <td>{d.student_name || 'Student'}</td>
                          <td>{d.student_email || '-'}</td>
                          <td>{d.syllabuses?.title || '-'}</td>
                          <td><span className={ui.badge}>{[d.syllabuses?.university, d.syllabuses?.branch, d.syllabuses?.semester].filter(Boolean).join(' · ') || '-'}</span></td>
                          <td>{new Date(d.created_at).toLocaleDateString()}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.35rem' }}>
                              {d.student_email && (
                                <button
                                  type="button"
                                  disabled={sendingMailId === d.id}
                                  onClick={() => handleSendPurchaseMail({
                                    id: d.id,
                                    customer_email: d.student_email,
                                    customer_name: d.student_name,
                                    notes: { title: d.syllabuses?.title || 'University Syllabus', university: d.syllabuses?.university, course: d.syllabuses?.course },
                                    amount: 0,
                                  })}
                                  className={ui.btnSecondary}
                                  style={{ padding: '0.3rem 0.55rem' }}
                                  title="Send Syllabus via Email"
                                >
                                  <Mail fontSize="small" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination page={downloadsPage} pageSize={downloadsPageSize} total={syllabusDownloads.length} onPageChange={setDownloadsPage} onPageSizeChange={setDownloadsPageSize} />
              </>
            )}
          </div>
        </>
      )}

      {section === 'bulk-email' && (() => {
        const uniqueUsersMap = new Map<string, { email: string; name: string; orders: number }>();
        for (const p of purchases) {
          const em = (p.customer_email || '').trim().toLowerCase();
          if (!em || !em.includes('@')) continue;
          const existing = uniqueUsersMap.get(em);
          if (existing) {
            existing.orders += 1;
          } else {
            uniqueUsersMap.set(em, { email: em, name: p.customer_name || 'Student', orders: 1 });
          }
        }
        const uniqueUsers = Array.from(uniqueUsersMap.values());
        const allSelected = uniqueUsers.length > 0 && selectedEmails.length === uniqueUsers.length;

        const toggleAll = () => {
          setSelectedEmails(allSelected ? [] : uniqueUsers.map((u) => u.email));
        };

        const toggleOne = (em: string) => {
          setSelectedEmails((prev) =>
            prev.includes(em) ? prev.filter((x) => x !== em) : [...prev, em]
          );
        };

        const handleSendBulk = (e: React.FormEvent) => {
          e.preventDefault();
          if (selectedEmails.length === 0) return;
          setModalState({
            open: true,
            title: 'Send Custom Email',
            message: `Send "${customSubject}" to ${selectedEmails.length} selected user(s)?`,
            confirmLabel: 'Send Emails',
            variant: 'info',
            showCancel: true,
            loading: false,
            onConfirm: async () => {
              setModalState((prev) => ({ ...prev, loading: true }));
              try {
                const res = await fetch('/api/admin/bulk-email', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    recipients: selectedEmails,
                    subject: customSubject,
                    message: customMessage,
                  }),
                });
                if (res.ok) {
                  setCustomSubject('');
                  setCustomMessage('');
                  setSelectedEmails([]);
                  closeModal();
                } else {
                  const j = await res.json();
                  setModalState({
                    open: true,
                    title: 'Error',
                    message: j.error || 'Failed to send emails',
                    confirmLabel: 'OK',
                    variant: 'danger',
                    showCancel: false,
                    loading: false,
                    onConfirm: closeModal,
                  });
                }
              } catch {
                closeModal();
              }
            },
          });
        };

        return (
          <>
            <div className={ui.statsGrid}>
              <div className={ui.statCard}><div className={ui.statTop}><span>Unique Purchase Users</span></div><div className={ui.statValue}>{uniqueUsers.length}</div></div>
              <div className={ui.statCard}><div className={ui.statTop}><span>Selected Recipients</span></div><div className={ui.statValue}>{selectedEmails.length}</div></div>
            </div>

            <div className={ui.card}>
              <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Compose Custom Email</h2></div>
              <form onSubmit={handleSendBulk} style={{ display: 'grid', gap: '0.75rem' }}>
                <input
                  className={ui.input}
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="Email Subject"
                  required
                />
                <textarea
                  className={ui.textarea}
                  rows={4}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Write your custom message for selected students..."
                  required
                />
                <div>
                  <button type="submit" disabled={selectedEmails.length === 0} className={ui.btnPrimary}>
                    <Mail fontSize="small" /> Send to {selectedEmails.length} Selected
                  </button>
                </div>
              </form>
            </div>

            <div className={ui.card}>
              <div className={ui.cardHeader}>
                <h2 className={ui.cardTitle}>Select Purchase Users ({uniqueUsers.length})</h2>
                <button type="button" onClick={toggleAll} className={ui.btnSecondary}>
                  {allSelected ? 'Deselect All' : 'Select All'}
                </button>
              </div>
              {tableLoading ? (
                <TableSkeleton rows={6} cols={4} />
              ) : (
                <div className={ui.tableWrap}>
                  <table className={ui.table}>
                    <thead><tr><th>Select</th><th>Student</th><th>Email</th><th>Orders</th></tr></thead>
                    <tbody>
                      {uniqueUsers.map((u) => (
                        <tr key={u.email}>
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedEmails.includes(u.email)}
                              onChange={() => toggleOne(u.email)}
                            />
                          </td>
                          <td>{u.name}</td>
                          <td>{u.email}</td>
                          <td><span className={ui.badge}>{u.orders}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        );
      })()}

      {section === 'contacts' && (() => {
        const cq = contactsSearch.trim().toLowerCase();
        const filteredContacts = contactsList.filter(
          (c) =>
            !cq ||
            [c.name, c.email, c.phone, c.message]
              .filter(Boolean)
              .some((f) => String(f).toLowerCase().includes(cq))
        );
        const pagedContacts =
          contactsPageSize <= 0
            ? filteredContacts
            : filteredContacts.slice((contactsPage - 1) * contactsPageSize, contactsPage * contactsPageSize);

        return (
          <>
            <div className={ui.statsGrid}>
              <div className={ui.statCard}><div className={ui.statTop}><span>Total Messages</span></div><div className={ui.statValue}>{contactsList.length}</div></div>
              <div className={ui.statCard}><div className={ui.statTop}><span>Unique Senders</span></div><div className={ui.statValue}>{new Set(contactsList.map((c) => c.email).filter(Boolean)).size}</div></div>
            </div>
            <div className={ui.card}>
              <div className={ui.cardHeader}>
                <h2 className={ui.cardTitle}>Contact Messages ({filteredContacts.length})</h2>
                <input
                  className={ui.input}
                  style={{ width: '220px' }}
                  type="search"
                  value={contactsSearch}
                  onChange={(e) => { setContactsSearch(e.target.value); setContactsPage(1); }}
                  placeholder="Search name, email, phone..."
                />
              </div>
              {tableLoading ? (
                <TableSkeleton rows={6} cols={6} />
              ) : (
                <>
                  <div className={ui.tableWrap}>
                    <table className={ui.table}>
                      <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Message</th><th>Date</th><th>Actions</th></tr></thead>
                      <tbody>
                        {pagedContacts.map((c) => {
                          const cleanPhone = String(c.phone || '').replace(/[^0-9+]/g, '');
                          const waPhone = cleanPhone.replace(/^\+/, '');
                          return (
                            <tr key={c.id}>
                              <td style={{ fontWeight: 600 }}>{c.name}</td>
                              <td>{c.email}</td>
                              <td>{c.phone}</td>
                              <td style={{ maxWidth: '280px' }}>{c.message}</td>
                              <td>{new Date(c.created_at).toLocaleDateString()}</td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.35rem' }}>
                                  {waPhone && (
                                    <a
                                      href={`https://wa.me/${waPhone}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className={ui.btnSecondary}
                                      style={{ padding: '0.3rem 0.55rem', color: 'var(--tertiary)' }}
                                      title="WhatsApp"
                                    >
                                      <WhatsApp fontSize="small" />
                                    </a>
                                  )}
                                  {cleanPhone && (
                                    <a
                                      href={`tel:${cleanPhone}`}
                                      className={ui.btnSecondary}
                                      style={{ padding: '0.3rem 0.55rem' }}
                                      title="Call"
                                    >
                                      <Call fontSize="small" />
                                    </a>
                                  )}
                                  {c.email && (
                                    <a
                                      href={`mailto:${c.email}`}
                                      className={ui.btnSecondary}
                                      style={{ padding: '0.3rem 0.55rem' }}
                                      title="Email"
                                    >
                                      <Mail fontSize="small" />
                                    </a>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <Pagination page={contactsPage} pageSize={contactsPageSize} total={filteredContacts.length} onPageChange={setContactsPage} onPageSizeChange={setContactsPageSize} />
                </>
              )}
            </div>
          </>
        );
      })()}

      {section === 'notifications' && (() => {
        const filteredNotifs = notificationsList.filter(
          (n) => notifFilter === 'all' || n.type === notifFilter
        );
        return (
          <>
            <div className={ui.statsGrid}>
              <div className={ui.statCard}><div className={ui.statTop}><span>Total Notifications</span></div><div className={ui.statValue}>{notificationsList.length}</div></div>
              <div className={ui.statCard}><div className={ui.statTop}><span>Note Purchases</span></div><div className={ui.statValue}>{notificationsList.filter((n) => n.type === 'purchase').length}</div></div>
              <div className={ui.statCard}><div className={ui.statTop}><span>WhatsApp Clicks</span></div><div className={ui.statValue}>{notificationsList.filter((n) => n.type === 'whatsapp').length}</div></div>
              <div className={ui.statCard}><div className={ui.statTop}><span>Syllabus Downloads</span></div><div className={ui.statValue}>{notificationsList.filter((n) => n.type === 'syllabus').length}</div></div>
              <div className={ui.statCard}><div className={ui.statTop}><span>Contact Messages</span></div><div className={ui.statValue}>{notificationsList.filter((n) => n.type === 'contact').length}</div></div>
            </div>

            <div className={ui.card}>
              <div className={ui.cardHeader}>
                <h2 className={ui.cardTitle}>Recent Activity Notifications ({filteredNotifs.length})</h2>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        localStorage.setItem('nh_notif_last_seen', new Date().toISOString());
                        window.dispatchEvent(new Event('nh_notif_read'));
                      }
                    }}
                    className={ui.btnSecondary}
                  >
                    Mark All as Read
                  </button>
                  <div className={ui.filterGroup}>
                    {(['all', 'purchase', 'whatsapp', 'syllabus', 'contact'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => { setNotifFilter(t); setNotifPage(1); }}
                        className={`${ui.filterBtn} ${notifFilter === t ? ui.filterBtnActive : ''}`}
                      >
                        {t === 'all' ? 'All' : t === 'purchase' ? 'Purchases' : t === 'whatsapp' ? 'WhatsApp' : t === 'syllabus' ? 'Syllabuses' : 'Contacts'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

                           {tableLoading ? (
               
               
                <TableSkeleton rows={6} cols={3} />
              ) : (
                <>
                  <div className={ui.tableWrap}>
                    <table className={ui.table}>
                      <thead><tr><th>Type</th><th>Event</th><th>Details</th><th>Time</th></tr></thead>
                      <tbody>
                        {(notifPageSize <= 0 ? filteredNotifs : filteredNotifs.slice((notifPage - 1) * notifPageSize, notifPage * notifPageSize)).map((n) => (
                          <tr key={n.id}>
                            <td><span className={ui.badge}>{n.type}</span></td>
                            <td style={{ fontWeight: 600 }}>{n.title}</td>
                            <td>{n.subtitle}</td>
                            <td>{new Date(n.created_at).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Pagination page={notifPage} pageSize={notifPageSize} total={filteredNotifs.length} onPageChange={setNotifPage} onPageSizeChange={setNotifPageSize} />
                </>
              )}
            </div>
          </>
        );
      })()}

      {section === 'config' && (() => {
        const filteredConfig = configItems.filter((c) => c.category === configCategory);
        const catLabels: Record<string, string> = {
          university: 'University Name',
          course: 'Course',
          branch: 'Branch',
          semester: 'Semester',
          subject: 'Subject',
          chapter: 'Chapter Number',
        };
        return (
          <>
            <div className={ui.statsGrid}>
              <div className={ui.statCard}><div className={ui.statTop}><span>Total Config Options</span></div><div className={ui.statValue}>{configItems.length}</div></div>
              <div className={ui.statCard}><div className={ui.statTop}><span>{catLabels[configCategory]} Options</span></div><div className={ui.statValue}>{filteredConfig.length}</div></div>
            </div>

            <div className={ui.card}>
              <div className={ui.cardHeader}>
                <h2 className={ui.cardTitle}>Manage Dropdown Options</h2>
                <div className={ui.filterGroup}>
                  {(['university', 'course', 'branch', 'semester', 'subject', 'chapter'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setConfigCategory(cat)}
                      className={`${ui.filterBtn} ${configCategory === cat ? ui.filterBtnActive : ''}`}
                    >
                      {catLabels[cat]}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAddConfig} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <input
                  className={ui.input}
                  style={{ flex: 1, minWidth: '220px' }}
                  value={configValue}
                  onChange={(e) => setConfigValue(e.target.value)}
                  placeholder={`Add new ${catLabels[configCategory]}...`}
                  required
                />
                <button type="submit" className={ui.btnPrimary}>
                  + Add {catLabels[configCategory]}
                </button>
              </form>

              {tableLoading ? (
                <TableSkeleton rows={5} cols={3} />
              ) : (
                <div className={ui.tableWrap}>
                  <table className={ui.table}>
                    <thead><tr><th>Category</th><th>Value</th><th>Action</th></tr></thead>
                    <tbody>
                      {filteredConfig.map((item) => (
                        <tr key={item.id}>
                          <td><span className={ui.badge}>{catLabels[item.category] || item.category}</span></td>
                          <td style={{ fontWeight: 600 }}>{item.value}</td>
                          <td>
                            <button
                              type="button"
                              onClick={() => handleDeleteConfig(item.id)}
                              className={ui.btnSecondary}
                              style={{ padding: '0.3rem 0.55rem', color: 'var(--error)' }}
                              title="Delete"
                            >
                              <Delete fontSize="small" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        );
      })()}

      {section === 'seo' && (
        <div className={ui.card}>
          <div className={ui.cardHeader}>
            <h2 className={ui.cardTitle}>Manage Page SEO, Open Graph &amp; Robots</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <a href="/sitemap.xml" target="_blank" rel="noreferrer" className={ui.btnSecondary}>Sitemap.xml</a>
              <a href="/llms.txt" target="_blank" rel="noreferrer" className={ui.btnSecondary}>LLMs.txt</a>
              <a href="/llms-full.txt" target="_blank" rel="noreferrer" className={ui.btnSecondary}>LLMs Full</a>
            </div>
          </div>
          <form onSubmit={handleSaveSeo} style={{ display: 'grid', gap: '0.85rem', width: '100%' }}>
            <input className={ui.input} value={seoForm.page_path} onChange={(e) => setSeoForm({ ...seoForm, page_path: e.target.value })} placeholder="Page Path (e.g. /student/browse)" required />
            <input className={ui.input} value={seoForm.title} onChange={(e) => setSeoForm({ ...seoForm, title: e.target.value })} placeholder="Meta Title" />
            <textarea className={ui.textarea} rows={3} value={seoForm.description} onChange={(e) => setSeoForm({ ...seoForm, description: e.target.value })} placeholder="Meta Description" />
            <input className={ui.input} value={seoForm.canonical_url} onChange={(e) => setSeoForm({ ...seoForm, canonical_url: e.target.value })} placeholder="Canonical URL" />
            <select className={ui.select} value={seoForm.robots} onChange={(e) => setSeoForm({ ...seoForm, robots: e.target.value })}>
              <option value="index, follow">index, follow</option>
              <option value="noindex, nofollow">noindex, nofollow</option>
            </select>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button type="submit" className={ui.btnPrimary}>Save SEO Settings</button>
              {seoStatus && <span style={{ fontSize: '0.85rem', color: 'var(--tertiary)', fontWeight: 600 }}>{seoStatus}</span>}
            </div>
          </form>
          {seoRows.length > 0 && (
            <div className={ui.tableWrap} style={{ marginTop: '1.25rem' }}>
              <table className={ui.table}>
                <thead><tr><th>Path</th><th>Title</th><th>Robots</th></tr></thead>
                <tbody>
                  {seoRows.map((r) => (<tr key={r.id}><td>{r.page_path}</td><td>{r.title}</td><td><span className={ui.badge}>{r.robots}</span></td></tr>))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {section === 'settings' && (
        <>
          <div className={ui.card}>
            <div className={ui.cardHeader}><h2 className={ui.cardTitle}>System Integrations</h2></div>
            <div className={ui.tableWrap}>
              <table className={ui.table}>
                <tbody>
                  <tr><td>Database</td><td><span className={ui.badge}>Neon PostgreSQL Connected</span></td></tr>
                  <tr><td>Email Delivery</td><td><span className={ui.badge}>Gmail SMTP (smtp.gmail.com)</span></td></tr>
                  <tr><td>Payments</td><td><span className={ui.badge}>Razorpay Active</span></td></tr>
                  <tr><td>File Storage</td><td><span className={ui.badge}>Google Drive API</span></td></tr>
                  {driveStorage?.account && <tr><td>Drive Account</td><td>{driveStorage.account}</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <div className={ui.card}>
            <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Google Drive Storage</h2></div>
            {driveStorageLoading ? (
              <p style={{ padding: '0 1.25rem 1.25rem' }}>Loading storage usage...</p>
            ) : driveStorage?.error ? (
              <p style={{ padding: '0 1.25rem 1.25rem', color: 'var(--error)' }}>{driveStorage.error}</p>
            ) : (
              <div style={{ padding: '0 1.25rem 1.25rem' }}>
                <div className={ui.statsGrid}>
                  <div className={ui.statCard}><div className={ui.statTop}><span>Storage Used</span></div><div className={ui.statValue}>{formatBytes(driveStorage?.usage)}</div></div>
                  <div className={ui.statCard}><div className={ui.statTop}><span>Storage Left</span></div><div className={ui.statValue}>{formatBytes(driveStorage?.remaining)}</div></div>
                  <div className={ui.statCard}><div className={ui.statTop}><span>Total Storage</span></div><div className={ui.statValue}>{formatBytes(driveStorage?.limit)}</div></div>
                </div>

                {typeof driveStorage?.usedPercent === 'number' && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                      <strong>{driveStorage.usedPercent.toFixed(1)}% used</strong>
                      <span>{formatBytes(driveStorage?.usageInTrash)} in trash</span>
                    </div>
                    <div style={{ height: '10px', background: '#e5e7eb', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ width: `${driveStorage.usedPercent}%`, height: '100%', background: driveStorage.usedPercent >= 90 ? '#dc2626' : '#2A9D8F', transition: 'width 0.3s' }} />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {section === 'articles' && (
        <ArticleManager />
      )}

      {section === 'profile' && (
        <div className={ui.card} style={{ width: '100%' }}>
          <div className={ui.cardHeader}><h2 className={ui.cardTitle}>Account Details</h2></div>
          <p style={{ margin: '0 0 0.5rem' }}><strong>Email:</strong> {adminEmail}</p>
          <p style={{ margin: '0 0 1.25rem' }}><strong>Role:</strong> <span className={ui.badge}>Super Admin</span></p>
          <Link href="/admin/login" className={ui.btnSecondary}>Reset Password via OTP</Link>
        </div>
      )}
      <ConfirmModal
        open={modalState.open}
        title={modalState.title}
        message={modalState.message}
        confirmLabel={modalState.confirmLabel}
        variant={modalState.variant}
        showCancel={modalState.showCancel}
        loading={modalState.loading}
        loadingLabel={modalState.confirmLabel === 'Delete' ? 'Deleting...' : 'Sending...'}
        onConfirm={modalState.onConfirm}
        onCancel={closeModal}
      />
    </AdminShell>
  );
}
