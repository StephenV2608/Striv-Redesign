import AppKit
// args: icon-1024.png hero.jpg outdir
let a = CommandLine.arguments
func cg(_ p: String) -> CGImage { let i = NSImage(contentsOfFile: p)!; var r = CGRect(origin: .zero, size: i.size); return i.cgImage(forProposedRect: &r, context: nil, hints: nil)! }
let icon = cg(a[1]), hero = cg(a[2])
let crop = icon.cropping(to: CGRect(x: 50, y: 365, width: 920, height: 305))!
// Logo for dark backgrounds: black lettering -> white, orange kept, white background -> transparent.
func darkLogo() -> CGImage {
    let w = crop.width, h = crop.height
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.draw(crop, in: CGRect(x: 0, y: 0, width: w, height: h))
    let p = ctx.data!.bindMemory(to: UInt8.self, capacity: w*h*4)
    for i in 0..<(w*h) {
        let r = Double(p[i*4]), g = Double(p[i*4+1]), b = Double(p[i*4+2])
        let a = 1 - min(r, g, b) / 255
        if a <= 0.01 { for k in 0..<4 { p[i*4+k] = 0 }; continue }
        var c = (0..<3).map { k in max(0, min(255, (Double(p[i*4+k]) - (1-a)*255) / a)) }
        let sat = c.max()! - c.min()!
        if sat < 60 { c = [255, 255, 255] }   // gray/black lettering becomes white
        for k in 0..<3 { p[i*4+k] = UInt8(c[k] * a) }
        p[i*4+3] = UInt8(a*255)
    }
    return ctx.makeImage()!
}
let logo = cg(a[4])   // crisp high-resolution logo (hqlogo.swift)
func shelf(_ name: String, _ w: Int, _ h: Int) {
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    ctx.interpolationQuality = .high
    ctx.setFillColor(CGColor(red: 0.067, green: 0.067, blue: 0.09, alpha: 1)); ctx.fill(CGRect(x: 0, y: 0, width: w, height: h))
    let space = CGColorSpaceCreateDeviceRGB()
    func c(_ r: Double, _ g: Double, _ b: Double, _ a: Double = 1) -> CGColor { CGColor(red: r/255, green: g/255, blue: b/255, alpha: a) }
    // Diagonal base: near-black ink -> deep warm brown -> Striv orange -> coral (the site's button gradient)
    let base = CGGradient(colorsSpace: space, colors: [c(17,17,23), c(42,22,14), c(196,86,10), c(249,131,21), c(255,106,61)] as CFArray,
                          locations: [0.0, 0.38, 0.72, 0.9, 1.0])!
    ctx.drawLinearGradient(base, start: CGPoint(x: 0, y: Double(h)), end: CGPoint(x: Double(w), y: 0), options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
    // Soft purple glow bottom-left and dark vignette in the middle so the logo reads clearly
    let purple = CGGradient(colorsSpace: space, colors: [c(123,77,255,0.35), c(123,77,255,0)] as CFArray, locations: [0, 1])!
    ctx.drawRadialGradient(purple, startCenter: CGPoint(x: Double(w)*0.08, y: 0), startRadius: 0, endCenter: CGPoint(x: Double(w)*0.08, y: 0), endRadius: Double(h)*1.2, options: [])
    let centerDark = CGGradient(colorsSpace: space, colors: [c(17,17,23,0.55), c(17,17,23,0)] as CFArray, locations: [0, 1])!
    ctx.drawRadialGradient(centerDark, startCenter: CGPoint(x: Double(w)/2, y: Double(h)/2), startRadius: 0, endCenter: CGPoint(x: Double(w)/2, y: Double(h)/2), endRadius: Double(h)*1.1, options: [])
    let lw = Double(h) * 1.15, lh = lw * Double(logo.height) / Double(logo.width)
    ctx.setShadow(offset: CGSize(width: 0, height: -Double(h)*0.015), blur: Double(h)*0.05, color: c(0,0,0,0.45))
    ctx.draw(logo, in: CGRect(x: (Double(w) - lw) / 2, y: (Double(h) - lh) / 2, width: lw, height: lh))
    let rep = NSBitmapImageRep(cgImage: ctx.makeImage()!)
    try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[3] + "/" + name))
}
shelf("topshelf.png", 1920, 720); shelf("topshelf@2x.png", 3840, 1440)
shelf("topshelf-wide.png", 2320, 720); shelf("topshelf-wide@2x.png", 4640, 1440)
