import type { Metadata } from 'next';
import '../styles/globals.css';
import { Iceberg } from 'next/font/google';
import { AppShell } from '@/components/AppShell';

const iceberg = Iceberg({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-iceberg'
});

export const metadata: Metadata = {
  title: 'BiSound (beta)',
  description: 'Dual audio L/R mixer player',
  themeColor: '#091833',
  manifest: '/manifest.json'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={iceberg.variable}>
      <body style={{ fontFamily: 'var(--font-iceberg), system-ui, sans-serif' }}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
