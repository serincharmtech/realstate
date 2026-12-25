'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function AdminNav({ counts }: { counts: { inquiries: number; owners: number } }) {
  const path = usePathname();
  const links = [
    { href: '/admin', label: 'Overview', n: 0 },
    { href: '/admin/inquiries', label: 'Inquiries', n: counts.inquiries },
    { href: '/admin/properties', label: 'Properties', n: 0 },
    { href: '/admin/owners', label: 'Owners', n: counts.owners },
    { href: '/admin/settings', label: 'Settings', n: 0 },
  ];
  return (
    <nav className="no-scrollbar flex gap-1 overflow-x-auto text-[15px] lg:flex-col">
      {links.map((l) => {
        const on = l.href === '/admin' ? path === l.href : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} aria-current={on ? 'page' : undefined} className={cn('flex shrink-0 items-center justify-between gap-3 px-3.5 py-2.5 font-medium', on ? 'bg-white text-ink' : 'text-stone-light hover:text-white')}>
            {l.label}
            {l.n > 0 && <span className="min-w-6 bg-survey px-1.5 text-center text-sm font-semibold tabular-nums text-ink">{l.n}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
