import { LandmarkSymbol } from "@/components/LandmarkSymbol";
import {
  TreeSymbol, ShrubSymbol, HerbSymbol, ClimberSymbol, GroundcoverArea,
  PondConcept, ContourLine, PathLine, BuildingSymbol, CompostSymbol, TankSymbol,
} from "@/components/Botanical";
import { sitePxPerM, EDEN500_SITE } from "@/data/syntropicEdenDemo";
import { BASE_R } from "@/rules/succession";
import { OBS_TYPE_MAP, OBS_GROUP_COLORS } from "@/data/observations";

function Badge({ x, y, code, fill = "#2F5D3A" }) {
  return (
    <g>
      <circle cx={x} cy={y} r={code.length > 1 ? 8 : 7} fill={fill} stroke="#FBF7EC" strokeWidth="1.5" />
      <text x={x} y={y + 3.2} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#FBF7EC">{`${code}`}</text>
    </g>
  );
}

function PlantFeature({ f, code }) {
  const k = f.kind;
  let r = BASE_R.tree, sym;
  if (k === "shrub") { r = BASE_R.shrub; sym = <ShrubSymbol cx={f.cx} cy={f.cy} r={r} />; }
  else if (k === "herb") { r = BASE_R.herb; sym = <HerbSymbol cx={f.cx} cy={f.cy} r={r} />; }
  else if (k === "climber") { r = BASE_R.climber; sym = <ClimberSymbol cx={f.cx} cy={f.cy} r={r} />; }
  else if (k === "ground") { r = 9; sym = <ShrubSymbol cx={f.cx} cy={f.cy} r={r} tone="#9DBE7E" />; }
  else sym = <TreeSymbol cx={f.cx} cy={f.cy} r={r} kind={f.treeKind || f.kind || "generic"} />;
  return <g>{sym}{code && <Badge x={f.cx + r * 0.75} y={f.cy - r * 0.75} code={code} />}</g>;
}

// Read-only drawing of the CURRENT saved canvas, with legend codes instead of long inline labels.
export function PlanDrawing({ features, site, codes }) {
  const fs = features || [];
  // Include movable geometry beyond the default viewport without distorting it.
  const xs = [0, 800], ys = [0, 500];
  for (const f of fs) {
    for (const x of [f.cx, f.x, f.x1, f.x2, Number.isFinite(f.x) && Number.isFinite(f.w) ? f.x + f.w : null])
      if (Number.isFinite(x)) xs.push(x - 30, x + 30);
    for (const y of [f.cy, f.y, f.y1, f.y2, Number.isFinite(f.y) && Number.isFinite(f.h) ? f.y + f.h : null])
      if (Number.isFinite(y)) ys.push(y - 30, y + 30);
  }
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const viewBox = `${minX} ${minY} ${Math.max(...xs) - minX} ${Math.max(...ys) - minY}`;
  const under = fs.filter(f => ["zone", "groundcoverArea", "ridge", "valley"].includes(f.type));
  const over = fs.filter(f => !under.includes(f));
  const render = (f) => {
    const c = codes[f.id];
    if (f.type === "ridge" || f.type === "valley") return <path key={f.id} className="contour" d={f.d} />;
    if (f.type === "zone") return <g key={f.id}><rect className="zone" x={f.x} y={f.y} width={f.w} height={f.h} rx="10" /><Badge x={f.x + 11} y={f.y + 11} code={c} fill="#8A6A3B" /></g>;
    if (f.type === "groundcoverArea") return <g key={f.id}><GroundcoverArea x={f.x} y={f.y} w={f.w} h={f.h} opacity={0.75} /><Badge x={f.x + 11} y={f.y + 11} code={c} fill="#4F7345" /></g>;
    if (f.type === "waterConcept") return <g key={f.id}><PondConcept cx={f.cx} cy={f.cy} r={f.r || 40} stateLabel={f.conceptState || "concept"} /><Badge x={f.cx + (f.r || 40) * 0.8} y={f.cy - (f.r || 40) * 0.6} code={c} fill="#3B7B7E" /></g>;
    if (f.type === "swale" || f.type === "keyline") return <g key={f.id}><ContourLine x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} kind={f.type} /><Badge x={(f.x1+f.x2)/2} y={(f.y1+f.y2)/2-14} code={c} /></g>;
    if (f.type === "path") return <g key={f.id}><PathLine x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} /><Badge x={(f.x1+f.x2)/2} y={(f.y1+f.y2)/2+10} code={c} /></g>;
    if (f.type === "building") return <g key={f.id}><BuildingSymbol x={f.x} y={f.y} w={f.w} h={f.h} /><Badge x={f.x + f.w} y={f.y} code={c} fill="#C97455" /></g>;
    if (f.type === "compost") return <g key={f.id}><CompostSymbol cx={f.cx} cy={f.cy} /><Badge x={f.cx + 12} y={f.cy - 12} code={c} fill="#C97455" /></g>;
    if (f.type === "landmark" && c) return <g key={f.id}><LandmarkSymbol elementId={f.elementId} x={f.cx} y={f.cy} /><Badge x={f.cx + 17} y={f.cy - 15} code={c} /></g>;
    if (f.type === "tank") return <g key={f.id}><TankSymbol cx={f.cx} cy={f.cy} /><Badge x={f.cx + 12} y={f.cy - 12} code={c} fill="#C97455" /></g>;
    if (f.type === "plant" || f.type === "tree") return <PlantFeature key={f.id} f={f} code={c} />;
    if (f.type === "observation" && OBS_TYPE_MAP[f.obsType]) {
      const color = OBS_GROUP_COLORS[OBS_TYPE_MAP[f.obsType].category];
      return <g key={f.id}><circle cx={f.cx} cy={f.cy} r="10" fill="rgba(251,247,236,0.95)" stroke={color} strokeWidth="1.6" strokeDasharray={f.status === "needs_checking" ? "3 3" : undefined} /><text x={f.cx} y={f.cy + 3} textAnchor="middle" fontSize="8" fontWeight="700" fill={color}>{`${c}`}</text></g>;
    }
    return null;
  };
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid meet" className="plan-svg w-full print-plan-svg" role="img" aria-label="Current plan drawing" data-testid="print-plan-svg">
      {site && Number(site.width_m) > 0 && Number(site.depth_m) > 0 && (() => {
        const scale = sitePxPerM(site), { x, y } = EDEN500_SITE.origin;
        return <g><rect x={x} y={y} width={site.width_m * scale} height={site.depth_m * scale} fill="none" stroke="#2F5D3A" strokeDasharray="8 5" />
          <line x1="650" y1="130" x2={650 + 5 * scale} y2="130" stroke="#24462D" strokeWidth="2" />
          <text x="650" y="145" fontSize="10">5 m</text></g>;
      })()}
      {under.map(render)}
      {over.map(render)}
    </svg>
  );
}
