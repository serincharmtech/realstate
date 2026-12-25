import { redirect } from 'next/navigation';
import { isAdminAuthenticated, safeEqual, setAdminCookie, signAdminToken } from '@/lib/auth';
import { Logo } from '@/components/site/logo';
import { MAX_FAILS, WINDOW_MS, clearLoginFailures, clientKey, isLockedOut, recordLoginFailure } from '@/lib/login-guard';

async function loginAction(formData: FormData) {
  'use server';
  const password = String(formData.get('password') || '');
  const expected = process.env.ADMIN_PASSWORD || '';
  const key = await clientKey();
  if (await isLockedOut(key)) redirect('/admin/login?error=locked');
  if (!expected || !safeEqual(password, expected)) {
    await recordLoginFailure(key);
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    redirect(`/admin/login?error=${(await isLockedOut(key)) ? 'locked' : '1'}`);
  }
  await clearLoginFailures(key);
  await setAdminCookie(await signAdminToken());
  redirect('/admin');
}

export const metadata = { title: 'Staff login', robots: { index: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (await isAdminAuthenticated()) redirect('/admin');
  return (
    <div className="flex min-h-screen items-center justify-center bg-concrete p-4">
      <form action={loginAction} className="card w-full max-w-sm p-8">
        <Logo className="justify-center" />
        <p className="mb-6 mt-4 text-center text-sm text-stone">Staff login</p>
        <label className="label" htmlFor="password">
          Password
        </label>
        <input id="password" name="password" type="password" required autoFocus autoComplete="current-password" className="field" />
        {error === 'locked' ? (
          <p className="mt-2 text-sm text-danger">Too many wrong passwords. Wait {WINDOW_MS / 60000} minutes, then try again.</p>
        ) : (
          error && (
            <p className="mt-2 text-sm text-danger">
              Wrong password. After {MAX_FAILS} wrong tries, login is paused for {WINDOW_MS / 60000} minutes.
            </p>
          )
        )}
        <button type="submit" className="btn btn-ink mt-5 w-full">
          Sign in
        </button>
      </form>
    </div>
  );
}
