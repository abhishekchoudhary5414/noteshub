import { Metadata } from 'next';
import { SITE_NAME, OG_IMAGES, getCanonical } from '@/config/site';
import { CollectionPageSchema, BreadcrumbSchema } from '@/components/SchemaOrg';

export const metadata: Metadata = {
  title: `Free University Syllabuses Download | ${SITE_NAME} - Study Materials`,
  description: 'Download free university syllabuses for your university, course, and branch. Access comprehensive syllabus PDFs from verified educators with no registration required.',
  keywords: 'syllabus, free download, university syllabus, RGPV syllabus, B.Tech syllabus, course curriculum, study materials, academic documents',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: getCanonical('/student/syllabus'),
    title: `Free University Syllabuses Download | ${SITE_NAME}`,
    description: 'Download free university syllabuses for your university, course, and branch.',
    siteName: SITE_NAME,
    images: [
      {
        url: OG_IMAGES.default,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} - Free University Syllabuses`,
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
  },
  alternates: {
    canonical: getCanonical('/student/syllabus'),
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <CollectionPageSchema
        name={`University Syllabuses | ${SITE_NAME}`}
        description="Download free university syllabuses for your university, course, branch, and semester."
        url={getCanonical('/student/syllabus')}
      />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: getCanonical('/') },
          { name: 'Syllabuses', url: getCanonical('/student/syllabus') },
        ]}
      />
      {children}
    </>
  );
}
