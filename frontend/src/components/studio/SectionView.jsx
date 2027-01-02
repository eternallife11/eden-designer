import { crossSection, abundantEdgeLayers, DIGS } from "@/design/edges";
import { PLANT_MAP } from "@/data/plants";
import { useI18n } from "@/i18n";
import { plantAt, matureSize, groundCover } from "@/design/growth";

// Illustrative side section across one row. Horizontal widths follow the layout; heights are indicative by layer.
const HEIGHT = { Emergent: 12, High: 8, Medium: 5, Low: 2, Ground: 0.3 };
const ROLE_H = { main: 5, support: 3, nfix: 2.5, companion: 2, biomass: 0.8, pollinator: 0.5 };
const LAYER_FILL = ["#d8c690", "#9ab56a", "#2b2b2b", "#6e5640", "#8a6b3f", "#4a3a2a"];

export function plantHeight(plantId, role) { const p = PLANT_MAP[plantId]; return (p && HEIGHT[p.stratum]) || ROLE_H[role] || 2; }

export function SectionView({ row, plants = [], nameOf, stageIdx = null, management }) {
  const { t } = useI18n();
  if (!row) return <p className="text-sm p-4" data-testid="studio-section-empty">{t("st.section.none")}</p>;
  const bands = crossSection(row.layout);
  const total = bands.reduce((s, b) => s + b.widthM, 0);
  const W = Math.max(total, 4) + 1, ground = 9, depth = 0.9;      // metres
  const x0 = (W - total) / 2;
  const xOf = (off) => x0 + (Math.max(...bands.map(b => Math.max(b.from, b.to))) - off);
  // one plant per role, the tallest of its kind in this row, standing at its lateral offset
  const byRole = {};
  const CAP = { biomass: 1.2, pollinator: 0.8 };   // herbs stay low whatever their layer says
  for (const p of plants.filter(p => p.rowId === row.id)) { const h = Math.min(plantHeight(p.speciesKey, p.role), CAP[p.role] ?? 99); if (!byRole[p.role] || h > byRole[p.role].h) byRole[p.role] = { ...p, h }; }
  // With a growth stage, every plant takes its height and canopy from the growth scenario (removed plants disappear).
  const reps = Object.values(byRole).map(r => {
    if (stageIdx == null) return r;
    const g = plantAt(r, stageIdx, management);
    return g.state === "removed" ? null : { ...r, h: Math.min(g.h, CAP[r.role] ?? 99), g, mature: Math.min(matureSize(r.speciesKey, r.role).h, CAP[r.role] ?? 99) };
  }).filter(Boolean);
  const maxH = Math.max(3, ...Object.values(byRole).map(r => (stageIdx == null ? r.h : Math.min(matureSize(r.speciesKey, r.role).h, CAP[r.role] ?? 99))));
  const sky = Math.min(maxH, 9);
  const scaleH = (h) => (Math.min(h, 12) / maxH) * sky;
  const layers = abundantEdgeLayers();
  return <svg viewBox={`0 0 ${W} ${ground + depth + 1.2}`} className="w-full rounded-2xl border border-[color:var(--stone-dark)] bg-[#eef3f6]" data-testid="studio-section" role="img" aria-label={t("st.section.h", { row: row.name || row.id })}>
    <rect x="0" y={ground} width={W} height={depth + 1.2} fill="#a98a63" />
    {bands.map((b, i) => {
      const left = xOf(Math.max(b.from, b.to)), w = b.widthM;
      if (b.kind === "bed") return <g key={i} data-testid={`section-band-${b.use || "beds"}`}><rect x={left} y={ground - 0.12} width={w} height="0.12" fill={b.use === "pasture" ? "#9fb35a" : "#5f8f45"} opacity={stageIdx == null ? 1 : 0.4 + 0.6 * groundCover(stageIdx)} />
        {b.use === "pasture" && Array.from({ length: Math.max(2, Math.round(w / 0.8)) }, (_, k) => <path key={k} d={`M${left + (k + 0.5) * w / Math.max(2, Math.round(w / 0.8))},${ground - 0.1} l-0.08,-0.3 M${left + (k + 0.5) * w / Math.max(2, Math.round(w / 0.8))},${ground - 0.1} l0.08,-0.34`} stroke="#6f8f3a" strokeWidth="0.04" />)}
        <text x={left + w / 2} y={ground + depth + 0.9} fontSize="0.32" textAnchor="middle" fill="#fff">{t(b.use === "pasture" ? "st.section.pasture" : b.use === "market" ? "st.section.market" : "st.section.bed")}</text></g>;
      if (b.kind === "row") return <g key={i}><path d={`M${left},${ground} q${w / 2},0.35 ${w},0`} fill="#c9a86b" stroke="#8a6b3f" strokeWidth="0.03" /><text x={left + w / 2} y={ground + depth + 0.9} fontSize="0.32" textAnchor="middle" fill="#fff">{t("st.section.row")}</text></g>;
      if (b.kind === "path") return <g key={i} data-testid="section-path"><rect x={left} y={ground - 0.08} width={w} height="0.08" fill="#d9c39a" /><text transform={`translate(${left + w / 2},${ground + 0.15}) rotate(90)`} fontSize="0.2" fill="#fff" dominantBaseline="middle">{t("st.section.path")}</text></g>;
      if (b.kind === "strip") { const n = Math.max(2, Math.round(w / 0.3)); return <g key={i} data-testid="section-strip">{Array.from({ length: n }, (_, k) => { const x = left + (k + 0.5) * w / n; const h = 0.5 + 0.5 * (stageIdx == null ? 1 : groundCover(stageIdx));
          return <g key={k}><path d={`M${x},${ground} l0,-${h}`} stroke="#5f7f3a" strokeWidth="0.04" /><ellipse cx={x} cy={ground - h} rx="0.12" ry="0.08" fill="#7fa35a" /></g>; })}
        <text transform={`translate(${left + w / 2},${ground + 0.15}) rotate(90)`} fontSize="0.2" fill="#fff" dominantBaseline="middle">{t("st.section.strip")}</text></g>; }
      // edge
      if (DIGS.has(b.style)) {
        const lh = depth / layers.length;
        return <g key={i} data-testid="section-edge-layers">{layers.map((l, k) => <rect key={k} x={left} y={ground + k * lh} width={w} height={lh} fill={LAYER_FILL[k % LAYER_FILL.length]}><title>{l.name}</title></rect>)}
          <text x={left + w / 2} y={ground + depth + 0.5} fontSize="0.3" textAnchor="middle" fill="#fff">{t("st.section.edge")}</text></g>;
      }
      if (b.style === "hugel") return <g key={i}><path d={`M${left},${ground} q${w / 2},-${Math.min(1, w * 0.6)} ${w},0 Z`} fill="#6e5640" /><path d={`M${left + w * 0.2},${ground} q${w * 0.3},-${Math.min(0.5, w * 0.3)} ${w * 0.6},0 Z`} fill="#4a3a2a" /></g>;
      if (b.style === "surface_wood") return <g key={i}>{[0.2, 0.5, 0.8].map(k => <circle key={k} cx={left + w * k} cy={ground - 0.12} r="0.12" fill="#6e5640" />)}<rect x={left} y={ground - 0.05} width={w} height="0.05" fill="#d8c690" /></g>;
      return <rect key={i} x={left} y={ground - 0.06} width={w} height="0.06" fill="#d8c690" />;
    })}
    {reps.map((p, i) => {
      // spread the roles across the bands so each can be seen: trees in the row, biomass and flowers on the edges
      const edgeL = bands.find(b => b.kind === "edge" && b.side === "left"), edgeR = bands.find(b => b.kind === "edge" && b.side === "right");
      const half = row.layout.rowWidthM / 2;
      const spot = { main: 0, support: half * 0.55, nfix: -half * 0.55, companion: -half * 0.85,
        biomass: edgeL ? (edgeL.from + edgeL.to) / 2 : half * 0.8, pollinator: edgeR ? (edgeR.from + edgeR.to) / 2 : -half * 0.8 }[p.role] ?? 0;
      const x = xOf(spot);
      const h = scaleH(p.h), tree = ["main", "support", "nfix"].includes(p.role);
      const crown = p.g ? Math.max(0.12, Math.min(tree ? 2.2 : 0.9, p.g.r)) : tree ? Math.min(1.6, Math.max(0.35, h * 0.28)) : Math.min(0.9, Math.max(0.2, h * 0.3));
      // trees: trunk and crown; shrubs and herbs: a bush rooted on the ground, as tall as its layer
      const ry = tree ? crown * 0.85 : h / 2;
      const cy = tree ? ground - h + crown * 0.9 : ground - h / 2;
      const labelY = ground - h - 0.2 - (i % 2) * 0.45;
      return <g key={p.role} data-testid={`section-plant-${p.role}`}>
        {tree && <line x1={x} y1={ground} x2={x} y2={cy + crown * 0.6} stroke="#6d4c35" strokeWidth={Math.max(0.06, h * 0.025)} />}
        <ellipse cx={x} cy={cy} rx={crown} ry={ry} fill={p.role === "main" ? "#3f6f3a" : p.role === "support" ? "#9ab04a" : p.role === "pollinator" ? "#9a6bb0" : p.role === "biomass" ? "#6f8f3a" : "#7aa35a"} opacity="0.88" stroke="#fff" strokeWidth="0.03" />
        <line x1={x} y1={labelY + 0.08} x2={x} y2={cy - ry} stroke="#2f3b2a" strokeWidth="0.015" />
        <text x={x} y={labelY} fontSize="0.27" textAnchor="middle" fill="#2f3b2a" stroke="#eef3f6" strokeWidth="0.06" paintOrder="stroke">{nameOf?.(p) || ""}</text>
      </g>;
    })}
  </svg>;
}
