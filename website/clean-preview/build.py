"""Builds the clean preview pages (index.html, school.html, dashboard.html).
Run: python3 build.py   (data comes from the saved striv.tv pages)"""
import html, json
E = html.escape
NAMES = {"alma": "Alma Cardinals", "arlington": "Arlington Eagles", "bergan": "Bergan Catholic Knights", "broken-bow": "Broken Bow Indians", "columbus": "Columbus Discoverers", "crete": "Crete Cardinals", "elmwood-murdock": "Elmwood-Murdock Knights", "emf": "EMF Bobcats", "freeman": "Freeman Falcons", "gibbon": "Gibbon Buffaloes", "heartland": "Heartland Huskies", "jcc": "JCC Thunderbirds", "kearney": "Kearney Bearcats", "lakeview": "Lakeview Vikings", "lincoln-christian": "Lincoln Christian Crusaders", "mccool-junction": "McCool Junction Mustangs", "milford": "Milford Eagles", "northwest": "Northwest Vikings", "omaha-central": "Omaha Central Eagles", "omaha-north": "Omaha North Vikings", "osceola": "Osceola Bulldogs", "silver-lake": "Silver Lake Mustangs", "striv-sports": "Striv Sports", "sutton": "Sutton Mustangs", "waverly": "Waverly Vikings"}
COLORS = {"alma": "#c8102e", "arlington": "#660000", "bergan": "#008021", "broken-bow": "#c8102e", "columbus": "#660000", "crete": "#c8102e", "elmwood-murdock": "#808080", "emf": "#1c1c1c", "freeman": "#001166", "gibbon": "#1d3fbb", "heartland": "#660000", "jcc": "#c8102e", "kearney": "#1d3fbb", "lakeview": "#1d3fbb", "lincoln-christian": "#1d3fbb", "mccool-junction": "#d9b400", "milford": "#7a1fd6", "northwest": "#b1a87c", "omaha-central": "#7a1fd6", "omaha-north": "#1d3fbb", "osceola": "#ff5e00", "silver-lake": "#660000", "striv-sports": "#e2580b", "sutton": "#c8102e", "waverly": "#660000"}
LOGO = "https://striv.tv/wp-content/uploads/school-logos/Logo-"
STRIV_LOGO = "https://striv.tv/wp-content/themes/striv/style/img/logo.png"

ICONS = """<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></symbol>
<symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
<symbol id="i-chev" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
<symbol id="i-home" viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9H4z"/><path d="M10 20v-6h4v6"/></symbol>
<symbol id="i-cal" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></symbol>
<symbol id="i-score" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M12 6v12M7 10v4M17 10v4"/></symbol>
<symbol id="i-video" viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/></symbol>
<symbol id="i-upload" viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></symbol>
<symbol id="i-chart" viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></symbol>
<symbol id="i-brush" viewBox="0 0 24 24"><path d="M4 20c4 0 5-2 5-4a3 3 0 0 0-3-3c-2 0-2 3-2 7z"/><path d="m9 13 10-10 2 2-10 10"/></symbol>
<symbol id="i-tag" viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.5"/></symbol>
<symbol id="i-code" viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></symbol>
<symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></symbol>
<symbol id="i-help" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/></symbol>
<symbol id="i-book" viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></symbol>
<symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/></symbol>
<symbol id="i-link" viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></symbol>
<symbol id="i-out" viewBox="0 0 24 24"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-gear" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1A2 2 0 1 1 4.3 17l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 7 4.3l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1A2 2 0 1 1 19.7 7l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></symbol>
</svg>"""

def icon(name, cls="icon"):
    return f'<svg class="{cls}" aria-hidden="true"><use href="#i-{name}"/></svg>'

def head(title, desc):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@600;700&display=swap">
<link rel="stylesheet" href="clean.css">
</head>
<body>
{ICONS}"""

def site_header(current):
    links = [("index.html#schools", "Schools", "schools"), ("index.html#schedule", "Schedule", "schedule"), ("#", "Product", "product"), ("#", "Support", "support")]
    cur = ' aria-current="page"'
    nav = "".join(f'<a href="{h}"{cur if k == current else ""}>{t}</a>' for h, t, k in links)
    return f"""<header class="site-head">
  <div class="wrap">
    <a class="brand" href="index.html"><img src="{STRIV_LOGO}" alt="Striv"></a>
    <nav class="site-nav" id="site-nav" aria-label="Main">{nav}</nav>
    <div class="actions">
      <a class="btn secondary small hide-sm" href="dashboard.html">Sign in</a>
      <a class="btn small" href="#">Get Striv for your school</a>
      <button class="menu-btn" aria-label="Menu" aria-controls="site-nav" aria-expanded="false">{icon("menu")}</button>
    </div>
  </div>
</header>"""

FOOTER = """<footer class="site-foot">
  <div class="wrap">
    <div class="cols">
      <div><img src="https://striv.tv/wp-content/themes/striv/style/img/logo.png" alt="Striv" style="height:24px;width:auto;margin-bottom:12px">
        <p>Education-based live streaming for high schools. Students run the broadcast; families watch for free.</p></div>
      <div><h4>Watch</h4><a href="index.html#schools">Schools</a><a href="index.html#schedule">Schedule</a><a href="#">Apps</a></div>
      <div><h4>Schools</h4><a href="#">Get started</a><a href="#">Features</a><a href="dashboard.html">Dashboard sign in</a></div>
      <div><h4>Striv</h4><a href="#">About</a><a href="#">Support</a><a href="#">Privacy policy</a><a href="#">Terms of service</a></div>
    </div>
    <p class="legal">&copy; 2026 Striv, Inc. Design preview: not the live striv.tv site.</p>
  </div>
</footer>
<script src="clean.js"></script>
</body>
</html>
"""

def team(name, logo, score=None):
    s = f'<span class="score">{E(str(score))}</span>' if score is not None else ""
    return f'<div class="team"><img src="{logo}" alt="" loading="lazy"><span>{E(name)}</span>{s}</div>'

def school_logo(slug):
    return f"assets/logos/{slug}.png"

# Sample schedule (from the saved striv.tv pages)
GAMES = [
    ("Today", "6:00 PM", ("York Dukes", LOGO + "YORK.png"), ("Milford Eagles", school_logo("milford")), "Boys Basketball", "live"),
    ("Tue, Dec 1", "6:00 PM", ("Logan View Raiders", LOGO + "LVPS.png"), ("Bergan Catholic Knights", school_logo("bergan")), "Girls Basketball", ""),
    ("Thu, Dec 3", "5:00 PM", ("Lincoln Links", LOGO + "LH.png"), ("Crete Cardinals", school_logo("crete")), "Boys Basketball", ""),
    ("Thu, Dec 3", "6:00 PM", ("West Point-Beemer Cadets", LOGO + "WP-B.png"), ("Arlington Eagles", school_logo("arlington")), "Basketball", ""),
    ("Sat, Dec 5", "1:00 PM", ("Seward Bluejays", LOGO + "SEW.png"), ("Waverly Vikings", school_logo("waverly")), "Wrestling", ""),
]

def game_row(g):
    day, time, away, home, sport, state = g
    badge = '<span class="badge live">Live</span>' if state == "live" else ""
    action = '<span class="btn small">Watch</span>' if state == "live" else '<span class="link">Details</span>'
    return f"""<a class="game" href="school.html">
      <div class="when"><b>{E(day)}</b><span>{E(time)}</span></div>
      <div class="matchup">{team(*away)}{team(*home)}</div>
      <div class="sport">{badge} {E(sport)}</div>
      <div class="go">{action}</div>
    </a>"""

def build_index():
    tiles = "".join(f'<a class="school" href="school.html" style="--c:{COLORS[s]}"><img src="{school_logo(s)}" alt="" loading="lazy">{E(n)}</a>' for s, n in sorted(NAMES.items(), key=lambda x: x[1]))
    games = "".join(game_row(g) for g in GAMES)
    return head("Striv: Live stream high school sports", "Watch high school games live, free.") + site_header("") + f"""
<main>
  <section class="hero" style="background-image:url('assets/hero.jpg')">
    <div class="wrap">
      <p class="eyebrow">Education-based live streaming</p>
      <h1 style="margin-top:12px">Broadcast your high school events</h1>
      <p>Striv helps high schools live stream their sports and other events, so fans and the whole community catch every game, free.</p>
      <form class="hero-search" role="search">
        <label for="find-school">{icon("search")}<span class="sr-only" style="position:absolute;left:-9999px">Find your school</span></label>
        <input id="find-school" type="search" placeholder="Find your school" autocomplete="off">
        <button class="btn" type="submit">Search</button>
      </form>
      <div class="hero-results" id="find-results"></div>
    </div>
  </section>

  <section class="section" id="schedule">
    <div class="wrap">
      <div class="section-head">
        <div><p class="eyebrow">Schedule</p><h2>Coming up</h2></div>
        <a class="link" href="#">Full schedule {icon("arrow")}</a>
      </div>
      <div class="games">{games}</div>
    </div>
  </section>

  <section class="section tint" id="schools">
    <div class="wrap">
      <div class="section-head">
        <div><p class="eyebrow">{len(NAMES)} schools</p><h2>Schools on Striv</h2></div>
        <a class="link" href="#">All schools {icon("arrow")}</a>
      </div>
      <div class="schools">{tiles}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head"><div><p class="eyebrow">For schools</p><h2>Run a better broadcast</h2></div></div>
      <div class="features">
        <article class="feature">
          <div class="photo" style="background-image:url('https://striv.tv/wp-content/uploads/2022/08/Mullen-Striv-Crew-Boys-D2-4-1024x683.jpg')"></div>
          <div class="body">
            <img class="logo" src="https://striv.tv/wp-content/themes/striv/style/img/white_orange_education-300x140.png" alt="Striv Education" onerror="this.remove()">
            <h3>Striv Education</h3>
            <p>Coaching, curriculum and a community for teachers and students who run school broadcasts.</p>
            <a class="btn secondary" href="https://striv.education">Visit Striv Education</a>
          </div>
        </article>
        <article class="feature">
          <div class="photo" style="background-image:url('assets/broadcastops-photo.jpg')"></div>
          <div class="body">
            <img class="logo" src="assets/broadcastops-wordmark.png" alt="BroadcastOps">
            <h3>Run student-led broadcasts without the chaos</h3>
            <p>See how BroadcastOps can help your school's student broadcast team.</p>
            <a class="btn secondary" href="https://www.broadcast-ops.com/">Visit BroadcastOps</a>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section tint">
    <div class="wrap apps">
      <div><p class="eyebrow">Watch anywhere</p><h2 style="margin-top:6px">Striv on your TV and phone</h2></div>
      <div class="list">
        <a class="btn secondary" href="https://channelstore.roku.com/details/594882/striv-tv">Roku</a>
        <a class="btn secondary" href="#">Fire TV</a>
        <a class="btn secondary" href="https://itunes.apple.com/us/app/striv/id1158931682?mt=8">iPhone &amp; iPad</a>
        <a class="btn secondary" href="https://play.google.com/store/apps/details?id=com.striv.mobile">Android</a>
      </div>
    </div>
  </section>
</main>
""" + FOOTER

MILFORD_VIDEOS = [
    ("VOLLEYBALL DISTRICT FINAL 2026", "87349893-88b8-626f-0cd5-d0ec2d695db0", "Volleyball"),
    ("Football vs Minden", "0fc24edf-4eef-7031-5eac-ad67e7e89552", "Football"),
    ("Volleyball vs Nebraska City", "b65fdba1-35fd-ebb9-04f8-6c0872433ccd", "Volleyball"),
    ("Softball vs Fillmore Central", "ecfe0dba-75ac-fded-76db-d967f40be36a", "Softball"),
    ("Football vs Lincoln Christian", "9df13176-b177-f481-81df-195434d6233e", "Football"),
    ("Volleyball vs Superior", "b3ffd2ce-0189-2887-7b6a-1db3df3d519d", "Volleyball"),
    ("Volleyball Tri vs Ashland-Greenwood & Palmyra", "93eb5712-b6c4-b5ce-dfd5-7bab4703bb76", "Volleyball"),
    ("Volleyball vs Lincoln Northwest", "cb380544-0d73-a8e4-9f00-9793526a8321", "Volleyball"),
]
THUMB = "https://universe-files.dacast.com/"
MIL = school_logo("milford")
SPONSORS = [
    ("Cornerstone Bank", "http://www.cornerstoneconnect.com", "https://striv.tv/wp-content/uploads/2024/10/AD-Strive-Digital-Fall-Sports-300-x-250.jpg"),
    ("NE ScoreFeed", "https://nescorefeed.com", "https://striv.tv/wp-content/uploads/2023/01/NE-ScoreFeed-ad.gif"),
    ("Striv EDU on YouTube", "https://bit.ly/YTStrivEDU", "https://striv.tv/wp-content/uploads/2024/02/YT-Channel-Page-Ad-1.png"),
    ("Striv Education", "https://striv.education/broadcastingedu", "https://striv.tv/wp-content/uploads/2024/02/Channel-Page-Ad.png"),
]
UPCOMING = [  # sample games for the preview
    ("NOV", "26", "York Dukes at Milford", "Boys Basketball · 6:00 PM", "live"),
    ("DEC", "4", "Wahoo at Milford", "Girls Basketball · 6:00 PM", ""),
    ("DEC", "8", "Milford at Lincoln Lutheran", "Wrestling · 5:00 PM", ""),
    ("DEC", "11", "Seward at Milford", "Boys Basketball · 7:30 PM", ""),
]

def build_school():
    vids = "".join(f"""<a class="video" href="#"><div class="thumb" style="background-image:url('{THUMB}{v}')"></div><h4>{E(t)}</h4><p>{E(sp)}</p></a>""" for t, v, sp in MILFORD_VIDEOS)
    rows = "".join(f"""<div class="row"><div class="date"><small>{m}</small><b>{d}</b></div><div class="what"><b>{E(w)}</b><span>{E(x)}</span></div>{'<span class="badge live">Live</span>' if st == "live" else ""}</div>""" for m, d, w, x, st in UPCOMING)
    sponsors = "".join(f'<a href="{u}" title="{E(n)}"><img src="{i}" alt="{E(n)}" loading="lazy"></a>' for n, u, i in SPONSORS)
    return head("Milford Eagles on Striv", "Watch Milford Eagles games live on Striv.") + site_header("schools") + f"""
<main style="--c:{COLORS["milford"]}">
  <div class="school-cover" style="background-image:url('https://striv.tv/wp-content/uploads/2025/10/Latest-1-1800x350.png')"></div>
  <section class="school-bar">
    <div class="wrap">
      <div class="school-logo"><img src="{MIL}" alt="Milford Eagles"></div>
      <div class="school-title">
        <h1>Milford Eagles</h1>
        <div class="meta">
          <a href="http://www.milfordpublicschools.org">Website</a>
          <a href="https://www.facebook.com/milford.eagles">Facebook</a>
          <a href="https://twitter.com/MilfordEagles">X</a>
          <a href="https://youtube.com/channel/UCUF3iCIenyGhhs8Caq48IBA">YouTube</a>
        </div>
      </div>
      <div class="actions"><a class="btn" href="#live">{icon("play")} Watch live</a></div>
    </div>
  </section>

  <div class="wrap">
    <div class="page-grid">
      <div>
        <nav class="tabs" aria-label="Channel"><a href="#live" aria-current="page">Live</a><a href="#videos">Videos</a><a href="#schedule">Schedule</a><a href="#sponsors">Sponsors</a></nav>
        <section class="player" id="live">
          <div class="screen" style="background-image:url('{THUMB}{MILFORD_VIDEOS[0][1]}')">
            <span class="badge live">Live</span>
            <h3>LIVE FROM THE NEST</h3>
            <p>York Dukes at Milford Eagles · Boys Basketball</p>
            <span class="btn on-dark">{icon("play")} Play</span>
          </div>
          <div class="info">
            <span class="muted">Streams</span>
            <div class="streams">
              <button aria-pressed="true" data-name="LIVE FROM THE NEST">Stream 1</button>
              <button aria-pressed="false" data-name="Stream 2">Stream 2</button>
            </div>
          </div>
        </section>

        <section class="block" id="videos">
          <div class="block-head"><h2>Videos</h2><a class="link" href="#">All 118 videos</a></div>
          <div class="videos">{vids}</div>
        </section>
      </div>

      <aside class="side">
        <section class="panel" id="schedule"><h3>Schedule</h3>{rows}</section>
        <section class="panel"><h3>Results</h3>
          <div class="row"><div class="date"><small>NOV</small><b>20</b></div><div class="what"><b>Volleyball vs Wahoo</b><span>District final</span></div><span class="badge final">W 3–1</span></div>
          <div class="row"><div class="date"><small>NOV</small><b>13</b></div><div class="what"><b>Football vs Lincoln Lutheran</b><span>Playoffs</span></div><span class="badge final">L 21–28</span></div>
        </section>
        <section class="panel" id="sponsors"><h3>Sponsors</h3><div class="sponsors">{sponsors}</div></section>
        <p class="muted" style="font-size:13px">Design preview. Games and results shown are sample data.</p>
      </aside>
    </div>
  </div>
</main>
""" + FOOTER

def build_dashboard():
    nav = [
        ("", [("home", "Overview", True)]),
        ("Games", [("cal", "Events", False), ("score", "Post a score", False), ("score", "Scoreboard", False)]),
        ("Videos", [("upload", "Upload", False), ("video", "Manage videos", False), ("chart", "Analytics", False)]),
        ("Channel", [("brush", "Customize channel", False), ("tag", "Sponsors", False), ("code", "Website widget", False)]),
        ("Account", [("user", "Account details", False), ("book", "Education", False), ("help", "Support", False)]),
    ]
    navhtml = ""
    for g, items in nav:
        if g: navhtml += f'<div class="group">{g}</div>'
        for ic, label, cur in items:
            mark = ' aria-current="page"' if cur else ""
            navhtml += f'<a href="#"{mark}>{icon(ic)}{label}</a>'
    def spark(vals):
        mx = max(vals)
        return '<div class="spark">' + "".join(f'<i style="height:{max(8, round(v / mx * 100))}%"></i>' for v in vals) + "</div>"
    stats = [
        ("Web & mobile viewers", "1,918", "12% vs last week", "down", [260, 310, 240, 380, 300, 190, 238]),
        ("Plays", "642", "8% vs last week", "up", [70, 90, 60, 110, 95, 102, 115]),
        ("Roku & Fire TV", "87", "Same as last week", "", [10, 12, 14, 9, 13, 15, 14]),
    ]
    stat_html = "".join(f'<div class="stat"><div class="label">{l}</div><div class="value">{v}</div><div class="delta {c}">{("↑ " if c == "up" else "↓ " if c == "down" else "")}{d}</div>{spark(sv)}</div>' for l, v, d, c, sv in stats)
    stat_html += '<div class="stat"><div class="label">Striv Score · 30 days</div><div class="value">7.52 <small>/ 8</small></div><div class="delta">Rank 4 of 62 schools</div><div class="meter" style="margin:14px 0 0"><i style="width:94%"></i></div></div>'
    events = [
        ("Today", "6:00 PM", ("York Dukes", LOGO + "YORK.png"), "Boys Basketball", "Streaming", "live"),
        ("Fri, Dec 4", "6:00 PM", ("Wahoo Warriors", LOGO + "WAH.png"), "Girls Basketball", "Streaming", ""),
        ("Tue, Dec 8", "5:00 PM", ("Lincoln Lutheran Warriors", LOGO + "LL.png"), "Wrestling", "Away", ""),
        ("Fri, Dec 11", "7:30 PM", ("Seward Bluejays", LOGO + "SEW.png"), "Boys Basketball", "Streaming", ""),
    ]
    ev_rows = "".join(f"""<tr><td><b>{E(d)}</b><br><span class="muted">{E(t)}</span></td><td>{team(*opp)}</td><td>{E(sp)}</td>
      <td>{'<span class="badge live">Live</span>' if st == "live" else ('<span class="badge ok">' + E(stt) + '</span>' if stt == "Streaming" else '<span class="badge">' + E(stt) + '</span>')}</td>
      <td class="actions-cell"><a class="btn secondary small" href="#">{"Open scoreboard" if st == "live" else "Edit"}</a></td></tr>""" for d, t, opp, sp, stt, st in events)
    parts = [("Viewing minutes", 1.0, 1), ("Viewers", 1.0, 1), ("Scheduled events", 1.8, 2), ("Dashboard use", 2.0, 2), ("Scoreboard overlay", 0.72, 1), ("Remote scoreboard", 1.0, 1)]
    parts_html = "".join(f'<div><span>{n}</span><span class="bar"><i style="width:{round(v / m * 100)}%"></i></span><span class="v">{v:.2f}</span></div>' for n, v, m in parts)
    vids = [("VOLLEYBALL DISTRICT FINAL 2026", "Nov 20", "1,204"), ("Football vs Minden", "Nov 6", "988"), ("Volleyball vs Nebraska City", "Oct 29", "611"), ("Softball vs Fillmore Central", "Oct 2", "342")]
    vid_rows = "".join(f'<tr><td><b>{E(t)}</b></td><td class="muted">{d}</td><td class="num">{v}</td></tr>' for t, d, v in vids)
    return head("Milford Eagles · Striv Dashboard", "Striv school dashboard.") + f"""
<div class="dash" style="--c:{COLORS["milford"]}">
  <aside class="dash-side" aria-label="Dashboard">
    <a class="brand" href="index.html"><img src="{STRIV_LOGO}" alt="Striv home"></a>
    <button class="switcher" type="button"><img src="{MIL}" alt=""><span><b>Milford Eagles</b><small>Switch school</small></span>{icon("down")}</button>
    <nav class="dash-nav">{navhtml}</nav>
    <div class="foot">Need help? <a class="link" href="#">Knowledge base</a></div>
  </aside>

  <div class="dash-main">
    <header class="dash-top">
      <button class="icon-btn dash-menu-btn" aria-label="Menu">{icon("menu")}</button>
      <h1>Overview</h1>
      <label class="search">{icon("search")}<input type="search" placeholder="Search events and videos"></label>
      <button class="icon-btn" aria-label="Notifications">{icon("bell")}</button>
      <div class="account">
        <button type="button" aria-haspopup="menu" aria-expanded="false"><img src="{MIL}" alt=""><span class="name">Account</span>{icon("down")}</button>
        <div class="menu" role="menu">
          <div class="who"><b>Milford Eagles</b><span class="muted">School account</span></div>
          <a href="#" role="menuitem">{icon("user")}Account details</a>
          <a href="#" role="menuitem">{icon("gear")}Customize channel</a>
          <a href="index.html" role="menuitem">{icon("home")}Striv home page</a>
          <a href="index.html" class="signout" role="menuitem">{icon("out")}Sign out</a>
        </div>
      </div>
    </header>

    <main class="dash-body">
      <div class="dash-hello">
        <img src="{MIL}" alt="">
        <div><h2>Milford Eagles</h2><p>Live now: York Dukes at Milford, Boys Basketball</p></div>
        <div class="actions"><a class="btn secondary" href="school.html">View channel</a><a class="btn" href="#">{icon("plus")} Add event</a></div>
      </div>
      <p class="note-preview">Design preview with sample numbers.</p>

      <div class="stats">{stat_html}</div>

      <div class="dash-grid">
        <div class="stack">
          <section class="card">
            <div class="card-head"><h3>Upcoming events</h3><a class="link" href="#">All events</a></div>
            <div class="table-wrap"><table class="table">
              <thead><tr><th>When</th><th>Opponent</th><th>Sport</th><th>Status</th><th></th></tr></thead>
              <tbody>{ev_rows}</tbody>
            </table></div>
          </section>
          <section class="card">
            <div class="card-head"><h3>Recent videos</h3><a class="link" href="#">Manage videos</a></div>
            <div class="table-wrap"><table class="table">
              <thead><tr><th>Title</th><th>Published</th><th>Views</th></tr></thead>
              <tbody>{vid_rows}</tbody>
            </table></div>
          </section>
        </div>
        <div class="stack">
          <section class="card">
            <div class="card-head"><h3>Quick actions</h3></div>
            <div class="quick">
              <a href="#">{icon("score")}Open scoreboard{icon("chev", "icon chev")}</a>
              <a href="#">{icon("link")}Copy Wirecast overlay link{icon("chev", "icon chev")}</a>
              <a href="#">{icon("upload")}Upload a video{icon("chev", "icon chev")}</a>
              <a href="#">{icon("cal")}Post a score{icon("chev", "icon chev")}</a>
            </div>
          </section>
          <section class="card">
            <div class="card-head"><h3>Striv Score</h3><a class="link" href="#">Leaderboard</a></div>
            <div class="score-card">
              <div class="score-top"><b>7.52</b><span>of 8 · last 30 days</span></div>
              <div class="meter"><i style="width:94%"></i></div>
              <div class="parts">{parts_html}</div>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</div>
<script src="clean.js"></script>
</body>
</html>
"""

open("index.html", "w").write(build_index())
open("school.html", "w").write(build_school())
open("dashboard.html", "w").write(build_dashboard())
print("index.html, school.html, dashboard.html")
