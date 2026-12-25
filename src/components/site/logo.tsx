import { SITE } from '@/lib/site';
import { cn } from '@/lib/utils';

/** A surveyed plot: boundary line and four corner pegs. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M6 9 25 4l3 19-19 5z" fill="#ffd90f" stroke="currentColor" strokeWidth="2" />
      <path d="M3 6h6v6H3zM22 1h6v6h-6zM25 20h6v6h-6zM6 25h6v6H6z" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <Mark className="h-8 w-8 shrink-0" />
      <span className="display text-[1.6rem] leading-none">{SITE.shortName}</span>
    </span>
  );
}
