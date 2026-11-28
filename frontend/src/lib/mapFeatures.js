// Terra Draw keeps vertex "coordinatePoint" helpers in its snapshot. They are saved, because restoring editing
// depends on them, but they are not things the user drew: they never count as points, trees or features.
export function drawnFeatures(features = []) {
  return features.filter(f => !f?.properties?.coordinatePoint && !f?.properties?.midPoint && !f?.properties?.selectionPoint);
}
