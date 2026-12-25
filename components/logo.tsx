export function Logo({ size = 32, wordmark = true }: { size?: number; wordmark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
        <rect width="48" height="48" rx="14" fill="#3975FF" />
        <path d="M12 15l12 20 12-20" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="24" cy="13" r="3" fill="#fff" />
      </svg>
      {wordmark && (
        <span className="leading-none">
          <span className="block text-[15px] font-semibold tracking-[0.14em]">VITALITY</span>
          <span className="block text-[10px] tracking-[0.2em] text-ink-3">PROJECT</span>
        </span>
      )}
    </span>
  );
}
