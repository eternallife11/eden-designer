# 46 · Living Maps & Terrain — December 17 2026
Draft development checkpoint, not a release. Preserve the approved beta (0aed45b) and local project compatibility. No client assets in GitHub.

## Implemented in this draft
- Opt-in Portugal 2025 aerial layer in geographic Map Mode, street-map fallback, opacity, metric scale, visible DGT attribution.
- Discover only known DGT RGB layer names from WMS 1.3 capabilities; require advertised EPSG:3857 and JPEG/PNG. No unverified URL guess beyond the official service.
- GeoJSON export of user-drawn geometry, excluding editing helpers and internal project metadata. Coordinates are geographic, not cadastral survey evidence.
- Narrow CSP allowance for the official DGT host. No API key, account or paid AI.
- Parser tests. UI translations are drafts.

## Evidence and gate
DGT metadata: https://snig.dgterritorio.gov.pt/rndg/srv/api/records/96d83932-f957-40d6-a2ea-3a25751c4b2d
Official open ortho catalogue: https://www.dgterritorio.gov.pt/novo-catalogo-de-ortofotos-de-portugal-continental-no-centro-de-dados-da-dgt
Official LiDAR: https://www.dgterritorio.gov.pt/descarregamento-de-dados-lidar-de-portugal-continental
MapLibre WMS: https://maplibre.org/maplibre-gl-js/docs/examples/add-a-wms-source/
Actual WMS capabilities and CORS could not be fetched in this session. Verify exact name, CRS, browser access, image content, coverage, attribution and provider usage limits before merge. If unavailable, retain downloadable imagery route. Do not silently introduce an unrestricted proxy. Use mocked WMS to verify layer switching, drawing preservation, errors, export and mobile; separately verify live requests in browser. Test CSP, Worker size, old projects, print, full CI, Safari and phone. Confirm no request until opt-in. The raster background is not a land survey.

## Next milestones (not implemented)
1. Source library: Portugal DGT 25 cm orthophotos, older DGT imagery, open 0.5 m/2 m DTM and DSM; DGT CDD Downloader for QGIS. Add Portugal ICNF wildfire, APA water/environment, SNIG catalogue, official land use. Regional wind/IPMA and sun position calculations are context, not observed site conditions. Check licences/availability per layer, record capture date, resolution, attribution, modified status, coverage and accuracy. International fallbacks: Copernicus DEM (30 m), Sentinel-2 (10 m), OpenTopography, OpenStreetMap/OpenFreeMap. Never present 30 m DEM as garden-level topography or Google imagery as open licensed.
2. Private local import: preserve original PDF/DXF/DWG, PNG/JPEG/WebP, orthorectified drone imagery and GeoTIFF. Use PDF.js for PDF preview and geotiff.js for raster import after dependency review; DWG may require conversion by architect/QGIS. Hide annotations only on separate vector layers or manually masked copies; never regenerate or move fixed features. QGIS/GDAL georeference by control points with residuals and independent check distances, EPSG:3763 in mainland Portugal. Save affine/geographic transforms, opacity, lock/visibility, true north, coordinate system, and source metadata. Use IndexedDB or explicit file backups for large files, not unbounded localStorage.
3. One editable geographic project: migrate local metric Studio geometry and map geometry into explicit site coordinate frames with reversible transforms. Preserve original scenarios and saved projects; never automatically shift objects on changing background. Add GeoJSON import/export and full versioned project backup/restore, polygon areas, fence estimates and snapping. Same coordinates across views. Use proj4js after review. Keep unknown alignment explicit.
4. Analysis: derive hillshade, contours, slope, aspect from actual DTM with QGIS/GDAL; support tiled output and proper provenance. Add sun path (e.g. SunCalc), observed/seasonal wind, official wildfire hazard with current legislation review, drainage observations and derived catchment hypotheses. Terrain resolution is not survey accuracy. Field-check drainage, legal boundaries and earthworks; no automated construction dimensions.
5. 3D: MapLibre terrain with documented DEM tile format; separate Three.js/glTF scene for reusable original botanical assets and house geometry supplied by architect. Shared object IDs and positions, existing growth model with indicative stages and pruning. No per-plant animation or generated map required. Test performance on phones; keep 2D available. No paid services by default.
6. Client delivery: existing conditions, one sector-analysis map, designed masterplan, implementation plan/quantities; consistent Awakening Eden botanical style. Protect client photos/coordinates, no analytics or AI uploads without consent. Source-specific third-party requests must be disclosed. Do not use personal client data in automated tests.

Release only by separate approval and documented beta tag workflow after verified push CI; no main merge/deploy in this draft.
