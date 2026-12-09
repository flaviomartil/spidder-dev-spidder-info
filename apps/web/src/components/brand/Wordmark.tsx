import { WORDMARK_INK, WORDMARK_RED, WORDMARK_VIEWBOX } from "./paths";

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={className} role="img" aria-label="spidder">
      <path fill="currentColor" fillRule="evenodd" d={WORDMARK_INK} />
      <path fill="#E40C1C" fillRule="evenodd" d={WORDMARK_RED} />
    </svg>
  );
}
