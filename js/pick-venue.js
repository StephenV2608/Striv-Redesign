// Which venue a game is shown in.

const BY_SPORT = {
  Basketball: "basketball",
  Volleyball: "volleyball",
  Football: "football",
  // Other outdoor sports get the stadium, without yard numbers.
  Soccer: "football", Baseball: "football", Softball: "football", "Track & Field": "football"
};

export const VENUE_IDS = ["basketball", "volleyball", "football", "arena"];

export function venueForSport(sport) {
  return BY_SPORT[sport] || "arena";
}

export function venueOptions(sport) {
  return { venue: venueForSport(sport), yardNumbers: sport === "Football" };
}

// A live camera has no sport of its own: use this school's game starting within 3 hours of now
// (the closest one if there are several).
export function sportForLive(schoolSlug, events, nowMs) {
  const window = 3 * 3600000;
  let best = null;
  for (const e of events || []) {
    if (e.school !== schoolSlug || !e.start) continue;
    const gap = Math.abs(e.start - nowMs);
    if (gap <= window && (!best || gap < best.gap)) best = { gap, sport: e.sport };
  }
  return best ? best.sport : null;
}
