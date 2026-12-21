import {useEffect,useRef,useState} from "react";
import {readTerrain} from "@/lib/readTerrain";
import {designFeatures,geographic} from "@/lib/siteGrid";
import {readReference,rasterZip} from "@/lib/siteExchange";
const label="Derived from DGT LiDAR, not a survey";
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
export function SiteLayers({map,scenario,patch}){
 const [file,F]=useState(null),[interval,I]=useState(1),[msg,M]=useState("");const worker=useRef(null);
 useEffect(()=>()=>worker.current?.terminate(),[]);
 function derive(){worker.current?.terminate();M("Reading terrain…");const w=new Worker(new URL("../../lib/terrainWorker.js",import.meta.url));worker.current=w;
 w.onerror=()=>{M("Terrain processing failed.");w.terminate();};w.onmessage=({data:d})=>{w.terminate();if(d.error){M(d.error);return;}
 const c=document.createElement("canvas");c.width=c.height=d.n;const ctx=c.getContext("2d");ctx.putImageData(new ImageData(d.shade,d.n,d.n),0,0);
 function raster(lines,color){const layer=document.createElement("canvas");layer.width=layer.height=1024;const pen=layer.getContext("2d"),k=1024/(d.step*d.n);pen.strokeStyle=color;pen.beginPath();for(const [a,b] of lines){pen.moveTo(a[0]*k,a[1]*k);pen.lineTo(b[0]*k,b[1]*k);}pen.stroke();return layer.toDataURL();}
 patch({terrain:{interval,label,shade:c.toDataURL(),contours:raster(d.lines.map(x=>x.slice(1)),"#7b5835"),flow:raster(d.flow,"#166f89")}});M(label);};
 file.arrayBuffer().then(buffer=>readTerrain(buffer,map.geo.bounds)).then(grid=>w.postMessage({...grid,interval},[grid.v.buffer])).catch(e=>{M(e.message);w.terminate()});}
 return <details className="site-actions parchment-card rounded-xl p-3"><summary>Terrain &amp; QGIS</summary><p>{map.geo.credit}</p>
 <div className="flex flex-wrap gap-2">{[true,false].map(w=> <button key={String(w)} onClick={()=>download(new Blob([JSON.stringify(designFeatures(scenario,map,w))],{type:"application/json"}),w?"design-wgs84.geojson":"design-3763.geojson")}>GeoJSON {w?"WGS84":"EPSG:3763"}</button>)}<button onClick={async()=>{try{download(new Blob([await rasterZip(map)]),"site-georeferenced.zip")}catch(e){M(e.message)}}}>PNG + world file</button></div>
 <label>Import GeoJSON / KML / KMZ <input type="file" accept=".geojson,.json,.kml,.kmz" onChange={async e=>{const f=e.target.files[0];if(f)try{const lines=await readReference(f,map);patch({reference:lines});M("Reference imported.");}catch(err){M(err.message)}}}/></label>
 <p><a href="https://cdd.dgterritorio.gov.pt/" target="_blank" rel="noreferrer">Download MDT-2m from DGT CDD</a> · Site box in EPSG:3763: {map.geo.bounds.map(Math.round).join(", ")} · WGS84: {[...geographic(map.geo.bounds.slice(0,2)),...geographic(map.geo.bounds.slice(2))].map(v=>v.toFixed(6)).join(", ")}</p>
 <label>Import DGT MDT 2 m GeoTIFF <input type="file" accept=".tif,.tiff" onChange={e=>{const f=e.target.files[0];if(f?.size>128*1024*1024){F(null);M("Choose a tile smaller than 128 MB.");}else F(f);}}/></label>
 <label>Contour interval <select value={interval} onChange={e=>I(Number(e.target.value))}>{[0.5,1,2].map(v=><option key={v} value={v}>{v} m</option>)}</select></label>
 <button disabled={!file} onClick={derive}>Derive contours, slope shading and downhill flow</button><p>{map.terrain&&label} {map.terrain&&map.terrain.interval+" m"}</p><p role="status">{msg}</p></details>;
}
