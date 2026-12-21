import {useRef,useState} from "react";
import {geocode,parseCoordinates} from "@/lib/climateLookup";
import {siteGrid,aerialURL,credit} from "@/lib/siteGrid";
import {compressImage} from "@/lib/basemaps";
export function SiteAerial({onAdd}){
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
 if(!response.ok)throw Error("DGT did not return an image.");
 const blob=await response.blob();const img=await compressImage(blob);
 if(img.w!==size||img.h!==size)throw Error("Unexpected DGT image dimensions.");
 onAdd({...img,geo,name:p.name+" · DGT 2025",kind:"aerial",scale:{method:"aerial",mPerPx:(geo.bounds[2]-geo.bounds[0])/size,distanceM:geo.bounds[2]-geo.bounds[0]}});}
 return <section className="site-actions parchment-card rounded-xl p-3 grid gap-3"><label>Place in mainland Portugal or coordinates (latitude then longitude)<input placeholder="39.474593 -8.197029" data-testid="aerial-query" className="block border p-2" value={query} onChange={e=>{Q(e.target.value);P([]);V(null);S(null)}}/></label><label>Site width (m) <input type="number" min="50" max="2000" value={width} onChange={e=>W(e.target.value)}/></label>
 <button className="site-action-primary" disabled={busy} onClick={()=>run(async()=>{const cleaned=query.trim().replace(/[,;]\s*$/, "");const hits=(await geocode(parseCoordinates(cleaned)?cleaned:query)).filter(p=>!p.country_code||p.country_code==="PT");P(hits);if(!hits.length)E("No Portuguese place found.");})}>Search</button>
 {places.map(p=><div key={p.id} className="flex flex-wrap gap-2"><button className="site-action-primary" disabled={busy} onClick={()=>run(()=>load(p))}>Use aerial · {p.id === "coords" ? `${p.latitude}, ${p.longitude}` : p.name} {p.admin1}</button> <button disabled={busy} onClick={()=>run(async()=>{V({p,geo:siteGrid(p.longitude,p.latitude,2000)});S(null);})}>Draw site box</button></div>)}
 {preview && <div><p>Drag a square over your site.</p><svg aria-label="Select a square aerial extent" viewBox="0 0 1 1" style={{width:"min(100%,400px)",touchAction:"none"}} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);origin.current=position(e);S(null)}} onPointerMove={drag} onPointerUp={e=>{drag(e);origin.current=null}} onPointerCancel={()=>{origin.current=null;S(null)}}>
 <image width="1" height="1" href={aerialURL(preview.geo,768)}/>{box&&<rect x={box[0]} y={box[1]} width={box[2]} height={box[2]} fill="none" stroke="yellow" strokeWidth=".006"/>}</svg>
 <button className="site-action-primary" disabled={busy||!box||box[2]<.025} onClick={()=>run(()=>load(preview.p,boxedGrid()))}>Use selected box</button></div>}<small>{credit} · Search sends the place to Open-Meteo and the chosen extent to DGT.</small><p role="status">{busy?"Loading…":error}</p></section>;
}
