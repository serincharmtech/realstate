import Link from 'next/link';
import { MessageCircle, Phone } from 'lucide-react';
import type { Settings } from '@/lib/settings';
import { telHref, whatsappHref } from '@/lib/utils';

/** Phone-only bottom bar. Hidden from tablet width up. */
export function ActionBar({ settings }: { settings: Settings }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-white md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="grid grid-cols-[52px_52px_1fr] gap-2 px-4 py-3">
        <a href={telHref(settings.phone)} className="btn btn-line !px-0" aria-label="Call the office">
          <Phone className="h-5 w-5" aria-hidden />
        </a>
        <a href={whatsappHref(settings.whatsapp, 'Namaste! I would like to ask about a property.')} target="_blank" rel="noopener noreferrer" className="btn bg-whatsapp !px-0 text-white" aria-label="Message the office on WhatsApp">
          <MessageCircle className="h-5 w-5" aria-hidden />
        </a>
        <Link href="/properties" className="btn btn-survey">
          See properties
        </Link>
      </div>
    </div>
  );
}
