import Link from 'next/link';
import { redirect } from 'next/navigation';
import { count, eq } from 'drizzle-orm';
import { AdminNav } from '@/components/admin/nav';
import { Logo } from '@/components/site/logo';
import { clearAdminCookie, isAdminAuthenticated } from '@/lib/auth';
import { db } from '@/lib/db';
import { inquiries, ownerLeads } from '@/lib/db/schema';

export const metadata = { title: 'Admin', robots: { index: false } };
export const dynamic = 'force-dynamic';

async function logout() {
  'use server';
  await clearAdminCookie();
  redirect('/admin/login');
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdminAuthenticated())) redirect('/admin/login');
  const [[i], [o]] = await Promise.all([
    db.select({ n: count() }).from(inquiries).where(eq(inquiries.status, 'new')),
    db.select({ n: count() }).from(ownerLeads).where(eq(ownerLeads.status, 'new')),
  ]);
  return (
    <div className="min-h-screen bg-concrete lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <header className="on-ink bg-ink px-4 py-4 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:p-5">
        <div className="mb-3 flex items-center justify-between lg:mb-10">
          <Link href="/admin" aria-label="Overview">
            <Logo />
          </Link>
        </div>
        <AdminNav counts={{ inquiries: i.n, owners: o.n }} />
        <div className="mt-3 flex gap-5 px-3.5 text-sm text-stone-light lg:mt-auto">
          <Link href="/" target="_blank" className="hover:text-white">
            View site
          </Link>
          <form action={logout}>
            <button className="hover:text-white">Log out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 lg:py-10">{children}</main>
    </div>
  );
}
