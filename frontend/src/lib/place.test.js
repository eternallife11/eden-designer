import { applyPlaceToState, savePlace, readPlace, clearPlace, placeLabel, PLACE_KEY } from "./place";

const lousa = {
  source: "lookup", name: "Lousã", country: "Portugal", country_code: "PT", admin1: "Coimbra",
  latitude: 40.11673, longitude: -8.24921, hemisphere: "north", koppen: "Csb", family: "mediterranean",
  climate_profile: "cool Mediterranean", rainfall_mm: 1012.4, dry_season_months: 3, frost: "light",
};

beforeEach(() => localStorage.clear());

test("a place is kept on this device only, with coordinates rounded to about 10 km", () => {
  expect(readPlace()).toBeNull();
  savePlace(lousa);
  const kept = JSON.parse(localStorage.getItem(PLACE_KEY));
  expect(kept.latitude).toBe(40.1);
  expect(kept.longitude).toBe(-8.2);
  expect(readPlace().koppen).toBe("Csb");
  expect(placeLabel(readPlace())).toBe("Lousã · Csb");
  clearPlace();
  expect(readPlace()).toBeNull();
});

test("a fresh project gets the place's climate and Contour Row place answers, never a site minimum temperature", () => {
  const s = applyPlaceToState({}, lousa);
  expect(s.intake.climate).toEqual({ climate_profile: "cool Mediterranean", rainfall_mm: 1012, dry_season_months: 3, frost_pattern: "regular light frost" });
  expect(s.intake.climate.min_winter_temp_c).toBeUndefined();
  expect(s.contourRow.answers.place).toEqual({
    country: "Portugal (mainland)", region: "Coimbra", climate_type: "mediterranean (dry summer, wet winter)", hemisphere: "north", frost: "light (to about −3 °C)",
  });
  expect(s.place).toMatchObject({ koppen: "Csb", latitude: 40.1, longitude: -8.2, family: "mediterranean" });
});

test("what a person already answered is never overwritten, and no place means no change", () => {
  const started = { intake: { climate: { rainfall_mm: 700 } } };
  expect(applyPlaceToState(started, lousa)).toBe(started);
  const row = { contourRow: { answers: { place: { region: "mine" } } } };
  expect(applyPlaceToState(row, lousa)).toBe(row);
  expect(applyPlaceToState({}, null)).toEqual({});
});

test("Madeira, the Azores and other countries are not treated as mainland Portugal; unknown frost stays unknown", () => {
  expect(applyPlaceToState({}, { ...lousa, latitude: 32.65, longitude: -16.9 }).contourRow.answers.place.country).toBe("another country");
  expect(applyPlaceToState({}, { ...lousa, country_code: "ES", admin1: "Andalucía" }).contourRow.answers.place.country).toBe("another country");
  const chosen = applyPlaceToState({}, { source: "chosen", family: "oceanic", hemisphere: "north", frost: "unknown" });
  expect(chosen.contourRow.answers.place).toMatchObject({ country: "unknown", climate_type: "other", frost: "unknown" });
  expect(chosen.intake.climate.climate_profile).toBeUndefined();
  expect(chosen.intake.climate.frost_pattern).toBe("I don't know");
});
