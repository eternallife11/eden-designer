import { PLANT_MAP } from "@/data/plants";

function boundsFor(spec = {}) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const includeRect = (x, y, w, h) => {
    minX = Math.min(minX, x); minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + w); maxY = Math.max(maxY, y + h);
  };
  if (spec.zone) includeRect(spec.zone.dx, spec.zone.dy, spec.zone.w, spec.zone.h);
  (spec.ground || []).forEach(g => includeRect(g.dx, g.dy, g.w, g.h));
  (spec.plants || []).forEach(p => {
    minX = Math.min(minX, p.dx - 14); minY = Math.min(minY, p.dy - 18);
    maxX = Math.max(maxX, p.dx + 14); maxY = Math.max(maxY, p.dy + 18);
  });
  if (!Number.isFinite(minX)) return { minX: -120, minY: -70, width: 240, height: 140 };
  const pad = 20;
  return { minX: minX - pad, minY: minY - pad, width: Math.max(120, maxX - minX + pad * 2), height: Math.max(90, maxY - minY + pad * 2) };
}

function plantTone(plant) {
  if (!plant) return "#6B8F5A";
  if (plant.stratum === "Emergent") return "#24462D";
  if (plant.stratum === "High") return "#2F5D3A";
  if (plant.stratum === "Medium") return "#6B8F5A";
  if (plant.stratum === "Low") return "#A88343";
  return "#3B7B7E";
}

function PlantGlyph({ item, index }) {
  const plant = PLANT_MAP[item.plantId];
  const x = item.dx, y = item.dy;
  const tone = plantTone(plant);
  const common = plant?.common || "Plant";
  const symbol = plant?.symbol || "tree";

  if (symbol === "tree") {
    return (
      <g key={`${item.plantId}-${index}`} transform={`translate(${x} ${y})`}>
        <title>{common}</title>
        <line x1="0" y1="5" x2="0" y2="15" stroke="#7A5A3A" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="-5" cy="0" r="8" fill={tone} opacity="0.88" />
        <circle cx="5" cy="0" r="8" fill={tone} opacity="0.82" />
        <circle cx="0" cy="-6" r="9" fill={tone} />
        <circle cx="-2" cy="-8" r="3" fill="#B9CC9E" opacity="0.55" />
      </g>
    );
  }
  if (symbol === "shrub") {
    return (
      <g key={`${item.plantId}-${index}`} transform={`translate(${x} ${y})`}>
        <title>{common}</title>
        <circle cx="-6" cy="2" r="6" fill={tone} opacity="0.78" />
        <circle cx="6" cy="2" r="6" fill={tone} opacity="0.78" />
        <circle cx="0" cy="-3" r="8" fill={tone} />
      </g>
    );
  }
  if (symbol === "climber") {
    return (
      <g key={`${item.plantId}-${index}`} transform={`translate(${x} ${y})`}>
        <title>{common}</title>
        <path d="M-6 12 V-11 M6 12 V-11 M-6 -3 H6" stroke="#8A6B4A" strokeWidth="1.4" fill="none" />
        <path d="M-8 8 C8 5 -8 0 7 -7" stroke={tone} strokeWidth="2.1" fill="none" strokeLinecap="round" />
        <circle cx="4" cy="-5" r="2.5" fill="#C88BA0" />
      </g>
    );
  }
  if (symbol === "herb") {
    return (
      <g key={`${item.plantId}-${index}`} transform={`translate(${x} ${y})`} stroke={tone} strokeWidth="1.8" strokeLinecap="round">
        <title>{common}</title>
        <path d="M0 10 Q-7 0 -5 -10 M0 10 V-12 M0 10 Q7 0 6 -9 M0 7 Q-4 2 -9 1 M0 4 Q5 0 10 0" fill="none" />
      </g>
    );
  }
  return (
    <g key={`${item.plantId}-${index}`} transform={`translate(${x} ${y})`}>
      <title>{common}</title>
      <ellipse cx="0" cy="4" rx="10" ry="5" fill={tone} opacity="0.7" />
      <circle cx="-5" cy="0" r="3" fill="#9DBE7E" />
      <circle cx="3" cy="-1" r="3" fill="#9DBE7E" />
    </g>
  );
}

export function SystemPreview({ system, className = "" }) {
  const spec = system?.spec || {};
  const b = boundsFor(spec);
  const plantCount = spec.plants?.length || 0;
  return (
    <div className={`relative overflow-hidden bg-[color:var(--parchment)] ${className}`}>
      <svg viewBox={`${b.minX} ${b.minY} ${b.width} ${b.height}`} className="w-full h-full" role="img" aria-label={`${system?.title || "Regenerative system"} concept preview`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id={`dots-${system?.id}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.8" fill="#6B8F5A" opacity="0.12" />
          </pattern>
        </defs>
        <rect x={b.minX} y={b.minY} width={b.width} height={b.height} fill="#F3EDDC" />
        <rect x={b.minX} y={b.minY} width={b.width} height={b.height} fill={`url(#dots-${system?.id})`} />
        {spec.zone && (
          <rect x={spec.zone.dx} y={spec.zone.dy} width={spec.zone.w} height={spec.zone.h} rx="12" fill="#FBF7EC" stroke="#C9C1AC" strokeWidth="1.3" strokeDasharray="5 5" />
        )}
        {(spec.ground || []).map((g, i) => (
          <g key={`ground-${i}`}>
            <rect x={g.dx} y={g.dy} width={g.w} height={g.h} rx="10" fill="#9DBE7E" opacity="0.32" stroke="#6B8F5A" strokeWidth="1" strokeDasharray="3 4" />
            {Array.from({ length: 5 }).map((_, j) => (
              <circle key={j} cx={g.dx + 12 + ((j * 37) % Math.max(18, g.w - 20))} cy={g.dy + 10 + ((j * 17) % Math.max(12, g.h - 16))} r="2" fill="#4F7345" opacity="0.45" />
            ))}
          </g>
        ))}
        {(spec.plants || []).map((item, i) => <PlantGlyph key={`${item.plantId}-${i}`} item={item} index={i} />)}
      </svg>
      <div className="absolute left-3 bottom-3 flex gap-1.5 pointer-events-none">
        <span className="chip bg-[color:var(--parchment-soft)]/90 text-[10px]">{plantCount} plant roles</span>
        <span className="chip bg-[color:var(--parchment-soft)]/90 text-[10px]">editable</span>
      </div>
    </div>
  );
}
