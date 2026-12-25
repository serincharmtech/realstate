import Link from 'next/link';
import { Phone } from 'lucide-react';
import type { Settings } from '@/lib/settings';
import { telHref } from '@/lib/utils';
import { Logo } from './logo';
import { MobileMenu } from './mobile-menu';
import { NAV } from './nav-links';

export function SiteHeader({ settings }: { settings: Settings }) {
  return (
    <>
      {settings.notice && <p className="bg-survey px-5 py-2.5 text-center text-sm font-medium">{settings.notice}</p>}
      <header className="sticky top-0 z-40 border-b bg-white">
        <div className="wrap flex h-[68px] items-center justify-between gap-6">
          <Link href="/" aria-label="Home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-8 text-[15px] font-medium md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="py-2 decoration-survey-deep decoration-[3px] underline-offset-8 hover:underline">
                {n.label}
              </Link>
            ))}
          </nav>
          <a href={telHref(settings.phone)} className="btn btn-ink btn-sm hidden tabular-nums lg:inline-flex">
            <Phone className="h-4 w-4" aria-hidden /> {settings.phone}
          </a>
          <MobileMenu />
        </div>
      </header>
    </>
  );
}
