'use client';

import UserLayout from '@/components/layouts/authLayout/UserLayout/UserLayout';
import AuthGuard from '@/lib/providers/AuthGuard';

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <UserLayout>{children}</UserLayout>
    </AuthGuard>
  );
}
