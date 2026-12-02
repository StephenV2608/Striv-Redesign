"""Read the 25 saved channel pages in striv.tv-redesign/channel/ and write
wordpress-theme-demo/striv-2026-demo/demo/saved-schools.json, which the demo
theme imports into its Schools menu (so they get dashboards, logins and locks).
Run by build-wordpress.py."""
import html, json, re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
site = root / "striv.tv-redesign"
colors_js = (site / "redesign" / "school-colors.js").read_text(encoding="utf-8")

def js_object(name):
    m = re.search(r"window\." + name + r"\s*=\s*(\{.*?\});", colors_js, re.S)
    return json.loads(m.group(1)) if m else {}

COLORS = js_object("STRIV_SCHOOL_COLORS")
ABBR = js_object("STRIV_CHANNEL_ABBR")

def text(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()

def local(src):
    """../../wp-content/... -> wp-content/... (relative to the saved site)"""
    src = src.split("?")[0]
    src = re.sub(r"^(\.\./)+", "", src)
    return re.sub(r"^https?://striv\.tv/", "", src)

# Striv's network sponsors: on nearly every school page (striv.tv rotates them)
NETWORK = [
    {"name": "Cornerstone Bank", "link": "http://www.cornerstoneconnect.com", "image": "https://striv.tv/wp-content/uploads/2024/10/AD-Strive-Digital-Fall-Sports-300-x-250.jpg"},
    {"name": "NE ScoreFeed", "link": "https://nescorefeed.com", "image": "https://striv.tv/wp-content/uploads/2023/01/NE-ScoreFeed-ad.gif"},
    {"name": "Striv EDU on YouTube", "link": "https://bit.ly/YTStrivEDU", "image": "https://striv.tv/wp-content/uploads/2024/02/YT-Channel-Page-Ad-1.png"},
    {"name": "Striv Education", "link": "https://striv.education/broadcastingedu", "image": "https://striv.tv/wp-content/uploads/2024/02/Channel-Page-Ad.png"},
]
NETWORK_LINKS = ("nescorefeed.com", "striv.education/broadcastingedu", "bit.ly/YTStrivEDU", "cornerstone")
SPONSOR_NAMES = {"efundsforschools.com": "eFunds for Schools", "coca-cola.com": "Coca-Cola", "ajdg.solutions": "AJdG Solutions"}

out = []
for page in sorted((site / "channel").glob("*/index.html")):
    slug = page.parent.name
    h = page.read_text(encoding="utf-8", errors="replace")
    name = text((re.search(r'<h1 class="channel">.*?</span>(.*?)</h1>', h, re.S) or [None, ""])[1])
    logo = re.search(r'<h1 class="channel">.*?<img src="([^"]+)"', h, re.S)
    cover = re.search(r'id="title-area"[^>]*background-image:\s*url\(([^)]+)\)', h)
    post = re.search(r"postid-(\d+)", h)
    links = {}
    side = re.search(r'id="side-links">(.*?)</div>', h, re.S)
    for href, label in re.findall(r'<a href="([^"]+)"[^>]*>([^<]+)</a>', side.group(1) if side else ""):
        links[label.strip().lower()] = html.unescape(href)
    def handle(url, host):
        m = re.search(host + r"/(?:#!/)?@?([^/?#]+)", url or "")
        return m.group(1) if m else ""
    streams = []
    for name_html, sid in re.findall(r'<h2>([^<]*)</h2>\s*(?:<!--.*?-->\s*)?(?:<div id="player-inner">\s*<div id="main-video"[^>]*>\s*)?<iframe src="https://iframe\.dacast\.com/live/[^/]+/([^"?]+)', h, re.S):
        streams.append({"name": text(name_html), "id": sid})
    abbr = ABBR.get(slug, "") or {"striv-sports": "STRV"}.get(slug, "")
    # Sponsors on the saved page that are the school's own (Striv's network ads are kept separately)
    sponsors = []
    ads = re.search(r'id="right-ads">(.*?)<div class="clear">', h, re.S)
    for href, inner in re.findall(r'<div class="g-single[^"]*">\s*(?:<a href="([^"]*)"[^>]*>)?(.*?)</div>', ads.group(1) if ads else "", re.S):
        img = re.search(r'<img src="([^"]+)"', inner)
        if img and not any(n in (href or "") for n in NETWORK_LINKS):
            host = re.sub(r"^https?://(www\.|us\.|payments\.)?", "", href or "").split("/")[0]
            sponsors.append({"name": SPONSOR_NAMES.get(host, host), "image": img.group(1), "link": html.unescape(href or "")})
    pair = COLORS.get(abbr, ["f98315", "000000"])
    out.append({
        "slug": slug,
        "name": name or slug.replace("-", " ").title(),
        "abbr": abbr,
        "logo": local(logo.group(1)) if logo else "",
        "cover": cover.group(1).strip("'\"") if cover else "",
        "color1": "#" + pair[0], "color2": "#" + (pair[1] if len(pair) > 1 else pair[0]),
        "website": links.get("website", ""),
        "facebook": links.get("facebook", ""),
        "twitter": handle(links.get("twitter", ""), r"twitter\.com|x\.com"),
        "instagram": handle(links.get("instagram", ""), r"instagram\.com"),
        "youtube": handle(links.get("youtube", ""), r"youtube\.com/channel"),
        "streams": streams[:2],
        "striv_id": post.group(1) if post else "",
        "sponsors": sponsors,
    })

# Plans we know (Silver -> Silver Graphics, Gold -> Gold Graphics). Others: set in WordPress.
PLANS = {"striv-sports": "silver"}
for sc in out:
    sc["plan"] = PLANS.get(sc["slug"], "")
    sc["saved"] = True

# York has no saved channel page; it's added as a WordPress school (from its dashboard)
out.append({
    "slug": "york", "name": "York Dukes", "abbr": "YORK", "saved": False, "plan": "gold", "silver": True,
    "logo": "https://striv.tv/wp-content/uploads/2013/06/York-Dukes_260x260.png",
    "cover": "https://striv.tv/wp-content/uploads/2020/10/Sportmanship-Background-1152x350.png",
    "color1": "#001166", "color2": "#c0c0c0",
    "website": "http://www.yorkpublic.org/", "facebook": "", "twitter": "YorkDukesLIVE", "instagram": "",
    "youtube": "UCEEPFfHRzeRiBJzjHIX4KMQ",
    "streams": [{"name": "YORK DUKES LIVE", "id": "9d2c3cca-7d8e-8229-c9dd-0c53674c6f4e"}],
    "striv_id": "15",
})

(root / "wordpress-theme-demo" / "striv-2026-demo" / "demo" / "striv-sponsors.json").write_text(json.dumps(NETWORK, indent=1), encoding="utf-8")

# Striv's built-in team list (the scoreboard's and dashboard's): names, abbreviations,
# colors and striv.tv logos, for Schools -> Other teams. Striv schools are left out.
dash = (root / "dashboard.html").read_text(encoding="utf-8")
team_list = json.loads(re.search(r"var SCHOOLS = (\[\[.*?\]\]);", dash).group(1))
sc = (root / "striv.tv" / "striv-score" / "schoolcolors.js").read_text(encoding="utf-8", errors="replace")
sb_colors = {d["abbr"].upper(): d for d in json.loads(re.search(r"_data:(\[.*?\])", sc, re.S).group(1))}
school_abbrs = {sc_["abbr"].upper() for sc_ in out if sc_.get("abbr")}
teams, seen = [], set()
for name, ab in team_list:
    key = ab.upper()
    if key in seen or key in school_abbrs:
        continue
    seen.add(key)
    c = sb_colors.get(key, {})
    teams.append({"name": name, "abbr": ab, "color1": "#" + c.get("c1", "1d3fbb"), "color2": "#" + c.get("c2", "ffffff"),
                  "logo": "https://striv.tv/wp-content/uploads/school-logos/Logo-" + ab + ".png"})
(root / "wordpress-theme-demo" / "striv-2026-demo" / "demo" / "teams.json").write_text(json.dumps(teams, ensure_ascii=False), encoding="utf-8")
print(f"teams.json: {len(teams)} teams")

dest = root / "wordpress-theme-demo" / "striv-2026-demo" / "demo" / "saved-schools.json"
dest.write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
print(f"saved-schools.json: {len(out)} schools")
