import type { Metadata } from 'next';
import { Inter, IBM_Plex_Sans_Arabic, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Syria GIS Needs Observatory',
  description:
    'Interactive humanitarian GIS needs dashboard displaying synthetic demonstration data across Syria’s 14 governorates in English and Arabic (RTL).',
  openGraph: {
    title: 'Syria GIS Needs Observatory',
    description:
      'Interactive humanitarian GIS needs dashboard displaying synthetic demonstration data across Syria’s 14 governorates in English and Arabic (RTL).',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Syria GIS Needs Observatory',
    description:
      'Interactive humanitarian GIS needs dashboard displaying synthetic demonstration data across Syria’s 14 governorates in English and Arabic (RTL).',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${inter.variable} ${ibmPlexArabic.variable} ${ibmPlexMono.variable} dark`}
      suppressHydrationWarning
    >
      <body
        className="bg-[#070B12] text-[#F1F5F9] antialiased selection:bg-[#38BDF8]/30 selection:text-[#F1F5F9] overflow-x-hidden"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
