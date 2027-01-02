// Water-wise bed types: wicking beds and ollas. Pure maths on what the person enters; every result is an estimate.

/** Wicking bed defaults: a 30 cm reservoir of gravel or scoria, about 30% of it open space that holds water.
 *  Real gaps vary with the stone (roughly 25–40%), so both stay editable. */
export const WICKING_DEFAULTS = { reservoirDepthCm: 30, voidPct: 30 };

/** Litres the reservoir holds: bed area × reservoir depth × share of open space. 1 m³ = 1000 L. */
export function wickingReservoirLitres({ w, h, reservoirDepthCm = WICKING_DEFAULTS.reservoirDepthCm, voidPct = WICKING_DEFAULTS.voidPct }) {
  if (!(w > 0 && h > 0 && reservoirDepthCm > 0 && voidPct > 0)) return null;
  return w * h * (reservoirDepthCm / 100) * (voidPct / 100) * 1000;
}

/** Days a store lasts when the bed uses `useMmPerDay` (1 mm over 1 m² = 1 L). Unknown use → null, never a guess. */
export function daysOfWater(litres, areaM2, useMmPerDay) {
  if (!(litres > 0 && areaM2 > 0 && useMmPerDay > 0)) return null;
  return litres / (areaM2 * useMmPerDay);
}

/** An olla waters roughly 30–50 cm around it, depending on the soil and the pot (practitioner estimate). */
export const OLLA_REACH_M = [0.3, 0.5];

/** About how many ollas cover a bed: fewest if each reaches 50 cm, most if each reaches 30 cm. */
export function ollasForArea(areaM2) {
  if (!(areaM2 > 0)) return null;
  const n = (r) => Math.max(1, Math.ceil(areaM2 / (Math.PI * r * r)));
  return { min: n(OLLA_REACH_M[1]), max: n(OLLA_REACH_M[0]) };
}
