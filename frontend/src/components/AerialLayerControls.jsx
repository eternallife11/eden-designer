import { useEffect, useState } from "react";
import { useI18n } from "@/i18n";
import { discoverDgtLayer, dgtTileUrl, DGT_ATTRIBUTION } from "@/lib/dgtAerial";
const ID = "eden-dgt-aerial-2025";
const COPY = {
 en: ["Map background","Street map","Portugal aerial 2025 (experimental)","Aerial opacity","Loading official aerial source…","Aerial service unavailable. Return to street map or download imagery directly.","Aerial requests go to DGT. Coverage: mainland Portugal. Not a boundary survey.","Download aerial and terrain data","Export drawn geometry (.geojson)"],
 "pt-PT": ["Fundo do mapa","Mapa de ruas","Ortofotos de Portugal 2025 (experimental)","Opacidade da imagem","A carregar a fonte oficial…","Serviço indisponível. Volte ao mapa de ruas ou descarregue as imagens.","Os pedidos são enviados à DGT. Portugal continental. Não é um levantamento de limites.","Descarregar ortofotos e terreno","Exportar geometria desenhada (.geojson)"],
 "pt-BR": ["Fundo do mapa","Mapa de ruas","Ortofotos de Portugal 2025 (experimental)","Opacidade da imagem","Carregando a fonte oficial…","Serviço indisponível. Volte ao mapa de ruas ou baixe as imagens.","As solicitações são enviadas à DGT. Portugal continental. Não é um levantamento de limites.","Baixar ortofotos e terreno","Exportar geometria desenhada (.geojson)"],
 de: ["Kartenhintergrund","Straßenkarte","Portugal Luftbilder 2025 (experimentell)","Bilddeckkraft","Offizielle Luftbilder werden geladen…","Bilddienst nicht verfügbar. Straßenkarte nutzen oder Bilder herunterladen.","Anfragen gehen an DGT. Portugiesisches Festland. Keine Grenzvermessung.","Luftbilder und Geländedaten herunterladen","Geometrie exportieren (.geojson)"],
 es: ["Fondo del mapa","Mapa de calles","Ortofotos de Portugal 2025 (experimental)","Opacidad de la imagen","Cargando imágenes oficiales…","Servicio no disponible. Vuelve al mapa de calles o descarga las imágenes.","Las solicitudes se envían a DGT. Portugal continental. No es un levantamiento de lindes.","Descargar ortofotos y terreno","Exportar geometría dibujada (.geojson)"]
};
export function AerialLayerControls({mapRef, ready, onExport}) {
  const {lang} = useI18n();
  const c = COPY[lang] || COPY.en;
  const [enabled,setEnabled] = useState(false), [opacity,setOpacity] = useState(1), [status,setStatus] = useState("idle");
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !enabled) return;
    const controller = new AbortController();
    let disposed = false;
    const error = event => { if (event.sourceId === ID && !disposed) setStatus("error"); };
    map.on("error", error);
    setStatus("loading");
    const timeout = setTimeout(() => controller.abort(), 15000);
    discoverDgtLayer(controller.signal).then(config => {
      if (disposed) return;
      map.addSource(ID, {type:"raster", tiles:[dgtTileUrl(config)], tileSize:256, bounds:[-9.6,36.8,-6.0,42.2], minzoom:9, maxzoom:19, attribution:DGT_ATTRIBUTION});
      // Put the aerial below street labels and all interactive Terra Draw layers.
      const before = map.getStyle().layers.find(l => l.type === "symbol")?.id;
      map.addLayer({id:ID,type:"raster",source:ID,paint:{"raster-opacity":1}}, before);
      setStatus("ready");
    }).catch(() => { if (!disposed) setStatus("error"); }).finally(() => clearTimeout(timeout));
    return () => {
      disposed = true; clearTimeout(timeout); controller.abort();
      try { map.off("error",error); if(map.getLayer(ID)) map.removeLayer(ID); if(map.getSource(ID)) map.removeSource(ID); } catch { /* map already disposed */ }
    };
  },[enabled,ready,mapRef]);
  useEffect(() => { const map=mapRef.current; if (ready && enabled && map?.getLayer(ID)) map.setPaintProperty(ID,"raster-opacity",opacity); },[ready,enabled,opacity,status,mapRef]);
  return <section className="mb-3 grid gap-2 text-sm" aria-label={c[0]}>
    <label className="flex flex-wrap gap-2 items-center">{c[0]}
      <select value={enabled?"aerial":"street"} disabled={!ready} onChange={e=>{setStatus("idle");setEnabled(e.target.value==="aerial");}} className="rounded-lg border min-h-[44px] bg-white/70 px-2" data-testid="map-background">
        <option value="street">{c[1]}</option><option value="aerial">{c[2]}</option>
      </select>
    </label>
    {enabled && <><label className="flex gap-2 items-center">{c[3]} <input aria-label={c[3]} type="range" min="0" max="1" step=".05" value={opacity} onChange={e=>setOpacity(Number(e.target.value))}/></label>
      <p className="text-xs" role="status">{status==="loading"?c[4]:status==="error"?c[5]:c[6]}</p>
      <p className="text-xs">Fonte: Direção-Geral do Território (DGT) · Ortofotos 2025 · CC BY 4.0</p></>}
    <div className="flex gap-3 flex-wrap items-center"><a href="https://cdd.dgterritorio.gov.pt/" target="_blank" rel="noopener noreferrer" className="underline">{c[7]}</a>
    <button type="button" className="eden-btn-ghost rounded-full px-3 min-h-[44px]" disabled={!ready} onClick={onExport}>{c[8]}</button></div>
  </section>;
}
