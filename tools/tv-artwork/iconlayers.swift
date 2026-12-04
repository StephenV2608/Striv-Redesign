import AppKit
// args: logo.png outdir  -> tvOS app icon front layers (logo centered, 72% wide, transparent)
let a = CommandLine.arguments
let i = NSImage(contentsOfFile: a[1])!; var r = CGRect(origin: .zero, size: i.size)
let logo = i.cgImage(forProposedRect: &r, context: nil, hints: nil)!
for (n, w, h) in [("small", 400, 240), ("small@2x", 800, 480), ("large", 1280, 768)] {
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    ctx.interpolationQuality = .high
    let lw = Double(w) * 0.72, lh = lw * Double(logo.height) / Double(logo.width)
    ctx.draw(logo, in: CGRect(x: (Double(w) - lw) / 2, y: (Double(h) - lh) / 2, width: lw, height: lh))
    try! NSBitmapImageRep(cgImage: ctx.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: "\(a[2])/front-\(n).png"))
}
