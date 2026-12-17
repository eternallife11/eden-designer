import {translatedDefault} from "@/i18n/translatedDefault";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n";

import { types, purposes, zoneGuideContent } from "@/design/zoneGuide";
export default function ZoneGuide({ zone, site, projectId, onChange }) {
 const {lang:locale}=useI18n(); const lang=locale.startsWith("pt")?locale:"en"; const { w, g, fields, checklist } = zoneGuideContent(zone, locale);
 const patch = changes => onChange({ guide: { ...(zone.guide || {}), ...changes } });
 return <section className="grid gap-2 border-t pt-3" data-testid="zone-guide"><strong>{w[0]}</strong>
 <select aria-label={w[1]} value={zone.guide?.type ?? purposes[zone.type] ?? ""} onChange={e => {
   const type=e.target.value;
   const changed=Object.keys(zone.guide||{}).some(k=>k!=="type");
   if(!changed || window.confirm(lang==="en"?"Replace the current notes and checklist with this template?":"Substituir as notas e tarefas atuais por este modelo?")) onChange({guide:{type}});
 }} className="rounded-lg border p-2"><option value="">{w[1]}</option>{Object.entries(types).map(([k,v]) => <option key={k} value={k}>{translatedDefault(v[lang === "en" ? 0 : 1],locale)}</option>)}</select>
 {g && <>
 <p className="text-xs">{lang==="en"?"Project observations · slope / drainage / soil depth":"Observações · declive / drenagem / profundidade do solo"} · {[site.slope,site.drainage,site.soil_depth].map(x=>!x||x==="unknown"?(lang==="en"?"check on site":"verificar no local"):x).join(" / ")}</p>
 <Link className="underline" to={`/project/${projectId}/planting-day`}>{lang==="en"?"Planting day":"Dia de plantação"} ↗</Link>{["purpose", "checks", "steps", "dependencies", "indicator"].map((key,i) => <label key={key} className="text-xs">{w[i+2]}<textarea key={`${zone.id}-${zone.guide?.type}-${key}-${fields[i]}`} defaultValue={fields[i]} onBlur={e => {if(e.target.value!==fields[i])patch({ [key]: e.target.value });}} className="block w-full border rounded-lg p-2" rows={2} /></label>)}
 <strong>{w[7]}</strong>{checklist.map((item,i) => <div key={i} className="flex gap-2"><input type="checkbox" aria-label={item.text||w[7]} checked={item.done} onChange={e => patch({ checklist: checklist.map((x,j) => j === i ? {...x, done: e.target.checked} : x) })} /><input aria-label={w[7]} className="border rounded p-1 w-full" value={item.text} onChange={e => patch({ checklist: checklist.map((x,j) => j === i ? {...x, text: e.target.value} : x) })} /></div>)}
 <button type="button" className="underline text-left" onClick={() => patch({ checklist: [...checklist, { text: "", done: false }] })}>{w[8]}</button><Link className="underline" to={`/guides/${g[8]}`}>{w[10]} ↗</Link></>}
 </section>;
}
