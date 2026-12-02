' ---------------------------------------------------------------------------
' Striv TV channel settings. This is the only file you should need to edit.
' ---------------------------------------------------------------------------
function AppConfig() as Object
    return {
        ' Read schools, live streams, replays and the schedule straight from striv.tv
        ' every time the app opens (and every syncMinutes). New schools added on the
        ' website show up automatically - no app update needed.
        liveFromStriv: true
        scheduleDays: 14
        syncMinutes: 15

        ' Optional backup: public URL of feed.json from tools/build_feed.py, used only
        ' if striv.tv can't be read. Leave "" to skip. The app also keeps the last good
        ' copy on the device and ships with one built in (pkg:/data/feed.json).
        feedUrl: ""

        ' Dacast playback endpoint (same one the striv.tv web player uses).
        dacastAccess: "https://playback.dacast.com/content/access"

        ' How often to re-check which streams are live (seconds).
        liveRefreshSeconds: 90

        ' Colors - same as the striv.tv redesign (striv-site.css). 0xRRGGBBAA
        orange: "0xF98315FF"       ' Striv orange: buttons, focus rings
        orangeDark: "0xC45F00FF"   ' orange text on white
        live: "0xE5322DFF"
        bg: "0xEEF0F4FF"           ' page background
        panel: "0xFFFFFFFF"        ' cards
        text: "0x16161FFF"
        textMuted: "0x6B6B7DFF"
        heroDark: "0x111117FF"

        ' Fonts (pkg:/fonts) - Outfit for headings, Inter for text
        fontHead: "pkg:/fonts/Outfit-800.ttf"
        fontHeadBold: "pkg:/fonts/Outfit-700.ttf"
        fontHeadSemi: "pkg:/fonts/Outfit-600.ttf"
        fontBody: "pkg:/fonts/Inter-400.ttf"
        fontBodySemi: "pkg:/fonts/Inter-600.ttf"
        fontBodyBold: "pkg:/fonts/Inter-700.ttf"
    }
end function
