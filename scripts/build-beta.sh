#!/usr/bin/env bash
# Build the public browser-only beta into frontend/build-beta, with security headers.
# Deploy:  npx wrangler deploy --config wrangler.beta.jsonc
set -euo pipefail
cd "$(dirname "$0")/../frontend"
OUT="${BUILD_PATH:-build-beta}"
REACT_APP_DEMO=1 REACT_APP_BETA=1 PUBLIC_URL=. REACT_APP_BACKEND_URL="" \
REACT_APP_EDEN_VERSION="${REACT_APP_EDEN_VERSION:-beta-1}" \
REACT_APP_EDEN_COMMIT="${REACT_APP_EDEN_COMMIT:-$(git rev-parse --short HEAD 2>/dev/null || echo unknown)}" \
REACT_APP_EDEN_BUILT_AT="$(date -u +%FT%TZ)" \
CI=false GENERATE_SOURCEMAP=false INLINE_RUNTIME_CHUNK=false BUILD_PATH="$OUT" npx craco build

# Offline shell: the service worker precaches the app (not the paintings or knowledge files,
# which are cached when first opened). VERSION changes with every build.
PRECACHE=$(cd "$OUT" && { echo ./; echo index.html; echo manifest.webmanifest; ls icons/*.png static/js/*.js static/css/*.css maplibre/*.mjs 2>/dev/null; } | sed 's/.*/"&"/' | paste -sd, -)
SW_VERSION="$(git rev-parse --short HEAD 2>/dev/null || echo dev)-$(date -u +%Y%m%d%H%M%S)"
sed -i "s|__PRECACHE__|[$PRECACHE]|; s|__VERSION__|$SW_VERSION|" "$OUT/sw.js"

# Allow each inline script by its hash, never 'unsafe-inline'.
HASHES=""
while IFS= read -r s; do
  [ -z "$s" ] && continue
  HASHES="$HASHES 'sha256-$(printf '%s' "$s" | openssl dgst -sha256 -binary | base64)'"
done < <(grep -o '<script>[^<]*</script>' "$OUT/index.html" | sed 's/^<script>//;s/<\/script>$//')

CSP="default-src 'self'; script-src 'self'$HASHES; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https://tiles.openfreemap.org https://geo.dgterritorio.gov.pt; connect-src 'self' https://fonts.googleapis.com https://geocoding-api.open-meteo.com https://archive-api.open-meteo.com https://tiles.openfreemap.org https://geo.dgterritorio.gov.pt; worker-src 'self' blob:; child-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests"

cat > "$OUT/_headers" <<HDR
/*
  Content-Security-Policy: $CSP
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(self), payment=()
  Strict-Transport-Security: max-age=31536000
  X-Robots-Tag: noindex

/index.html
  Cache-Control: no-cache

/sw.js
  Cache-Control: no-cache

/manifest.webmanifest
  Cache-Control: no-cache

/static/*
  Cache-Control: public, max-age=31536000, immutable
HDR
echo "beta built in frontend/$OUT"
