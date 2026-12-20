# Living Maps, terrain and QGIS checkpoint

Studio uses mainland Portuguese grid metres (ETRS89 / PT-TM06, EPSG:3763). Positive Studio y points south. Grid north is at the top. Search a place or enter coordinates, then use the location or drag a square within its 2 km overview. A DGT GetMap request supplies a north-up, uniformly scaled RGB image. The project records its bounds, pixel resolution, attribution and editing history through the normal Studio save. Aerial import creates a separate basemap; aligning existing drawings from another map is a separate task.

The official aerial data is attributed on the canvas, in the project/report, in GeoJSON and in the georeferenced PNG download. WGS84 GeoJSON uses longitude, latitude. Projected GeoJSON uses the legacy CRS member for QGIS. PNG export includes the original georeferenced basemap, a pixel-centred PGW, PRJ and credits. Reference import reads vector coordinates only. Each import replaces the previous reference overlay.

Download mainland MDT-2m GeoTIFF via the DGT CDD portal using the displayed site bounds. Pick an overlapping tile. Only valid window samples participate. Marching squares interpolates contour segments, slope shading uses the steepest downhill neighbour, and contributing pixel counts on strictly descending D8 paths highlight likely flow concentrations. Flat ground, depressions, culverts and engineered drainage need field interpretation. Each import replaces the previous terrain layer. A tile edge can leave part of the site blank. No multi-tile mosaicking, hydrological conditioning or survey accuracy is claimed.

## Evidence

- PASS: live DGT WMS capabilities advertise EPSG:3763. Live RGB GetMap loaded on desktop and 390 px touch-emulated Chromium with public Coimbra coordinates.
- PASS: 368 Jest tests, including all contour intervals, coordinate orientation, the world-file half pixel and WGS84 export.
- PASS: browser tests with a synthetic projected GeoTIFF exercise three contour intervals, shading and flow overlays, reference formats, both GeoJSON downloads and a zipped georeferenced PNG. No client raster was used.
- PASS: public DGT tile MDT-2m-194279-06-2024 (500 × 500, 2 m, EPSG:3763, NoData -999) imported on desktop and 390 px emulated phone. Three contour intervals, overlays and reload passed.
- PASS: QGIS 4.4 API loaded the exported EPSG:3763 aerial and vectors and WGS84 vectors, wrote a WGS84 copy with 148 features, and Studio accepted it. QGIS headless shutdown raised a mutex error after the successful checks.
- On a 250 m sample of the real tile, the 2 m contours had 2,260 matched segment endpoints versus GDAL contours. Mean nearest distance was 0.172 m and maximum 0.998 m after bilinear resampling. This is an algorithm comparison, not a survey-accuracy claim. Nearest-neighbour sampling previously shifted contours by up to 1.414 m for half-cell-aligned sites and was replaced with bilinear interpolation.
- NOT TESTED: unaided first-time use on a physical phone, physical iOS/Safari, visual inspection in the QGIS desktop application.
- No anonymous CDD tile discovery endpoint was verified. The fallback is portal download and browser import. The optional QGS project is omitted.

Sources: [official DGT LiDAR download](https://www.dgterritorio.gov.pt/descarregamento-de-dados-lidar-de-portugal-continental), [DGT CDD](https://cdd.dgterritorio.gov.pt/), [QGIS Portugal CDD downloader and account requirements](https://github.com/qgispt/dgtcd_downer), [DGT aerial capabilities](https://geo.dgterritorio.gov.pt/wms/ortos2025?service=WMS&request=GetCapabilities&version=1.3.0).
