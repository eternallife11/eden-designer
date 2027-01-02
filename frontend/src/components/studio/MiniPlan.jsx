import { GardenFootprint } from "./GardenArt";
import { crossSection } from "@/design/edges";
import { offsetPolyline } from "@/design/geometry";
import { ELEMENTS } from "@/design/elements";
import { ROLE_STYLE } from "./PlanView";
import { plantAt } from "@/design/growth";

const path = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
/** Small read-only plan of a scenario (for comparison and the report). Optional growth stage. */
export function MiniPlan({ scenario, extent = { w: 100, h: 60 }, stageIdx = 0, labels = false, testId, design }) {
  return <svg viewBox={`0 0 ${extent.w} ${extent.h}`} className="w-full rounded-xl border border-[color:var(--stone-dark)] bg-[#f4f1e6]" data-testid={testId} role="img">
    {(scenario.elements || []).map(el => { const d = ELEMENTS[el.type] || {};
      if (d.art) return <GardenFootprint key={el.id} el={el}/>;
      if (d.shape === "line") return <path key={el.id} d={path(el.points)} fill="none" stroke={d.fill} strokeWidth={el.widthM} />;
      if (d.shape === "point") return <circle key={el.id} cx={el.x} cy={el.y} r={el.r} fill={d.fill} />;
      return <g key={el.id}><rect x={el.x} y={el.y} width={el.w} height={el.h} fill={d.fill} stroke={d.stroke || "none"} strokeWidth="0.3" strokeDasharray={d.dash ? "1.5 1" : undefined} />
        {labels && el.type === "zone" && <text x={el.x + 1} y={el.y + 3} fontSize="2.4" fill="#6d4c35" fontWeight="700">{el.number} {el.name}</text>}</g>; })}
    {(scenario.rows || []).map(r => <g key={r.id}>{crossSection(r.layout).map((b, i) => <path key={i} d={path(offsetPolyline(r.points, (b.from + b.to) / 2, 1))} fill="none"
      stroke={b.kind === "bed" ? "#cfe3b5" : b.kind === "edge" ? "#8a6b3f" : "#6b8f5a"} strokeWidth={b.widthM} opacity="0.75" />)}</g>)}
    {(scenario.plants || []).filter(p => !["biomass", "pollinator"].includes(p.role) || labels).map(p => { const g = stageIdx ? plantAt(p, stageIdx, scenario.management) : null; if (g?.state === "removed") return null;
      const r = Math.max((ROLE_STYLE[p.role] || ROLE_STYLE.companion).r, g?.r || 0);
      return <g key={p.id}><circle cx={p.x} cy={p.y} r={r} fill={(ROLE_STYLE[p.role] || ROLE_STYLE.companion).fill} opacity={g ? 0.55 : 0.9} />
        {labels && !g && p.role === "main" && design?.species?.[p.speciesKey]?.code && <text x={p.x} y={p.y + 0.35} fontSize="0.9" textAnchor="middle" fill="#fff">{design.species[p.speciesKey].code}</text>}</g>; })}
  </svg>;
}
