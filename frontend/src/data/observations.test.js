import {
  OBS_TYPES, newObservation, updateObservation, moveObservation, removeObservation,
  statusLine, groupObservationsForSummary, EMPTY_OBSERVATIONS_TEXT, todayISO,
} from "./observations";
import { isWaterEarthworksConcept, computePriorities, ninetyDayPlan, isQuickWithoutIntake } from "../rules/engine";

const draft = (obsType, extra = {}) => ({
  obsType, cx: 100, cy: 100, status: "seen", season: "not_recorded",
  date: "2026-08-27", note: "", windDir: "Unknown", ...extra,
});

describe("field observations — create", () => {
  test("every observation type can be created with stable id, key and category", () => {
    expect(OBS_TYPES.length).toBeGreaterThanOrEqual(12);
    for (const t of OBS_TYPES) {
      const o = newObservation(draft(t.key));
      expect(o.obsType).toBe(t.key);
      expect(o.category).toBe(t.category);
      expect(o.id).toMatch(/^obs_/);
      expect(o.type).toBe("observation");
      expect(o.status).toBe("seen");
      expect(o.cx).toBe(100);
    }
  });

  test("date defaults to today but is editable", () => {
    const o = newObservation({ obsType: "runoff", cx: 1, cy: 2 });
    expect(o.date).toBe(todayISO());
    const edited = updateObservation([o], o.id, { date: "2026-01-15" })[0];
    expect(edited.date).toBe("2026-01-15");
  });

  test("todayISO uses the device-local calendar date at a timezone boundary", () => {
    const localNewYear = {
      getFullYear: () => 2026,
      getMonth: () => 0,
      getDate: () => 1,
      toISOString: () => "2025-12-31T23:30:00.000Z",
    };
    expect(todayISO(localNewYear)).toBe("2026-01-01");
  });
});

describe("field observations — status and truth", () => {
  test("status line: 'Seen on site · Winter' vs 'Needs checking'", () => {
    const seen = newObservation(draft("morning_sun", { season: "winter" }));
    expect(statusLine(seen)).toBe("Seen on site · Winter");
    const checking = newObservation(draft("ponding", { status: "needs_checking" }));
    expect(statusLine(checking)).toBe("Needs checking");
    const checkingSeason = newObservation(draft("ponding", { status: "needs_checking", season: "summer" }));
    expect(statusLine(checkingSeason)).toBe("Needs checking · Summer");
  });

  test("needs-checking is never converted into confirmed knowledge by summary grouping", () => {
    const a = newObservation(draft("runoff", { id: "obs_a" }));
    const b = newObservation(draft("runoff", { id: "obs_b", status: "needs_checking" }));
    const c = newObservation(draft("frost_pocket", { id: "obs_c" }));
    const g = groupObservationsForSummary([a, b, c]);
    expect(g.seen["Runoff / surface flow"]).toHaveLength(1);
    expect(g.checking["Runoff / surface flow"]).toHaveLength(1);
    expect(g.seen["Cold-air drainage / frost pocket"]).toHaveLength(1);
    expect(g.checking["Cold-air drainage / frost pocket"]).toBeUndefined();
  });

  test("empty summary wording constant", () => {
    const g = groupObservationsForSummary([]);
    expect(Object.keys(g.seen)).toHaveLength(0);
    expect(Object.keys(g.checking)).toHaveLength(0);
    expect(EMPTY_OBSERVATIONS_TEXT).toBe("No field observations recorded yet.");
  });
});

describe("field observations — wind direction", () => {
  test("known direction stored for prevailing wind; arrow data available", () => {
    const w = newObservation(draft("prevailing_wind", { windDir: "NE" }));
    expect(w.windDir).toBe("NE");
  });
  test("Unknown direction stores nothing", () => {
    const u = newObservation(draft("prevailing_wind", { windDir: "Unknown" }));
    expect(u.windDir).toBeUndefined();
  });
  test("non-wind types never store a wind direction", () => {
    const other = newObservation(draft("runoff", { windDir: "SW" }));
    expect(other.windDir).toBeUndefined();
  });
  test("editing direction back to Unknown removes it", () => {
    const w = newObservation(draft("prevailing_wind", { windDir: "NW" }));
    const cleared = updateObservation([w], w.id, { windDir: "Unknown" })[0];
    expect(cleared.windDir).toBeUndefined();
  });
  test("changing type persists its category and removes wind direction when unsupported", () => {
    const wind = newObservation(draft("prevailing_wind", { windDir: "NW" }));
    const changed = updateObservation([wind], wind.id, { obsType: "runoff" })[0];
    expect(changed.obsType).toBe("runoff");
    expect(changed.category).toBe("water_ground");
    expect(changed.windDir).toBeUndefined();
  });
  test("changing type to prevailing wind can retain the selected direction", () => {
    const runoff = newObservation(draft("runoff"));
    const changed = updateObservation([runoff], runoff.id, { obsType: "prevailing_wind", windDir: "SE" })[0];
    expect(changed.obsType).toBe("prevailing_wind");
    expect(changed.category).toBe("air_cold");
    expect(changed.windDir).toBe("SE");
  });
});

describe("field observations — edit, move, delete", () => {
  test("edit note/status/season/date via updateObservation", () => {
    const o = newObservation(draft("habitat"));
    const edited = updateObservation([o], o.id, { note: "old cork oak", status: "needs_checking", season: "autumn" })[0];
    expect(edited.note).toBe("old cork oak");
    expect(edited.status).toBe("needs_checking");
    expect(edited.season).toBe("autumn");
  });
  test("move changes position only", () => {
    const o = newObservation(draft("habitat", { note: "keep me" }));
    const moved = moveObservation([o], o.id, 300, 200)[0];
    expect(moved.cx).toBe(300);
    expect(moved.cy).toBe(200);
    expect(moved.note).toBe("keep me");
  });
  test("delete removes only the observation", () => {
    const o = newObservation(draft("habitat"));
    const tree = { id: "t1", type: "tree", cx: 5, cy: 5 };
    const feats = removeObservation([tree, o], o.id);
    expect(feats).toHaveLength(1);
    expect(feats[0].type).toBe("tree");
  });
  test("transforms never touch non-observation features", () => {
    const tree = { id: "t1", type: "tree", cx: 5, cy: 5 };
    const zone = { id: "z1", type: "zone", x: 1, y: 1, w: 10, h: 10 };
    const o = newObservation(draft("habitat"));
    const feats = updateObservation([tree, zone, o], o.id, { note: "oak" });
    expect(feats[0]).toEqual(tree);
    expect(feats[1]).toEqual(zone);
  });
});

describe("field observations — safety separation", () => {
  test("water observations never unlock or trigger the earthworks check", () => {
    const feats = ["runoff", "ponding", "erosion"].map((k, i) => newObservation(draft(k, { id: `obs_w${i}` })));
    expect(isWaterEarthworksConcept({ canvas: { features: feats } })).toBe(false);
  });

  test("observations do not become intake data; quick-project rules unchanged", () => {
    const state = {
      quick: { type: "garden", goals: [], startMode: "blank" },
      canvas: { features: [newObservation(draft("runoff")), newObservation(draft("prevailing_wind", { windDir: "S" }))] },
    };
    expect(isQuickWithoutIntake(state)).toBe(true);
    expect(computePriorities(state)).toHaveLength(3);
    const plan = ninetyDayPlan(state);
    expect(plan[0].window).toMatch(/look and listen/i);
  });

  test("persistence shape round-trips through JSON unchanged", () => {
    const o = newObservation(draft("prevailing_wind", { windDir: "SW", season: "spring", note: "evenings" }));
    const back = JSON.parse(JSON.stringify(o));
    expect(back).toEqual(o);
  });
});
