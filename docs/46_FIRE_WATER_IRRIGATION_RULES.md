# 46 — Fire, water and irrigation rules (calculators for the designer)

Pure JavaScript calculators with Jest tests. No UI yet: the designer elements (drawing tools, panels, warnings) are
built on top of these and must import them, not re-implement the maths.

| File | What it gives |
|---|---|
| `frontend/src/data/fireRules.pt.js` | Fire distances with their source and kind, flammability starting list (`to_verify`), source links |
| `frontend/src/rules/fire.js` | Fire-zone checks around buildings, crown spacing, the eucalyptus buffer (open → green → normal) |
| `frontend/src/data/irrigationRefs.js` | Rain Bird, Hunter, Netafim and public engineering links; pipe sizes; 1.5 m/s limit |
| `frontend/src/rules/irrigation.js` | Pipe size, speed, friction, ring vs branch main, dripline maximum run, zones, runtime, pressure vessel |
| `frontend/src/rules/water.js` | Tank, cistern, pond and roof-harvest volumes; tank types; dry days covered; fire-access note |
| `frontend/src/rules/fireWaterIrrigation.test.js` | 24 tests |

## Honesty rules the UI must keep

- **Fire numbers are editable defaults, not law.** Show each value's `kind` (law summary, municipal guidance,
  practitioner, not checked) and `CHECK_NOTE`. `crownSpacingOtherM` is `null` (not checked): show "not checked",
  never a number. The annex of the regulation in force (Despacho 675/2026, revising Despacho 4223/2025) has not been
  read line by line yet.
- **Flammability ratings are `to_verify`.** Label them "first guide, to be checked". Unrated species are "unknown"
  and get their own warning in the green firebreak.
- **The 10–15 m open firebreak next to eucalyptus or pine is Awakening Eden field practice** (`kind: "practitioner"`),
  not a legal requirement.
- **Irrigation results are estimates.** Dripline runs, pressure vessels and pond volumes from the deepest point return
  `estimate: true`; show "check the maker's table" (Netafim, Rain Bird, Hunter) next to them.
- **Supplier links are for reading and product choice.** Eden Designer is not affiliated with these companies.

## Units

Flow in L/min (dripper flow in L/h), lengths in m, pipe diameters in mm, head loss in m of water (1 bar ≈ 10.2 m),
pressures in gauge bar.

## Key numbers (from the tests)

- 50 mm PE SDR 11 → inside ≈ 40.9 mm → at most ≈ 118 L/min at 1.5 m/s. Above that, 63 mm.
- A ring main fed at one point loses about 14% of a dead-end branch of the same length and flow.
- 16 mm dripline, 2 L/h every 30 cm, 1 bar, 20% allowed loss → roughly 70 m run on level ground (estimate).
- Pump 40 L/min, cut-in 2 bar, cut-out 3.5 bar, 1 minute minimum run → about 120 L total vessel volume, next standard
  size 150 L, pre-charge ≈ 1.8 bar.

## Sources

- ANEPC summary of Decreto-Lei 82/2021 (50 m strip around buildings).
- Câmara Municipal de Resende (5 m crowns to building) and Câmara Municipal de Loures (10 m between eucalyptus/pine crowns).
- Rain Bird design tip and Hunter technical manual (1.5 m/s velocity, looped mains); UF/IFAS CH156; BC Trickle
  Irrigation Manual ch. 7 (Christiansen factor, lateral design).
