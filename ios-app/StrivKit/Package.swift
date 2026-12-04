// swift-tools-version:5.10
import PackageDescription

let package = Package(
    name: "StrivKit",
    platforms: [.iOS(.v17), .tvOS(.v17), .macOS(.v14)],
    products: [.library(name: "StrivKit", targets: ["StrivKit"])],
    targets: [
        .target(name: "StrivKit"),
        .testTarget(name: "StrivKitTests", dependencies: ["StrivKit"], resources: [.copy("Fixtures")]),
    ]
)
