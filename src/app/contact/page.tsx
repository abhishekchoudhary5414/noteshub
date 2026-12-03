import { HeaderSection } from '@/components/landing/HeaderSection';
import { FooterSection } from '@/components/landing/FooterSection';
import { ContactSection } from '@/components/landing/ContactSection';
import { BreadcrumbBar } from '@/components/BreadcrumbBar';

export default function ContactPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--neutral-50)' }}>
      <HeaderSection />
      <div style={{ maxWidth: '760px', width: '100%', margin: '1.5rem auto 0', padding: '0 1.25rem' }}>
        <BreadcrumbBar
          items={[
            { label: 'Home', href: '/' },
            { label: 'Contact' },
          ]}
          backHref="/"
        />
      </div>
      <div style={{ flex: 1 }}>
        <ContactSection />
      </div>
      <FooterSection />
    </div>
  );
}
