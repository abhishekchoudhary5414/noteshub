'use client';


import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import styles from './download.module.css';
import { BreadcrumbBar } from '@/components/BreadcrumbBar';
import Loader from '../../../components/Loader';
import {
  ArrowBack,
  HourglassEmpty,
  EmojiEvents,
  Download,
  ErrorOutline,
  Info,
} from '@mui/icons-material';

interface Purchase {
  id: string;
  download_url: string;
  notes_id: string;
}

function DownloadContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');
  const emailFromStorage = typeof window !== 'undefined' ? sessionStorage.getItem('nh_checkout_email') : null;
  const email = searchParams.get('email') || emailFromStorage;
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<'completed' | 'pending' | 'failed' | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [emailTimer, setEmailTimer] = useState(10);

  useEffect(() => {
    if (!purchase || emailTimer <= 0) return;
    const t = setTimeout(() => setEmailTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [purchase, emailTimer]);

  useEffect(() => {
    const fetchPurchase = async () => {
      if (!email) {
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(`/api/purchases?email=${email}`);
        if (response.data.data && response.data.data.length > 0) {
          const latestPurchase = response.data.data[0];
          // Only set purchase if payment is completed
          if (latestPurchase.status === 'completed') {
            setPurchase(latestPurchase);
            setPaymentStatus('completed');
          } else if (latestPurchase.status === 'failed') {
            setPaymentStatus('failed');
          } else {
            setPaymentStatus('pending');
          }
        } else {
          setPaymentStatus('pending');
        }
      } catch (error) {
        console.error('Error fetching purchase:', error);
        setPaymentStatus('failed');
      } finally {
        setLoading(false);
      }
    };

    fetchPurchase();
  }, [email]);

  useEffect(() => {
    if (!purchase?.download_url) return;
    const key = `nh_auto_dl_${purchase.id}`;
    if (typeof window !== 'undefined' && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      const link = document.createElement('a');
      link.href = purchase.download_url;
      link.setAttribute('download', '');
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [purchase]);

  const handleDownload = async () => {
    if (!purchase) return;
    
    try {
      setIsDownloading(true);
      // Mark the purchase as downloaded
      await axios.put('/api/admin/purchases', {
        purchaseId: purchase.id,
        markDownloaded: true,
      });
    } catch (error) {
      console.error('Error marking download:', error);
      // Still allow download even if marking fails
    } finally {
      setIsDownloading(false);
    }
  };

  if (loading) {
    return (
      <Loader
        message="Loading your download..."
        size="large"
        fullScreen={true}
      />
    );
  }

  // Show error if no email provided
  if (!email) {
    return (
      <main className={styles.main}>
        <header className={styles.headerFixed}>
          <div className={styles.headerContainer}>
            <h1 className={styles.headerTitle}>
              <Download sx={{ fontSize: '1.5rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
              Download
            </h1>
          </div>
        </header>
        <div className={styles.contentWrapper}>
          <div className={styles.contentContainer}>
            <div className={styles.card}>
              <div className={styles.successIcon}>
                <ErrorOutline sx={{ fontSize: '3rem', color: 'var(--primary)' }} />
              </div>
              <h1 className={styles.successTitle}>Invalid Request</h1>
              <p className={styles.message}>Email address is required to access downloads.</p>
              <Link href="/student/browse" className={styles.continueBtn}>
                <ArrowBack sx={{ fontSize: '1rem', marginRight: '0.5rem' }} />
                Go Back to Browse
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Show pending payment status
  if (paymentStatus === 'pending') {
    return (
      <main className={styles.main}>
        <header className={styles.headerFixed}>
          <div className={styles.headerContainer}>
            <h1 className={styles.headerTitle}>
              <Download sx={{ fontSize: '1.5rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
              Download
            </h1>
          </div>
        </header>
        <div className={styles.contentWrapper}>
          <div className={styles.contentContainer}>
            <div className={styles.card}>
              <div className={styles.successIcon}>
                <HourglassEmpty sx={{ fontSize: '3rem', color: 'var(--secondary)' }} />
              </div>
              <h1 className={styles.successTitle}>Payment Pending</h1>
              <p className={styles.message}>
                Your payment is being processed. Please wait or check your email for updates.
              </p>
              <Link href="/student/browse" className={styles.continueBtn}>
                <ArrowBack sx={{ fontSize: '1rem', marginRight: '0.5rem' }} />
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Show failed payment status
  if (paymentStatus === 'failed') {
    return (
      <main className={styles.main}>
        <header className={styles.headerFixed}>
          <div className={styles.headerContainer}>
            <h1 className={styles.headerTitle}>
              <Download sx={{ fontSize: '1.5rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
              Download
            </h1>
          </div>
        </header>
        <div className={styles.contentWrapper}>
          <div className={styles.contentContainer}>
            <div className={styles.card}>
              <div className={styles.successIcon}>
                <ErrorOutline sx={{ fontSize: '3rem', color: 'var(--primary)' }} />
              </div>
              <h1 className={styles.successTitle}>Payment Failed</h1>
              <p className={styles.message}>
                Your payment could not be completed. Please try again or contact support.
              </p>
              <Link href="/student/browse" className={styles.continueBtn}>
                <ArrowBack sx={{ fontSize: '1rem', marginRight: '0.5rem' }} />
                Try Again
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      {/* Header */}
      <header className={styles.headerFixed}>
        <div className={styles.headerContainer}>
          <h1 className={styles.headerTitle}>
            <Download sx={{ fontSize: '1.5rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
            Download
          </h1>
        </div>
      </header>

      {/* Content */}
      <div className={styles.contentWrapper}>
        <div className={styles.contentContainer}>
          <BreadcrumbBar
            items={[
              { label: 'Home', href: '/' },
              { label: 'All Notes', href: '/student/browse' },
              { label: 'Download' },
            ]}
            backHref="/student/browse"
            backLabel="View Notes"
            alwaysUseBackHref
          />
          <div className={styles.card}>
            {/* Success Icon */}
            <div className={styles.successIcon}>
              <EmojiEvents sx={{ fontSize: '3rem', color: 'var(--secondary)' }} />
            </div>

            {/* Heading */}
            <h1 className={styles.successTitle}>
              Payment Successful!
            </h1>

            {/* Message */}
            <p className={styles.message}>
              Thank you for your purchase. 
            </p>

            {/* Download Button */}
            {purchase && (
              <div className={styles.downloadSection}>
                <a
                  href={purchase.download_url}
                  download
                  rel="noopener noreferrer"
                  className={styles.downloadBtn}
                  onClick={handleDownload}
                  style={{ pointerEvents: isDownloading ? 'none' : 'auto', opacity: isDownloading ? 0.6 : 1 }}
                >
                  <Download sx={{ fontSize: '1rem', marginRight: '0.5rem' }} />
                  {isDownloading ? 'Marking Download...' : 'Download Your Notes'}
                </a>
              </div>
            )}

            {/* Email & Spam Notice with Live Countdown */}
            <div className={styles.infoBox} style={{ marginBottom: '0.75rem' }}>
              <p className={styles.infoBgText}>
                <Info sx={{ fontSize: '1rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
                {emailTimer > 0 ? (
                  <>
                    Sending PDF to <strong>{(purchase as any)?.customer_email || 'your email'}</strong>... ({emailTimer}s)
                  </>
                ) : (
                  <>
                    PDF sent to <strong>{(purchase as any)?.customer_email || 'your registered email'}</strong>! If you don&apos;t see it in your inbox, please check your <strong>Spam / Junk</strong> folder.
                  </>
                )}
              </p>
            </div>

            {/* Info Box */}
            <div className={styles.infoBox}>
              <p className={styles.infoBgText}>
                <Info sx={{ fontSize: '1rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
                <span style={{ fontWeight: 600 }}>Wish:</span> All the best for your future!.
              </p>
            </div>

            {/* Continue Shopping */}
            <Link
              href="/student/browse"
              className={styles.continueBtn}
            >
              <ArrowBack sx={{ fontSize: '1rem', marginRight: '0.5rem' }} />
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function DownloadPage() {
  return (
    <Suspense
      fallback={
        <Loader
          message="Loading..."
          size="large"
          fullScreen={true}
        />
      }
    >
      <DownloadContent />
    </Suspense>
  );
}
