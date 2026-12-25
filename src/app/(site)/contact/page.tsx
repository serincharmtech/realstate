import { InquiryForm } from '@/components/site/inquiry-form';
import { Hours } from '@/components/site/footer';
import { getSettings } from '@/lib/settings';
import { nepalToday } from '@/lib/time';
import { telHref, viberHref, whatsappHref } from '@/lib/utils';

export const metadata = { title: 'Contact' };
export const dynamic = 'force-dynamic';

export default async function Contact() {
  const s = await getSettings();
  return (
    <div className="wrap grid gap-14 py-10 lg:grid-cols-2 lg:py-16">
      <div>
        <h1 className="h-page">Talk to us</h1>
        <a href={telHref(s.phone)} className="display mt-8 inline-block text-4xl tabular-nums underline decoration-survey-deep decoration-4 underline-offset-8 sm:text-5xl">
          {s.phone}
        </a>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={whatsappHref(s.whatsapp, 'Namaste! I would like to ask about a property.')} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp text-white">
            WhatsApp
          </a>
          {s.viber && (
            <a href={viberHref(s.viber)} className="btn btn-line">
              Viber
            </a>
          )}
          {s.email && (
            <a href={`mailto:${s.email}`} className="btn btn-line">
              Email
            </a>
          )}
        </div>
        <p className="mt-10 text-lg">{s.address}</p>
        <p lang="ne" className="text-lg text-stone">
          {s.addressNe}
        </p>
        {s.mapUrl && (
          <a href={s.mapUrl} target="_blank" rel="noopener noreferrer" className="link mt-3 inline-block">
            Open map
          </a>
        )}
        <div className="mt-10 max-w-md">
          <Hours settings={s} light />
        </div>
      </div>
      <div className="self-start border border-ink p-5 sm:p-8">
        <h2 className="text-2xl">Tell us what you need</h2>
        <p className="mb-6 mt-2 text-stone">Area, size and budget are a good start. We will call you back.</p>
        <InquiryForm minDate={nepalToday()} maxDate={nepalToday(60)} />
      </div>
    </div>
  );
}
