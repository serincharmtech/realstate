import { getSettings } from '@/lib/settings';
import { SiteHeader } from '@/components/site/header';
import { SiteFooter } from '@/components/site/footer';
import { ActionBar } from '@/components/site/action-bar';

// The header and footer show details staff can change, so nothing is baked in at build time.
export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <div className="pb-bar">
      <SiteHeader settings={settings} />
      <main>{children}</main>
      <SiteFooter settings={settings} />
      <ActionBar settings={settings} />
    </div>
  );
}
