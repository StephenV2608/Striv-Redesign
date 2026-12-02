#!/usr/bin/env python3
"""
Build feed.json for the Striv TV Roku channel from striv.tv.

The Roku app reads one JSON file listing every school, its Dacast live streams,
its on-demand videos and the upcoming event schedule. This script builds that
file from the same pages the website shows, so the TV and the website always
match. Playback URLs are NOT stored here: the Roku asks Dacast for a fresh HLS
URL at play time (playback.dacast.com/content/access).

Usage:
    python3 build_feed.py                       # writes ../app/data/feed.json
    python3 build_feed.py -o /path/feed.json    # write somewhere else (e.g. to host it)

Host the output anywhere public (e.g. https://striv.tv/roku/feed.json) and set
FEED_URL in app/source/config.brs. Re-run on a schedule (every 15-30 min).
Standard library only; Python 3.8+.
"""
import argparse
import concurrent.futures as cf
import datetime as dt
import html
import json
import os
import re
import sys
import urllib.request

BASE = "https://striv.tv"
UA = "StrivRokuFeedBuilder/1.0"

SPORTS = [
    ("Football", r"football"),
    ("Volleyball", r"volleyball|\bvb\b"),
    ("Basketball", r"basketball|\bbb\b|\bbbb\b|\bgbb\b"),
    ("Wrestling", r"wrestl"),
    ("Soccer", r"soccer"),
    ("Baseball", r"baseball|legion"),
    ("Softball", r"softball"),
    ("Track & Field", r"track|\bfield\b"),
    ("Cross Country", r"cross ?country|\bxc\b"),
    ("Golf", r"golf"),
    ("Tennis", r"tennis"),
    ("Swimming", r"swim|dive"),
    ("Bowling", r"bowling"),
    ("Music & Arts", r"concert|band|choir|music|musical|play\b|theat|show choir|art"),
    ("Graduation", r"graduat|commencement"),
]


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(s or "")).strip()


def sport_of(title):
    t = title.lower()
    for name, pat in SPORTS:
        if re.search(pat, t):
            return name
    return "Other"


def list_schools():
    page = get(BASE + "/schools/")
    out, seen = [], set()
    for href, name in re.findall(
        r'<a class="searchable" href="(https://striv\.tv/channel/[^/"]+/)"[^>]*>([^<]+)</a>', page
    ):
        slug = href.rstrip("/").split("/")[-1]
        if slug in seen:
            continue
        seen.add(slug)
        out.append({"slug": slug, "url": href, "name": clean(name)})
    return out


IFRAME_LIVE = re.compile(r'iframe\.dacast\.com/live/([0-9a-f]{32})/([0-9a-f-]{36})')
VOD_A = re.compile(
    r'<a class="ondemand-thumb dacast[^"]*"[^>]*media_id="([0-9a-f-]{36})"[^>]*title="([^"]*)"[^>]*description="([^"]*)"[^>]*>\s*'
    r'<img class="thumb[^"]*" src="([^"]+)"',
    re.S,
)


def school_detail(s):
    try:
        page = get(s["url"])
    except Exception as e:  # keep going if one school fails
        print(f"  ! {s['slug']}: {e}", file=sys.stderr)
        return None
    og = re.search(r'<meta property="og:image" content="([^"]+)"', page)
    logo = og.group(1) if og else ""
    account = None

    # Live streams: primary (#big-player, with its <h2> label) then extra stream-containers.
    lives = []
    big = re.search(r'<div id="big-player">\s*<h2>([^<]*)</h2>(.*?)<!-- /#big-player -->', page, re.S)
    if big:
        m = IFRAME_LIVE.search(big.group(2))
        if m:
            account = m.group(1)
            lives.append({"id": m.group(2), "label": clean(big.group(1)) or "Main Stream"})
    for label, block in re.findall(r'<div class=["\']stream-container["\']>\s*<h2>([^<]*)</h2>(.*?)</div>', page, re.S):
        m = IFRAME_LIVE.search(block)
        if m and all(l["id"] != m.group(2) for l in lives):
            account = account or m.group(1)
            n = len(lives) + 1
            lives.append({"id": m.group(2), "label": clean(label) or f"Stream {n}"})

    vods = []
    for mid, title, desc, thumb in VOD_A.findall(page):
        title = clean(title)
        vods.append({
            "id": mid,
            "title": title,
            "description": clean(desc),
            "thumb": thumb,
            "sport": sport_of(title),
        })

    return {
        "slug": s["slug"],
        "name": s["name"],
        "logo": logo,
        "account": account,
        "live": lives,
        "videos": vods,
    }


EVENT_BLOCK = re.compile(r'<div class="upcoming-event ([^"]*)">(.*?)</div>', re.S)
EV_SLUG = re.compile(r'href="https://striv\.tv/channel/([^/"]+)/"')
EV_AWAY = re.compile(r'<span class="school1"><img src="([^"]*)"\s*/?>([^<]*)</span>')
EV_HOME = re.compile(r'<span class="school2[^"]*"><img src="([^"]*)"\s*/?>([^<]*)</span>')
EV_LEVEL = re.compile(r'<span class="level">([^<]*)</span>')
EV_TIME = re.compile(r'<span class="time">\s*(\d{1,2}):(\d{2})\s*([AaPp][Mm])?')


def abs_url(u):
    return BASE + u if u.startswith("/") else u


def schedule_day(date_key):
    page = get(f"{BASE}/upcoming-events/?date={date_key}")
    out = []
    for classes, inner in EVENT_BLOCK.findall(page):
        slug = EV_SLUG.search(inner)
        if not slug:
            continue
        sport = next((c for c in classes.split() if c and c != "not-varsity"), "event").title()
        away, home, lvl, t = EV_AWAY.search(inner), EV_HOME.search(inner), EV_LEVEL.search(inner), EV_TIME.search(inner)
        ev = {"school": slug.group(1), "sport": sport, "gender": clean(lvl.group(1)) if lvl else "",
              "homeName": clean(home.group(2)) if home else "", "homeLogo": abs_url(home.group(1)) if home else "",
              "awayName": clean(away.group(2)) if away else "", "awayLogo": abs_url(away.group(1)) if away else "",
              "start": "", "when": ""}
        if t:
            h, mi, ap = int(t.group(1)), t.group(2), (t.group(3) or "").upper()
            if ap == "PM" and h < 12:
                h += 12
            elif ap == "AM" and h == 12:
                h = 0
            elif not ap and h < 11:
                h += 12
            ev["start"] = f"{date_key}T{h:02d}:{mi}:00"
            ev["when"] = f"{int(date_key[5:7])}/{int(date_key[8:10])} @ {t.group(1)}:{mi} {ap}".strip()
        ev["title"] = (f"{ev['awayName']} at {ev['homeName']}" if ev["awayName"] and ev["homeName"]
                       else ev["homeName"] or sport)
        out.append(ev)
    return out


def upcoming_events(days=14):
    today = dt.date.today()
    keys = [(today + dt.timedelta(days=i)).isoformat() for i in range(days)]
    with cf.ThreadPoolExecutor(7) as ex:
        return [e for day in ex.map(schedule_day, keys) for e in day]


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument("-o", "--out", default=os.path.join(here, "..", "app", "data", "feed.json"))
    ap.add_argument("--max-videos", type=int, default=40, help="per school")
    args = ap.parse_args()

    schools = list_schools()
    print(f"{len(schools)} schools", file=sys.stderr)
    with cf.ThreadPoolExecutor(8) as ex:
        details = [d for d in ex.map(school_detail, schools) if d]
    for d in details:
        d["videos"] = d["videos"][: args.max_videos]
    accounts = {d["account"] for d in details if d["account"]}
    events = upcoming_events()

    feed = {
        "version": 1,
        "generated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "dacastAccount": sorted(accounts)[0] if accounts else "",
        "schools": sorted(details, key=lambda d: d["name"].lower()),
        "events": events,
    }
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w") as f:
        json.dump(feed, f, separators=(",", ":"))
    # Keep the browser preview (preview/index.html) in sync with the same data.
    preview = os.path.join(here, "..", "preview")
    if os.path.isdir(preview):
        with open(os.path.join(preview, "feed.js"), "w") as f:
            f.write("window.STRIV_FEED = ")
            json.dump(feed, f, separators=(",", ":"))
            f.write(";\n")
    nv =sum(len(d["videos"]) for d in details)
    nl = sum(len(d["live"]) for d in details)
    print(f"wrote {args.out}: {len(details)} schools, {nl} live streams, {nv} videos, {len(events)} events",
          file=sys.stderr)


if __name__ == "__main__":
    main()
