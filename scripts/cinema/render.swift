// macOS command-line renderer. Coordinates are in a product's local space.
import Metal
import MetalKit
import CoreText
import CoreGraphics
import Foundation

let args = CommandLine.arguments
guard args.count == 7, let gpu = MTLCreateSystemDefaultDevice(), let queue = gpu.makeCommandQueue() else {
    fatalError("render film width height startFrame count samples")
}
let name = args[1]
let width = Int(args[2])!, height = Int(args[3])!
let start = Int(args[4])!, frames = Int(args[5])!, samples = Int(args[6])!
func source(_ path: String) throws -> String {
    try String(contentsOfFile:"scripts/cinema/"+path, encoding:.utf8)
}
func render() throws {
    let defines = name == "runtian" ? "#define JIANGXI 1\n" : ""
    let msl = try defines + source("studio.metal") + "\n" + source(name+".metal") + "\n" + source("finish.metal")
    let lib = try gpu.makeLibrary(source:msl,options:nil)
    let pipe = try gpu.makeComputePipelineState(function:lib.makeFunction(name:"mainImage")!)
    let finish = try gpu.makeComputePipelineState(function:lib.makeFunction(name:"grade")!)
    // Two independent inputs allow the next landscape to emerge through
    // moving cloud, spray or reflected highlights from the preceding shot.
    var scenery = [MTLTexture]()
    if name == "runtian" {
        let td = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba8Unorm,width:width,height:height,mipmapped:false)
        scenery.append(gpu.makeTexture(descriptor:td)!)
        td.mipmapLevelCount = Int(log2(Double(max(width,height)))) + 1
        scenery.append(gpu.makeTexture(descriptor:td)!)
    }
    let labels = try source(name+".txt").split(separator:"\n")
    // Oversampled vector typography is also used for printing directly on the 3D models.
    let tw=2048, th=4096
    let bitmap = CGContext(data:nil,width:tw,height:th,bitsPerComponent:8,bytesPerRow:tw,space:CGColorSpaceCreateDeviceGray(),bitmapInfo:0)!
    for (i, line) in labels.enumerated() {
        let parts = line.components(separatedBy:"|")
        let font = CTFontCreateWithName(parts[0] as CFString,128,nil)
        let attrs: [NSAttributedString.Key:Any] = [
            NSAttributedString.Key(kCTFontAttributeName as String):font,
            NSAttributedString.Key(kCTForegroundColorAttributeName as String): CGColor(gray:1,alpha:1),
            NSAttributedString.Key(kCTKernAttributeName as String): Double(parts[1])!
        ]
        let text = CTLineCreateWithAttributedString(NSAttributedString(string:parts[2],attributes:attrs))
        let bounds = CTLineGetBoundsWithOptions(text,.useGlyphPathBounds)
        bitmap.saveGState()
        bitmap.translateBy(x:12,y:CGFloat(th - 128*(i+1)+6))
        bitmap.scaleBy(x:2024/bounds.width,y:116/bounds.height)
        bitmap.textPosition = CGPoint(x:-bounds.minX,y:-bounds.minY)
        CTLineDraw(text,bitmap)
        bitmap.restoreGState()
    }
    let td = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.r8Unorm,width:tw,height:th,mipmapped:true)
    let atlas = gpu.makeTexture(descriptor:td)!
    atlas.replace(region:MTLRegionMake2D(0,0,tw,th),mipmapLevel:0,withBytes:bitmap.data!,bytesPerRow:tw)
    let initBuffer=queue.makeCommandBuffer()!
    let blit=initBuffer.makeBlitCommandEncoder()!
    blit.generateMipmaps(for:atlas)
    blit.endEncoding()
    initBuffer.commit()
    let fd = MTLTextureDescriptor.texture2DDescriptor(pixelFormat:.rgba16Float,width:width,height:height,mipmapped:false)
    fd.usage=[.shaderRead,.shaderWrite]
    let frame=gpu.makeTexture(descriptor:fd)!
    let size=width*height*4
    let raw=gpu.makeBuffer(length:size,options:.storageModeShared)!
    func receive(_ length: Int) throws {
        var bytes = 0
        while bytes < length {
            let count = read(STDIN_FILENO, raw.contents().advanced(by: bytes), length - bytes)
            guard count > 0 else { throw CocoaError(.fileReadCorruptFile) }
            bytes += count
        }
    }
    func upload(_ texture: MTLTexture) throws {
        try receive(size)
        texture.replace(region: MTLRegionMake2D(0,0,width,height),mipmapLevel:0,withBytes:raw.contents(),bytesPerRow:width*4)
    }
    var nextShot = start
    var live = false
    let output=FileHandle.standardOutput
    let stamp=Date()
    for i in start..<(start+frames) {
        try autoreleasepool {
            let buffer=queue.makeCommandBuffer()!
            if let plate = scenery.first {
                if i == nextShot {
                    // See runtian_plates.py. Bit 0 means live video, bit 1 a
                    // static backdrop. Keep the latter resident for the shot.
                    try receive(8)
                    let header = raw.contents().assumingMemoryBound(to: UInt32.self)
                    let count = Int(UInt32(littleEndian: header[0]))
                    let flags = UInt32(littleEndian: header[1])
                    guard (1...3).contains(flags), count > 0, i+count <= start+frames else {
                        throw CocoaError(.fileReadCorruptFile)
                    }
                    live = flags & 1 != 0
                    nextShot += count
                    if flags & 2 != 0 {
                        try upload(scenery[1])
                        let mip = buffer.makeBlitCommandEncoder()!
                        mip.generateMipmaps(for: scenery[1])
                        mip.endEncoding()
                    }
                }
                if live { try upload(plate) }
                if i == start {
                    let loader = MTKTextureLoader(device: gpu)
                    let cache = ProcessInfo.processInfo.environment["CINEMA_CACHE"] ?? ".tools/cinema"
                    for layer in ["diff", "disp", "nor_gl"] {
                        let url = URL(fileURLWithPath: cache + "/raw/dark_rock_" + layer + "_2k.jpg")
                        scenery.append(try loader.newTexture(URL: url, options: [.SRGB:false, .generateMipmaps:true]))
                    }
                }
            }
            var params=SIMD4<UInt32>(UInt32(width),UInt32(height),UInt32(i),UInt32(samples))
            for (stage, state) in [pipe,finish].enumerated(){
                let enc=buffer.makeComputeCommandEncoder()!
                enc.setComputePipelineState(state)
                enc.setTexture(frame,index:0)
                if stage==0 {
                    enc.setTexture(atlas,index:1)
                    for (j, texture) in scenery.enumerated() { enc.setTexture(texture,index:j+2) }
                }
                else { enc.setBuffer(raw,offset:0,index:1) }
                enc.setBytes(&params,length:16,index:0)
                enc.dispatchThreads(MTLSize(width:width,height:height,depth:1),threadsPerThreadgroup:MTLSize(width:16,height:8,depth:1))
                enc.endEncoding()
            }
            buffer.commit()
            buffer.waitUntilCompleted()
            if let error=buffer.error { throw error }
            try output.write(contentsOf:Data(bytesNoCopy:raw.contents(),count:size,deallocator:.none))
        }
        if (i-start+1)%60==0 || i==start+frames-1 {
            fputs("\(name) \(i-start+1)/\(frames) \(Int(-stamp.timeIntervalSinceNow))s\n",stderr)
        }
    }
}
do{try render()}catch{fputs("\(error)\n",stderr);exit(1)}
