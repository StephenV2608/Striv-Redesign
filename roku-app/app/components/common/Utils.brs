' Shared helpers. Included by components that need them.

' ----- Networking (Task threads only) --------------------------------------

function NewTransfer(url as String, port as Object) as Object
    xfer = CreateObject("roUrlTransfer")
    xfer.SetMessagePort(port)
    xfer.SetUrl(url)
    xfer.SetCertificatesFile("common:/certs/ca-bundle.crt")
    xfer.InitClientCertificates()
    xfer.AddHeader("User-Agent", "StrivRoku/2.0")
    xfer.RetainBodyOnError(true)
    xfer.EnableEncodings(true)
    return xfer
end function

' Returns { code: Integer, body: String }. code = -1 on timeout/failure.
function HttpGet(url as String, timeoutMs = 15000 as Integer) as Object
    port = CreateObject("roMessagePort")
    xfer = NewTransfer(url, port)
    if xfer.AsyncGetToString()
        msg = wait(timeoutMs, port)
        if type(msg) = "roUrlEvent"
            return { code: msg.GetResponseCode(), body: msg.GetString() }
        end if
        xfer.AsyncCancel()
    end if
    return { code: -1, body: "" }
end function

' Fetch many URLs concurrently (batches of `batch`). Returns array of {code, body}
' in the same order as `urls`.
function HttpGetMany(urls as Object, batch = 10 as Integer, timeoutMs = 12000 as Integer) as Object
    results = []
    for i = 0 to urls.Count() - 1
        results.Push({ code: -1, body: "" })
    end for
    port = CreateObject("roMessagePort")
    start = 0
    while start < urls.Count()
        pending = {}
        last = start + batch - 1
        if last > urls.Count() - 1 then last = urls.Count() - 1
        for i = start to last
            x = NewTransfer(urls[i], port)
            if x.AsyncGetToString()
                pending[x.GetIdentity().ToStr()] = { xfer: x, index: i }
            end if
        end for
        clock = CreateObject("roTimespan")
        while pending.Count() > 0 and clock.TotalMilliseconds() < timeoutMs
            msg = wait(500, port)
            if type(msg) = "roUrlEvent"
                key = msg.GetSourceIdentity().ToStr()
                p = pending[key]
                if p <> invalid
                    results[p.index] = { code: msg.GetResponseCode(), body: msg.GetString() }
                    pending.Delete(key)
                end if
            end if
        end while
        for each key in pending
            pending[key].xfer.AsyncCancel()
        end for
        start = last + 1
    end while
    return results
end function

' Given a master playlist (URL + text), returns the URL of its first variant playlist, or "".
function FirstVariantUrl(masterUrl as String, body as String) as String
    for each line in body.Split(Chr(10))
        line = line.Trim()
        if line <> "" and Left(line, 1) <> "#"
            if Left(line, 4) = "http" then return line
            base = masterUrl
            q = Instr(1, base, "?")
            if q > 0 then base = Left(base, q - 1)
            base = CreateObject("roRegex", "[^/]*$", "").Replace(base, "")
            return base + line
        end if
    end for
    return ""
end function

' A stream is really on air only if its variant playlist has video segments.
function HasSegments(body as String) as Boolean
    return Instr(1, body, "#EXTINF") > 0
end function

function DacastAccessUrl(account as String, kind as String, id as String) as String
    return AppConfig().dacastAccess + "?contentId=" + account + "-" + kind + "-" + id + "&provider=universe"
end function

' ----- Content tiles (shared by every row/grid) -----------------------------

function NewTile(fields as Object) as Object
    node = CreateObject("roSGNode", "ContentNode")
    node.addFields({
        kind: "", subtitle: "", image: "", logo: "", logo2: "", badge: "", overlay: "",
        schoolSlug: "", schoolName: "", account: "", mediaId: "", sportName: "", isLive: false,
        color: "", dateShort: "", timeShort: "", homeAbbr: "", awayAbbr: "", solo: false, rawSport: "", level: "",
        padX: 0
    })
    node.setFields(fields)
    return node
end function

function SchoolTile(s as Object) as Object
    n = 0
    if s.videos <> invalid then n = s.videos.Count()
    count = Plural(n, "video")
    if s.live <> invalid and s.live.Count() > 1 then count = s.live.Count().ToStr() + " live streams  ·  " + count
    return NewTile({
        kind: "school", title: s.name, subtitle: count, logo: s.logo,
        schoolSlug: s.slug, schoolName: s.name, color: SchoolColor(s)
    })
end function

function VideoTile(s as Object, v as Object) as Object
    desc = ""
    if v.description <> invalid then desc = v.description
    return NewTile({
        kind: "video", title: v.title, subtitle: s.name, description: desc,
        image: v.thumb, logo: s.logo, schoolSlug: s.slug, schoolName: s.name,
        account: s.account, mediaId: v.id, sportName: v.sport, color: SchoolColor(s)
    })
end function

' "Stream 2 · JV Gym" (or just "Stream 2" when the site's label is generic)
function StreamName(s as Object, index as Integer) as String
    label = s.live[index].label
    num = "Stream " + (index + 1).ToStr()
    if LCase(label) = LCase(num) then return num
    if s.live.Count() = 1 then return label
    return num + "  ·  " + label
end function

' liveIds[stream id] holds the stream's preview image URL while it is on air.
' index = position of the stream on the school's page (0 = main stream).
function LiveTile(s as Object, index as Integer, liveIds as Object, showSchool as Boolean) as Object
    stream = s.live[index]
    preview = liveIds[stream.id]
    isLive = (preview <> invalid)
    image = ""
    if isLive and Left(preview, 4) = "http" then image = preview
    name = StreamName(s, index)
    title = stream.label
    subtitle = s.name
    overlay = ""
    if s.live.Count() > 1 then overlay = "STREAM " + (index + 1).ToStr()
    if showSchool
        title = s.name
        subtitle = name
    end if
    badge = "OFFLINE"
    if isLive then badge = "LIVE"
    return NewTile({
        kind: "live", title: title, subtitle: subtitle, logo: s.logo, badge: badge, image: image,
        overlay: overlay, isLive: isLive, schoolSlug: s.slug, schoolName: s.name,
        account: s.account, mediaId: stream.id, description: name, color: SchoolColor(s)
    })
end function

function EventTile(s as Object, e as Object) as Object
    sport = e.sport
    if e.gender <> invalid and e.gender <> "" and e.gender <> "Both" then sport = e.gender + " " + sport
    awayLogo = ""
    if e.awayLogo <> invalid then awayLogo = e.awayLogo
    title = e.title
    subtitle = sport + "  ·  " + s.name
    if e.awayName <> invalid and e.awayName = ""
        ' Single-team event (concert, home meet...): lead with what it is.
        title = sport
        subtitle = s.name
    end if
    solo = (e.awayName <> invalid and e.awayName = "")
    homeLogo = s.logo
    if e.homeLogo <> invalid and e.homeLogo <> "" then homeLogo = e.homeLogo
    color = ""
    if e.color <> invalid then color = e.color
    if color = "" then color = SchoolColor(s)
    homeAbbr = ""
    if e.homeAbbr <> invalid then homeAbbr = e.homeAbbr
    awayAbbr = ""
    if e.awayAbbr <> invalid then awayAbbr = e.awayAbbr
    level = ""
    if e.gender <> invalid then level = e.gender
    return NewTile({
        kind: "event", title: title, subtitle: subtitle,
        logo: homeLogo, logo2: awayLogo, overlay: FormatEventTime(e.start, e.when),
        dateShort: EventDateShort(e.start), timeShort: EventTimeShort(e.start),
        homeAbbr: homeAbbr, awayAbbr: awayAbbr, solo: solo, rawSport: e.sport, level: level, color: color,
        schoolSlug: s.slug, schoolName: s.name, sportName: sport,
        description: "Streams live on the " + s.name + " channel."
    })
end function

' School color as a Roku color, or Striv orange when the school has none.
function SchoolColor(s as Object) as String
    if s.color <> invalid and s.color <> "" then return s.color
    return AppConfig().orange
end function

' "12/3" or "Today"
function EventDateShort(iso as String) as String
    d = ParseWallClock(iso)
    if d = invalid then return ""
    if Left(iso, 10) = TodayKey() then return "Today"
    return d.GetMonth().ToStr() + "/" + d.GetDayOfMonth().ToStr()
end function

' "6:00 PM"
function EventTimeShort(iso as String) as String
    d = ParseWallClock(iso)
    if d = invalid then return ""
    h = d.GetHours()
    mins = d.GetMinutes()
    ampm = "AM"
    if h >= 12 then ampm = "PM"
    h12 = h mod 12
    if h12 = 0 then h12 = 12
    mm = mins.ToStr()
    if mins < 10 then mm = "0" + mm
    return h12.ToStr() + ":" + mm + " " + ampm
end function

function NewRow(title as String, tiles as Object) as Object
    row = CreateObject("roSGNode", "ContentNode")
    row.title = title
    for each t in tiles
        row.appendChild(t)
    end for
    return row
end function

' ----- Data helpers ---------------------------------------------------------

function Plural(n as Integer, word as String) as String
    if n = 1 then return "1 " + word
    return n.ToStr() + " " + word + "s"
end function

' Sport rows shown on Home / School pages, in display order.
function SportOrder() as Object
    return ["Football", "Basketball", "Volleyball", "Wrestling", "Soccer", "Baseball", "Softball", "Track & Field", "Cross Country", "Golf", "Tennis", "Swimming", "Bowling", "Music & Arts", "Graduation"]
end function

' Round-robin across schools so one school doesn't fill a whole row.
' filterSport = "" for all videos. Returns array of tiles.
function MixedVideos(schools as Object, filterSport as String, limit as Integer) as Object
    lists = []
    for each s in schools
        vids = []
        for each v in s.videos
            if filterSport = "" or v.sport = filterSport then vids.Push(v)
        end for
        if vids.Count() > 0 then lists.Push({ school: s, vids: vids })
    end for
    out = []
    i = 0
    more = true
    while more and out.Count() < limit
        more = false
        for each l in lists
            if i < l.vids.Count()
                more = true
                out.Push(VideoTile(l.school, l.vids[i]))
                if out.Count() >= limit then exit for
            end if
        end for
        i = i + 1
    end while
    return out
end function

' ----- Dates ----------------------------------------------------------------

function DayNames() as Object
    return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
end function

function MonthNames() as Object
    return ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
end function

function ParseWallClock(iso as String) as Object
    if Len(iso) < 16 then return invalid
    d = CreateObject("roDateTime")
    d.FromISO8601String(iso)
    return d
end function

function TodayKey() as String
    now = CreateObject("roDateTime")
    now.ToLocalTime()
    return Left(now.ToISOString(), 10)
end function

function DayLabel(dateKey as String) as String
    d = ParseWallClock(dateKey + "T12:00:00")
    if d = invalid then return "Upcoming"
    if dateKey = TodayKey() then return "Today"
    tomorrow = CreateObject("roDateTime")
    tomorrow.ToLocalTime()
    tomorrow.FromSeconds(tomorrow.AsSeconds() + 86400)
    label = DayNames()[d.GetDayOfWeek()] + ", " + MonthNames()[d.GetMonth()] + " " + d.GetDayOfMonth().ToStr()
    if dateKey = Left(tomorrow.ToISOString(), 10) then return "Tomorrow  ·  " + label
    return label
end function

' "Thu 12/3 · 6:00 PM" (times are Central, as on striv.tv)
function FormatEventTime(iso as String, fallback as String) as String
    d = ParseWallClock(iso)
    if d = invalid then return fallback
    h = d.GetHours()
    mins = d.GetMinutes()
    ampm = "AM"
    if h >= 12 then ampm = "PM"
    h12 = h mod 12
    if h12 = 0 then h12 = 12
    mm = mins.ToStr()
    if mins < 10 then mm = "0" + mm
    day = Left(DayNames()[d.GetDayOfWeek()], 3)
    if Left(iso, 10) = TodayKey() then day = "Today"
    return day + " " + d.GetMonth().ToStr() + "/" + d.GetDayOfMonth().ToStr() + "  ·  " + h12.ToStr() + ":" + mm + " " + ampm
end function
