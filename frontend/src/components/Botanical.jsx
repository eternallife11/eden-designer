// Botanical + land symbols for the living canvas.
// Hand-drawn / field-guide feel: organic canopies, soft shrubs, flowing water & contour lines.
// Everything is lightweight SVG, editable and scalable via the `r` (radius) prop.

// Canopy palette per tree kind (fill, shade, highlight).
const TREE_TONES = {
  olive:      ["#8AA277", "#6E8A5E", "#B6C6A0"],
  cork:       ["#3E6B44", "#2F5535", "#5E8A5E"],
  oak:        ["#3E6B44", "#2F5535", "#5E8A5E"],
  fig:        ["#5A8F4E", "#43713B", "#83AE6E"],
  almond:     ["#7FA463", "#638347", "#AEC98C"],
  carob:      ["#4C6E3C", "#3A552E", "#7A9A5F"],
  mulberry:   ["#4B6E3E", "#385230", "#7BA062"],
  chestnut:   ["#47703F", "#345231", "#78A164"],
  strawberry: ["#5C8A55", "#446B40", "#8BB379"],
  pomegranate:["#5E8A50", "#466B3C", "#8FB374"],
  generic:    ["#4F7D45", "#3B5E34", "#7BA062"],
};

// An organic canopy built from overlapping soft blobs.
export function TreeSymbol({ cx = 0, cy = 0, r = 22, kind = "generic", selected, opacity = 1 }) {
  const [fill, shade, hi] = TREE_TONES[kind] || TREE_TONES.generic;
  const trunkH = r * 0.55;
  const trunkY = cy + r * 0.72;
  return (
    <g opacity={opacity} style={{ transition: "opacity .4s ease" }}>
      {/* soft ground shadow */}
      <ellipse cx={cx} cy={trunkY + trunkH * 0.55} rx={r * 0.9} ry={r * 0.22} fill="rgba(42,42,38,0.14)" />
      {/* trunk */}
      <path d={`M${cx - r * 0.09},${trunkY + trunkH} Q${cx - r * 0.02},${cy + r * 0.2} ${cx},${cy}
               Q${cx + r * 0.02},${cy + r * 0.2} ${cx + r * 0.09},${trunkY + trunkH} Z`}
        fill="#7A5A3A" />
      {/* canopy: layered blobs */}
      <g>
        <circle cx={cx - r * 0.45} cy={cy - r * 0.1} r={r * 0.62} fill={shade} />
        <circle cx={cx + r * 0.48} cy={cy - r * 0.05} r={r * 0.6} fill={shade} />
        <circle cx={cx} cy={cy - r * 0.55} r={r * 0.66} fill={fill} />
        <circle cx={cx - r * 0.4} cy={cy - r * 0.28} r={r * 0.5} fill={fill} />
        <circle cx={cx + r * 0.42} cy={cy - r * 0.22} r={r * 0.5} fill={fill} />
        <circle cx={cx} cy={cy - r * 0.2} r={r * 0.55} fill={fill} />
        {/* highlight */}
        <circle cx={cx - r * 0.18} cy={cy - r * 0.55} r={r * 0.26} fill={hi} opacity="0.7" />
        <circle cx={cx + r * 0.22} cy={cy - r * 0.38} r={r * 0.18} fill={hi} opacity="0.55" />
      </g>
      {selected && (
        <circle cx={cx} cy={cy - r * 0.2} r={r * 1.15} fill="none" stroke="#C97455" strokeWidth="2" strokeDasharray="4 4" />
      )}
    </g>
  );
}

// Rounded shrub: clustered mounds.
export function ShrubSymbol({ cx = 0, cy = 0, r = 13, selected, opacity = 1, tone = "#6B8F5A" }) {
  const dark = "#4F7345";
  return (
    <g opacity={opacity} style={{ transition: "opacity .4s ease" }}>
      <ellipse cx={cx} cy={cy + r * 0.72} rx={r * 0.85} ry={r * 0.2} fill="rgba(42,42,38,0.12)" />
      <circle cx={cx - r * 0.5} cy={cy + r * 0.15} r={r * 0.6} fill={dark} />
      <circle cx={cx + r * 0.5} cy={cy + r * 0.15} r={r * 0.58} fill={dark} />
      <circle cx={cx} cy={cy - r * 0.15} r={r * 0.72} fill={tone} />
      <circle cx={cx - r * 0.4} cy={cy} r={r * 0.5} fill={tone} />
      <circle cx={cx + r * 0.42} cy={cy} r={r * 0.48} fill={tone} />
      <circle cx={cx - r * 0.15} cy={cy - r * 0.28} r={r * 0.22} fill="#9DBE7E" opacity="0.7" />
      {selected && <circle cx={cx} cy={cy} r={r * 1.25} fill="none" stroke="#C97455" strokeWidth="2" strokeDasharray="4 4" />}
    </g>
  );
}

// Aromatic herb: fine upright strokes.
export function HerbSymbol({ cx = 0, cy = 0, r = 9, selected, opacity = 1, tone = "#8AA06A" }) {
  const base = cy + r * 0.7;
  return (
    <g opacity={opacity} style={{ transition: "opacity .4s ease" }}>
      <ellipse cx={cx} cy={base + 1.5} rx={r * 0.7} ry={r * 0.16} fill="rgba(42,42,38,0.1)" />
      <g stroke={tone} strokeWidth={Math.max(1, r * 0.16)} strokeLinecap="round" fill="none">
        <path d={`M${cx},${base} Q${cx - r * 0.5},${cy} ${cx - r * 0.55},${cy - r * 0.7}`} />
        <path d={`M${cx},${base} Q${cx},${cy - r * 0.2} ${cx},${cy - r}`} />
        <path d={`M${cx},${base} Q${cx + r * 0.5},${cy} ${cx + r * 0.55},${cy - r * 0.7}`} />
        <path d={`M${cx},${base} Q${cx - r * 0.25},${cy} ${cx - r * 0.2},${cy - r * 0.9}`} />
        <path d={`M${cx},${base} Q${cx + r * 0.25},${cy} ${cx + r * 0.2},${cy - r * 0.9}`} />
      </g>
      {selected && <circle cx={cx} cy={cy - r * 0.2} r={r * 1.4} fill="none" stroke="#C97455" strokeWidth="1.6" strokeDasharray="3 3" />}
    </g>
  );
}

// Climber on a small trellis.
export function ClimberSymbol({ cx = 0, cy = 0, r = 12, selected, opacity = 1 }) {
  return (
    <g opacity={opacity} style={{ transition: "opacity .4s ease" }}>
      <g stroke="#8A6B4A" strokeWidth="1.4">
        <line x1={cx - r * 0.5} y1={cy + r * 0.8} x2={cx - r * 0.5} y2={cy - r * 0.9} />
        <line x1={cx + r * 0.5} y1={cy + r * 0.8} x2={cx + r * 0.5} y2={cy - r * 0.9} />
        <line x1={cx - r * 0.5} y1={cy - r * 0.3} x2={cx + r * 0.5} y2={cy - r * 0.3} />
      </g>
      <path d={`M${cx - r * 0.7},${cy - r * 0.9} q${r * 0.7},${-r * 0.4} ${r * 1.4},0 q${-r * 0.3},${r * 0.5} ${-r * 0.7},${r * 0.5} q${-r * 0.4},0 ${-r * 0.7},${-r * 0.5} Z`}
        fill="#6B8F5A" />
      <circle cx={cx - r * 0.2} cy={cy + r * 0.1} r={r * 0.18} fill="#7B4A82" opacity="0.7" />
      <circle cx={cx + r * 0.25} cy={cy + r * 0.2} r={r * 0.16} fill="#7B4A82" opacity="0.6" />
      {selected && <circle cx={cx} cy={cy} r={r * 1.35} fill="none" stroke="#C97455" strokeWidth="1.6" strokeDasharray="3 3" />}
    </g>
  );
}

// Soft groundcover / soil-cover area.
export function GroundcoverArea({ x, y, w, h, opacity = 0.6, selected, label }) {
  return (
    <g style={{ transition: "opacity .4s ease" }}>
      <rect x={x} y={y} width={w} height={h} rx="14" fill="#9DBE7E" opacity={opacity} />
      <rect x={x} y={y} width={w} height={h} rx="14" fill="none" stroke="#6B8F5A" strokeWidth="1" strokeDasharray="2 4" opacity="0.8" />
      {/* speckle of cover */}
      {Array.from({ length: 6 }).map((_, i) => (
        <circle key={i} cx={x + ((i * 53) % Math.max(1, w - 12)) + 8} cy={y + 10 + ((i * 29) % Math.max(1, h - 18))} r="2.2" fill="#4F7345" opacity={Math.min(1, opacity + 0.2)} />
      ))}
      {label && <text x={x + 8} y={y + h - 7} fontSize="9" fill="#3B5E34">{label}</text>}
      {selected && <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx="16" fill="none" stroke="#C97455" strokeWidth="2" strokeDasharray="4 4" />}
    </g>
  );
}

// Water concept (pond/basin) with concept state.
export function PondConcept({ cx, cy, r = 40, selected, stateLabel = "concept", hideLabels = false }) {
  return (
    <g style={{ transition: "opacity .4s ease" }}>
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.7} fill="rgba(59,123,126,0.35)" stroke="#3B7B7E" strokeWidth="1.4" />
      <ellipse cx={cx} cy={cy} rx={r * 0.7} ry={r * 0.48} fill="none" stroke="#3B7B7E" strokeWidth="0.8" opacity="0.6" />
      <path d={`M${cx - r * 0.5},${cy} q${r * 0.25},${-4} ${r * 0.5},0 q${r * 0.25},4 ${r * 0.5},0`} fill="none" stroke="#2A6A6D" strokeWidth="0.9" opacity="0.7" />
      {!hideLabels && <><text x={cx} y={cy + 2} textAnchor="middle" fontSize="9" fill="#23545a">{stateLabel}</text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize="8" fill="#7a3620">needs review</text></>}
      {selected && <ellipse cx={cx} cy={cy} rx={r + 4} ry={r * 0.7 + 4} fill="none" stroke="#C97455" strokeWidth="2" strokeDasharray="4 4" />}
    </g>
  );
}

// Flowing contour-following line (swale / keyline).
export function ContourLine({ x1, y1, x2, y2, selected, kind = "swale" }) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - 14;
  const color = "#3B7B7E";
  return (
    <g>
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={color}
        strokeWidth="2.4" strokeDasharray={kind === "keyline" ? "10 5" : undefined} strokeLinecap="round" opacity="0.9" />
      <path d={`M${x1},${y1 + 3} Q${mx},${my + 3} ${x2},${y2 + 3}`} fill="none" stroke={color} strokeWidth="0.9" opacity="0.4" />
      <circle cx={x1} cy={y1} r="3" fill={color} />
      <circle cx={x2} cy={y2} r="3" fill={color} />
      {selected && <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke="#C97455" strokeWidth="4" strokeDasharray="4 4" opacity="0.6" />}
    </g>
  );
}

// Warm-earth path.
export function PathLine({ x1, y1, x2, y2, selected }) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + 10;
  return (
    <g>
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke="#C9A26B" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke="#8A6B3F" strokeWidth="1" strokeDasharray="3 6" opacity="0.6" />
      {selected && <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke="#C97455" strokeWidth="8" strokeDasharray="4 4" opacity="0.5" />}
    </g>
  );
}

// Simple building / structure form.
export function BuildingSymbol({ x, y, w, h, selected, label }) {
  return (
    <g>
      <rect x={x} y={y + h * 0.35} width={w} height={h * 0.65} fill="#D8C8A8" stroke="#8A7350" strokeWidth="1.2" rx="2" />
      <path d={`M${x - 3},${y + h * 0.4} L${x + w / 2},${y} L${x + w + 3},${y + h * 0.4} Z`} fill="#B98A5E" stroke="#8A6B3F" strokeWidth="1.2" />
      <rect x={x + w * 0.4} y={y + h * 0.55} width={w * 0.2} height={h * 0.45} fill="#8A6B4A" />
      {label && <text x={x + w / 2} y={y + h + 12} textAnchor="middle" fontSize="9" fill="#4A4A44">{label}</text>}
      {selected && <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} fill="none" stroke="#C97455" strokeWidth="2" strokeDasharray="4 4" />}
    </g>
  );
}

// Compost heap.
export function CompostSymbol({ cx, cy, selected }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <rect x="-15" y="-12" width="30" height="24" rx="2" fill="#a77d52" stroke="#65482f" strokeWidth="1.5" />
      <rect x="-11.5" y="-9" width="23" height="18" rx="2" fill="#493b2d" />
      <path d="M-12-10h24M-12 10h24M-14-11v22M14-11v22" fill="none" stroke="#d3b086" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-7-2q2-3 5-2l-2 7q-2 1-3-1Z" fill="#dc8749" stroke="#e8b276" strokeWidth=".5" />
      <path d="M-5-4q-3-3-4-2m4 2q0-4 2-4m-2 4q2-3 4-2" fill="none" stroke="#a8bd76" strokeWidth="1" strokeLinecap="round" />
      <path d="M3-6q5 0 5 4q-4 2-6-1q2 1 4 0" fill="#a9bd78" stroke="#7f985f" strokeWidth=".6" />
      <path d="M0 4q3-4 6 0q-2 4-6 0M-9 5q2-3 4 0q-1 3-4 0" fill="#c3a06a" />
      {selected && <rect x="-19" y="-16" width="38" height="32" rx="5" fill="none" stroke="#C97455" strokeWidth="2" strokeDasharray="4 4" />}
    </g>
  );
}

// Water tank / cistern.
export function TankSymbol({ cx, cy, selected }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy + 14} rx="13" ry="4" fill="rgba(42,42,38,0.12)" />
      <rect x={cx - 12} y={cy - 12} width="24" height="26" rx="4" fill="#7FA6A8" stroke="#3B7B7E" strokeWidth="1.4" />
      <ellipse cx={cx} cy={cy - 12} rx="12" ry="3.5" fill="#A8C6C7" stroke="#3B7B7E" strokeWidth="1.2" />
      <line x1={cx - 8} y1={cy - 2} x2={cx + 8} y2={cy - 2} stroke="#2A6A6D" strokeWidth="0.8" opacity="0.6" />
      {selected && <rect x={cx - 16} y={cy - 16} width="32" height="34" rx="6" fill="none" stroke="#C97455" strokeWidth="2" strokeDasharray="4 4" />}
    </g>
  );
}
