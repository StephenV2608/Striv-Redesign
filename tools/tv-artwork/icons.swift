import AppKit
let src = NSImage(contentsOfFile: CommandLine.arguments[1])!
let out = CommandLine.arguments[2]
var rect = CGRect(x: 0, y: 0, width: 1024, height: 1024)
let cg = src.cgImage(forProposedRect: &rect, context: nil, hints: nil)!
// Logo region in the 1024 icon (top-left origin): x 50..970, y 365..670
let crop = cg.cropping(to: CGRect(x: 50, y: 365, width: 920, height: 305))!
// Make white transparent: alpha = 1 - min(r,g,b)
func transparentLogo() -> CGImage {
    let w = crop.width, h = crop.height
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.draw(crop, in: CGRect(x: 0, y: 0, width: w, height: h))
    let p = ctx.data!.bindMemory(to: UInt8.self, capacity: w*h*4)
    for i in 0..<(w*h) {
        let r = Double(p[i*4]), g = Double(p[i*4+1]), b = Double(p[i*4+2])
        let a = 1 - min(r, g, b) / 255
        if a <= 0.01 { p[i*4]=0; p[i*4+1]=0; p[i*4+2]=0; p[i*4+3]=0; continue }
        // un-blend from white: c = a*C + (1-a)*255  -> premultiplied a*C = c - (1-a)*255
        for k in 0..<3 { p[i*4+k] = UInt8(max(0, min(255, Double(p[i*4+k]) - (1-a)*255))) }
        p[i*4+3] = UInt8(a*255)
    }
    return ctx.makeImage()!
}
let logo = transparentLogo()
func save(_ name: String, _ w: Int, _ h: Int, background: CGColor?, logoWidth: Double?, opaque: Bool) {
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: (opaque ? CGImageAlphaInfo.noneSkipLast : CGImageAlphaInfo.premultipliedLast).rawValue)!
    if let background { ctx.setFillColor(background); ctx.fill(CGRect(x: 0, y: 0, width: w, height: h)) }
    if let lw = logoWidth {
        let lwp = Double(w) * lw, lhp = lwp * Double(logo.height) / Double(logo.width)
        ctx.interpolationQuality = .high
        ctx.draw(logo, in: CGRect(x: (Double(w)-lwp)/2, y: (Double(h)-lhp)/2, width: lwp, height: lhp))
    }
    let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
    try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: out + "/" + name))
}
let white = CGColor(red: 1, green: 1, blue: 1, alpha: 1)
for (n, w, h) in [("small", 400, 240), ("small@2x", 800, 480), ("large", 1280, 768)] {
    save("back-\(n).png", w, h, background: white, logoWidth: nil, opaque: true)
    save("front-\(n).png", w, h, background: nil, logoWidth: 0.72, opaque: false)
}
for (n, w, h) in [("topshelf", 1920, 720), ("topshelf@2x", 3840, 1440), ("topshelf-wide", 2320, 720), ("topshelf-wide@2x", 4640, 1440)] {
    save("\(n).png", w, h, background: white, logoWidth: 0.9 * Double(h) / Double(w), opaque: true)
}
save("launch-logo.png", 920, 305, background: nil, logoWidth: 1.0, opaque: false)
