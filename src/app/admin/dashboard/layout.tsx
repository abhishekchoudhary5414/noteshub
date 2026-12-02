import { Metadata } from 'next';
import React from 'react';
import { SITE_NAME } from '@/config/site';

export const metadata: Metadata = {
  title: `Admin Dashboard | ${SITE_NAME}`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
