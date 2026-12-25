import Link from 'next/link';
import { SITE } from '@/lib/site';
import type { Settings } from '@/lib/settings';
import { telHref } from '@/lib/utils';
import { NAV } from './nav-links';
import { Logo } from './logo';

export function SiteFooter({ settings }: { settings: Settings }) {
  return (
    <footer className="on-ink bg-ink text-stone-light">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.3fr_0.7fr_1.1fr]">
        <div>
          <Logo className="text-white" />
          <p className="mt-6 max-w-xs text-[15px] leading-relaxed">{settings.address}</p>
          <p lang="ne" className="text-[15px]">
            {settings.addressNe}
          </p>
          <a href={telHref(settings.phone)} className="display mt-6 inline-block text-3xl tabular-nums text-white hover:text-survey">
            {settings.phone}
          </a>
        </div>
        <ul className="text-[15px]">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="inline-block py-2 hover:text-white">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <Hours settings={settings} />
      </div>
      <div className="border-t border-ink-line">
        <div className="wrap flex flex-wrap justify-between gap-3 py-6 text-sm">
          <p>
            © {new Date().getFullYear()} {SITE.name}
          </p>
          <p className="flex gap-6">
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Facebook
              </a>
            )}
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Instagram
              </a>
            )}
            <Link href="/admin" className="hover:text-white">
              Staff
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function Hours({ settings, light }: { settings: Settings; light?: boolean }) {
  return (
    <dl className="self-start text-[15px]">
      {settings.hours.map((h) => (
        <div key={h.label} className={`flex justify-between gap-6 border-b py-3 first:pt-0 ${light ? 'border-line' : 'border-ink-line'}`}>
          <dt>{h.label}</dt>
          <dd className={`text-right font-medium tabular-nums ${light ? 'text-ink' : 'text-white'}`}>{h.time}</dd>
        </div>
      ))}
    </dl>
  );
}
