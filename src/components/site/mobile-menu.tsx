'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { Menu } from 'lucide-react';
import { NAV } from './nav-links';

export function MobileMenu() {
  const box = useRef<HTMLDetailsElement>(null);
  return (
    <details ref={box} className="md:hidden">
      <summary className="grid h-11 w-11 place-items-center" aria-label="Menu">
        <Menu className="h-6 w-6" aria-hidden />
      </summary>
      <nav className="absolute inset-x-0 top-full border-b bg-white px-5 pb-5 shadow-lg">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} onClick={() => box.current?.removeAttribute('open')} className="display block border-b py-4 text-2xl last:border-0">
            {n.label}
          </Link>
        ))}
      </nav>
    </details>
  );
}
