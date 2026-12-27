import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' });

export const metadata: Metadata = {
  title: 'Darts OCC',
  description: 'Tableau de score pour parties de fléchettes : X01, Cricket, Shanghai',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#e8efea' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1f1a' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={archivo.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
