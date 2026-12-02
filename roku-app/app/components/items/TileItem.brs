sub init()
    m.cfg = AppConfig()
    for each id in ["root", "shadow", "focusRing", "card", "mask", "mediaGroup", "mediaBg", "mediaGlow", "mediaRing", "image",
                    "badge", "badgeBg", "badgeDot", "badgeText", "chip", "chipBg", "chipText", "title", "subtitle",
                    "eventGroup", "topBar", "evDate", "evTime", "awayTeam", "awayLogo", "awayAbbr", "evAt", "homeTeam",
                    "homeLogo", "homeAbbr", "sportIcon", "evFoot", "schoolGroup", "schoolRing", "schoolName"]
        m[id] = m.top.findNode(id)
    end for
    m.focusRing.blendColor = m.cfg.orange
    ' If a video picture fails to load (or is too big), show the school logo instead
    m.image.observeField("loadStatus", "onImageStatus")
    m.mask.blendColor = m.cfg.bg
    m.w = 400
    m.h = 320
end sub

sub sizeCard(w as Integer, h as Integer)
    m.w = w
    m.h = h
    m.card.width = w
    m.card.height = h
    m.mask.width = w
    m.mask.height = h
    m.focusRing.width = w + 10
    m.focusRing.height = h + 10
    m.focusRing.translation = [-5, -5]
    m.shadow.width = w + 48
    m.shadow.height = h + 48
    m.shadow.translation = [-24, -16]
    m.root.scaleRotateCenter = [w / 2, h / 2]
end sub

sub onContent()
    c = m.top.itemContent
    if c = invalid then return
    kind = c.kind
    m.mediaGroup.visible = (kind = "video" or kind = "live")
    m.eventGroup.visible = (kind = "event")
    m.schoolGroup.visible = (kind = "school")
    color = c.color
    if color = "" then color = m.cfg.orange

    if kind = "school"
        sizeCard(240, 228)
        m.schoolRing.color = color
        m.schoolRing.uri = c.logo
        m.schoolName.text = c.title
    else if kind = "event"
        sizeCard(400, 236)
        showEvent(c, color)
    else
        sizeCard(400, 320)
        showMedia(c, color)
    end if
    onFocus()
end sub

sub showMedia(c as Object, color as String)
    hasImage = (c.image <> "")
    m.image.visible = hasImage
    m.image.uri = c.image
    m.mediaRing.visible = not hasImage
    m.mediaGlow.visible = not hasImage
    if not hasImage
        m.mediaRing.color = color
        m.mediaRing.uri = c.logo
        m.mediaGlow.blendColor = color
    end if

    ' LIVE / OFF AIR pill
    if c.badge <> ""
        m.badge.visible = true
        isLive = (c.badge = "LIVE")
        m.badgeDot.visible = isLive
        if isLive
            m.badgeText.text = "LIVE"
            m.badgeText.translation = [34, 0]
            m.badgeBg.blendColor = m.cfg.live
        else
            m.badgeText.text = "OFF AIR"
            m.badgeText.translation = [16, 0]
            m.badgeBg.blendColor = "0x0000008C"
        end if
        m.badgeBg.width = m.badgeText.translation[0] + m.badgeText.boundingRect().width + 16
    else
        m.badge.visible = false
    end if

    ' "STREAM 2" chip
    if c.kind = "live" and c.overlay <> ""
        m.chip.visible = true
        m.chipText.text = c.overlay
        m.chipBg.width = m.chipText.boundingRect().width + 28
    else
        m.chip.visible = false
    end if

    m.title.text = c.title
    m.subtitle.text = c.subtitle
end sub

sub showEvent(c as Object, color as String)
    m.topBar.color = color
    m.evDate.text = c.dateShort
    if c.dateShort = "" then m.evDate.text = c.overlay
    m.evTime.text = c.timeShort
    m.homeLogo.uri = c.logo
    m.homeAbbr.text = c.homeAbbr
    if c.solo
        ' One-team event (concert, home meet): show the school's full name
        m.awayTeam.visible = false
        m.evAt.visible = false
        m.homeTeam.translation = [135, 62]
        m.homeAbbr.text = c.schoolName
        m.homeAbbr.width = 352
        m.homeAbbr.translation = [-111, 84]
    else
        m.homeAbbr.width = 130
        m.homeAbbr.translation = [0, 84]
        m.awayTeam.visible = true
        m.evAt.visible = true
        m.awayLogo.uri = c.logo2
        m.awayAbbr.text = c.awayAbbr
        m.awayTeam.translation = [24, 62]
        m.homeTeam.translation = [246, 62]
    end if
    sport = LCase(c.rawSport)
    if sport <> ""
        m.sportIcon.uri = "https://striv.tv/wp-content/themes/striv_school/style/img/event-icons/" + sport + ".png"
        m.sportIcon.visible = true
        m.evFoot.translation = [54, 194]
    else
        m.sportIcon.visible = false
        m.evFoot.translation = [24, 194]
    end if
    foot = c.rawSport
    if c.level <> "" then foot = c.level + " · " + foot
    m.evFoot.text = foot
end sub

sub onImageStatus()
    if m.image.loadStatus = "failed" and m.image.visible
        m.image.visible = false
        m.mediaRing.visible = true
        m.mediaGlow.visible = true
        c = m.top.itemContent
        color = m.cfg.orange
        if c <> invalid
            if c.color <> "" then color = c.color
            m.mediaRing.uri = c.logo
        end if
        m.mediaRing.color = color
        m.mediaGlow.blendColor = color
    end if
end sub

sub onFocus()
    fp = m.top.focusPercent
    listFocused = m.top.rowListHasFocus or m.top.gridHasFocus
    if not listFocused then fp = 0
    ' RowList: only the row that has focus (MarkupGrid leaves rowFocusPercent at 1)
    if m.top.rowListHasFocus then fp = fp * m.top.rowFocusPercent
    m.focusRing.opacity = fp
    ' Selected card grows a little in place (16px headroom in the slot keeps it from being cut off)
    s = 1 + 0.05 * fp
    m.root.scale = [s, s]
    padX = 0
    c = m.top.itemContent
    if c <> invalid then padX = c.padX
    m.root.translation = [padX, 16]
end sub
