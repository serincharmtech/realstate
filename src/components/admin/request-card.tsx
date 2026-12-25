import { MessageCircle, Phone } from 'lucide-react';
import { cn, telHref, whatsappHref } from '@/lib/utils';

type Step = { label: string; action: string; from: string[]; style: string };

/** One inquiry or owner request: who, what, contact buttons, status buttons, staff note. */
export function RequestCard(props: {
  id: number;
  name: string;
  phone: string;
  status: string;
  flow: Record<string, Step>;
  hello: string;
  staffNote: string | null;
  meta: string;
  message: string | null;
  setStatus: (f: FormData) => Promise<void>;
  saveNote: (f: FormData) => Promise<void>;
  children: React.ReactNode;
  extra?: React.ReactNode;
}) {
  const { id, flow, status } = props;
  const now = flow[status] ?? flow.new;
  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="display text-xl">{props.name}</p>
          <div className="mt-1 text-[15px]">{props.children}</div>
          <p className="mt-1 text-sm text-stone">{props.meta}</p>
        </div>
        <span className={cn('px-2.5 py-1 text-sm font-semibold', now.style)}>{now.label}</span>
      </div>
      {props.message && <p className="mt-3 whitespace-pre-line break-words bg-concrete p-3 text-[15px]">{props.message}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <a href={telHref(props.phone)} className="btn btn-line btn-sm tabular-nums">
          <Phone className="h-4 w-4" aria-hidden /> {props.phone}
        </a>
        <a href={whatsappHref(props.phone, props.hello)} target="_blank" rel="noopener noreferrer" className="btn btn-sm bg-whatsapp text-white">
          <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
        </a>
        <span className="flex-1" />
        {props.extra}
        {Object.entries(flow)
          .filter(([, s]) => s.from.includes(status))
          .map(([to, s]) => (
            <form key={to} action={props.setStatus}>
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="to" value={to} />
              <button className="btn btn-line btn-sm">{s.action}</button>
            </form>
          ))}
      </div>
      <form action={props.saveNote} className="mt-3 flex gap-2">
        <input type="hidden" name="id" value={id} />
        <input key={props.staffNote} name="staffNote" defaultValue={props.staffNote ?? ''} maxLength={500} aria-label="Staff note" placeholder="Staff note, only seen here" className="field !mt-0 !h-10 text-sm" />
        <button className="btn btn-line btn-sm">Save</button>
      </form>
    </li>
  );
}

export function Tabs({ tabs, current }: { tabs: { href: string; label: string; key: string }[]; current: string }) {
  return (
    <nav className="no-scrollbar flex gap-6 overflow-x-auto border-b text-[15px]">
      {tabs.map((t) => (
        <a key={t.key} href={t.href} aria-current={t.key === current ? 'page' : undefined} className={cn('shrink-0 border-b-[3px] py-2.5 font-medium', t.key === current ? 'border-ink' : 'border-transparent text-stone hover:text-ink')}>
          {t.label}
        </a>
      ))}
    </nav>
  );
}
