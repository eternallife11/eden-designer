import { useEffect, useMemo, useRef, useState } from "react";
import { askConfirm } from "@/lib/confirm";
import { Link, useParams } from "react-router-dom";
import { Map as MapLibreMap, NavigationControl, ScaleControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  TerraDraw,
  TerraDrawPointMode,
  TerraDrawLineStringMode,
  TerraDrawPolygonMode,
  TerraDrawFreehandLineStringMode,
  TerraDrawSelectMode,
} from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import { Nav } from "@/components/Nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getProject, updateProject, cacheProject, readCache } from "@/lib/api";
import { useI18n } from "@/i18n";
import { parseDecimal } from "@/i18n/core";
import { Tip } from "@/components/onboarding/Tip";
import { saveFailKey } from "@/lib/saveErrors";
import { drawnFeatures } from "@/lib/mapFeatures";
import { AerialLayerControls } from "@/components/AerialLayerControls";
import { toast } from "sonner";

const DEFAULT_CENTER=[-8.0,39.5];
setWorkerUrl(`${process.env.PUBLIC_URL}/maplibre/maplibre-gl-worker.mjs`);
const MAP_STYLE="https://tiles.openfreemap.org/styles/bright";

function haversine(a,b){
  const R=6371000, rad=Math.PI/180;
  const lat1=a[1]*rad, lat2=b[1]*rad, dLat=(b[1]-a[1])*rad, dLon=(b[0]-a[0])*rad;
  const h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}
function lineLength(coords=[]){let m=0;for(let i=1;i<coords.length;i++)m+=haversine(coords[i-1],coords[i]);return m;}
function cleanFeatures(features=[]){return features.filter(f=>!f?.properties?.midPoint&&!f?.properties?.selectionPoint);}
// Larger grab radius for fingers than for a mouse pointer.
const POINTER_DISTANCE=(typeof window!=="undefined"&&window.matchMedia?.("(pointer: coarse)").matches)?56:40;

export default function MapMode(){
  const { id }=useParams();
  const { t:tr, fmtN }=useI18n();
  const [coordText,setCoordText]=useState(null);
  const mapEl=useRef(null), mapRef=useRef(null), drawRef=useRef(null);
  const [project,setProject]=useState(null), [state,setState]=useState(null);
  const [features,setFeatures]=useState([]), [mode,setMode]=useState("linestring");
  const [lng,setLng]=useState(DEFAULT_CENTER[0]), [lat,setLat]=useState(DEFAULT_CENTER[1]), [zoom,setZoom]=useState(14);
  const [ready,setReady]=useState(false), [busy,setBusy]=useState(false), [restoreFailed,setRestoreFailed]=useState(false);

  useEffect(()=>{(async()=>{try{const p=await getProject(id);hydrate(p);}catch{const c=readCache(id);if(c)hydrate(c);else toast.error(tr("map.loadFail"));}})();},[id]); // eslint-disable-line react-hooks/exhaustive-deps
  function hydrate(p){const s=p.state||{}, m=s.mapPlan||{};setProject(p);setState(s);setFeatures(m.features||[]);const c=m.center||DEFAULT_CENTER;setLng(c[0]);setLat(c[1]);setZoom(m.zoom||14);cacheProject(p);}

  useEffect(()=>{
    if(!project||!mapEl.current||mapRef.current)return;
    const map=new MapLibreMap({container:mapEl.current,style:MAP_STYLE,center:[Number(lng),Number(lat)],zoom:Number(zoom),attributionControl:true});
    map.addControl(new NavigationControl({showCompass:true,showZoom:true}),"top-right");
    map.addControl(new ScaleControl({maxWidth:100,unit:"metric"}),"bottom-left");
    mapRef.current=map;
    map.on("error", event => console.error("MapLibre error", event.error));
    map.once("load",()=>{
      const draw=new TerraDraw({
        adapter:new TerraDrawMapLibreGLAdapter({map}),
        modes:[
          new TerraDrawPointMode({editable:true,pointerDistance:POINTER_DISTANCE}),
          new TerraDrawLineStringMode({editable:true,showCoordinatePoints:true,pointerDistance:POINTER_DISTANCE,styles:{lineStringColor:"#2F5D3A",lineStringWidth:4}}),
          new TerraDrawPolygonMode({editable:true,showCoordinatePoints:true,pointerDistance:POINTER_DISTANCE}),
          new TerraDrawFreehandLineStringMode({pointerDistance:POINTER_DISTANCE,styles:{lineStringColor:"#3B7B7E",lineStringWidth:4}}),
          new TerraDrawSelectMode({ pointerDistance: POINTER_DISTANCE, flags: { polygon: { feature: { draggable: true, coordinates: { draggable: true, midpoints: true } } }, linestring: { feature: { draggable: true, coordinates: { draggable: true, midpoints: true } } }, point: { feature: { draggable: true } } } }),
        ],
      });
      draw.start();
      if(features.length){try{draw.addFeatures(features);}catch{setRestoreFailed(true);toast.error(tr("map.restoreFailed"));}}
      draw.setMode(mode);
      draw.on("change",()=>setFeatures(cleanFeatures(draw.getSnapshot())));
      draw.on("finish",()=>setFeatures(cleanFeatures(draw.getSnapshot())));
      drawRef.current=draw; setReady(true);
    });
    map.on("moveend",()=>{const c=map.getCenter();setLng(Number(c.lng.toFixed(6)));setLat(Number(c.lat.toFixed(6)));setZoom(Number(map.getZoom().toFixed(2)));});
    return()=>{try{drawRef.current?.stop();}catch{} drawRef.current=null;map.remove();mapRef.current=null;setReady(false);};
  // Rebuild only when a different project opens: saving must keep the map, its selection and the scroll position.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[project?.id]);

  useEffect(()=>{if(ready&&drawRef.current){try{drawRef.current.setMode(mode);}catch{}}},[mode,ready]);
  const drawn=useMemo(()=>drawnFeatures(features),[features]);
  const metrics=useMemo(()=>{let lines=0,meters=0,polygons=0,points=0;for(const f of drawn){if(f.geometry?.type==="LineString"){lines++;meters+=lineLength(f.geometry.coordinates||[]);}else if(f.geometry?.type==="Polygon")polygons++;else if(f.geometry?.type==="Point")points++;}return{lines,meters,polygons,points};},[drawn]);

  function goToCoordinates(){
    const px=parseDecimal(coordText?coordText.lng:String(lng),{allowNegative:true}), py=parseDecimal(coordText?coordText.lat:String(lat),{allowNegative:true});
    // ambiguous or unreadable input is rejected, never guessed
    if(!px.ok||!py.ok||px.empty||py.empty)return toast.error(tr(px.reason==="ambiguous"||py.reason==="ambiguous"?"map.coordAmbiguous":"map.coordInvalid"));
    const x=px.value,y=py.value;
    if(x<-180||x>180||y<-90||y>90)return toast.error(tr("map.coordInvalid"));
    setCoordText(null);
    mapRef.current?.flyTo({center:[x,y],zoom:Math.max(12,Number(zoom)||14)});
  }
  function useDevicePosition(){if(!navigator.geolocation)return toast.error(tr("map.noGeo"));navigator.geolocation.getCurrentPosition(pos=>{const x=pos.coords.longitude,y=pos.coords.latitude;setCoordText(null);setLng(x);setLat(y);mapRef.current?.flyTo({center:[x,y],zoom:17});},()=>toast.error(tr("map.geoDenied")),{enableHighAccuracy:true,timeout:12000});}
  function markSelected(status){const d=drawRef.current;if(!d)return;const sel=d.getSnapshot().find(f=>f.properties?.selected&&!f.properties?.coordinatePoint);if(!sel)return toast.message(tr("map.chooseSelect"));d.updateFeatureProperties(sel.id,{edenStatus:status});setFeatures(cleanFeatures(d.getSnapshot()));toast.success(tr("map.marked",{status:tr(status==="existing"?"map.existing":"map.proposed")}));}
  function clearMap(){askConfirm(tr("map.clearConfirm")).then(ok=>{if(!ok)return;drawRef.current?.clear();setFeatures([]);});}
  function exportGeometry(){
    const snapshot=drawnFeatures(drawRef.current?.getSnapshot?.()||features);
    const collection={type:"FeatureCollection",features:snapshot.filter(f=>["Point","LineString","Polygon"].includes(f.geometry?.type)).map(f=>({type:"Feature",geometry:f.geometry,properties:{edenStatus:f.properties?.edenStatus||"unmarked",provenance:"user-drawn geographic geometry; not survey"}}))};
    const url=URL.createObjectURL(new Blob([JSON.stringify(collection,null,2)],{type:"application/geo+json"}));
    const a=document.createElement("a");a.href=url;a.download="eden-map.geojson";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function save(){if(!state||restoreFailed)return;const snapshot=cleanFeatures(drawRef.current?.getSnapshot?.()||features);const c=mapRef.current?.getCenter();const mapPlan={features:snapshot,center:c?[c.lng,c.lat]:[Number(lng),Number(lat)],zoom:mapRef.current?.getZoom?.()||zoom,style:MAP_STYLE,updatedAt:new Date().toISOString(),truthStatus:"user-drawn geographic geometry"};const next={...state,mapPlan};setBusy(true);try{const p=await updateProject(id,{state:next});setProject(p);setState(next);setFeatures(snapshot);cacheProject(p);toast.success(tr("map.saved"));}catch(err){toast.error(tr(saveFailKey(err)));}finally{setBusy(false);}}

  if(!project||!state)return <div className="min-h-screen"><Nav/><div className="p-6 text-sm" role="status">{tr("cr.ui.loading")}</div></div>;
  return <div className="min-h-screen botanical-page-wash"><Nav project={project}/><main className="max-w-7xl mx-auto px-4 sm:px-5 py-7">
    <section className="grid lg:grid-cols-[1fr_370px] gap-5 items-start"><div><span className="chip">{tr("map.chip")}</span><h1 className="serif text-3xl sm:text-5xl text-[color:var(--forest-dark)] mt-2">{tr("map.h1")}</h1><p className="mt-3 text-[color:var(--ink-soft)] max-w-3xl">{tr("map.intro")}</p></div><aside className="parchment-card rounded-3xl p-5"><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">{tr("map.truth")}</div><p className="text-xs text-[color:var(--ink-soft)] mt-2">{tr("map.truthBody")}</p><div className="mt-3 text-xs"><strong data-testid="map-feature-count">{drawn.length}</strong> {tr("map.features")} · <strong>{fmtN(metrics.meters,{maximumFractionDigits:1})} m</strong> {tr("map.ofLines")}</div><div className="mt-1 text-xs" data-testid="map-status-counts">{tr("map.existing")}: {drawn.filter(f=>f.properties?.edenStatus==="existing").length} · {tr("map.proposed")}: {drawn.filter(f=>f.properties?.edenStatus==="proposed").length} · {tr("map.unmarked")}: {drawn.filter(f=>!f.properties?.edenStatus).length}</div></aside></section>

    <section className="mt-6 parchment-card rounded-3xl p-4"><div className="grid sm:grid-cols-[1fr_1fr_auto_auto] gap-2 items-end"><label className="text-xs">{tr("map.lng")}<Input inputMode="decimal" autoComplete="off" value={coordText?coordText.lng:fmtN(lng,{maximumFractionDigits:6})} onChange={e=>setCoordText({lng:e.target.value,lat:coordText?coordText.lat:fmtN(lat,{maximumFractionDigits:6})})} className="mt-1 bg-white/70" data-testid="map-lng"/></label><label className="text-xs">{tr("map.lat")}<Input inputMode="decimal" autoComplete="off" value={coordText?coordText.lat:fmtN(lat,{maximumFractionDigits:6})} onChange={e=>setCoordText({lat:e.target.value,lng:coordText?coordText.lng:fmtN(lng,{maximumFractionDigits:6})})} className="mt-1 bg-white/70" data-testid="map-lat"/></label><Button variant="outline" className="eden-btn-ghost rounded-full min-h-[44px]" onClick={goToCoordinates} data-testid="map-go">{tr("map.go")}</Button><Button variant="outline" className="eden-btn-ghost rounded-full min-h-[44px]" onClick={useDevicePosition}>{tr("map.device")}</Button></div></section>

    <div className="mt-4 grid gap-2 max-w-3xl"><Tip id="mapDraw" /><Tip id="wMap" tracks={["water"]} /></div>
    <section className="mt-4 parchment-card rounded-3xl p-3 sm:p-4"><AerialLayerControls key={id} mapRef={mapRef} ready={ready} onExport={exportGeometry}/><div className="flex flex-wrap gap-2 items-center pb-3"><span className="text-[10px] uppercase tracking-widest text-[color:var(--ink-soft)]">{tr("map.draw")}</span>{[["linestring","map.m.line"],["polygon","map.m.area"],["point","map.m.point"],["freehand-linestring","map.m.free"],["select","map.m.select"]].map(([id,label])=><button key={id} type="button" onClick={()=>setMode(id)} aria-pressed={mode===id} className={`rounded-full px-3 py-2 min-h-[40px] text-xs border ${mode===id?"bg-[color:var(--forest)] text-white border-[color:var(--forest)]":"eden-btn-ghost"}`}>{tr(label)}</button>)}{mode==="select"&&<><button onClick={()=>markSelected("existing")} className="eden-btn-ghost rounded-full px-3 py-1.5 text-xs min-h-[40px]" data-testid="map-mark-existing">{tr("map.markExisting")}</button><button onClick={()=>markSelected("proposed")} className="eden-btn-ghost rounded-full px-3 py-1.5 text-xs min-h-[40px]" data-testid="map-mark-proposed">{tr("map.markProposed")}</button></>}<button onClick={clearMap} className="eden-btn-ghost rounded-full px-3 py-1.5 min-h-[40px] text-xs">{tr("map.clear")}</button></div><div ref={mapEl} className="w-full h-[62vh] min-h-[440px] rounded-2xl overflow-hidden border border-[color:var(--stone-dark)]" data-testid="maplibre-map"/></section>

    <section className="mt-5 grid md:grid-cols-3 gap-3"><div className="botanical-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">{tr("map.lines")}</div><div className="serif text-3xl">{metrics.lines}</div><div className="text-xs text-[color:var(--ink-soft)]">≈ {fmtN(metrics.meters,{maximumFractionDigits:1})} m {tr("map.total")}</div></div><div className="botanical-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">{tr("map.areas")}</div><div className="serif text-3xl">{metrics.polygons}</div><div className="text-xs text-[color:var(--ink-soft)]">{tr("map.areasHint")}</div></div><div className="botanical-card rounded-2xl p-4"><div className="text-[10px] uppercase tracking-widest text-[color:var(--moss)]">{tr("map.points")}</div><div className="serif text-3xl" data-testid="map-points-count">{metrics.points}</div><div className="text-xs text-[color:var(--ink-soft)]">{tr("map.pointsHint")}</div></div></section>

    <section className="mt-6 flex flex-wrap gap-3 justify-between items-center"><div className="flex flex-wrap gap-2"><Button onClick={save} disabled={busy||!ready||restoreFailed} className="eden-btn-primary rounded-full px-5 min-h-[44px]">{busy?tr("save.saving"):tr("map.save")}</Button><Link to={`/project/${id}/visual-plan`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">{tr("map.photo")}</Link><Link to={`/project/${id}/scenarios`} className="eden-btn-ghost rounded-full px-4 py-2 text-sm">{tr("map.scenarios")}</Link></div><p className="text-xs text-[color:var(--ink-soft)] max-w-lg">{tr("map.basemap")}</p></section>
  </main></div>;
}
