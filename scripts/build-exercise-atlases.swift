import AppKit
import Foundation

// Usage: swift scripts/build-exercise-atlases.swift <render directory> <output directory>
// Each exercise directory contains 00-00.png through 07-08.png (angle-frame).
let args = CommandLine.arguments
guard args.count == 3 else { fatalError("Expected render and output directories") }
let input = URL(fileURLWithPath: args[1], isDirectory: true)
let output = URL(fileURLWithPath: args[2], isDirectory: true)
let fm = FileManager.default
try fm.createDirectory(at: output, withIntermediateDirectories: true)
let dirs = try fm.contentsOfDirectory(at: input, includingPropertiesForKeys: [.isDirectoryKey])
for dir in dirs where (try? dir.resourceValues(forKeys: [.isDirectoryKey]).isDirectory) == true {
  try autoreleasepool {
    let name = dir.lastPathComponent
    let slug = name.lowercased().components(separatedBy: CharacterSet.alphanumerics.inverted)
      .filter { !$0.isEmpty }.joined(separator: "-")
    guard let bitmap = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: 2560, pixelsHigh: 3600,
      bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
      colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0) else { fatalError("Bitmap allocation failed") }
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
    for frame in 0..<9 {
      for angle in 0..<8 {
        let file = dir.appendingPathComponent(String(format: "%02d-%02d.png", angle, frame))
        guard let image = NSImage(contentsOf: file) else { fatalError("Missing " + file.path) }
        image.draw(in: NSRect(x: angle*320, y: (8-frame)*400, width: 320, height: 400))
      }
    }
    NSGraphicsContext.restoreGraphicsState()
    guard let data = bitmap.representation(using: .jpeg, properties: [.compressionFactor: 0.78]) else {
      fatalError("JPEG encoding failed")
    }
    try data.write(to: output.appendingPathComponent(slug + ".jpg"))
    print(slug)
  }
}
