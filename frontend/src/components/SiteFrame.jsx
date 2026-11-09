import { sitePxPerM, EDEN500_SITE } from "@/data/syntropicEdenDemo";

// Plot boundary, dimension labels, scale bar and north arrow — drawn inside the canvas SVG.
export function SiteFrame({ site }) {
  if (!site) return null;
  const s = sitePxPerM(site);
  const { x, y } = EDEN500_SITE.origin;
  const w = site.width_m * s, h = site.depth_m * s;
  const lx = Math.min(x + w + 18, 700);
  const area = Math.round(site.width_m * site.depth_m);
  return (
    <g pointerEvents="none" data-testid="site-frame">
      <rect x={x} y={y} width={w} height={h} rx="6" fill="rgba(246,241,228,0.35)" stroke="#2F5D3A" strokeWidth="1.6" strokeDasharray="8 5" />
      <text x={x + w / 2 + 70} y={Math.min(y + h + 9, 498)} textAnchor="middle" fontSize="10" fill="#24462D" stroke="#FBF7EC" strokeWidth="3" paintOrder="stroke">{`${site.width_m} m · south gate`}</text>
      <text x={x - 6} y={y + h / 3} fontSize="10" fill="#24462D" stroke="#FBF7EC" strokeWidth="3" paintOrder="stroke" transform={`rotate(-90 ${x - 6} ${y + h / 3})`} textAnchor="middle">{`${site.depth_m} m`}</text>
      <g transform={`translate(${lx},40)`}>
        <path d="M14,0 L22,22 L14,17 L6,22 Z" fill="#2F5D3A" />
        <text x="14" y="36" textAnchor="middle" fontSize="12" fill="#24462D" className="serif">N</text>
        <text x="0" y="70" fontSize="11" fill="#24462D">{`${area} m²`}</text>
        <text x="0" y="84" fontSize="9" fill="#4A4A44">{`${site.width_m} m × ${site.depth_m} m`}</text>
        <line x1="0" y1="108" x2={5 * s} y2="108" stroke="#2A2A26" strokeWidth="2" />
        <line x1="0" y1="103" x2="0" y2="113" stroke="#2A2A26" strokeWidth="1.4" />
        <line x1={5 * s} y1="103" x2={5 * s} y2="113" stroke="#2A2A26" strokeWidth="1.4" />
        <text x="0" y="126" fontSize="9" fill="#4A4A44">5 m</text>
        <text x="0" y="150" fontSize="8.5" fill="#C97455">illustrative —</text>
        <text x="0" y="161" fontSize="8.5" fill="#C97455">not surveyed</text>
      </g>
    </g>
  );
}
