import {translatedDefault} from "@/i18n/translatedDefault";
import { useState } from "react";
import { marketBeds, footprint } from "@/design/edges";

/** Coordinates are metres, x east and y south. Bearing is clockwise from north. */
export function measuredLines({ x, y, length, bearing, spacing, count }) {
  const a = bearing * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a);
  return Array.from({ length: count }, (_, i) => {
    const start = [x - dy * spacing * i, y + dx * spacing * i];
    return [start, [start[0] + dx * length, start[1] + dy * length]];
  });
}
export function duplicateLine(points, distance) {
  const a = points[0], b = points[points.length - 1], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (!length) return [];
  return points.map(([x, y]) => [x - (b[1] - a[1]) / length * distance, y + (b[0] - a[0]) / length * distance]);
}
const strings = {
  en: ["Measured rows", "Start east (m)", "Start south (m)", "Length (m)", "Bearing (° from north)", "Rows", "Centre spacing (m)", "Duplicate selected row", "Distance (m)", "Preview", "Add rows", "Add copy", "Usable alley (m)", "Market beds per alley", "Bed width (m)", "Path width (m)", "Check boundaries and site conditions before planting.", "Select a row with at least two distinct points."],
  "pt-PT": ["Linhas medidas", "Início este (m)", "Início sul (m)", "Comprimento (m)", "Orientação (° a partir do norte)", "Linhas", "Distância entre centros (m)", "Duplicar linha selecionada", "Distância (m)", "Pré-visualização", "Adicionar linhas", "Adicionar cópia", "Corredor útil (m)", "Canteiros por corredor", "Largura do canteiro (m)", "Largura do caminho (m)", "Verifique os limites e as condições do terreno antes de plantar.", "Selecione uma linha com pelo menos dois pontos distintos."],
  "pt-BR": ["Linhas medidas", "Início leste (m)", "Início sul (m)", "Comprimento (m)", "Orientação (° a partir do norte)", "Linhas", "Distância entre centros (m)", "Duplicar linha selecionada", "Distância (m)", "Prévia", "Adicionar linhas", "Adicionar cópia", "Corredor útil (m)", "Canteiros por corredor", "Largura do canteiro (m)", "Largura do caminho (m)", "Confira os limites e as condições do terreno antes de plantar.", "Selecione uma linha com pelo menos dois pontos distintos."]
};
/** onPreview(lines) shows transient geometry; onAdd(lines, sourceRow) commits all in one history step. */
export default function MeasuredRows({ selectedRow, locale = "en", onPreview = () => {}, onAdd }) {
  const s = strings[locale] || strings.en.map(s=>translatedDefault(s,locale));
  const [v, setV] = useState({ x: 10, y: 6, length: 40, bearing: 90, count: 5, spacing: 12, distance: 12, bed: 0.75, path: 0.45 });
  const [mode, setMode] = useState(false);
  const field = (key, label, min, step = "any") => <label className="block text-sm">{label}<input className="block w-full rounded border p-1" type="number" value={v[key]} min={min} step={step} onChange={e => {onPreview([]);setV({ ...v, [key]: e.target.value });}} /></label>;
  const n = Object.fromEntries(Object.entries(v).map(([k, value]) => [k, Number(value)]));
  const valid = Object.values(v).every(value => value !== "" && Number.isFinite(Number(value))) && n.length <= 10000 && n.count*n.length<=10000 && n.length > 0 && n.spacing > 0 && Number.isInteger(n.count) && n.count > 0 && n.count <= 100 && n.bed > 0 && n.path >= 0 && n.distance !== 0;
  const copy = selectedRow?.points?.length >= 2 ? duplicateLine(selectedRow.points, n.distance) : [];
  const lines = valid ? (mode ? (copy.length ? [copy] : []) : measuredLines(n)) : [];
  const [lo, hi] = footprint({ beds: "none" });
  const alley = Math.max(0, n.spacing - (hi - lo));
  const beds = marketBeds({ bedWidthM: alley, marketBedM: n.bed, marketPathM: n.path });
  return <section className="space-y-2"><h3>{s[0]}</h3><label><input type="checkbox" checked={mode} onChange={e => { setMode(e.target.checked); onPreview([]); }} /> {s[7]}</label>
    {mode ? field("distance", s[8]) : <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{field("x", s[1])}{field("y", s[2])}{field("length", s[3], 0)}{field("bearing", s[4])}{field("count", s[5], 1, 1)}{field("spacing", s[6], 0)}{field("bed", s[14], 0)}{field("path", s[15], 0)}</div>}
    {!mode && <p>{s[12]}: {alley.toFixed(2)} · {s[13]}: {beds}</p>}{mode && !copy.length && <p>{s[17]}</p>}<p>{s[16]}</p>
    <div className="flex gap-3"><button type="button" disabled={!lines.length} onClick={() => onPreview(lines)}>{s[9]}</button><button type="button" disabled={!lines.length} onClick={() => { onAdd(lines, mode ? selectedRow : null); onPreview([]); }}>{mode ? s[11] : s[10]}</button></div></section>;
}
