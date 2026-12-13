#include <vector>
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#import <MetalKit/MetalKit.h>
#include <simd/simd.h>
#include <iostream>
using namespace std;
struct Layer {float pos[4],rot[4],bounds[4],ink[4],paper[4],info[4],fx[4];};
int main(int argc,char **argv){@autoreleasepool{
 id<MTLDevice> gpu=MTLCreateSystemDefaultDevice();
 id<MTLCommandQueue> queue=[gpu newCommandQueue];
 NSError *err=nil;
 auto source=[NSString stringWithContentsOfFile:@"surface.metal" encoding:NSUTF8StringEncoding error:&err];
 id<MTLLibrary> lib=[gpu newLibraryWithSource:source options:nil error:&err];
 if(!lib){NSLog(@"%@",err);return 1;}
 auto rp=[MTLRenderPipelineDescriptor new];
 rp.vertexFunction=[lib newFunctionWithName:@"vert"];rp.fragmentFunction=[lib newFunctionWithName:@"frag"];
 auto co=rp.colorAttachments[0];co.pixelFormat=MTLPixelFormatRGBA8Unorm;
 co.blendingEnabled=YES;co.sourceRGBBlendFactor=co.sourceAlphaBlendFactor=MTLBlendFactorOne;co.destinationRGBBlendFactor=co.destinationAlphaBlendFactor=MTLBlendFactorOneMinusSourceAlpha;
 id<MTLRenderPipelineState> pipe=[gpu newRenderPipelineStateWithDescriptor:rp error:&err];
 id<MTLComputePipelineState> avg=[gpu newComputePipelineStateWithFunction:[lib newFunctionWithName:@"sum"] error:&err];
 if(!pipe||!avg){NSLog(@"%@",err);return 2;}
 auto texture=[&](MTLPixelFormat format,int scale=1){
  auto desc=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:format width:1920*scale height:1080*scale mipmapped:NO];
  desc.storageMode=MTLStorageModeShared;desc.usage=MTLTextureUsageRenderTarget|MTLTextureUsageShaderRead|MTLTextureUsageShaderWrite;
  return [gpu newTextureWithDescriptor:desc];
 };
 auto screen=texture(MTLPixelFormatRGBA8Unorm),acc=texture(MTLPixelFormatRGBA16Float),dst=texture(MTLPixelFormatRGBA8Unorm);
 auto oversampled=texture(MTLPixelFormatRGBA8Unorm,2);
 auto loader=[[MTKTextureLoader alloc] initWithDevice:gpu];
 NSMutableDictionary *art=[NSMutableDictionary dictionary];
 NSCache *cache=[NSCache new];cache.totalCostLimit=1152UL*1024*1024;
 vector<uint8_t> pixels(1920*1080*4);
 string line;
 while(getline(cin,line)){@autoreleasepool{
   NSArray *batch=[NSJSONSerialization JSONObjectWithData:[NSData dataWithBytes:line.data() length:line.size()] options:0 error:&err];
   if(!batch){NSLog(@"%@",err);return 2;}
   auto command=[queue commandBuffer];
   for(unsigned int j=0;j<batch.count;j++){
    auto target=screen;
    for(NSArray *row in batch[j]) if([row[8] intValue]==6){target=oversampled;break;}
    auto pass=[MTLRenderPassDescriptor renderPassDescriptor];
    pass.colorAttachments[0].texture=target;
    pass.colorAttachments[0].loadAction=MTLLoadActionClear;
    pass.colorAttachments[0].storeAction=MTLStoreActionStore;
    auto enc=[command renderCommandEncoderWithDescriptor:pass];[enc setRenderPipelineState:pipe];
    for(NSArray *row in batch[j]){
     NSString *name=row[0];
     Layer l={};for(int m=0;m<28;m++)reinterpret_cast<float*>(&l)[m]=[row[m+1] floatValue];
     id<MTLTexture> img=nil;
     if(name.length){
       bool permanent=[name hasPrefix:@"work/art/"];
       img=permanent?art[name]:[cache objectForKey:name];
       if(!img){
        img=[loader newTextureWithContentsOfURL:[NSURL fileURLWithPath:name] options:@{MTKTextureLoaderOptionSRGB:@NO,MTKTextureLoaderOptionGenerateMipmaps:@YES} error:&err];
        if(!img){NSLog(@"%@ %@",name,err);return 3;}
        if(permanent)art[name]=img;else [cache setObject:img forKey:name cost:img.width*img.height*5];
       }
     }
     [enc setVertexBytes:&l length:sizeof(l) atIndex:0];[enc setFragmentBytes:&l length:sizeof(l) atIndex:0];
     [enc setFragmentTexture:img atIndex:0];[enc drawPrimitives:MTLPrimitiveTypeTriangleStrip vertexStart:0 vertexCount:4];
    }
    [enc endEncoding];
    auto e=[command computeCommandEncoder];[e setComputePipelineState:avg];
    [e setTexture:target atIndex:0];[e setTexture:acc atIndex:1];[e setTexture:dst atIndex:2];
    simd_uint2 n={j,(unsigned int)batch.count};[e setBytes:&n length:8 atIndex:0];
    [e dispatchThreadgroups:MTLSizeMake(120,68,1) threadsPerThreadgroup:MTLSizeMake(16,16,1)];[e endEncoding];
   }
   [command commit];[command waitUntilCompleted];if(command.error){NSLog(@"%@",command.error);return 4;}
   [dst getBytes:pixels.data() bytesPerRow:1920*4 fromRegion:MTLRegionMake2D(0,0,1920,1080) mipmapLevel:0];
   if(fwrite(pixels.data(),1,pixels.size(),stdout)!=pixels.size())return 5;
 }}
}}
