'use client';

let lastWhatsAppTrack = 0;

function getVisitorId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('nh_visitor_id');
  if (!id) {
    id = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('nh_visitor_id', id);
  }
  return id;
}

function getClientContext() {
  if (typeof window === 'undefined') {
    return {
      page_url: '/',
      page_title: '',
      device_type: 'Desktop',
      browser: 'Unknown',
      os: 'Unknown',
      referrer_url: '',
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
      visitor_id: '',
    };
  }

  const ua = navigator.userAgent || '';
  const device_type = /Mobi|Android/i.test(ua)
    ? /Tablet|iPad/i.test(ua)
      ? 'Tablet'
      : 'Mobile'
    : 'Desktop';

  let browser = 'Other';
  if (ua.includes('Edg')) browser = 'Edge';
  else if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('Safari')) browser = 'Safari';

  let os = 'Other';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Linux')) os = 'Linux';

  const params = new URLSearchParams(window.location.search);

  return {
    page_url: window.location.pathname + window.location.search,
    page_title: document.title || '',
    device_type,
    browser,
    os,
    referrer_url: document.referrer || '',
    utm_source: params.get('utm_source') || '',
    utm_medium: params.get('utm_medium') || '',
    utm_campaign: params.get('utm_campaign') || '',
    visitor_id: getVisitorId(),
  };
}

function sendTracking(endpoint: string, payload: Record<string, any>) {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon(endpoint, blob);
    } else {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Gracefully ignore tracking failures
  }
}

export function trackWhatsAppClick(phoneNumber: string, buttonLocation = 'floating_button') {
  const now = Date.now();
  if (now - lastWhatsAppTrack < 2000) return; // prevent accidental duplicate clicks
  lastWhatsAppTrack = now;

  sendTracking('/api/track/whatsapp', {
    ...getClientContext(),
    phone_number: phoneNumber,
    button_location: buttonLocation,
  });
}

export function trackPageView() {
  if (typeof window === 'undefined') return;
  if (window.location.pathname.startsWith('/admin')) return;
  sendTracking('/api/track/pageview', getClientContext());
}
