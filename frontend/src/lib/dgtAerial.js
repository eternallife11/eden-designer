// Official Portuguese orthophotos. Opt-in only: the provider receives map viewport requests.
export const DGT_WMS = "https://geo.dgterritorio.gov.pt/wms/ortos2025";
export const DGT_CAPABILITIES = DGT_WMS + "?service=WMS&request=GetCapabilities&version=1.3.0";
export const DGT_ATTRIBUTION = 'Fonte: Direção-Geral do Território (DGT) · Ortofotos 2025 · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>';
const children = (node, name) => Array.from(node?.children || []).filter(el => el.localName === name);
const childText = (node, name) => children(node, name)[0]?.textContent?.trim() || "";
export function parseDgtCapabilities(xml) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror") || doc.documentElement?.localName !== "WMS_Capabilities") throw new Error("Invalid WMS capabilities");
  const capability = children(doc.documentElement, "Capability")[0];
  const request = children(capability, "Request")[0];
  const formats = children(children(request, "GetMap")[0], "Format").map(el => el.textContent.trim());
  const format = ["image/jpeg", "image/png"].find(f => formats.includes(f));
  if (!format) throw new Error("No supported raster format");
  const candidates = [];
  function walk(layer, inherited = []) {
    const crs = [...inherited, ...children(layer, "CRS").map(el => el.textContent.trim())];
    const name = childText(layer, "Name");
    if (crs.includes("EPSG:3857") && ["ortos2025-rgb", "ortos2025"].includes(name.toLowerCase())) candidates.push(name);
    children(layer, "Layer").forEach(l => walk(l, crs));
  }
  children(capability, "Layer").forEach(l => walk(l));
  const name = candidates.find(n => n.toLowerCase() === "ortos2025-rgb") || candidates[0];
  if (!name) throw new Error("Expected DGT RGB layer or projection not advertised");
  return { name, format };
}
export function dgtTileUrl({ name, format }) {
  if (!["ortos2025-rgb", "ortos2025"].includes(name.toLowerCase()) || !["image/jpeg", "image/png"].includes(format)) throw new Error("Unsupported layer");
  return DGT_WMS + "?service=WMS&version=1.3.0&request=GetMap&layers=" + encodeURIComponent(name) + "&styles=&format=" + encodeURIComponent(format) + "&crs=EPSG:3857&width=256&height=256&bbox={bbox-epsg-3857}";
}
export async function discoverDgtLayer(signal) {
  const response = await fetch(DGT_CAPABILITIES, { signal, credentials: "omit", referrerPolicy: "no-referrer" });
  if (!response.ok) throw new Error("WMS unavailable");
  return parseDgtCapabilities(await response.text());
}
