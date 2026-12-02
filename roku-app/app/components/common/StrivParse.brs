' Reads striv.tv pages and turns them into the feed the app uses.
' Same rules as tools/build_feed.py — keep the two in step if striv.tv changes.

function StrivBase() as String
    return "https://striv.tv"
end function

function HtmlDecode(s as String) as String
    if Instr(1, s, "&") = 0 then return s.Trim()
    map = [["&amp;", "&"], ["&#039;", "'"], ["&#39;", "'"], ["&quot;", """"], ["&lt;", "<"], ["&gt;", ">"],
           ["&#8217;", "'"], ["&#8216;", "'"], ["&#8211;", "-"], ["&#8212;", "-"], ["&#8220;", """"], ["&#8221;", """"], ["&nbsp;", " "]]
    for each pair in map
        s = s.Replace(pair[0], pair[1])
    end for
    return s.Trim()
end function

function CleanText(s as String) as String
    ws = CreateObject("roRegex", "\s+", "")
    return HtmlDecode(ws.ReplaceAll(s, " "))
end function

function SportRules() as Object
    return [
        ["Football", "football"], ["Volleyball", "volleyball|\bvb\b"], ["Basketball", "basketball|\bbb\b|\bbbb\b|\bgbb\b"],
        ["Wrestling", "wrestl"], ["Soccer", "soccer"], ["Baseball", "baseball|legion"], ["Softball", "softball"],
        ["Track & Field", "track|\bfield\b"], ["Cross Country", "cross ?country|\bxc\b"], ["Golf", "golf"],
        ["Tennis", "tennis"], ["Swimming", "swim|dive"], ["Bowling", "bowling"],
        ["Music & Arts", "concert|band|choir|music|musical|play\b|theat|show choir|art"],
        ["Graduation", "graduat|commencement"]
    ]
end function

function CompiledSportRules() as Object
    out = []
    for each r in SportRules()
        out.Push({ name: r[0], re: CreateObject("roRegex", r[1], "i") })
    end for
    return out
end function

' rules = CompiledSportRules()
function SportOf(title as String, rules as Object) as String
    for each r in rules
        if r.re.IsMatch(title) then return r.name
    end for
    return "Other"
end function

' /schools/ -> [{slug, name, url}]
function ParseSchoolList(html as String) as Object
    re = CreateObject("roRegex", "<a class=""searchable"" href=""(https://striv\.tv/channel/([^/""]+)/)""[^>]*>([^<]+)</a>", "")
    out = []
    seen = {}
    for each mt in re.MatchAll(html)
        slug = mt[2]
        if not seen.DoesExist(slug)
            seen[slug] = true
            out.Push({ slug: slug, url: mt[1], name: CleanText(mt[3]) })
        end if
    end for
    return out
end function

' /channel/<slug>/ -> {logo, account, live[], videos[]}
function ParseChannelPage(html as String, rules as Object) as Object
    result = { logo: "", account: "", live: [], videos: [] }
    og = CreateObject("roRegex", "<meta property=""og:image"" content=""([^""]+)""", "").Match(html)
    if og.Count() > 1 then result.logo = og[1]

    iframe = CreateObject("roRegex", "iframe\.dacast\.com/live/([0-9a-f]{32})/([0-9a-f-]{36})", "")
    seen = {}
    big = CreateObject("roRegex", "<div id=""big-player"">\s*<h2>([^<]*)</h2>([\s\S]*?)<!-- /#big-player -->", "").Match(html)
    if big.Count() > 2
        f = iframe.Match(big[2])
        if f.Count() > 2
            result.account = f[1]
            label = CleanText(big[1])
            if label = "" then label = "Main Stream"
            result.live.Push({ id: f[2], label: label })
            seen[f[2]] = true
        end if
    end if
    extra = CreateObject("roRegex", "<div class=[""']stream-container[""']>\s*<h2>([^<]*)</h2>([\s\S]*?)</div>", "")
    for each mt in extra.MatchAll(html)
        f = iframe.Match(mt[2])
        if f.Count() > 2 and not seen.DoesExist(f[2])
            if result.account = "" then result.account = f[1]
            label = CleanText(mt[1])
            if label = "" then label = "Stream " + (result.live.Count() + 1).ToStr()
            result.live.Push({ id: f[2], label: label })
            seen[f[2]] = true
        end if
    end for

    vod = CreateObject("roRegex", "<a class=""ondemand-thumb dacast[^""]*""[^>]*media_id=""([0-9a-f-]{36})""[^>]*title=""([^""]*)""[^>]*description=""([^""]*)""[^>]*>\s*<img class=""thumb[^""]*"" src=""([^""]+)""", "")
    for each mt in vod.MatchAll(html)
        if result.videos.Count() >= 40 then exit for
        title = CleanText(mt[2])
        result.videos.Push({ id: mt[1], title: title, description: CleanText(mt[3]), thumb: mt[4], sport: SportOf(title, rules) })
    end for
    return result
end function

' /upcoming-events/?date=YYYY-MM-DD -> [{school, title, sport, gender, start, when, homeName, homeLogo, awayName, awayLogo}]
function ParseSchedulePage(html as String, dateKey as String) as Object
    out = []
    block = CreateObject("roRegex", "<div class=""upcoming-event ([^""]*)"">([\s\S]*?)</div>", "")
    reSlug = CreateObject("roRegex", "href=""https://striv\.tv/channel/([^/""]+)/""", "")
    reAway = CreateObject("roRegex", "<span class=""school1""><img src=""([^""]*)""\s*/?>([^<]*)</span>", "")
    reHome = CreateObject("roRegex", "<span class=""school2[^""]*""><img src=""([^""]*)""\s*/?>([^<]*)</span>", "")
    reLevel = CreateObject("roRegex", "<span class=""level"">([^<]*)</span>", "")
    reTime = CreateObject("roRegex", "<span class=""time"">\s*(\d{1,2}):(\d{2})\s*([AaPp][Mm])?", "")
    for each mt in block.MatchAll(html)
        classes = mt[1]
        inner = mt[2]
        s = reSlug.Match(inner)
        if s.Count() > 1
            out.Push(ParseEventBlock(classes, inner, s[1], dateKey, reAway, reHome, reLevel, reTime))
        end if
    end for
    return out
end function

function ParseEventBlock(classes as String, inner as String, slug as String, dateKey as String, reAway as Object, reHome as Object, reLevel as Object, reTime as Object) as Object
        sport = ""
        for each c in classes.Split(" ")
            if c <> "" and c <> "not-varsity" and sport = ""
                sport = UCase(Left(c, 1)) + Mid(c, 2)
            end if
        end for
        if sport = "" then sport = "Event"
        away = reAway.Match(inner)
        home = reHome.Match(inner)
        lvl = reLevel.Match(inner)
        t = reTime.Match(inner)
        ev = { school: slug, sport: sport, gender: "", start: "", when: "", homeName: "", homeLogo: "", awayName: "", awayLogo: "" }
        if home.Count() > 2
            ev.homeName = CleanText(home[2])
            ev.homeLogo = AbsUrl(home[1])
        end if
        if away.Count() > 2
            ev.awayName = CleanText(away[2])
            ev.awayLogo = AbsUrl(away[1])
        end if
        if lvl.Count() > 1 then ev.gender = CleanText(lvl[1])
        if t.Count() > 2
            h = t[1].ToInt()
            ampm = ""
            if t.Count() > 3 then ampm = UCase(t[3])
            if ampm = "PM" and h < 12 then h = h + 12
            if ampm = "AM" and h = 12 then h = 0
            if ampm = "" and h < 11 then h = h + 12
            hh = h.ToStr()
            if h < 10 then hh = "0" + hh
            ev.start = dateKey + "T" + hh + ":" + t[2] + ":00"
        end if
        if ev.awayName <> "" and ev.homeName <> ""
            ev.title = ev.awayName + " at " + ev.homeName
        else if ev.homeName <> ""
            ev.title = ev.homeName
        else
            ev.title = sport
        end if
        return ev
end function

function AbsUrl(u as String) as String
    if Left(u, 1) = "/" then return StrivBase() + u
    return u
end function

' Next `days` dates (local) as YYYY-MM-DD.
function NextDateKeys(days as Integer) as Object
    now = CreateObject("roDateTime")
    now.ToLocalTime()
    base = now.AsSeconds()
    keys = []
    for i = 0 to days - 1
        d = CreateObject("roDateTime")
        d.FromSeconds(base + i * 86400)
        keys.Push(Left(d.ToISOString(), 10))
    end for
    return keys
end function
