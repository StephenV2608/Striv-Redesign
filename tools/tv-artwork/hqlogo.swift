import AppKit
import CoreImage
// args: icon-1024.png out.png scale  -> crisp upscaled Striv logo (white lettering, orange streaks), transparent
let a = CommandLine.arguments
let src = NSImage(contentsOfFile: a[1])!; var r = CGRect(x: 0, y: 0, width: 1024, height: 1024)
let icon = src.cgImage(forProposedRect: &r, context: nil, hints: nil)!
let crop = icon.cropping(to: CGRect(x: 40, y: 355, width: 940, height: 325))!
let w = crop.width, h = crop.height, k = Int(a[3])!
let cs = CGColorSpaceCreateDeviceRGB(), gs = CGColorSpaceCreateDeviceGray()
let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: cs, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
ctx.draw(crop, in: CGRect(x: 0, y: 0, width: w, height: h))
let p = ctx.data!.bindMemory(to: UInt8.self, capacity: w*h*4)
// two grayscale maps: ink coverage and orange coverage
var ink = [UInt8](repeating: 0, count: w*h), org = [UInt8](repeating: 0, count: w*h)
var sum = [0.0, 0.0, 0.0], n = 0.0
for i in 0..<(w*h) {
    let R = Double(p[i*4]), G = Double(p[i*4+1]), B = Double(p[i*4+2])
    let cov = 1 - min(R, G, B) / 255
    let sat = (max(R, G, B) - min(R, G, B)) / 255
    ink[i] = UInt8(max(0, min(255, cov * 255)))
    org[i] = cov > 0.04 ? UInt8(max(0, min(255, sat / cov / 0.7 * 255))) : 0
    if sat > 0.6 && cov > 0.85 { sum[0] += R; sum[1] += G; sum[2] += B; n += 1 }
}
let orange = (sum[0]/n, sum[1]/n, sum[2]/n)
print("orange", orange)
func upscale(_ m: [UInt8]) -> [UInt8] {
    var m = m
    let srcCtx = CGContext(data: &m, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w, space: gs, bitmapInfo: 0)!
    let img = srcCtx.makeImage()!
    let W = w*k, H = h*k
    let out = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W, space: gs, bitmapInfo: 0)!
    out.interpolationQuality = .high
    out.draw(img, in: CGRect(x: 0, y: 0, width: W, height: H))
    // Blur the enlarged map so the source pixels' stair steps melt into smooth curves before re-thresholding.
    let ci = CIImage(cgImage: out.makeImage()!).clampedToExtent().applyingGaussianBlur(sigma: Double(k) * 0.9)
        .cropped(to: CGRect(x: 0, y: 0, width: W, height: H))
    var buf = [UInt8](repeating: 0, count: W*H)
    CIContext(options: [.workingColorSpace: NSNull()]).render(ci, toBitmap: &buf, rowBytes: W, bounds: ci.extent, format: .L8, colorSpace: nil)
    return buf
}
let I = upscale(ink), O = upscale(org)
let W = w*k, H = h*k
func smooth(_ x: Double, _ e0: Double, _ e1: Double) -> Double { let t = max(0, min(1, (x - e0) / (e1 - e0))); return t*t*(3-2*t) }
let out = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W*4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
let q = out.data!.bindMemory(to: UInt8.self, capacity: W*H*4)
let band = 0.05
let letter = CommandLine.arguments.count > 4 && CommandLine.arguments[4] == "dark" ? (30.0, 30.0, 30.0) : (255.0, 255.0, 255.0)   // edge softness after re-thresholding (in coverage units)
for i in 0..<(W*H) {
    let al = smooth(Double(I[i])/255, 0.5 - band, 0.5 + band)
    let isOrange = smooth(Double(O[i])/255, 0.3, 0.45)
    let c = (letter.0*(1-isOrange) + orange.0*isOrange, letter.1*(1-isOrange) + orange.1*isOrange, letter.2*(1-isOrange) + orange.2*isOrange)
    q[i*4] = UInt8(c.0*al); q[i*4+1] = UInt8(c.1*al); q[i*4+2] = UInt8(c.2*al); q[i*4+3] = UInt8(al*255)
}
let rep = NSBitmapImageRep(cgImage: out.makeImage()!)
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[2]))
print(W, H)
