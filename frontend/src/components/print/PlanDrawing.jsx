import {
  TreeSymbol, ShrubSymbol, HerbSymbol, ClimberSymbol, GroundcoverArea,
  PondConcept, ContourLine, PathLine, BuildingSymbol, CompostSymbol, TankSymbol,
} from "@/components/Botanical";
import { SiteFrame } from "@/components/SiteFrame";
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
  const under = fs.filter(f => ["zone", "groundcoverArea", "ridge", "valley"].includes(f.type));
  const over = fs.filter(f => !under.includes(f));
  const render = (f) => {
    const c = codes[f.id];
    if (f.type === "ridge" || f.type === "valley") return <path key={f.id} className="contour" d={f.d} />;
    if (f.type === "zone") return <g key={f.id}><rect className="zone" x={f.x} y={f.y} width={f.w} height={f.h} rx="10" /><Badge x={f.x + 11} y={f.y + 11} code={c} fill="#8A6A3B" /></g>;
    if (f.type === "groundcoverArea") return <g key={f.id}><GroundcoverArea x={f.x} y={f.y} w={f.w} h={f.h} opacity={0.75} /><Badge x={f.x + 11} y={f.y + 11} code={c} fill="#4F7345" /></g>;
    if (f.type === "waterConcept") return <g key={f.id}><PondConcept cx={f.cx} cy={f.cy} r={f.r || 40} stateLabel={f.conceptState || "concept"} /><Badge x={f.cx + (f.r || 40) * 0.8} y={f.cy - (f.r || 40) * 0.6} code={c} fill="#3B7B7E" /></g>;
    if (f.type === "swale" || f.type === "keyline") return <ContourLine key={f.id} x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} kind={f.type} />;
    if (f.type === "path") return <PathLine key={f.id} x1={f.x1} y1={f.y1} x2={f.x2} y2={f.y2} />;
    if (f.type === "building") return <g key={f.id}><BuildingSymbol x={f.x} y={f.y} w={f.w} h={f.h} /><Badge x={f.x + f.w} y={f.y} code={c} fill="#C97455" /></g>;
    if (f.type === "compost") return <g key={f.id}><CompostSymbol cx={f.cx} cy={f.cy} /><Badge x={f.cx + 12} y={f.cy - 12} code={c} fill="#C97455" /></g>;
    if (f.type === "tank") return <g key={f.id}><TankSymbol cx={f.cx} cy={f.cy} /><Badge x={f.cx + 12} y={f.cy - 12} code={c} fill="#C97455" /></g>;
    if (f.type === "plant" || f.type === "tree") return <PlantFeature key={f.id} f={f} code={c} />;
    if (f.type === "observation" && OBS_TYPE_MAP[f.obsType]) {
      const color = OBS_GROUP_COLORS[OBS_TYPE_MAP[f.obsType].category];
      return <g key={f.id}><circle cx={f.cx} cy={f.cy} r="10" fill="rgba(251,247,236,0.95)" stroke={color} strokeWidth="1.6" strokeDasharray={f.status === "needs_checking" ? "3 3" : undefined} /><text x={f.cx} y={f.cy + 3} textAnchor="middle" fontSize="8" fontWeight="700" fill={color}>{`${c}`}</text></g>;
    }
    return null;
  };
  return (
    <svg viewBox="0 0 800 500" className="plan-svg w-full print-plan-svg" role="img" aria-label="Current plan drawing" data-testid="print-plan-svg">
      {site ? <SiteFrame site={site} /> : !fs.some(f => f.type === "ridge" || f.type === "valley") && (
        <>
          <path className="contour" d="M20,90 C 200,60 420,120 780,90" />
          <path className="contour" d="M20,220 C 220,190 460,250 780,215" />
          <path className="contour" d="M20,360 C 240,330 480,400 780,350" />
        </>
      )}
      {under.map(render)}
      {over.map(render)}
    </svg>
  );
}
