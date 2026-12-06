import { test, assert, assertEqual } from "./harness.js";
import { venueForSport, sportForLive, venueOptions } from "../js/pick-venue.js";
import { VENUES, SCREEN_SIZES } from "../js/venue-specs.js";

test("venueForSport maps every sport", () => {
  assertEqual(venueForSport("Basketball"), "basketball");
  assertEqual(venueForSport("Volleyball"), "volleyball");
  for (const s of ["Football", "Soccer", "Baseball", "Softball", "Track & Field"]) assertEqual(venueForSport(s), "football", s);
  for (const s of ["Wrestling", "Music & Arts", "Graduation", "Other", "", undefined]) assertEqual(venueForSport(s), "arena", String(s));
});

test("venueOptions: yard numbers only for football", () => {
  assertEqual(venueOptions("Football"), { venue: "football", yardNumbers: true });
  assertEqual(venueOptions("Soccer"), { venue: "football", yardNumbers: false });
  assertEqual(venueOptions("Basketball"), { venue: "basketball", yardNumbers: false });
});

test("sportForLive uses the school's game near now", () => {
  const now = Date.UTC(2026, 11, 6, 20, 0);
  const h = 3600000;
  const ev = (school, sport, offH) => ({ school, sport, start: offH === null ? null : now + offH * h });
  assertEqual(sportForLive("alma", [ev("alma", "Basketball", -1)], now), "Basketball");
  assertEqual(sportForLive("alma", [ev("alma", "Basketball", 4)], now), null);
  assertEqual(sportForLive("alma", [ev("crete", "Basketball", 0)], now), null);
  assertEqual(sportForLive("alma", [ev("alma", "Football", -2.5), ev("alma", "Volleyball", 0.5)], now), "Volleyball");
  assertEqual(sportForLive("alma", [ev("alma", "Football", null)], now), null);
  assertEqual(sportForLive("alma", [], now), null);
});

test("venue specs have real sizes and the fields builders need", () => {
  assertEqual([VENUES.basketball.floor.length, VENUES.basketball.floor.width], [25.6, 15.24]);
  assertEqual([VENUES.volleyball.floor.length, VENUES.volleyball.floor.width], [18, 9]);
  assertEqual([VENUES.football.floor.length, VENUES.football.floor.width], [109.7, 48.8]);
  for (const id of ["basketball", "volleyball", "football", "arena"]) {
    const v = VENUES[id];
    assertEqual(v.id, id);
    assert(Array.isArray(v.lines) && Array.isArray(v.fixtures) && v.viewer && v.screen && v.bleachers, id + " fields");
  }
  assert(VENUES.football.fixtures.includes("yardNumbers"), "football has yard numbers");
  assert(VENUES.volleyball.fixtures.includes("net") && VENUES.basketball.fixtures.includes("hoops"), "fixtures");
  assertEqual(SCREEN_SIZES, { normal: 1, big: 1.5, huge: 2.2 });
});
