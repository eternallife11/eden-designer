import {useState} from "react";
import {useI18n} from "@/i18n";
import {PLANT_MAP} from "@/data/plants";

const actions=["plant","prune","harvest","thin"];
const labels={
 en:["Row calendar","Row","Plant","Prune","Harvest","Thin","Choose a month after checking locally","Planned month","Species","Suggested planting window","Add a row and species to start."],
 de:["Reihenkalender","Reihe","Pflanzen","Schneiden","Ernten","Auslichten","Monat vor Ort bestimmen","Geplanter Monat","Art","Vorgeschlagener Pflanzzeitraum","Zuerst eine Reihe mit Pflanzen anlegen."],
 es:["Calendario por hilera","Hilera","Plantar","Podar","Cosechar","Aclarar","Determinar el mes según las condiciones locales","Mes previsto","Especie","Periodo de plantación orientativo","Añade una hilera con especies para empezar."],
 pt:["Calendário por linha","Linha","Plantar","Podar","Colher","Desbastar","Definir o mês após observar o local","Mês previsto","Espécie","Época de plantação sugerida","Adicione uma linha com espécies para começar."]
};
export function SpeciesCalendar({design,scenario,months,onPlan}){
 const {lang}=useI18n(), l=labels[lang]||labels.pt;
 const [chosen,setChosen]=useState("");
 const rows=scenario.rows||[], row=rows.find(r=>r.id===chosen)||rows[0];
 const monthName=m=>new Intl.DateTimeFormat(lang,{month:"long"}).format(new Date(2026,m-1,1));
 const keysFor=id=>[...new Set([...(scenario.plants||[]).filter(p=>p.rowId===id).map(p=>p.speciesKey),...(scenario.seedAreas||[]).filter(a=>a.rowId===id).flatMap(a=>a.species)])];
 const planned=[];
 for(const r of (onPlan?(row?[row]:[]):rows)){
   for(const key of keysFor(r.id)){
     for(const [action,month] of Object.entries(r.calendar?.[key]||{})){
       if(month && actions.includes(action))planned.push({r,key,action,month:Number(month)});
     }
   }
 }
 return <section className="parchment-card rounded-xl p-3 mb-3" data-testid="species-calendar"><h3 className="serif text-xl">{l[0]}</h3>
 {onPlan && row && <label>{l[1]} <select data-testid="calendar-row" value={row.id} onChange={e=>setChosen(e.target.value)}>{rows.map(r=><option key={r.id} value={r.id}>{r.name||r.id}</option>)}</select></label>}
 {planned.length>0 && <ol className="my-2 text-sm" data-testid="scheduled-actions">{planned.sort((a,b)=>a.month-b.month).map(({r,key,action,month})=><li key={[r.id,key,action].join("/")}>{monthName(month)} · {r.name||r.id} · {l[2+actions.indexOf(action)]} · {PLANT_MAP[key]?.common||design.species?.[key]?.customName||key}</li>)}</ol>}
 {!rows.length && <p>{l[10]}</p>}
 {(onPlan?(row?[row]:[]):rows).map(r=><div key={r.id}>{!onPlan&&<strong>{r.name||r.id}</strong>}
 {keysFor(r.id).map(key=>{
 const name=PLANT_MAP[key]?.common||design.species?.[key]?.customName||key;
 const window=months.filter(m=>m.plant.some(p=>p.key===key)).map(m=>monthName(m.month));
 return <details key={key} open={!onPlan||undefined} className="mt-2 border-t p-2"><summary>{name} <i>{PLANT_MAP[key]?.latin}</i></summary>
 <p className="text-xs my-2">{l[9]} · {window.join(", ")||l[6]}</p>
 <div className="grid grid-cols-2 gap-2">{actions.map((action,i)=>{
 const value=r.calendar?.[key]?.[action]||"";
 return <label key={action} className="text-xs">{l[2+i]}{onPlan?<select data-testid={"calendar-"+action} className="block rounded border max-w-full p-1" aria-label={name+" · "+l[2+i]} value={value} onChange={e=>onPlan(r.id,key,action,e.target.value)}><option value="">{l[6]}</option>{months.map(m=><option key={m.month} value={m.month}>{monthName(m.month)}</option>)}</select>:<p>{value?monthName(value):l[6]}</p>}</label>;
 })}</div></details>})}</div>)}</section>;
}
