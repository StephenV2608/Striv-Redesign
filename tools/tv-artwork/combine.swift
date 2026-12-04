import AppKit
import CoreImage
// args: mask.png color.png outWhite.png outDark.png  -> transparent logo, trimmed, white or dark lettering
let a = CommandLine.arguments
func load(_ p: String) -> (UnsafeMutablePointer<UInt8>, Int, Int) {
    let i = NSImage(contentsOfFile: p)!; let rep = i.representations[0]
    let w = rep.pixelsWide, h = rep.pixelsHigh; var r = CGRect(x: 0, y: 0, width: w, height: h)
    let cg = i.cgImage(forProposedRect: &r, context: nil, hints: nil)!
    let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    ctx.draw(cg, in: r)
    let buf = UnsafeMutablePointer<UInt8>.allocate(capacity: w*h*4); buf.update(from: ctx.data!.bindMemory(to: UInt8.self, capacity: w*h*4), count: w*h*4)
    return (buf, w, h)
}
let (m0, w, h) = load(a[1]), (c, _, _) = load(a[2])
// Smooth the artwork's small edge nicks: blur the mask, then re-threshold to a crisp antialiased edge.
let m: UnsafeMutablePointer<UInt8> = {
    var gray = [UInt8](repeating: 0, count: w*h)
    for i in 0..<(w*h) { gray[i] = m0[i*4] }
    let gctx = CGContext(data: &gray, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w, space: CGColorSpaceCreateDeviceGray(), bitmapInfo: 0)!
    let ci = CIImage(cgImage: gctx.makeImage()!).clampedToExtent().applyingGaussianBlur(sigma: 8).cropped(to: CGRect(x: 0, y: 0, width: w, height: h))
    var out = [UInt8](repeating: 0, count: w*h)
    CIContext(options: [.workingColorSpace: NSNull()]).render(ci, toBitmap: &out, rowBytes: w, bounds: ci.extent, format: .L8, colorSpace: nil)
    let res = UnsafeMutablePointer<UInt8>.allocate(capacity: w*h*4)
    for i in 0..<(w*h) {
        let t = max(0, min(1, (Double(out[i]) / 255 - 0.42) / 0.16)); let v = t*t*(3-2*t)
        res[i*4] = UInt8(v * 255); res[i*4+1] = res[i*4]; res[i*4+2] = res[i*4]; res[i*4+3] = 255
    }
    return res
}()
// trim to the logo's bounding box (+2% padding)
var x0 = w, x1 = 0, y0 = h, y1 = 0
for y in 0..<h { for x in 0..<w where m[(y*w+x)*4] > 8 { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y) } }
let pad = Int(Double(x1 - x0) * 0.02); x0 = max(0, x0-pad); y0 = max(0, y0-pad); x1 = min(w-1, x1+pad); y1 = min(h-1, y1+pad)
let W = x1-x0+1, H = y1-y0+1
func write(_ path: String, dark: Bool) {
    let ctx = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    let q = ctx.data!.bindMemory(to: UInt8.self, capacity: W*H*4)
    for y in 0..<H { for x in 0..<W {
        let s = ((y+y0)*w + (x+x0))*4, d = (y*W+x)*4
        let al = Double(m[s]) / 255
        // color image is the logo over black: un-blend to get the true color
        var rgb = (0..<3).map { min(255, Double(c[s+$0]) / max(al, Double(m0[s]) / 255, 0.02)) }
        let sat = (rgb.max()! - rgb.min()!) / 255
        if sat < 0.35 { rgb = dark ? [30, 30, 30] : [255, 255, 255] } else { rgb = [213, 89, 26] }   // two flat brand colors: lettering and orange   // white lettering -> near-black for light backgrounds
        for k in 0..<3 { q[d+k] = UInt8(rgb[k] * al) }
        q[d+3] = UInt8(al * 255)
    } }
    // image rows: CGContext origin is bottom-left; our loop wrote top row first into row 0 = bottom. Flip on output.
    let img = ctx.makeImage()!
    let f = CGContext(data: nil, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    f.draw(img, in: CGRect(x: 0, y: 0, width: W, height: H))
    try! NSBitmapImageRep(cgImage: f.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: path))
}
write(a[3], dark: false); write(a[4], dark: true)
print(W, H)
