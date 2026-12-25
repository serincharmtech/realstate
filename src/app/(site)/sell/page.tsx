import { getSettings } from '@/lib/settings';
import { SellForm } from './sell-form';

export const metadata = { title: 'Sell or rent out with us' };
export const dynamic = 'force-dynamic';

const PAPERS = ['Lalpurja (land ownership certificate)', 'Naksa (plot map) from the Napi office', 'Latest land tax receipt', 'Citizenship of the owner', 'For a house: the building permit and completion papers'];

export default async function Sell() {
  const { areas } = await getSettings();
  return (
    <div className="wrap grid gap-12 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20 lg:py-16">
      <div>
        <h1 className="h-page">Sell or rent out with us</h1>
        <p className="lead mt-5">Send the basics. We call you back, visit the property and agree the price with you. Nothing goes on the website until you say yes.</p>
        <h2 className="mt-12 text-2xl">Papers to have ready</h2>
        <ul className="mt-4 divide-y border-y">
          {PAPERS.map((p) => (
            <li key={p} className="flex items-baseline gap-3 py-3.5">
              <span aria-hidden className="h-2 w-2 shrink-0 bg-survey-deep" /> {p}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-stone">Bring them when we meet. Please do not send photos of them through this form.</p>
      </div>
      <SellForm areas={areas} />
    </div>
  );
}
