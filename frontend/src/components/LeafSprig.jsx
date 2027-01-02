// Quiet living detail — a small two-leaf sprig in Eden greens. Used sparsely near selected headings.
export function LeafSprig({ className = "" }) {
  return (
    <svg width="26" height="14" viewBox="0 0 26 14" className={className} aria-hidden="true" focusable="false">
      <path d="M1 12 C 8 10, 14 8, 25 3" fill="none" stroke="#6B8F5A" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M8 10 C 9 7, 12 6, 14 7 C 12 9.5, 10 10, 8 10 Z" fill="#6B8F5A" opacity="0.55" />
      <path d="M15 7.5 C 16 4.5, 19 3.5, 21 4.5 C 19 7, 17 7.8, 15 7.5 Z" fill="#2F5D3A" opacity="0.45" />
    </svg>
  );
}
