// The browser worker and its shared module must match the installed MapLibre release.
const fs = require('fs');
const path = require('path');
test('vendored MapLibre worker modules match the installed dependency', () => {
  for (const file of ['maplibre-gl-worker.mjs', 'maplibre-gl-shared.mjs']) {
    const vendored = fs.readFileSync(path.resolve(process.cwd(), 'public/maplibre', file));
    const installed = fs.readFileSync(path.resolve(process.cwd(), 'node_modules/maplibre-gl/dist', file));
    expect(vendored.equals(installed)).toBe(true);
  }
});
