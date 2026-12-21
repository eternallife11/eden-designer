import { parseDgtCapabilities, dgtTileUrl } from "./dgtAerial";
const xml = (layer) => '<WMS_Capabilities xmlns="http://www.opengis.net/wms" version="1.3.0"><Capability><Request><GetMap><Format>image/jpeg</Format><Format>image/png</Format></GetMap></Request><Layer><CRS>EPSG:3857</CRS>'+layer+'</Layer></Capability></WMS_Capabilities>';
test("discovers a named RGB layer and inherited web mercator projection", () => {
  const found = parseDgtCapabilities(xml("<Layer><Name>Ortos2025-RGB</Name></Layer>"));
  expect(found).toEqual({ name: "Ortos2025-RGB", format: "image/jpeg" });
  expect(dgtTileUrl(found)).toContain("bbox={bbox-epsg-3857}");
  expect(dgtTileUrl(found)).toContain("crs=EPSG:3857");
});
test("rejects malformed, unsupported and unrelated services", () => {
  expect(() => parseDgtCapabilities("<broken")).toThrow();
  expect(() => parseDgtCapabilities(xml("<Layer><Name>unrelated</Name></Layer>"))).toThrow();
  expect(() => dgtTileUrl({name:"evil",format:"image/jpeg"})).toThrow();
});
