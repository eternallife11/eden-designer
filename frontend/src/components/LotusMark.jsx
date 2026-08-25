// Simplified Tree + Heart navigation mark (per brief: exact 12-fold Lotus asset must not be substituted).
// We use a small tree-in-heart glyph as the navigation mark; the 12-fold Lotus is NOT generated here.
export function LotusMark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label="Awakening Eden mark" role="img">
      <defs>
        <linearGradient id="edg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6B8F5A" />
          <stop offset="1" stopColor="#2F5D3A" />
        </linearGradient>
      </defs>
      <path d="M32 56 C 10 40, 8 22, 22 16 C 27 14, 31 17, 32 20 C 33 17, 37 14, 42 16 C 56 22, 54 40, 32 56 Z"
            fill="none" stroke="#2F5D3A" strokeWidth="1.5" />
      <g stroke="url(#edg)" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M32 46 L32 24" />
        <path d="M32 34 C 28 32, 26 28, 26 24" />
        <path d="M32 34 C 36 32, 38 28, 38 24" />
        <path d="M32 28 C 30 26, 28 24, 28 21" />
        <path d="M32 28 C 34 26, 36 24, 36 21" />
      </g>
      <circle cx="32" cy="22" r="2.2" fill="#C97455" />
    </svg>
  );
}
