// Person-only mask with Apple Vision, runs locally: swift person.swift in.png out.png
import Vision
import CoreImage
import Foundation
let a = CommandLine.arguments
let ci = CIImage(contentsOf: URL(fileURLWithPath: a[1]))!
let r = VNGeneratePersonSegmentationRequest()
r.qualityLevel = .accurate
r.outputPixelFormat = kCVPixelFormatType_OneComponent8
try VNImageRequestHandler(ciImage: ci).perform([r])
var m = CIImage(cvPixelBuffer: r.results!.first!.pixelBuffer)
m = m.transformed(by: CGAffineTransform(scaleX: ci.extent.width / m.extent.width, y: ci.extent.height / m.extent.height))
try CIContext().writePNGRepresentation(of: m, to: URL(fileURLWithPath: a[2]), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
