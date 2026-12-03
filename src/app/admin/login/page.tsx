'use client';


import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { MenuBook, ArrowBack, Visibility, VisibilityOff } from '@mui/icons-material';
import styles from './login.module.css';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if already logged in
    const isLoggedIn = localStorage.getItem('isAdminLoggedIn');
    if (isLoggedIn) {
      router.push('/admin/dashboard');
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/admin/login', {
        email,
        password,
      });

      if (response.data.success) {
        // Store login info in localStorage
        localStorage.setItem('adminEmail', response.data.email);
        localStorage.setItem('adminId', response.data.adminId);
        localStorage.setItem('isAdminLoggedIn', 'true');

        // Cookie is set server-side, just navigate to dashboard
        router.push('/admin/dashboard');
      } else {
        setError(response.data.message || 'Login failed');
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message || 'Invalid email or password'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfoMessage('');
    try {
      const res = await axios.post('/api/admin/forgot-password', { email });
      if (res.data.success) {
        setInfoMessage(res.data.message || 'OTP sent to your email.');
        setMode('reset');
      } else {
        setError(res.data.message || 'Failed to send OTP');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfoMessage('');
    try {
      const res = await axios.post('/api/admin/reset-password', { email, otp, newPassword });
      if (res.data.success) {
        setInfoMessage(res.data.message || 'Password reset successfully.');
        setMode('login');
        setOtp('');
        setNewPassword('');
      } else {
        setError(res.data.message || 'Failed to reset password');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        {/* Logo/Brand */}
        <div className={styles.brandSection}>
          <div className={styles.logo}>
            <MenuBook sx={{ fontSize: '2.5rem', color: 'var(--primary-600)' }} />
          </div>
          <h1 className={styles.brandTitle}>NotesHub</h1>
          <p className={styles.brandSubtitle}>Educator Dashboard</p>
        </div>

        {/* Login Card */}
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>
            {mode === 'login' ? 'Welcome Back' : mode === 'forgot' ? 'Forgot Password' : 'Reset Password'}
          </h2>

          {error && (
            <div className={styles.errorBox}>
              <p className={styles.errorMessage}>{error}</p>
            </div>
          )}

          {infoMessage && (
            <div style={{ padding: '0.75rem 1rem', borderRadius: '0.6rem', background: '#ecfdf5', color: '#065f46', marginBottom: '1rem', fontSize: '0.9rem' }}>
              {infoMessage}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className={styles.form}>
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Password
                </label>
                <div className={styles.passwordWrap}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`${styles.input} ${styles.passwordInput}`}
                    required
                  />
                  <button
                    type="button"
                    className={styles.togglePasswordBtn}
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <VisibilityOff sx={{ fontSize: '1.15rem' }} /> : <Visibility sx={{ fontSize: '1.15rem' }} />}
                  </button>
                </div>
              </div>

              <div style={{ textAlign: 'right', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(''); setInfoMessage(''); }}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={styles.submitBtn}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleSendOtp} className={styles.form}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Admin Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="notesmarketplace07@gmail.com"
                  className={styles.input}
                  required
                />
              </div>
              <button type="submit" disabled={loading} className={styles.submitBtn}>
                {loading ? 'Sending OTP...' : 'Send OTP'}
              </button>
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); setInfoMessage(''); }}
                style={{ marginTop: '0.75rem', width: '100%', background: 'none', border: 'none', color: '#475569', fontSize: '0.875rem', cursor: 'pointer' }}
              >
                ← Back to Login
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleResetPassword} className={styles.form}>
              <div className={styles.formGroup}>
                <label className={styles.label}>6-Digit OTP</label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className={styles.input}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className={styles.input}
                  required
                />
              </div>
              <button type="submit" disabled={loading} className={styles.submitBtn}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); setInfoMessage(''); }}
                style={{ marginTop: '0.75rem', width: '100%', background: 'none', border: 'none', color: '#475569', fontSize: '0.875rem', cursor: 'pointer' }}
              >
                ← Back to Login
              </button>
            </form>
          )}

         
        </div>

        {/* Back Link */}
        <div className={styles.footer}>
          <a href="/" className={styles.backLink}>
            <ArrowBack sx={{ fontSize: '1rem', marginRight: '0.5rem' }} />
            Back to Home
          </a>
        </div>
      </div>
    </main>
  );
}
