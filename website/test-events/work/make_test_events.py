"""Fill copies of Striv's bulk event template (strivtemplate.xlsx) with made-up test games,
one file per school (an upload always adds games to the school that's signed in).
Writes ../<school>-test-events.xlsx (the template, dropdowns kept) and ../<school>-test-events.csv.
Every value is checked against the template's own lists on Sheet 2, and every date is real."""
import csv, datetime as dt, re, sys, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

HERE = Path(__file__).resolve().parent
SRC = Path.home() / "Downloads" / "strivtemplate.xlsx"
HEAD = ["Title", "Gender", "Activity", "Event Level", "Opponent (visible title)", "Streamed Locally?", "Home Game?",
        "Month (1-12)", "Day (1-31)", "Year", "Hour (1-12)", "Minute (0-59)", "AM/PM"]

# --- the allowed values, read from Sheet 2 of the template
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
z = zipfile.ZipFile(SRC)
shared = ["".join(t.text or "" for t in si.iter("{%s}t" % NS["m"])) for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", NS)]
lists = {k: [] for k in "ABCDEFG"}
for row in ET.fromstring(z.read("xl/worksheets/sheet2.xml")).findall(".//m:row", NS):
    if int(row.get("r")) < 5: continue
    for c in row.findall("m:c", NS):
        v = c.find("m:v", NS)
        if v is None: continue
        col = re.match(r"[A-Z]+", c.get("r")).group()
        val = shared[int(v.text)] if c.get("t") == "s" else v.text
        if col in lists and val.strip(): lists[col].append(val.strip())
GENDERS, ACTS, SCHOOLS, YESNO, AMPM, LEVELS = lists["A"], lists["B"], lists["C"], lists["D"], lists["F"], lists["G"]


def short(s):
    """'Seward Bluejays' -> 'Seward', 'Lincoln Lutheran Warriors' -> 'Lincoln Lutheran'."""
    return s.rsplit(" ", 1)[0]


# --- one made-up season per school: (date, time, gender, activity, level, opponent, home, streamed, title)
#     time is "H:MM AM/PM"; opponent "" for school events; title None = built from the rest
SEASONS = {
    "Milford Eagles": [
        ("2026-12-04", "6:00 PM", "Girls", "Basketball", "Varsity", "Seward Bluejays", True, True, None),
        ("2026-12-04", "7:30 PM", "Boys", "Basketball", "Varsity", "Seward Bluejays", True, True, None),
        ("2026-12-10", "6:30 PM", "Both", "Wrestling", "Varsity", "Fillmore Central Panthers", True, True, None),
        ("2026-12-14", "7:00 PM", "Both", "Concert", "High School", "", True, True, "Milford High School Winter Concert"),
        ("2027-01-15", "7:30 PM", "Boys", "Basketball", "Varsity", "Aquinas Catholic Monarchs", False, True, None),
        ("2027-04-13", "6:00 PM", "Girls", "Soccer", "Varsity", "Syracuse Rockets", True, True, None),
    ],
    "Crete Cardinals": [
        ("2026-12-01", "6:00 PM", "Girls", "Basketball", "Varsity", "Norris Titans", True, True, None),
        ("2026-12-01", "7:30 PM", "Boys", "Basketball", "Varsity", "Norris Titans", True, True, None),
        ("2026-12-05", "9:30 AM", "Both", "Wrestling", "Varsity", "Platteview Trojans", False, True, "Platteview Wrestling Invite"),
        ("2026-12-11", "7:30 PM", "Boys", "Basketball", "Varsity", "Waverly Vikings", False, True, None),
        ("2026-12-15", "5:00 PM", "Boys", "Basketball", "Reserve/9th", "Beatrice Orangemen", True, False, None),
        ("2027-01-22", "6:00 PM", "Girls", "Basketball", "Varsity", "Beatrice Lady Orange", False, True, None),
        ("2027-02-11", "7:00 PM", "Both", "Drama", "High School", "", True, True, "Crete One-Act Play Preview"),
        ("2027-04-06", "5:00 PM", "Boys", "Soccer", "Varsity", "Nebraska City Pioneers", True, True, None),
    ],
    "York Dukes": [
        ("2026-12-08", "7:30 PM", "Boys", "Basketball", "Varsity", "Aurora Huskies", True, True, None),
        ("2026-12-12", "1:00 PM", "Girls", "Basketball", "JV", "Seward Bluejays", False, False, None),
        ("2026-12-17", "6:00 PM", "Both", "Wrestling", "Varsity", "Grand Island Northwest Vikings", True, True, None),
        ("2026-12-18", "7:00 PM", "Both", "Music", "High School", "", True, True, "York Holiday Band & Choir Concert"),
        ("2027-01-08", "6:00 PM", "Girls", "Basketball", "Varsity", "Adams Central Patriots", True, True, None),
        ("2027-01-29", "7:30 PM", "Boys", "Basketball", "Varsity", "Hastings Tigers", False, True, None),
        ("2027-04-08", "4:30 PM", "Boys", "Baseball", "Varsity", "Columbus Lakeview Vikings", True, True, None),
    ],
    "Lincoln Christian Crusaders": [
        ("2026-12-04", "6:00 PM", "Girls", "Basketball", "Varsity", "Lincoln Lutheran Warriors", True, True, None),
        ("2026-12-04", "7:30 PM", "Boys", "Basketball", "Varsity", "Lincoln Lutheran Warriors", True, True, None),
        ("2026-12-12", "10:00 AM", "Both", "Academic", "High School", "Lincoln Pius X Thunderbolts", False, False, "Quiz Bowl at Pius X"),
        ("2027-01-12", "6:00 PM", "Girls", "Basketball", "Varsity", "Malcolm Clippers", False, True, None),
        ("2027-01-19", "4:30 PM", "Boys", "Basketball", "Junior High", "Raymond Central Mustangs", True, False, None),
        ("2027-02-05", "7:30 PM", "Boys", "Basketball", "Varsity", "Bishop Neumann Cavaliers", True, True, None),
        ("2027-04-13", "6:00 PM", "Boys", "Soccer", "Varsity", "Lincoln Lutheran Warriors", False, True, None),
    ],
    "Elmwood-Murdock Knights": [
        ("2026-12-08", "6:00 PM", "Girls", "Basketball", "Varsity", "Syracuse Rockets", True, True, None),
        ("2026-12-08", "7:30 PM", "Boys", "Basketball", "Varsity", "Syracuse Rockets", True, True, None),
        ("2026-12-19", "9:00 AM", "Both", "Wrestling", "Varsity", "Louisville Lions", False, True, "Louisville Wrestling Invite"),
        ("2027-01-09", "2:30 PM", "Girls", "Basketball", "Varsity", "Palmyra Panthers", False, True, None),
        ("2027-01-26", "7:30 PM", "Boys", "Basketball", "Varsity", "Conestoga Cougars", True, True, None),
        ("2027-02-12", "2:15 PM", "Both", "Pep-rally", "High School", "", True, True, "Winter Homecoming Pep Rally"),
        ("2027-02-12", "7:30 PM", "Boys", "Basketball", "Varsity", "Weeping Water Indians", True, True, "Winter Homecoming: Knights vs. Weeping Water"),
        ("2027-05-15", "1:00 PM", "Both", "Graduation", "None / N/A", "", True, True, "Elmwood-Murdock Class of 2027 Graduation"),
    ],
    "Kearney Bearcats": [
        ("2026-12-11", "6:00 PM", "Girls", "Basketball", "Varsity", "Grand Island Islanders", True, True, None),
        ("2026-12-11", "7:45 PM", "Boys", "Basketball", "Varsity", "Grand Island Islanders", True, True, None),
        ("2026-12-15", "6:00 PM", "Both", "Wrestling", "Varsity", "Kearney Catholic Stars", True, True, "Kearney City Wrestling Dual"),
        ("2027-01-16", "1:00 PM", "Girls", "Basketball", "Varsity", "Lexington Minutemaids", False, True, None),
        ("2027-01-22", "7:30 PM", "Boys", "Basketball", "Varsity", "North Platte Bulldogs", False, True, None),
        ("2027-01-30", "11:00 AM", "Boys", "Basketball", "Reserve/9th", "Holdrege Dusters", True, False, None),
        ("2027-03-04", "7:00 PM", "Both", "Concert", "High School", "", True, True, "Kearney High Orchestra Concert"),
        ("2027-04-02", "3:30 PM", "Both", "Track", "Varsity", "Hastings Tigers", False, True, "Hastings Track Invite"),
    ],
}


def rows_for(school, season):
    me = short(school)
    out, bad = [], []
    for date, time, gender, act, level, opp, home, streamed, title in season:
        d = dt.date.fromisoformat(date)
        m = re.match(r"(\d{1,2}):(\d{2}) (AM|PM)$", time); hh, mi, ap = int(m[1]), int(m[2]), m[3]
        if title is None:
            who = me + " " + (gender + " " if gender in ("Boys", "Girls") else "") + act
            if level not in ("Varsity", "None / N/A", "None", "High School"): who += " (" + level + ")"
            title = who + ((" vs. " if home else " at ") + short(opp) if opp else "")
        yn = lambda b: "Yes" if b else "No"
        r = [title, gender, act, level, opp, yn(streamed), yn(home), d.month, d.day, d.year, hh, mi, ap]
        # check against the template's lists
        if gender not in GENDERS: bad.append(("Gender", gender))
        if act not in ACTS: bad.append(("Activity", act))
        if level not in LEVELS: bad.append(("Event Level", level))
        if opp and opp not in SCHOOLS: bad.append(("Opponent", opp))
        if ap not in AMPM: bad.append(("AM/PM", ap))
        if not (1 <= hh <= 12 and 0 <= mi <= 59): bad.append(("time", time))
        out.append(r)
    out.sort(key=lambda r: (r[9], r[7], r[8], (r[10] % 12) + (12 if r[12] == "PM" else 0), r[11]))
    return out, bad


def write(school, rows):
    slug = re.sub(r"[^a-z0-9]+", "-", short(school).lower()).strip("-")
    out_c, out_x = HERE.parent / f"{slug}-test-events.csv", HERE.parent / f"{slug}-test-events.xlsx"
    with open(out_c, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(HEAD); w.writerows(rows)
    sheet = z.read("xl/worksheets/sheet1.xml").decode("utf-8")
    xml_rows = []
    for i, r in enumerate(rows, start=2):
        cells = []
        for j, v in enumerate(r):
            ref = "ABCDEFGHIJKLM"[j] + str(i)
            if isinstance(v, int): cells.append(f'<c r="{ref}" s="3"><v>{v}</v></c>')
            elif v == "": cells.append(f'<c r="{ref}" s="3"/>')
            else: cells.append(f'<c r="{ref}" s="3" t="inlineStr"><is><t>{escape(v)}</t></is></c>')
        xml_rows.append(f'<row r="{i}" customFormat="false" ht="13.8" hidden="false" customHeight="false" outlineLevel="0" collapsed="false">{"".join(cells)}</row>')
    head_row = re.search(r'<row r="1".*?</row>', sheet, re.S).group()
    sheet = re.sub(r"<sheetData>.*?</sheetData>", lambda m: "<sheetData>" + head_row + "".join(xml_rows) + "</sheetData>", sheet, flags=re.S)
    sheet = re.sub(r'<dimension ref="[^"]*"/>', f'<dimension ref="A1:M{len(rows) + 1}"/>', sheet)
    with zipfile.ZipFile(out_x, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in z.infolist():
            data = sheet.encode("utf-8") if item.filename == "xl/worksheets/sheet1.xml" else z.read(item.filename)
            info = zipfile.ZipInfo(item.filename, item.date_time)   # a fresh record: writestr changes the one it's given
            info.compress_type = zipfile.ZIP_DEFLATED; info.external_attr = item.external_attr
            zout.writestr(info, data)
    return out_x.name


problems = []
for school, season in SEASONS.items():
    if school not in SCHOOLS: problems.append(("School", school))
    rows, bad = rows_for(school, season)
    problems += [(school,) + b for b in bad]
    if not bad:
        print(f"{len(rows):2d} events  {write(school, rows)}")
if problems:
    sys.exit("Not in the template's lists: %r" % problems)
