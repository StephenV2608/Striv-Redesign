' RowList helpers shared by Home, School, Schedule and Search.

sub StyleRowList(rl as Object)
    cfg = AppConfig()
    rl.itemComponentName = "TileItem"
    rl.drawFocusFeedback = false
    rl.rowFocusAnimationStyle = "floatingFocus"
    rl.showRowLabel = [true]
    rl.rowLabelOffset = [[14, 6]]
    rl.rowLabelColor = cfg.text
    f = CreateObject("roSGNode", "Font")
    f.uri = cfg.fontHeadBold
    f.size = 33
    rl.rowLabelFont = f
    rl.itemSpacing = [0, 80]   ' gap between rows; leaves room for the next row's title
    rl.rowItemSpacing = [[32, 0]]
    rl.focusXOffset = [14]
end sub

' Sets content and gives each row the right tile size for its kind.
sub SetRowContent(rl as Object, root as Object)
    sizes = []
    heights = []
    for i = 0 to root.getChildCount() - 1
        row = root.getChild(i)
        kind = "video"
        if row.getChildCount() > 0 then kind = row.getChild(0).kind
        ' +24: room above and below each card for the focus ring when it lifts (see TileItem)
        if kind = "school"
            sizes.Push([240, 252])
            heights.Push(252)
        else if kind = "event"
            sizes.Push([400, 260])
            heights.Push(260)
        else
            sizes.Push([400, 344])
            heights.Push(344)
        end if
    end for
    rl.rowItemSize = sizes
    rl.rowHeights = heights
    rl.content = root
end sub

function FocusedItem(rl as Object) as Object
    f = rl.rowItemFocused
    if f = invalid or f.Count() < 2 or rl.content = invalid then return invalid
    row = rl.content.getChild(f[0])
    if row = invalid then return invalid
    return row.getChild(f[1])
end function

function SelectedItem(rl as Object) as Object
    f = rl.rowItemSelected
    if f = invalid or f.Count() < 2 or rl.content = invalid then return invalid
    row = rl.content.getChild(f[0])
    if row = invalid then return invalid
    return row.getChild(f[1])
end function

' What selecting a tile does, as a navigate action for MainScene.
function ActionFor(item as Object) as Object
    if item.kind = "video"
        return { action: "play", kind: "vod", account: item.account, id: item.mediaId, title: item.title, subtitle: item.schoolName }
    else if item.kind = "live"
        return { action: "play", kind: "live", account: item.account, id: item.mediaId, title: item.schoolName, subtitle: item.description }
    else if item.kind = "event"
        return { action: "event", slug: item.schoolSlug, title: item.title, info: item.subtitle, when: item.overlay, school: item.schoolName }
    end if
    return { action: "school", slug: item.schoolSlug }
end function
