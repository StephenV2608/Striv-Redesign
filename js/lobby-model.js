// What the lobby shows, worked out from the striv.tv feed (no drawing here).
const H = 3600000;

// Cameras on air now, and games starting from 3 hours ago up to the next 24 hours (soonest first).
export function liveNow(feed, liveIds, nowMs) {
  const live = [];
  for (const school of (feed && feed.schools) || []) {
    for (const camera of school.live) if (liveIds[camera.id]) live.push({ school, camera });
  }
  const upcoming = ((feed && feed.events) || [])
    .filter((e) => e.start && e.start >= nowMs - 3 * H && e.start <= nowMs + 24 * H)
    .sort((a, b) => a.start - b.start);
  return { live, upcoming };
}

export function myschools(feed, favs) {
  return ((feed && feed.schools) || []).filter((s) => favs.includes(s.slug));
}

const firstLetter = (s) => (s.name.trim()[0] || "#").toUpperCase();

export function lettersFor(schools) {
  return [...new Set(schools.map(firstLetter))].sort();
}

export function schoolsFrom(schools, letter) {
  return schools.filter((s) => firstLetter(s) === letter);
}

export function schoolPage(feed, slug, liveIds, nowMs) {
  const school = ((feed && feed.schools) || []).find((s) => s.slug === slug);
  if (!school) return null;
  return {
    school,
    cameras: school.live.map((c) => ({ ...c, live: !!liveIds[c.id] })),
    replays: school.videos,
    upcoming: ((feed && feed.events) || [])
      .filter((e) => e.school === slug && e.start && e.start >= nowMs - 3 * H)
      .sort((a, b) => a.start - b.start)
  };
}
