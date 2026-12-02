import { Metadata } from 'next';
import React from 'react';
import { SITE_URL, SITE_DESCRIPTION, SITE_NAME, SITE_KEYWORDS, OG_IMAGES, getCanonical } from '@/config/site';
import { FAQPageSchema } from '@/components/SchemaOrg';

export const metadata: Metadata = {
  title: `${SITE_NAME} - Buy All University Study Notes Online | Premium Marketplace | RGPV | Syllabus Download`,
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: `${SITE_NAME} - Premium Study Notes Marketplace`,
    description: 'Buy quality study notes online. Join thousands of students earning from their knowledge.',
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [{
      url: OG_IMAGES.default,
      width: 1200,
      height: 630,
      alt: `${SITE_NAME} - Study Notes Marketplace`,
    }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} - Buy Study Notes`,
    description: 'Join the premier marketplace for educational notes',
    images: [OG_IMAGES.default],
  },
  alternates: {
    canonical: getCanonical('/'),
  },
};

const HOME_FAQS = [
  {
    question: 'What format are the study notes on NotesHub?',
    answer: 'All study notes on NotesHub are delivered as high-quality, readable PDF files suitable for mobile, tablet, and desktop viewing or printing.',
  },
  {
    question: 'Are university syllabuses free to download?',
    answer: 'Yes, all university syllabuses listed on NotesHub are completely free to download.',
  },
  {
    question: 'How quickly do I get my notes after payment?',
    answer: 'Immediately after Razorpay confirms your payment, you get instant access to download your purchased PDF study notes.',
  },
  {
    question: 'Which universities and courses are supported?',
    answer: 'NotesHub features verified handwritten notes and syllabuses for RGPV and other Indian universities across B.Tech and engineering courses.',
  },
  {
    question: 'How can I clear M2 (Engineering Mathematics-II) in RGPV?',
    answer: 'Focus on standard problem types, key formulas, and step-by-step derivations across Units 1 to 5. Use concise handwritten notes on NotesHub to memorize formulas and practice previous-year RGPV questions for full step-marking.',
  },
  {
    question: 'How can I clear backlogs in RGPV exams?',
    answer: 'Download the exact RGPV syllabus from NotesHub, identify high-weightage units, and study unit-wise handwritten notes covering core definitions, diagrams, and derivations. Attempt all 5 questions with clear headings and diagrams.',
  },
  {
    question: 'How can I achieve 9+ CGPA in RGPV?',
    answer: 'Maintain strong internal assessment scores (mid-sem, assignments, practicals) and prepare unit-wise handwritten notes early. Present theory answers in structured bullet points with neat diagrams and formulas.',
  },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <FAQPageSchema faqs={HOME_FAQS} />
      {children}
    </>
  );
}
