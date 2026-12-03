'use client';

import { HeaderSection } from '@/components/landing/HeaderSection';
import { HeroSection } from '@/components/landing/HeroSection';
import { FeaturesSection } from '@/components/landing/FeaturesSection';
import { FeaturedNotesSection } from '@/components/landing/FeaturedNotesSection';
import { TestimonialSection } from '@/components/landing/TestimonialSection';
import { ProcessSection } from '@/components/landing/ProcessSection';
import { FAQSection } from '@/components/landing/FAQSection';
import { ContactSection } from '@/components/landing/ContactSection';
import { FinalCTASection } from '@/components/landing/FinalCTASection';
import { FooterSection } from '@/components/landing/FooterSection';
import { LatestArticlesSection } from '@/components/landing/LatestArticlesSection';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <HeaderSection />
      <HeroSection />
      <FeaturesSection />
      <FeaturedNotesSection />
      <LatestArticlesSection />
      <TestimonialSection />
      <ProcessSection />
      <FAQSection />
      <ContactSection />
      <FinalCTASection />
      <FooterSection />
    </main>
  );
}
