// Terra Draw keeps vertex "coordinatePoint" helpers in its snapshot. They are saved, because restoring editing
// depends on them, but they are not things the user drew: they never count as points, trees or features.
export function drawnFeatures(features = []) {
  return features.filter(f => !f?.properties?.coordinatePoint && !f?.properties?.midPoint && !f?.properties?.selectionPoint);
}

function haversine(a, b) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad, dLon = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
/** Length along a drawn polyline (follows curves as drawn). An approximation from the basemap, never a survey. */
export function lineLengthM(coords = []) {
  let m = 0;
  for (let i = 1; i < coords.length; i++) m += haversine(coords[i - 1], coords[i]);
  return m;
}
/** Lines drawn in Map Mode, with their approximate length and existing/proposed status. */
export function mapLines(mapPlan) {
  return drawnFeatures(mapPlan?.features || [])
    .filter(f => f.geometry?.type === "LineString")
    .map((f, i) => ({
      id: String(f.id ?? i),
      lengthM: Math.round(lineLengthM(f.geometry.coordinates || []) * 10) / 10,
      vertices: (f.geometry.coordinates || []).length,
      status: f.properties?.edenStatus || "unmarked",
    }));
}
