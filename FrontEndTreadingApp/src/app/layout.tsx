import AppProviders from '@/lib/providers/AppProviders';
import './globals.css';

export const metadata = {
  title: 'Binary Trading Platform',
  description: 'Advanced Binary Options Trading Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
