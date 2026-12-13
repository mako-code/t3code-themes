#include <metal_stdlib>
using namespace metal;
struct Layer {float4 pos,rot,bounds,ink,paper,info,fx;};
struct V {float4 clip [[position]];float2 xy;float3 normal;};
float3 turn(float3 p,float3 a){
 float3 s=sin(a), c=cos(a);
 p.xy=float2(c.z*p.x-s.z*p.y,s.z*p.x+c.z*p.y);
 p.yz=float2(c.x*p.y-s.x*p.z,s.x*p.y+c.x*p.z);
 p.xz=float2(c.y*p.x+s.y*p.z,-s.y*p.x+c.y*p.z);
 return p;
}
vertex V vert(uint j [[vertex_id]],constant Layer &l [[buffer(0)]]){
 float2 uv=float2(j%2,j/2)*2.-1.;
 V o;o.xy=uv*(l.bounds.xy*.5+l.bounds.w*3.+3.);
 float3 p=turn(float3(o.xy,0.),l.rot.xyz)+l.pos.xyz;
 float w=max(.075,1.-p.z/2450.);
 o.clip=float4((p.xy-float2(960,540))/float2(960,-540),.1*w,w);
 o.normal=turn(float3(0,0,1),l.rot.xyz);
 return o;
}
float box(float2 p,float2 h,float r){float2 q=abs(p)-(h-r);return length(max(q,0.))+min(0.,max(q.x,q.y))-r;}
float hash(float2 p){float3 s=fract(p.xyx*float3(.1031,.103,.0973));s+=dot(s,s.yzx+33.33);return fract((s.x+s.y)*s.z);}
float bell(float f,float width){return exp(-f*f/(width*width));}
fragment float4 frag(V i [[stage_in]],constant Layer &l [[buffer(0)]],texture2d<float> tex [[texture(0)]]){
 int kind=int(l.rot.w);
 float2 p=i.xy, h=l.bounds.xy*.5,uv=.5+p/l.bounds.xy;
 float radius=min(l.bounds.z,min(h.x,h.y));
 float d=box(p,h,radius),aa=max(.1,fwidth(d)*.62),alpha=1.-smoothstep(-aa,aa,d);
 float3 col=l.ink.rgb;
 float strength=l.pos.w;
 if(kind==0){
   float t=l.info.x;float2 q=uv*float2(1.78,1.);
   float f=smoothstep(-.05,1.24,uv.y*.6+uv.x*.46+.15*sin(t*.9+uv.y*4.));
   col=mix(col,l.paper.rgb,f);
   float b=length((q-float2(.55+.55*sin(.8*t),.48+.38*cos(.66*t)))*float2(.7,1.1));
   col=mix(col,l.fx.rgb,.62*exp(-b*b*3.1));
   float r=length((q-float2(.83,.42))*float2(.78,1.));
   col*=1.08-.19*r*r;
   float a=atan2(q.y-1.42,q.x-.78)+t*.1;
   float fold=fract(a*2.7+.05*sin(3.*r-t*.7));
   col+=l.info.y*(.65*pow(fold,2.)-.35+exp(-fold*10.)*-.39);
   col+=(hash(floor(i.clip.xy))-.5)*.032;
   return float4(col*strength,strength);
 }
 float s=l.bounds.w;
 float shade=s>0.?exp(-pow(max(0.,box(p-float2(.14*s,.59*s),h,radius))/s,2.))*.39:0.;
 if(kind==1||kind==2){
   constexpr sampler sam(coord::normalized,address::clamp_to_edge,mag_filter::linear,min_filter::linear,mip_filter::linear,max_anisotropy(4));
   float4 src=tex.sample(sam,uv);
   col=src.rgb/max(.001,src.a);alpha*=src.a;
   if(kind==1){
    if(l.info.y>.5){
      float boundary=mix(-.27,1.27,l.info.x);
      alpha*=1.-smoothstep(boundary-.14,boundary+.14,uv.x+.23*(uv.y-.5));
    }
    float angle=i.normal.x*1.6+i.normal.y*.25;
    float glint=bell(uv.x+.39*uv.y-1.25-angle,.22);
    col+=.062*glint+.13*(1.-abs(i.normal.z));
    float inner=1.-smoothstep(.0,1.7,-d);
    col=mix(col,float3(.96,.96,1),inner*(.34-.16*p.y/h.y));
   }
 }
 if(kind==3){
   // Three Studio inks cross the lens on the downbeat.
   float2 up=normalize(float2(.38,-.95));
   float2 q=abs(p)-h+radius;
   float2 slope=normalize(sign(p)*max(q,float2(.001)));
   float rim=1.-smoothstep(-.3,h.x*.05+1.,-d);
   float stripe=smoothstep(.331,.334,uv.y);
   col=mix(l.paper.rgb,col,stripe);
   col*=.94+.08*(1.-uv.y)+.08*i.normal.x;
   float line=bell(uv.x+.47*uv.y-.44-.58*i.normal.x,.29);
   col+=.095*line+.13*rim*dot(slope,up);
   col+=.31*rim*max(0.,dot(slope,up));
   col+=.022*(hash(floor(i.clip.xy))-.5);
 }
 if(kind==6){
   constexpr sampler press(coord::normalized,address::clamp_to_edge,mag_filter::linear,min_filter::linear,mip_filter::linear,max_anisotropy(8));
   float width=l.bounds.x;
   shade*=.55-.42*smoothstep(.71,.93,uv.y);
   float2 fiber=uv*float2(960.,4800.);
   float grain=hash(floor(fiber))-.5;
   float lambert=.96+.05*(1.-uv.y)+.04*i.normal.x;
   float gleam=bell(uv.x+.52*uv.y-.44-.67*i.normal.x,.46);
   col=tex.sample(press,uv).rgb*lambert+.026*gleam;
   col+=grain*.034*smoothstep(.35,1.0,width/960.);
   // Directional contact shadow from the page above, and a fine cut edge.
   float edge=1.-smoothstep(.0,max(.7,.011*width),-d);
   col*=1.-edge*(.14+.1*uv.y);
   col*=1.-.052*uv.y*uv.y;
   float2 pin=(p-float2(0.,2.05*width))/(width*.145);
   float dr=length(pin);
   if(l.info.x>.5 && dr<1.6){
     float phi=atan2(pin.y,pin.x)+l.rot.z;
     float spec=.44+.28*cos(2.*phi+1.6)+.19*cos(5.*phi-.6)+.065*cos(11.*phi);
     float3 alloy=mix(float3(.29,.215,.145),float3(1.,.945,.794),spec);
     alloy+=.04*cos(155.*dr)*smoothstep(220.,800.,width);
     float edgeLight=cos(phi+2.25);
     alloy+=.39*bell(dr-.88,.064)*edgeLight-.19*bell(dr-.98,.035);
     alloy+=.25*bell(dr-.64,.029)-.22*bell(dr-.70,.022);
     float slot=box(pin,float2(.495,.067),.043);
     alloy=mix(alloy,float3(.155,.12,.099),1.-smoothstep(-.02,.024,slot));
     alloy+=.37*bell(slot-.025,.024)*smoothstep(0.,.066,pin.y);
     col*=1.-.65*bell(length(pin-float2(.04,.12))-.90,.226);
     col=mix(col,alloy,1.-smoothstep(.97,1.02,dr));
   }
 }
 if(kind==5){alpha*=smoothstep(-l.info.x,-l.info.x+1.6,d);}
 float a=alpha+(1.-alpha)*shade;
 return float4((col*alpha+float3(.017,.013,.028)*shade*(1.-alpha))*strength,a*strength);
}
kernel void sum(texture2d<half,access::read> src [[texture(0)]],texture2d<half,access::read_write> acc [[texture(1)]],texture2d<half,access::write> dst [[texture(2)]],constant uint2 &n [[buffer(0)]],uint2 p [[thread_position_in_grid]]){
 if(p.x>=1920||p.y>=1080)return;
 half4 col;
 if(src.get_width()==3840){
   uint2 q=p*2;
   col=(src.read(q)+src.read(q+uint2(1,0))+src.read(q+uint2(0,1))+src.read(q+1))*0.25h;
 }else col=src.read(p);
 if(n.x)col+=acc.read(p);
 if(n.x+1==n.y)dst.write(col/half(n.y),p);else acc.write(col,p);
}
