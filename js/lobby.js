// The lobby: a floating Striv menu with Live now, My schools, Schools (A–Z) and a page per school.
import { createPanel, STYLE } from "./ui-panel.js";
import { liveNow, myschools, lettersFor, schoolsFrom, schoolPage } from "./lobby-model.js";
import { logoFor, loadImage } from "./branding.js";

const W = 2048, H = 1152, PER_PAGE = 6;

export function createLobby(stage, pointer, { onPlay, onExit = () => {}, store = window.Striv.store, now = () => Date.now() }) {
  const panel = createPanel({ width_m: 2.4, height_m: 1.35, px: [W, H], curved: true, radius: 1.8, pointer, stage });
  panel.mesh.position.set(0, 1.3, -1.8);
  panel.mesh.name = "lobby";
  stage.ui.add(panel.mesh);

  const state = { tab: "live", letter: null, slug: null, page: 0 };
  // While a game is on, the lobby is hidden: don't redraw it (a 2048x1152 upload is a visible hitch).
  const refresh = () => { if (panel.mesh.visible) panel.redraw(); };
  const images = new Map();   // key -> img | null (null = loading or none)
  const strivLogo = { img: null };
  loadImage("img/logo-white.png").then((img) => { strivLogo.img = img; refresh(); });

  function img(key, load) {
    if (!images.has(key)) {
      images.set(key, null);
      load().then((i) => { if (i) { images.set(key, i); refresh(); } });
    }
    return images.get(key);
  }
  const logo = (s) => img("logo:" + s.slug, () => logoFor(s.slug));
  const thumb = (v) => img("thumb:" + v.id, () => loadImage(v.thumb));
  const abbr = (s) => (window.Striv.abbrFor && window.Striv.abbrFor(s.slug, s.name)) ||
    s.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 3).toUpperCase();
  const when = (ms) => (window.Striv.fmt ? window.Striv.fmt.when(ms) : new Date(ms).toLocaleString());

  function currentView() {
    if (!store.feed) return store.status === "error" ? "error" : "loading";
    return state.slug ? "school" : state.tab;
  }

  // ---------- drawing ----------
  function header(ui) {
    if (strivLogo.img) ui.image(strivLogo.img, { x: 64, y: 44, w: 230, h: 76 }, "", "transparent", { round: 0, contain: false });
    else ui.text("striv", 64, 82, { size: 64, weight: 800 });
    const tabs = [["live", "Live now"], ["mine", "My schools"], ["schools", "Schools"]];
    tabs.forEach(([id, label], i) => ui.button("tab:" + id, { x: 900 + i * 300, y: 40, w: 280, h: 84 }, label,
      { style: "tab", active: !state.slug && state.tab === id }));
    ui.button("exit", { x: 1800, y: 40, w: 184, h: 84 }, "Exit VR", { style: "ghost" });
  }

  function schoolCard(ui, s, rect, sub) {
    ui.button("school:" + s.slug, rect, s.name, { sub, indent: rect.h - 30 });
    ui.image(logo(s), { x: rect.x + 22, y: rect.y + 22, w: rect.h - 44, h: rect.h - 44 }, abbr(s),
      window.Striv.schoolColor ? window.Striv.schoolColor(s.slug, s.name) : STYLE.orange, { contain: true });
  }

  function pager(ui, total, y) {
    const pages = Math.ceil(total / PER_PAGE);
    if (pages <= 1) return;
    ui.button("prev", { x: 64, y, w: 200, h: 72 }, "‹ Previous", { style: "ghost", disabled: state.page === 0 });
    ui.text(`${state.page + 1} of ${pages}`, 380, y + 36, { size: 30, color: STYLE.muted, align: "center" });
    ui.button("next", { x: 496, y, w: 200, h: 72 }, "More ›", { style: "ghost", disabled: state.page >= pages - 1 });
  }

  function grid(ui, items, drawItem, { x = 64, y = 230, cols = 2, w = 640, h = 150, gap = 28 } = {}) {
    const pageItems = items.slice(state.page * PER_PAGE, (state.page + 1) * PER_PAGE);
    pageItems.forEach((it, i) => drawItem(it, { x: x + (i % cols) * (w + gap), y: y + Math.floor(i / cols) * (h + gap), w, h }));
    pager(ui, items.length, 820);
  }

  function upcomingList(ui, events, x, y, title = "Coming up") {
    ui.text(title, x, y, { size: 44, weight: 700 });
    if (!events.length) { ui.text("No games scheduled", x, y + 80, { size: 32, color: STYLE.muted }); return; }
    events.slice(0, 6).forEach((e, i) => {
      const r = { x, y: y + 50 + i * 132, w: 600, h: 116 };
      ui.button("school:" + e.school, r, e.title, { sub: when(e.start) + " · " + e.sport });
    });
  }

  const views = {
    loading(ui) { ui.text("Loading Striv…", W / 2, H / 2, { size: 56, weight: 700, align: "center" }); },
    error(ui) {
      ui.text("Can’t reach striv.tv", W / 2, H / 2 - 120, { size: 64, weight: 800, align: "center" });
      ui.text("Check the headset’s Wi-Fi, then try again.", W / 2, H / 2 - 30, { size: 36, color: STYLE.muted, align: "center" });
      ui.button("retry", { x: W / 2 - 180, y: H / 2 + 50, w: 360, h: 100 }, "Retry", { style: "primary" });
    },
    live(ui) {
      const { live, upcoming } = liveNow(store.feed, store.liveIds, now());
      ui.text("Live now", 64, 190, { size: 52, weight: 800 });
      if (!live.length) {
        ui.text("No games are live right now.", 64, 290, { size: 40, weight: 600 });
        ui.text("Pick a school to watch replays, or check Coming up.", 64, 350, { size: 32, color: STYLE.muted });
      } else {
        grid(ui, live, ({ school, camera }, r) => {
          ui.button(`live:${school.slug}:${camera.id}`, r, school.name, { sub: camera.label, indent: r.h - 30 });
          ui.image(logo(school), { x: r.x + 22, y: r.y + 22, w: r.h - 44, h: r.h - 44 }, abbr(school),
            window.Striv.schoolColor ? window.Striv.schoolColor(school.slug, school.name) : STYLE.orange, { contain: true });
          ui.liveTag(r.x + r.w - 140, r.y + r.h - 38, 24);
        }, { y: 250 });
      }
      upcomingList(ui, upcoming, 1384, 190);
    },
    mine(ui) {
      const list = myschools(store.feed, store.favorites());
      ui.text("My schools", 64, 190, { size: 52, weight: 800 });
      if (!list.length) {
        ui.text("Star a school to keep it here.", 64, 290, { size: 40, weight: 600 });
        ui.button("tab:schools", { x: 64, y: 350, w: 420, h: 96 }, "Find schools", { style: "primary" });
        return;
      }
      grid(ui, list, (s, r) => schoolCard(ui, s, r, store.isSchoolLive && store.isSchoolLive(s) ? "● Live now" : ""),
        { y: 250, cols: 3, w: 610 });
    },
    schools(ui) {
      const all = store.feed.schools, letters = lettersFor(all);
      if (!letters.includes(state.letter)) state.letter = letters[0];
      letters.forEach((L, i) => ui.button("letter:" + L, { x: 64 + i * 76, y: 160, w: 64, h: 72 }, L,
        { style: "tab", active: L === state.letter }));
      grid(ui, schoolsFrom(all, state.letter), (s, r) => schoolCard(ui, s, r, ""), { y: 270, cols: 3, w: 610 });
    },
    school(ui) {
      const p = schoolPage(store.feed, state.slug, store.liveIds, now());
      if (!p) { state.slug = null; return views[state.tab](ui); }
      const s = p.school;
      ui.button("back", { x: 64, y: 160, w: 200, h: 72 }, "‹ Back", { style: "ghost" });
      ui.image(logo(s), { x: 64, y: 260, w: 170, h: 170 }, abbr(s),
        window.Striv.schoolColor ? window.Striv.schoolColor(s.slug, s.name) : STYLE.orange, { contain: true, round: 85 });
      ui.text(s.name, 270, 310, { size: 60, weight: 800, maxWidth: 1000 });
      const fav = store.isFavorite(s.slug);
      ui.button("star", { x: 270, y: 360, w: 420, h: 72 }, fav ? "★ In My schools" : "☆ Add to My schools", { style: "ghost" });
      // Cameras
      let x = 64;
      p.cameras.forEach((c) => {
        const label = (c.live ? "Watch live · " : "") + c.label + (c.live ? "" : " · not live");
        const w = Math.min(560, 120 + label.length * 22);
        ui.button(`live:${s.slug}:${c.id}`, { x, y: 470, w, h: 90 }, label, { style: c.live ? "primary" : "ghost", disabled: !c.live });
        x += w + 24;
      });
      // Replays
      ui.text("Replays", 64, 620, { size: 44, weight: 700 });
      if (!p.replays.length) ui.text("No replays yet", 64, 690, { size: 32, color: STYLE.muted });
      const shown = p.replays.slice(state.page * 3, state.page * 3 + 3);
      shown.forEach((v, i) => {
        const r = { x: 64 + i * 420, y: 660, w: 400, h: 330 };
        ui.button("vod:" + v.id, r, "", {});
        ui.image(thumb(v), { x: r.x + 16, y: r.y + 16, w: r.w - 32, h: (r.w - 32) * 9 / 16 }, "▶", "#2a2a37");
        ui.text(v.title, r.x + 24, r.y + 250, { size: 30, weight: 700, maxWidth: r.w - 48 });
        ui.text(v.sport, r.x + 24, r.y + 292, { size: 26, color: STYLE.muted });
      });
      if (p.replays.length > 3) {
        ui.button("prev", { x: 64, y: 1020, w: 200, h: 72 }, "‹ Previous", { style: "ghost", disabled: state.page === 0 });
        ui.button("next", { x: 280, y: 1020, w: 200, h: 72 }, "More ›", { style: "ghost", disabled: (state.page + 1) * 3 >= p.replays.length });
      }
      upcomingList(ui, p.upcoming, 1384, 620, "Upcoming");
    }
  };

  function draw(ctx, ui) {
    const v = currentView();
    if (v !== "loading" && v !== "error") header(ui);
    views[v](ui);
  }

  // ---------- buttons ----------
  function press(id) {
    const [kind, a, b] = id.split(":");
    if (kind === "tab") { state.tab = a; state.slug = null; state.page = 0; }
    else if (kind === "letter") { state.letter = a; state.page = 0; }
    else if (kind === "school") { state.slug = a; state.page = 0; }
    else if (kind === "back") { state.slug = null; state.page = 0; }
    else if (kind === "prev") state.page = Math.max(0, state.page - 1);
    else if (kind === "next") state.page++;
    else if (kind === "star") store.toggleFavorite(state.slug);
    else if (kind === "retry") store.refresh();
    else if (kind === "exit") onExit();
    else if (kind === "live") {
      const s = store.feed.schools.find((x) => x.slug === a), c = s && s.live.find((x) => x.id === b);
      if (c) onPlay({ kind: "live", account: s.account, id: c.id, school: s, sport: null, title: s.name + " · " + c.label });
    } else if (kind === "vod") {
      const s = store.feed.schools.find((x) => x.slug === state.slug), v = s && s.videos.find((x) => x.id === a);
      if (v) onPlay({ kind: "vod", account: s.account, id: v.id, school: s, sport: v.sport, title: v.title });
    }
    panel.redraw();
  }
  panel.onButton(press);

  store.onChange(refresh);
  panel.setView(draw);

  return {
    panel,
    get view() { return currentView(); },
    press,
    show(on) { panel.mesh.visible = on; if (on) panel.redraw(); }
  };
}
