import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Nav } from "@/components/Nav";
import { useI18n } from "@/i18n";
import { createProject } from "@/lib/api";
import { geocode, climateNormals } from "@/lib/climateLookup";
import { readPlace, savePlace, clearPlace, applyPlaceToState, FROST_CHOICES } from "@/lib/place";
import { summariseClimate, CLIMATE_FAMILIES } from "@/data/climateProfiles";
import { recommendSeedMixes, SEED_MIX_LIBRARY } from "@/data/seedMixes";
import { sampleProjectPayload } from "@/data/contourRowSample";
import { suppliersFor } from "@/data/seedSuppliers";

// "Where is your land?" (docs/38). Three doors: type the place, choose the climate yourself, or skip.
// Nothing leaves the device until "Look up" is pressed; the result is kept on this device only.

const ZONES = [
  { key: "cold", profile: "cold Mediterranean / inland frost" },
  { key: "cool", profile: "cool Mediterranean" },
  { key: "mild", profile: "mild Mediterranean" },
  { key: "warm", profile: "warm Mediterranean / subtropical edge" },
];
const FAMILY_IDS = Object.keys(CLIMATE_FAMILIES);

const SEED_NOTES = ["certified", "regenerative", "inoculant", "save"];
const field = "mt-1 block w-full rounded-xl border border-[color:var(--stone-dark)] bg-white/70 px-3 py-2 min-h-[44px]";

export default function PlaceStart() {
  const { t, lang } = useI18n();
  const nav = useNavigate();
  const [place, setPlace] = useState(() => readPlace());
  const [door, setDoor] = useState(place ? null : "search");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [busy, setBusy] = useState("");
  const [picked, setPicked] = useState("");
  const [error, setError] = useState("");
  const [allSeed, setAllSeed] = useState(false);
  const [manual, setManual] = useState({ family: "mediterranean", zone: "cool", hemisphere: "north" });

  useEffect(() => { if (place) savePlace(place); }, [place]);

  const errText = (e) => t(e?.kind === "limit" ? "place.err.limit" : e?.kind === "service" ? "place.err.service" : "place.err.network");

  async function search(e) {
    e?.preventDefault();
    setError(""); setResults(null); setBusy("search");
    try { setResults(await geocode(query, lang)); }
    catch (err) { setError(errText(err)); }
    finally { setBusy(""); }
  }

  async function choose(r) {
    setError(""); setBusy("climate"); setPicked(r.name);
    const label = [r.name, r.admin1, r.country].filter(Boolean).join(", ");
    try {
      const n = await climateNormals(r.latitude, r.longitude);
      const hemisphere = r.latitude < 0 ? "south" : "north";
      const s = summariseClimate(n.t, n.p, hemisphere);
      setPlace({
        source: "lookup", name: r.name, label, country: r.country, country_code: r.country_code, admin1: r.admin1,
        latitude: n.latitude, longitude: n.longitude, elevation: r.elevation, hemisphere, period: n.period,
        koppen: s.koppen, family: s.family, climate_profile: s.climate_profile, rainfall_mm: s.rainfall_mm,
        dry_season_months: s.dry_season_months, coldest_month_mean_c: s.coldest_month_mean_c, hottest_month_mean_c: s.hottest_month_mean_c,
        frost: place?.frost || "unknown",
      });
      setDoor(null); setResults(null);
    } catch (err) { setError(errText(err)); }
    finally { setBusy(""); }
  }

  function useManual() {
    const med = manual.family === "mediterranean";
    setPlace({
      source: "chosen", hemisphere: manual.hemisphere, family: manual.family,
      koppen: null,
      climate_profile: med ? ZONES.find(z => z.key === manual.zone).profile : null,
      frost: place?.frost || "unknown",
    });
    setDoor(null);
  }

  function forget() { clearPlace(); setPlace(null); setDoor("search"); }

  async function startProject() {
    setBusy("start");
    try {
      const p = await createProject({ name: t("landing.newName"), pathway: "contour-row", state: applyPlaceToState({}, place) });
      toast.success(t("landing.created"));
      nav(`/project/${p.id}/contour-row`);
    } catch { toast.error(t("landing.error")); setBusy(""); }
  }

  async function openSample() {
    setBusy("start");
    try {
      const p = await createProject(sampleProjectPayload(t("landing.sampleName")));
      toast.success(t("landing.sampleOpened"));
      nav(`/project/${p.id}/contour-row`);
    } catch { toast.error(t("landing.error")); setBusy(""); }
  }

  const fam = place ? CLIMATE_FAMILIES[place.family] : null;
  // The family's own starting mixes first (climateProfiles.js), then other mixes written for this climate.
  const mixes = place ? [
    ...(fam?.defaultMixes || []).map(id => SEED_MIX_LIBRARY.find(m => m.id === id)).filter(Boolean),
    ...recommendSeedMixes({ climateFamily: place.family }).filter(r => r.score > 0).map(r => r.mix),
  ].filter((m, i, all) => all.findIndex(x => x.id === m.id) === i).slice(0, 4).map(mix => ({ mix })) : [];
  const pt = lang.startsWith("pt");
  const suppliers = place ? suppliersFor(place.country_code || "PT") : [];
  const zoneKey = place?.climate_profile ? ZONES.find(z => z.profile === place.climate_profile)?.key : null;

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="max-w-3xl mx-auto px-5 py-8" data-testid="place-start">
        <h1 className="serif text-3xl sm:text-4xl text-[color:var(--forest-dark)]">{t("place.title")}</h1>
        <p className="mt-3 text-[color:var(--ink-soft)]">{t("place.intro")}</p>

        {!place || door ? (
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t("place.title")}>
            <Button data-testid="place-door-search" onClick={() => setDoor("search")} className={`rounded-full px-4 ${door === "search" ? "eden-btn-primary" : "eden-btn-ghost"}`}>{t("place.door.search")}</Button>
            <Button data-testid="place-door-manual" onClick={() => setDoor("manual")} className={`rounded-full px-4 ${door === "manual" ? "eden-btn-primary" : "eden-btn-ghost"}`}>{t("place.door.manual")}</Button>
            <Link to="/" data-testid="place-door-skip" className="eden-btn-ghost rounded-full px-4 py-2 min-h-[40px] inline-flex items-center text-sm">{t("place.door.skip")}</Link>
          </div>
        ) : null}

        {door === "search" && (
          <section className="parchment-card rounded-2xl p-5 mt-4">
            <form onSubmit={search}>
              <label className="block text-sm font-semibold" htmlFor="place-query">{t("place.search.label")}</label>
              <div className="flex gap-2 mt-1">
                <input id="place-query" data-testid="place-query" value={query} onChange={e => setQuery(e.target.value)} placeholder={t("place.search.placeholder")} className={field} autoComplete="off" />
                <Button type="submit" data-testid="place-search-btn" disabled={!!busy || query.trim().length < 2} className="eden-btn-primary rounded-full px-5 min-h-[44px] mt-1">{t("place.search.btn")}</Button>
              </div>
            </form>
            <p className="text-xs mt-2 text-[color:var(--ink-soft)]">{t("place.search.privacy")} <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" data-testid="place-attribution">{t("place.attribution")}</a></p>
            {busy === "search" && <p className="mt-3 text-sm" role="status">{t("place.search.searching")}</p>}
            {results && results.length === 0 && <p className="mt-3 text-sm" data-testid="place-none">{t("place.search.none")}</p>}
            {results && results.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-semibold">{t("place.search.pick")}</p>
                <ul className="mt-1 grid gap-2" data-testid="place-results">
                  {results.map((r, i) => (
                    <li key={`${r.id}-${i}`}>
                      <button type="button" disabled={!!busy} onClick={() => choose(r)} data-testid={`place-result-${i}`}
                        className="w-full text-left rounded-xl border border-[color:var(--stone-dark)] bg-white/70 p-3 min-h-[44px] hover:border-[color:var(--forest)]">
                        <span className="font-semibold">{r.name}</span>
                        <span className="block text-xs text-[color:var(--ink-soft)]">{[r.admin2, r.admin1, r.country].filter(Boolean).join(", ")}{Number.isFinite(r.elevation) ? ` · ${Math.round(r.elevation)} m` : ""}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {busy === "climate" && <p className="mt-3 text-sm" role="status" data-testid="place-loading">{t("place.climate.loading", { name: picked })}</p>}
            {error && <p className="mt-3 text-sm text-[color:var(--clay-dark,#8a3b12)]" role="alert" data-testid="place-error">{error}</p>}
          </section>
        )}

        {door === "manual" && (
          <section className="parchment-card rounded-2xl p-5 mt-4 grid gap-3">
            <label className="block text-sm font-semibold">{t("place.manual.family")}
              <select data-testid="place-family" value={manual.family} onChange={e => setManual({ ...manual, family: e.target.value })} className={field}>
                {FAMILY_IDS.map(id => <option key={id} value={id}>{t(`fam.${id}`)}</option>)}
              </select>
            </label>
            {manual.family === "mediterranean" && (
              <label className="block text-sm font-semibold">{t("place.manual.zone")}
                <select data-testid="place-zone" value={manual.zone} onChange={e => setManual({ ...manual, zone: e.target.value })} className={field}>
                  {ZONES.map(z => <option key={z.key} value={z.key}>{t(`place.zone.${z.key}`)}</option>)}
                </select>
              </label>
            )}
            <label className="block text-sm font-semibold">{t("place.manual.hemisphere")}
              <select data-testid="place-hemisphere" value={manual.hemisphere} onChange={e => setManual({ ...manual, hemisphere: e.target.value })} className={field}>
                <option value="north">{t("place.hem.north")}</option><option value="south">{t("place.hem.south")}</option>
              </select>
            </label>
            <div><Button data-testid="place-manual-use" onClick={useManual} className="eden-btn-primary rounded-full px-5">{t("place.manual.use")}</Button></div>
          </section>
        )}

        {place && !door && (
          <>
            <section className="parchment-card rounded-2xl p-5 mt-6" data-testid="place-result">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="serif text-2xl text-[color:var(--forest-dark)]">{t("place.result.title")}: {place.label || place.name || t(`fam.${place.family}`)}</h2>
                <span className="chip">{place.source === "lookup" ? t("place.saved") : t("place.result.chosen")}</span>
              </div>
              <dl className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                {place.koppen && <div><dt className="text-xs text-[color:var(--ink-soft)]">{t("place.result.koppen")}</dt><dd className="font-semibold" data-testid="place-koppen">{place.koppen}</dd></div>}
                <div><dt className="text-xs text-[color:var(--ink-soft)]">{t("place.result.family")}</dt><dd className="font-semibold" data-testid="place-family-label">{t(`fam.${place.family}`)}{zoneKey ? ` · ${t(`place.zone.${zoneKey}`)}` : ""}</dd></div>
                {Number.isFinite(place.rainfall_mm) && <div><dt className="text-xs text-[color:var(--ink-soft)]">{t("place.result.rain")}</dt><dd className="font-semibold" data-testid="place-rain">{t("place.result.mm", { n: place.rainfall_mm })}</dd></div>}
                {Number.isFinite(place.dry_season_months) && <div><dt className="text-xs text-[color:var(--ink-soft)]">{t("place.result.dry")}</dt><dd className="font-semibold" data-testid="place-dry">{place.dry_season_months}</dd></div>}
                {Number.isFinite(place.coldest_month_mean_c) && <div><dt className="text-xs text-[color:var(--ink-soft)]">{t("place.result.cold")}</dt><dd className="font-semibold">{t("place.result.c", { n: place.coldest_month_mean_c })}</dd></div>}
                {Number.isFinite(place.hottest_month_mean_c) && <div><dt className="text-xs text-[color:var(--ink-soft)]">{t("place.result.hot")}</dt><dd className="font-semibold">{t("place.result.c", { n: place.hottest_month_mean_c })}</dd></div>}
              </dl>
              {place.period && <p className="text-xs mt-3 text-[color:var(--ink-soft)]">{t("place.result.source", { period: place.period })} {t("place.result.frostNote")} <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">{t("place.attribution")}</a></p>}

              <fieldset className="mt-4">
                <legend className="text-sm font-semibold">{t("place.frost.q")}</legend>
                <p className="text-xs text-[color:var(--ink-soft)]">{t("place.frost.hint")}</p>
                <div className="mt-2 grid sm:grid-cols-2 gap-2">
                  {FROST_CHOICES.map(f => (
                    <label key={f} className="flex items-center gap-2 rounded-xl border border-[color:var(--stone-dark)] bg-white/70 px-3 min-h-[44px] text-sm">
                      <input type="radio" name="frost" value={f} checked={place.frost === f} onChange={() => setPlace({ ...place, frost: f })} data-testid={`place-frost-${f}`} />
                      {t(`place.frost.${f}`)}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="mt-4 flex flex-wrap gap-3 text-sm">
                <button type="button" className="underline" onClick={() => setDoor("search")} data-testid="place-change">{t("place.card.change")}</button>
                <button type="button" className="underline" onClick={forget} data-testid="place-forget">{t("place.forget")}</button>
              </div>
            </section>

            <section className="parchment-card rounded-2xl p-5 mt-4" data-testid="place-guidance">
              <h2 className="serif text-2xl text-[color:var(--forest-dark)]">{t("place.guide.title")}</h2>
              {place.family !== "mediterranean" && <p className="mt-2 text-sm rounded-xl bg-white/70 p-3" data-testid="place-out-of-scope">{t("place.guide.outOfScope")}</p>}
              {fam && (
                <dl className="mt-3 grid gap-3 text-sm">
                  <div><dt className="font-semibold">{t("place.guide.season")}</dt><dd>{t(`fam.${place.family}.season`)}</dd></div>
                  <div><dt className="font-semibold">{t("place.guide.water")}</dt><dd>{t(`fam.${place.family}.water`)}</dd></div>
                </dl>
              )}
              {mixes.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-semibold text-sm">{t("place.guide.mixes")}</h3>
                  <ul className="mt-1 grid sm:grid-cols-2 gap-2" data-testid="place-mixes">
                    {mixes.map(({ mix }) => (
                      <li key={mix.id} className="rounded-xl bg-white/70 p-3 text-sm" data-testid={`place-mix-${mix.id}`}>
                        <span className="font-semibold">{pt && mix.titlePt ? mix.titlePt : mix.title}</span>
                        <span className="block text-xs text-[color:var(--ink-soft)] mt-0.5">{mix.species.map(s => (pt ? s.pt : s.common)).join(" · ")}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs mt-2 text-[color:var(--ink-soft)]">{t("place.guide.mixesNote")}</p>
                </div>
              )}
            </section>

            <section className="parchment-card rounded-2xl p-5 mt-4" data-testid="place-seed">
              <h2 className="serif text-2xl text-[color:var(--forest-dark)]">{t("seed.title")}</h2>
              <p className="text-sm mt-1 text-[color:var(--ink-soft)]">{t("seed.intro")}</p>
              <ul className="mt-3 grid sm:grid-cols-2 gap-2" data-testid="place-suppliers">
                {suppliers.slice(0, allSeed ? suppliers.length : 6).map(sup => (
                  <li key={sup.id} className="rounded-xl bg-white/70 p-3 text-sm" data-testid={`supplier-${sup.id}`}>
                    {sup.url ? <a href={sup.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{sup.name}</a> : <span className="font-semibold">{sup.name}</span>}
                    <span className="block text-xs text-[color:var(--ink-soft)]">{sup.place} · {sup.country}{sup.url ? "" : ` · ${t("seed.noSite")}`}</span>
                    <span className="block text-xs mt-1">{t(`seed.org.${sup.organic.replace(/ /g, "_")}`)} · {sup.kinds.map(k => t(`seed.kind.${k}`)).join(", ")}</span>
                    {lang === "en" && <span className="block text-xs mt-1 text-[color:var(--ink-soft)]">{sup.what}</span>}
                  </li>
                ))}
              </ul>
              {suppliers.length > 6 && <button type="button" className="underline text-sm mt-2" onClick={() => setAllSeed(!allSeed)} data-testid="place-suppliers-toggle">{allSeed ? t("seed.fewer") : t("seed.all", { n: suppliers.length })}</button>}
              <dl className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
                {SEED_NOTES.map(k => <div key={k}><dt className="font-semibold">{t(`seed.note.${k}.title`)}</dt><dd className="text-[color:var(--ink-soft)]">{t(`seed.note.${k}.text`)}</dd></div>)}
              </dl>
            </section>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button data-testid="place-start-project" disabled={!!busy} onClick={startProject} className="eden-btn-primary rounded-full px-5 py-5">{t("place.start")}</Button>
              <Button data-testid="place-open-sample" disabled={!!busy} onClick={openSample} className="eden-btn-ghost rounded-full px-5 py-5">{t("place.sample")}</Button>
              <Link to="/" data-testid="place-home" className="eden-btn-ghost rounded-full px-5 py-3 min-h-[44px] text-sm inline-flex items-center">{t("place.home")}</Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

