import {useRef,useState} from "react";
import {geocode,parseCoordinates} from "@/lib/climateLookup";
import {siteGrid,aerialURL,credit} from "@/lib/siteGrid";
import {compressImage} from "@/lib/basemaps";
import {useI18n} from "@/i18n";
export function SiteAerial({onAdd}){
 const {t}=useI18n();
 const [preview,V]=useState(null),[box,S]=useState(null);const origin=useRef(null);
 const [query,Q]=useState(""),[places,P]=useState([]),[width,W]=useState(250),[busy,B]=useState(false),[error,E]=useState("");
 async function run(fn){B(true);E("");try{await fn();}catch(e){E(e.message);}finally{B(false);}}
 function position(e){const b=e.currentTarget.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))];}
 function drag(e){if(!origin.current)return;const [x,y]=origin.current,[u,v]=position(e);
 const side=Math.min(Math.max(Math.abs(x-u),Math.abs(y-v)),u<x?x:1-x,v<y?y:1-y);
 S([u<x?x-side:x,v<y?y-side:y,side]);}
 function boxedGrid(){const [w,s,e,n]=preview.geo.bounds,[x,y,k]=box,span=e-w;
 return {...preview.geo,bounds:[w+x*span,n-(y+k)*span,w+(x+k)*span,n-y*span]};}
 async function load(p,geo=siteGrid(p.longitude,p.latitude,Number(width))){const size=1024;
 const response=await fetch(aerialURL(geo,size),{credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error(t("sa.errImage"));
 const blob=await response.blob();const img=await compressImage(blob);
 if(img.w!==size||img.h!==size)throw Error(t("sa.errSize"));
 onAdd({...img,geo,name:p.name+" · DGT 2025",kind:"aerial",scale:{method:"aerial",mPerPx:(geo.bounds[2]-geo.bounds[0])/size,distanceM:geo.bounds[2]-geo.bounds[0]}});}
 return <section className="site-actions parchment-card rounded-xl p-3 grid gap-3"><label>{t("sa.place")}<input placeholder="39.474593 -8.197029" data-testid="aerial-query" className="block border p-2" value={query} onChange={e=>{Q(e.target.value);P([]);V(null);S(null)}}/></label><label>{t("sa.width")} <input type="number" min="50" max="2000" value={width} onChange={e=>W(e.target.value)}/></label>
 <button className="site-action-primary" disabled={busy} onClick={()=>run(async()=>{const cleaned=query.trim().replace(/[,;]\s*$/, "");const hits=(await geocode(parseCoordinates(cleaned)?cleaned:query)).filter(p=>!p.country_code||p.country_code==="PT");P(hits);if(!hits.length)E(t("sa.none"));})}>{t("sa.search")}</button>
 {places.map(p=><div key={p.id} className="flex flex-wrap gap-2"><button className="site-action-primary" disabled={busy} onClick={()=>run(()=>load(p))}>{t("sa.use",{place:p.id === "coords" ? `${p.latitude}, ${p.longitude}` : `${p.name} ${p.admin1||""}`.trim()})}</button> <button disabled={busy} onClick={()=>run(async()=>{V({p,geo:siteGrid(p.longitude,p.latitude,2000)});S(null);})}>{t("sa.box")}</button></div>)}
 {preview && <div><p>{t("sa.drag")}</p><svg aria-label={t("sa.boxLabel")} viewBox="0 0 1 1" style={{width:"min(100%,400px)",touchAction:"none"}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);origin.current=position(e);S(null)}} onPointerMove={drag} onPointerUp={e=>{drag(e);origin.current=null}} onPointerCancel={()=>{origin.current=null;S(null)}}>
 <image width="1" height="1" href={aerialURL(preview.geo,768)}/>{box&&<rect x={box[0]} y={box[1]} width={box[2]} height={box[2]} fill="none" stroke="yellow" strokeWidth=".006"/>}</svg>
 <button className="site-action-primary" disabled={busy||!box||box[2]<.025} onClick={()=>run(()=>load(preview.p,boxedGrid()))}>{t("sa.useBox")}</button></div>}<small>{credit} · {t("sa.privacy")}</small><p role="status">{busy?t("sa.loading"):error}</p></section>;
}
