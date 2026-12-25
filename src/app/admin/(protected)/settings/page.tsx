import { getSettings } from '@/lib/settings';
import { requireAdminPage } from '@/lib/auth';
import { SettingsForm } from './settings-form';

export const dynamic = 'force-dynamic';

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdminPage();
  const { saved } = await searchParams;
  return (
    <div className="space-y-6">
      <h1 className="text-4xl">Settings</h1>
      {saved && <p className="ok">Saved. The website shows the new details now.</p>}
      <SettingsForm s={await getSettings()} />
    </div>
  );
}
