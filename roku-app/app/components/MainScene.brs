sub init()
    m.cfg = AppConfig()
    m.top.backgroundColor = m.cfg.bg
    m.top.backgroundUri = ""
    m.top.findNode("bg").color = m.cfg.bg

    m.tabsGroup = m.top.findNode("tabs")
    m.nav = m.top.findNode("nav")
    m.details = m.top.findNode("details")
    m.loading = m.top.findNode("loading")
    m.loadingText = m.top.findNode("loadingText")
    m.loadingText.color = m.cfg.textMuted
    m.liveTimer = m.top.findNode("liveTimer")

    m.global.addFields({ feed: {}, liveIds: {} })

    m.tabNames = ["HomeView", "ScheduleView", "SchoolsView", "SearchView"]
    m.tabViews = {}
    m.currentTab = -1
    m.stack = []
    m.feedReady = false
    m.nav.observeField("chosen", "onNavChosen")

    m.feedTask = CreateObject("roSGNode", "FeedTask")
    m.feedTask.observeField("feed", "onFeed")
    m.feedTask.observeField("error", "onFeedError")
    m.feedTask.control = "RUN"
    m.top.setFocus(true)
end sub

' ----- Startup --------------------------------------------------------------

sub onFeed()
    m.feed = m.feedTask.feed
    if m.feed = invalid or m.feed.schools = invalid then return
    m.global.feed = m.feed

    m.streams = []
    for each s in m.feed.schools
        for each st in s.live
            m.streams.Push({ account: s.account, id: st.id })
        end for
    end for

    if not m.feedReady
        ' First data (saved copy) - build the UI now.
        m.feedReady = true
        m.loading.visible = false
        m.nav.visible = true
        showTab(0)
        ' Required by Roku certification: tells the Roku the app finished launching.
        m.top.signalBeacon("AppLaunchComplete")
        startLiveChecks()
        startSync()
        if m.pendingLaunch <> invalid
            handleDeepLink(m.pendingLaunch)
            m.pendingLaunch = invalid
        end if
    else
        ' Fresh data from striv.tv - update every open screen in place.
        for each k in m.tabViews
            m.tabViews[k].callFunc("refresh")
        end for
        for each v in m.stack
            if v.subtype() = "SchoolView" then v.callFunc("refresh")
        end for
        runLiveCheck()
    end if
end sub

' Re-read striv.tv every few minutes so new schools, streams and games appear.
sub startSync()
    m.syncTimer = CreateObject("roSGNode", "Timer")
    m.syncTimer.repeat = true
    m.syncTimer.duration = m.cfg.syncMinutes * 60
    m.syncTimer.observeField("fire", "runSync")
    m.syncTimer.control = "start"
end sub

sub runSync()
    if m.feedTask.state = "run" then return
    m.feedTask.unobserveField("feed")
    m.feedTask = CreateObject("roSGNode", "FeedTask")
    m.feedTask.skipCache = true
    m.feedTask.observeField("feed", "onFeed")
    m.feedTask.control = "RUN"
end sub

sub onFeedError()
    m.loadingText.text = m.feedTask.error
    if not m.feedReady then m.top.signalBeacon("AppLaunchComplete")
end sub

' ----- Live status ----------------------------------------------------------

sub startLiveChecks()
    m.liveTimer.duration = m.cfg.liveRefreshSeconds
    m.liveTimer.observeField("fire", "runLiveCheck")
    m.liveTimer.control = "start"
    runLiveCheck()
end sub

sub runLiveCheck()
    if m.liveTask <> invalid and m.liveTask.state = "run" then return
    if m.streams.Count() = 0 then return
    m.liveTask = CreateObject("roSGNode", "LiveCheckTask")
    m.liveTask.streams = m.streams
    m.liveTask.observeField("liveIds", "onLiveIds")
    m.liveTask.control = "RUN"
end sub

sub onLiveIds()
    fresh = m.liveTask.liveIds
    old = m.global.liveIds
    changed = (fresh.Count() <> old.Count())
    if not changed
        for each k in fresh
            if old[k] = invalid
                changed = true
                exit for
            end if
        end for
    end if
    if changed then m.global.liveIds = fresh
end sub

' ----- Tabs & screens -------------------------------------------------------

sub onNavChosen()
    showTab(m.nav.chosen)
end sub

sub showTab(i as Integer)
    for each k in m.tabViews
        m.tabViews[k].visible = false
    end for
    key = i.ToStr()
    v = m.tabViews[key]
    if v = invalid
        v = m.tabsGroup.createChild(m.tabNames[i])
        v.observeField("navigate", "onNavigate")
        m.tabViews[key] = v
    end if
    v.visible = true
    m.currentTab = i
    m.nav.selected = i
    v.callFunc("takeFocus")
end sub

sub focusTab()
    v = m.tabViews[m.currentTab.ToStr()]
    if v <> invalid then v.callFunc("takeFocus")
end sub

sub onNavigate(event as Object)
    a = event.getData()
    if a = invalid or a.action = invalid then return
    if a.action = "school"
        pushDetail("SchoolView", { slug: a.slug })
    else if a.action = "play"
        pushDetail("PlayerView", { item: a })
    else if a.action = "close"
        popDetail()
    else if a.action = "event"
        showEventDialog(a)
    end if
end sub

sub pushDetail(name as String, fields as Object)
    if m.stack.Count() > 0
        prev = m.stack.Peek()
        prev.visible = false
    end if
    v = CreateObject("roSGNode", name)
    v.observeField("navigate", "onNavigate")
    m.details.appendChild(v)
    v.setFields(fields)
    m.stack.Push(v)
    m.nav.visible = false
    m.tabsGroup.visible = false
    v.callFunc("takeFocus")
end sub

sub popDetail()
    if m.stack.Count() = 0 then return
    v = m.stack.Pop()
    if v.subtype() = "PlayerView" then v.callFunc("stopPlayback")
    m.details.removeChild(v)
    if m.stack.Count() > 0
        top = m.stack.Peek()
        top.visible = true
        top.callFunc("takeFocus")
    else
        m.nav.visible = true
        m.tabsGroup.visible = true
        focusTab()
    end if
end sub

' Event pop-up: when it streams, plus a button for each of the school's streams.
sub showEventDialog(a as Object)
    school = invalid
    for each s in m.feed.schools
        if s.slug = a.slug then school = s
    end for
    live = m.global.liveIds
    buttons = []
    m.dialogActions = []
    if school <> invalid
        for i = 0 to school.live.Count() - 1
            st = school.live[i]
            label = "Watch " + StreamNameFor(school, i)
            if live[st.id] <> invalid then label = label + "   ·  LIVE NOW"
            buttons.Push(label)
            m.dialogActions.Push({ action: "play", kind: "live", account: school.account, id: st.id, title: school.name, subtitle: StreamNameFor(school, i) })
        end for
    end if
    buttons.Push("Go to " + a.school + " channel")
    m.dialogActions.Push({ action: "school", slug: a.slug })
    buttons.Push("Close")
    m.dialogActions.Push(invalid)

    m.dialogFocus = m.top.focusedChild
    d = m.top.createChild("ChoiceDialog")
    d.title = a.title
    d.message = a.info + Chr(10) + a.when + " (Central)"
    d.buttons = buttons
    d.observeField("chosen", "onEventDialog")
    m.dialog = d
    d.setFocus(true)
end sub

function StreamNameFor(s as Object, index as Integer) as String
    label = s.live[index].label
    num = "Stream " + (index + 1).ToStr()
    if LCase(label) = LCase(num) then return num
    if s.live.Count() = 1 then return label
    return num + " - " + label
end function

sub onEventDialog()
    choice = m.dialog.chosen
    m.top.removeChild(m.dialog)
    m.dialog = invalid
    act = invalid
    if choice >= 0 then act = m.dialogActions[choice]
    if act = invalid
        ' Closed: put focus back where it was
        if m.stack.Count() > 0
            m.stack.Peek().callFunc("takeFocus")
        else
            focusTab()
        end if
        return
    end if
    if act.action = "school"
        pushDetail("SchoolView", { slug: act.slug })
    else
        pushDetail("PlayerView", { item: act })
    end if
end sub

' ----- Remote keys ----------------------------------------------------------

function onKeyEvent(key as String, press as Boolean) as Boolean
    if not press or not m.feedReady then return false

    if key = "back"
        if m.stack.Count() > 0
            popDetail()
            return true
        end if
        if m.currentTab <> 0
            showTab(0)
            return true
        end if
        if m.nav.isInFocusChain()
            focusTab()
            return true
        end if
        return false ' Back on Home exits the channel
    end if

    if m.stack.Count() > 0 then return false

    if key = "up" and not m.nav.isInFocusChain()
        m.nav.setFocus(true)
        return true
    else if key = "down" and m.nav.isInFocusChain()
        focusTab()
        return true
    else if key = "options"
        showTab(3)
        return true
    end if
    return false
end function

' ----- Deep links (contentId = live stream id, video id, or school slug) ----

sub onLaunchArgs()
    args = m.top.launchArgs
    if args = invalid or args.contentId = invalid then return
    if m.feedReady
        handleDeepLink(args)
    else
        m.pendingLaunch = args
    end if
end sub

sub handleDeepLink(args as Object)
    id = args.contentId
    for each s in m.feed.schools
        if s.slug = id
            pushDetail("SchoolView", { slug: s.slug })
            return
        end if
        for each st in s.live
            if st.id = id
                pushDetail("PlayerView", { item: { action: "play", kind: "live", account: s.account, id: st.id, title: s.name, subtitle: st.label } })
                return
            end if
        end for
        for each v in s.videos
            if v.id = id
                pushDetail("PlayerView", { item: { action: "play", kind: "vod", account: s.account, id: v.id, title: v.title, subtitle: s.name } })
                return
            end if
        end for
    end for
end sub
