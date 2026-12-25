import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import { APP_URL, SITE } from '@/lib/site';
import './globals.css';

const display = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: `${SITE.name}: land, houses and flats in ${SITE.region}`, template: `%s · ${SITE.name}` },
  description: `Land, houses and flats for sale and rent in ${SITE.region}, Nepal, with sizes in kattha and ropani, road width and prices.`,
  openGraph: { type: 'website', siteName: SITE.name, locale: 'en_NP' },
};
export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
