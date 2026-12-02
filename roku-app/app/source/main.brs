' Striv TV - Roku channel entry point
sub Main(args as Dynamic)
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    scene = screen.CreateScene("MainScene")
    screen.show()

    ' Deep link support (contentId / mediaType), required for Roku certification.
    if args <> invalid then scene.launchArgs = args

    input = CreateObject("roInput")
    input.setMessagePort(port)

    while true
        msg = wait(0, port)
        msgType = type(msg)
        if msgType = "roSGScreenEvent"
            if msg.isScreenClosed() then return
        else if msgType = "roInputEvent"
            if msg.isInput() then scene.launchArgs = msg.getInfo()
        end if
    end while
end sub
