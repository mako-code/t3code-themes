/*! Somnus 2 · Copyright © 2026 Somnus · Somnus Attribution License 1.0, see SOMNUS-LICENSE.txt */
import{Bell as Re,BellOff as Ae,Bold as Ie,Check as Le,Eye as Ee,EyeOff as qe,Italic as Oe,Lock as Be,LockOpen as Ue,Minus as He,Moon as Ve,Plus as Ye,Star as We,Strikethrough as Xe,Sun as Ke,Underline as je,Volume2 as Qe,VolumeX as _e,Wifi as Ge,WifiOff as Ze}from"lucide-react";import{useId as Je,useState as et}from"react";import{Select as b}from"radix-ui";import{Children as P,isValidElement as D}from"react";import{ArrowLeftRight as ve,Check as R,ChevronDown as A,ChevronUp as ye,ListFilter as we,Undo2 as ke,Copy as Ce,RotateCcw as Ne}from"lucide-react";import{useEffect as Pe,useRef as I,useState as L,useSyncExternalStore as Me}from"react";import{Fragment as B,jsx as c,jsxs as g}from"react/jsx-runtime";function p({children:e,style:t,className:i="",css:n="",wide:a=!1}){return g("div",{className:"sn "+i,style:{width:a?"min(100%, 288px)":"fit-content",...t},children:[c("style",{href:"somnus-core",precedence:"somnus",children:E}),n&&c("style",{children:n}),e]})}var E=`
.sn {
  --sn-text:var(--foreground,light-dark(#19191b,#f5f5f5));
  --sn-muted:color-mix(in srgb,var(--sn-text) 74%,var(--background,light-dark(white,#101011)));
  --sn-line:color-mix(in srgb,var(--sn-text) 16%,transparent);
  --sn-subtle:color-mix(in srgb,var(--sn-text) 6%,transparent);
  --sn-panel:color-mix(in srgb,var(--sn-text) 8%,var(--background,light-dark(white,#101011)));
  --sn-accent:var(--somnus-accent,var(--sn-text));
  --sn-ink:var(--somnus-ink,var(--background,light-dark(white,#121213)));
  --sn-selected:color-mix(in srgb,var(--sn-accent) 15%,transparent);
  display:flex;align-items:center;justify-content:center;gap:10px;max-width:100%;
  color:var(--sn-text);font-size:14px;line-height:1.45;letter-spacing:-.012em;
  animation:sn-in .36s ease-out;
}
.sn * {box-sizing:border-box}
.sn .sn-sr{position:absolute;width:1px;height:1px;overflow:hidden;white-space:nowrap;clip-path:inset(50%)}
.sn :is(button,input,textarea,select){font:inherit;color:inherit;letter-spacing:inherit;min-width:0}
.sn button{display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;background:none;border:0;padding:0;white-space:nowrap;transition:transform .28s,background .25s,border-radius .28s,color .24s,box-shadow .3s}
.sn button:not(:disabled):active{transform:scale(.94)}
.sn :disabled{cursor:default;opacity:.65}
.sn :focus-visible{outline:2px solid var(--sn-accent);outline-offset:3px}
.sn :is(input,textarea){caret-color:var(--sn-accent)}
.sn .sn-btn:focus-visible{outline-offset:-2px}
.sn .sn-solid:focus-visible,.sn label.sn-solid:has(> select:focus-visible){outline:2px solid var(--sn-ink);outline-offset:-4px}
.sn button:is([role=switch],[role=checkbox]):focus-visible{outline:none}
.sn button:is([role=switch],[role=checkbox]):focus-visible>span{outline:2px solid var(--sn-accent);outline-offset:2px}
.sn :has(> input.sn-sr:focus-visible),.sn:has(> input.sn-sr:focus-visible){outline:2px solid var(--sn-accent);outline-offset:-2px;border-radius:8px}
.sn input::placeholder,.sn textarea::placeholder{color:var(--sn-muted);opacity:1}
.sn svg{flex-shrink:0;transition:transform .34s cubic-bezier(.2,1.5,.4,1),fill .3s}
.sn button:hover>svg{transform:scale(1.12)}
.sn :is(.sn-btn,.sn-box,.sn-field){
  border-radius:12px;border:1px solid var(--sn-line);background:var(--sn-panel);padding:10px 16px;
  box-shadow:inset 0 1px 0 #ffffff08,0 3px 7px #0001;transition:all .28s
}
.sn .sn-btn{font-weight:500;min-height:40px}
.sn .sn-btn:hover{box-shadow:0 4px 10px #0002;transform:translateY(-1px)}
.sn .sn-solid{color:var(--sn-ink);background:var(--sn-accent);border-color:transparent}
.sn .sn-box{display:flex;align-items:center;gap:10px;padding:13px 15px}
.sn .sn-field{width:100%;padding:11px 14px;background:var(--sn-subtle);box-shadow:none;transition:border-color .18s,background .18s,transform .28s}
.sn .sn-field:hover{border-color:color-mix(in srgb,var(--sn-text) 32%,transparent)}
.sn .sn-field:focus,.sn :is(.sn-field,label.sn-box):has(> :is(input,textarea,select):focus),
.sn .sn-box[data-focus=true],.sn .sn-box:has(+ input[type=range]:focus-visible){border-color:var(--sn-accent);outline:0}
.sn .sn-field > :is(input,textarea,select):focus{outline:0}
@media (forced-colors:active){
  .sn .sn-field:focus,.sn :is(.sn-field,label.sn-box):has(> :is(input,textarea,select):focus),
  .sn .sn-box[data-focus=true],.sn .sn-box:has(+ input[type=range]:focus-visible){outline:2px solid Highlight;outline-offset:-2px}
}
.sn .sn-row{display:flex;align-items:center;gap:8px}
.sn .sn-col{display:flex;flex-direction:column;align-items:stretch;gap:8px;width:100%}
.sn .sn-muted{color:var(--sn-muted);font-size:12px}
.sn .sn-icon{width:34px;height:34px;border-radius:9px;flex-shrink:0}
.sn .sn-icon:not(.sn-solid):hover{background:var(--sn-subtle)}
.sn .sn-accent{color:var(--sn-accent)}
.sn .sn-pop{animation:sn-in .33s ease-out}
.sn .sn-spin{animation:sn-spin 1.4s linear infinite}
@keyframes sn-spin{to{transform:rotate(360deg)}}
@keyframes sn-in{from{opacity:.42;transform:translateY(4px) scale(.96)}}
@media(prefers-reduced-motion:reduce){
  .sn,.sn *,.sn *::before,.sn *::after{animation:none!important;transition:none!important}
}
`;var Te=Math.PI*2;function q({label:e,value:t,set:i,min:n=0,max:a=100,step:s=1,unit:r=""}){return g("label",{className:"sn-col",style:{gap:5},children:[g("span",{className:"sn-row",children:[c("span",{style:{flex:1},children:e}),g("span",{style:{fontFamily:"ui-monospace,monospace",fontSize:12},children:[t,r]})]}),c("input",{"aria-label":e,type:"range",min:n,max:a,step:s,value:t,onChange:o=>i(+o.target.value)})]})}var O=`
button.sn-choice,.sn button.sn-choice{display:inline-flex;justify-content:space-between;align-items:center;text-align:left;gap:7px;min-width:0;max-width:100%;cursor:pointer;line-height:1.35;white-space:nowrap;transition:background .18s,box-shadow .18s}
.sn button.sn-choice:not(:disabled):active{transform:none}
button.sn-choice:disabled{opacity:.55;cursor:default}
button.sn-choice>span.sn-pop{overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
button.sn-choice .sn-chevron{display:inline-flex;align-items:center;flex:none;transition:transform .23s cubic-bezier(.25,.8,.25,1)}
button.sn-choice[data-state=open] .sn-chevron{transform:rotate(180deg)}
button.sn-choice[data-state=open]:not(.sn-solid),button.sn-choice:focus-visible:not(.sn-solid){box-shadow:0 0 0 1px color-mix(in srgb,var(--somnus-accent,currentColor) 64%,transparent);outline:0}
.sn-choice-menu{--choice-fg:var(--foreground,light-dark(#19191b,#efefef));--choice-bg:var(--background,light-dark(#fff,#212123));--choice-accent:var(--somnus-accent,var(--choice-fg));border-radius:13px;font:460 13px/1.35 'Geist Variable',system-ui,sans-serif;letter-spacing:-.012em;box-sizing:border-box;min-width:min(max(154px,var(--radix-select-trigger-width,var(--sn-anchor-width,0px))),var(--radix-select-content-available-width,calc(100vw - 20px)));max-width:min(360px,var(--radix-select-content-available-width,calc(100vw - 20px)));--choice-row:33px;--choice-rows-height:clamp(132px,50dvh - 54px,308px);max-height:min(10px + var(--choice-rows-height),var(--radix-select-content-available-height,318px));background:color-mix(in srgb,var(--choice-fg) 3%,var(--choice-bg));color:var(--choice-fg);box-shadow:0 0 0 1px color-mix(in srgb,var(--choice-fg) 9%,transparent),0 12px 40px #0002,0 3px 8px #0001;transform-origin:var(--radix-select-content-transform-origin);z-index:2147483600;overflow:hidden;animation:sn-choose-in .18s cubic-bezier(.2,.8,.2,1)}
@supports(height:round(down,2px,1px)){.sn-choice-menu{max-height:min(10px + round(down,var(--choice-rows-height),var(--choice-row)),var(--radix-select-content-available-height,318px))}}
.sn-choice-menu .sn-options{padding:5px;scroll-padding-block:5px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--choice-fg) 23%,transparent) transparent}
.sn-choice-menu .sn-options::-webkit-scrollbar{display:block;width:4px}
.sn-choice-menu .sn-options::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--choice-fg) 23%,transparent);border-radius:4px}
.sn-choice-menu .sn-option{display:flex;align-items:center;justify-content:space-between;gap:18px;border-radius:8px;outline:0;min-height:var(--choice-row);padding:7px 10px;box-sizing:border-box;cursor:pointer;user-select:none;transition:color .14s,background .14s;overflow-wrap:anywhere}
.sn-option>[data-sn-check]{display:grid;place-items:center;flex:none;color:var(--choice-accent);animation:sn-choose-in .21s ease both}
.sn-choice-menu [data-state=checked]{font-weight:550}
.sn-choice-menu [data-highlighted]{background:color-mix(in srgb,var(--choice-accent) 14%,transparent)}
.sn-choice-menu [data-disabled]{opacity:.5;cursor:default}
@keyframes sn-choose-in{from{opacity:0;transform:translateY(-2px) scale(.972)}to{opacity:1;transform:none}}
@media(pointer:coarse){.sn-choice-menu{--choice-row:44px}}
@media(prefers-reduced-motion:reduce){.sn-choice-menu,.sn-choice-menu *,.sn-choice .sn-chevron{animation:none!important;transition:none!important}}
[data-reduce=true] :is(.sn-choice-menu,.sn-choice-menu *,.sn-choice .sn-chevron){animation:none!important;transition:none!important}
@media(forced-colors:active){.sn-choice-menu{border:1px solid CanvasText}.sn-choice-menu [data-highlighted]{outline:2px solid Highlight;outline-offset:-2px}}
`;function M({children:e,value:t,onValueChange:i,className:n="",style:a,disabled:s,leading:r,iconOnly:o=!1,"aria-label":d}){let v=I(null),[h,z]=L(0),y=P.toArray(e).flatMap(l=>{if(!D(l))return[];let m=P.toArray(l.props.children).join("");return[{text:m,value:String(l.props.value??m),disabled:l.props.disabled}]}),w=y.findIndex(l=>l.value===String(t));return g(B,{children:[c("style",{href:"somnus-choice-menu-v2",precedence:"somnus",children:O}),g(b.Root,{onOpenChange:l=>{l&&v.current&&z(parseFloat(getComputedStyle(v.current).width)||v.current.offsetWidth)},value:w<0?"":String(w),disabled:s||!y.length,onValueChange:l=>{let m=y[Number(l)];m&&!m.disabled&&i(m.value)},children:[g(b.Trigger,{ref:v,"aria-label":d,className:"sn-choice "+n,style:a,type:"button",children:[r,!o&&c("span",{className:"sn-pop",children:y[w]?.text||"Choose\u2026"},w),c(b.Icon,{className:"sn-chevron",children:c(A,{size:14,"aria-hidden":"true"})})]}),c(b.Portal,{children:c(b.Content,{position:"popper",sideOffset:6,collisionPadding:10,align:"start",className:"sn-choice-menu",style:{"--sn-anchor-width":h+"px"},"aria-label":d,children:c(b.Viewport,{className:"sn-options",children:y.map((l,m)=>g(b.Item,{className:"sn-option",value:String(m),textValue:l.text,disabled:l.disabled,children:[c(b.ItemText,{children:l.text}),c(b.ItemIndicator,{"data-sn-check":"",children:c(R,{size:14,strokeWidth:2.2,"aria-hidden":"true"})})]},m))})})})]})]})}import{jsx as N,jsxs as H}from"react/jsx-runtime";function U({initial:e=!0,label:t="Notifications",onChange:i}){let n=e,a=s=>i?.(s);return N(p,{children:H("button",{type:"button",role:"switch","aria-checked":n,onClick:()=>a(!n),style:{gap:14},children:[t,N("span",{style:{display:"block",width:44,height:26,borderRadius:24,background:n?"var(--sn-accent)":"var(--sn-muted)",transition:".25s",padding:3},children:N("i",{style:{display:"block",width:20,height:20,borderRadius:"50%",background:"var(--sn-ink)",transform:"translateX("+(n?18:0)+"px)",transition:"transform .34s cubic-bezier(.27,1.42,.5,1)"}})})]})})}import{AlignCenter as rt,AlignLeft as ot,AlignRight as it,ArrowLeft as lt,ArrowRight as ct,Bell as V,Check as pt,ChevronLeft as ut,ChevronRight as dt,Columns2 as mt,Folder as Y,Grid2x2 as bt,House as W,List as gt,Mail as ht,MoreHorizontal as ft,Search as X,Settings as K,X as xt}from"lucide-react";import{useState as yt}from"react";import{jsx as u,jsxs as T}from"react/jsx-runtime";function j({items:e=[{icon:W,label:"Home"},{icon:X,label:"Search"},{icon:Y,label:"Files"},{icon:V,label:"Alerts"},{icon:K,label:"Settings"}],initial:t=0,onChange:i}){let n=t,a=s=>i?.(s);return u(p,{css:`
        .sn .sn-dock {
          position: relative;
          border-radius: 19px;
          display: flex;
          background: linear-gradient(#fff1, transparent), var(--sn-panel);
          padding: 7px;
          box-shadow:
            inset 0 1px #ffffff15,
            0 0 0 1px var(--sn-line),
            0 6px 16px #0003;
        }
        .sn-dock button {
          width: clamp(38px, 4.2vw, 48px);
          height: 46px;
          color: var(--sn-muted);
          position: relative;
        }
        .sn-dock button:hover > svg {
          transform: translateY(-4px) scale(1.25);
          color: var(--sn-text);
        }
        .sn-dock button[aria-pressed='true'] {
          color: var(--sn-accent);
        }
        .sn-dock i {
          position: absolute;
          height: 46px;
          border-radius: 13px;
          background: var(--sn-subtle);
          transition: transform 0.4s cubic-bezier(0.25, 1.32, 0.36, 1);
        }
        .sn-dock i:after {
          content: '';
          position: absolute;
          bottom: 3px;
          left: calc(50% - 1.5px);
          height: 3px;
          width: 3px;
          background: var(--sn-accent);
          border-radius: 4px;
        }
      `,children:T("div",{role:"group","aria-label":"Dock",className:"sn-dock",children:[u("i",{style:{transform:"translateX("+n*100+"%)",width:"calc((100% - 14px) / "+e.length+")"}}),e.map(({label:s,icon:r},o)=>u("button",{type:"button","aria-label":s,title:s,"aria-pressed":n===o,onClick:()=>a(o),children:u(r,{size:21})},s))]})})}function S({items:e,initial:t=0,onChange:i,style:n="fill"}){let a=t,s=o=>i?.(o),r=n==="line";return u(p,{children:T("div",{className:"sn-row",style:{gap:0,padding:4,borderRadius:n==="pill"?24:12,border:r?"none":"1px solid var(--sn-line)",borderBottom:"1px solid var(--sn-line)",background:r?"transparent":"var(--sn-subtle)",position:"relative",width:"100%"},children:[u("i",{style:{position:"absolute",height:r?2:"calc(100% - 8px)",bottom:r?-1:4,width:"calc((100% - 8px) / "+e.length+")",borderRadius:n==="pill"?24:8,background:r||n==="pill"?"var(--sn-accent)":"var(--sn-panel)",boxShadow:r?"none":"0 1px 5px #0002,inset 0 0 0 1px var(--sn-line)",transform:"translateX("+100*a+"%)",transition:"transform .34s cubic-bezier(.3,1.15,.42,1)"}}),e.map((o,d)=>u("button",{type:"button","aria-pressed":d===a,onClick:()=>s(d),style:{position:"relative",color:d!==a?"var(--sn-muted)":n==="pill"?"var(--sn-ink)":"var(--sn-text)",padding:"9px 14px",minWidth:0,flex:"1 1 0",fontSize:13,fontWeight:500},children:o},o))]})})}function Q({items:e=["Overview","Usage","Activity"],...t}){return u(S,{items:e,...t})}function _({items:e=["Design","Code","Preview"],...t}){return u(S,{items:e,...t,style:"line"})}function G({items:e=["All","Recent","Saved"],...t}){return u(S,{items:e,...t,style:"pill"})}function Z({count:e=6,initial:t=1,onChange:i}){let n=t,a=s=>i?.(s);return u(p,{style:{gap:0},children:Array.from({length:e},(s,r)=>u("button",{type:"button",style:{padding:"12px 4px"},onClick:()=>a(r+1),"aria-label":"Slide "+(r+1),"aria-current":n===r+1,children:u("i",{style:{width:n===r+1?32:8,height:8,background:n===r+1?"var(--sn-accent)":"var(--sn-muted)",borderRadius:10,transition:"width .36s"}})},r))})}import{AtSign as Sn,CheckCircle as Pn,DollarSign as Mn,Eye as Tn,EyeOff as Fn,FileText as zn,Link as Dn,Lock as Rn,Mail as An,Minus as In,Phone as Ln,Plus as En,Search as ne,TextCursorInput as qn,Upload as On,X as ae}from"lucide-react";import{useRef as se,useState as Un}from"react";import{CalendarDays as Jt,ChevronDown as en,ChevronLeft as tn,ChevronRight as nn,ChevronUp as an,Clock as sn,X as rn}from"lucide-react";import{Popover as ln}from"radix-ui";import{Fragment as pn,useLayoutEffect as un,useRef as dn,useState as mn}from"react";import{RotateCcw as Tt}from"lucide-react";import{useId as zt,useRef as Dt,useState as Rt}from"react";import{Fragment as Et,jsx as Lt,jsxs as qt}from"react/jsx-runtime";import{Fragment as yn,jsx as xn,jsxs as vn}from"react/jsx-runtime";function ee(e,t=0){let i=/^#?([a-f0-9]{6}|[a-f0-9]{3})$/i.exec(e.trim())?.[1]??"808080",n=i.length===3?Array.from(i,h=>h+h).join(""):i,[a,s,r]=[0,2,4].map(h=>parseInt(n.slice(h,h+2),16)/255),o=Math.max(a,s,r),d=o-Math.min(a,s,r);return{h:d?((o===a?(s-r)/d:o===s?(r-a)/d+2:(a-s)/d+4)*60+360)%360:t,s:o?d/o:0,v:o}}function te({h:e,s:t,v:i}){let n=a=>{let s=(a+e/60)%6,r=i-i*t*Math.max(0,Math.min(1,s,4-s));return Math.round(r*255).toString(16).padStart(2,"0")};return"#"+[5,3,1].map(n).join("")}import{jsx as x,jsxs as oe}from"react/jsx-runtime";function re({placeholder:e="Search\u2026",initial:t="",onChange:i,onSearch:n}){let a=t,s=o=>i?.(o),r=se(null);return x(p,{wide:!0,children:oe("div",{role:"search",className:"sn-field sn-row",style:{borderRadius:25,width:"100%"},children:[x(ne,{size:16}),x("input",{type:"text","aria-label":"Search",ref:r,value:a,placeholder:e,autoComplete:"off",autoCorrect:"off",autoCapitalize:"none",spellCheck:!1,enterKeyHint:"search",onChange:o=>s(o.target.value),onKeyDown:o=>{o.key==="Escape"&&s(""),o.key==="Enter"&&!o.nativeEvent.isComposing&&(o.preventDefault(),n?.(a))},style:{width:"100%",outline:0,background:"transparent",border:0}}),a?x("button",{type:"button",className:"sn-pop",onClick:()=>{s(""),r.current?.focus()},"aria-label":"Clear",children:x(ae,{size:15})}):x("span",{className:"sn-muted",children:"\u21B5"})]})})}import{AudioLines as Kn,Captions as jn,ChevronLeft as Qn,ChevronRight as _n,Maximize as Gn,Mic as Zn,MicOff as $n,Minimize as Jn,Music as ea,Pause as ta,Play as na,Repeat as aa,Repeat1 as sa,RotateCcw as ra,RotateCw as oa,Shuffle as ia,SkipBack as la,SkipForward as ca,Volume1 as pa,Volume2 as ua,VolumeX as da}from"lucide-react";import{useEffect as ba,useState as ie}from"react";import{jsx as C,jsxs as ce}from"react/jsx-runtime";function le({before:e,after:t}){let[i,n]=ie(50);return ce(p,{wide:!0,style:{position:"relative",height:124,overflow:"hidden",borderRadius:12,background:"repeating-linear-gradient(45deg,var(--sn-panel) 0 3px,var(--sn-line) 4px 5px)"},children:[e,C("div",{style:{position:"absolute",inset:0,clipPath:"inset(0 "+(100-i)+"% 0 0)",background:"repeating-linear-gradient(-45deg,var(--sn-panel) 0 3px,var(--sn-muted) 4px 5px)"},children:t}),C("div",{style:{position:"absolute",left:i+"%",height:"100%",width:2,background:"var(--sn-accent)",display:"grid",placeContent:"center"},children:C("span",{className:"sn-solid",style:{padding:5,borderRadius:22},children:"\u2194"})}),C("input",{type:"range","aria-label":"Comparison position",value:i,onChange:a=>n(a.target.valueAsNumber),style:{position:"absolute",inset:0,height:"100%",width:"100%",opacity:0,cursor:"ew-resize"}})]})}import{useState as wa}from"react";import{ArrowUpRight as pe,Copy as Ca,Check as Na,ChevronDown as Sa,Info as Pa,Layers as Ma,Code2 as Ta,Mail as Fa}from"lucide-react";import{jsx as f,jsxs as ge}from"react/jsx-runtime";var F="https://somnus.mako-code.dev",ue=".sn.sn-byline{display:block;color:var(--sn-text);font-size:13px}.sn-byline .by-mark{display:inline-flex;align-items:center;gap:6px;max-width:100%;text-decoration:none;color:inherit;line-height:1.55}.by-mark>svg{transition:transform .32s}.by-mark:hover>svg:first-child,.by-mark:focus-visible>svg:first-child{transform:rotate(-25deg)}.by-mark:hover>svg:last-child{transform:translate(1px,-1px)}.sn-byline .by-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.sn-byline .by-box{background:var(--sn-subtle);border-radius:11px;padding:12px}.sn-byline small{color:var(--sn-muted);font-size:12px}.by-row a:not(.by-mark){color:var(--sn-text);text-underline-offset:3px}.sn-byline .by-stack{display:grid;gap:10px}.sn-byline button{font-size:13px;min-height:26px;padding:0 4px}.sn-byline .by-block{overflow-wrap:anywhere;white-space:pre-wrap;display:block;font:12px/1.5 ui-monospace,monospace}.sn-byline .by-sub{display:flex;align-items:center;gap:8px}";function de({children:e,full:t=!1}){return f(p,{className:"sn-byline",style:{width:t?"100%":"fit-content"},css:ue,children:e})}function me({label:e="Built with Somnus",href:t=F}){return ge("a",{className:"by-mark",href:t,target:"_blank",rel:"noopener noreferrer",children:[f("svg",{width:"16",height:"16",viewBox:"0 0 24 24",fill:"currentColor","aria-hidden":"true",children:f("path",{d:"M1 13A11 11 0 0 1 17 2Q5 3 1 13M2 18Q6 4 21 5Q8 8 2 18M6 22Q14 8 23 10A11 11 0 0 1 6 22"})}),f("span",{children:e}),f(pe,{size:12})]})}function be({href:e=F,locale:t="en"}){return f(de,{children:f(me,{href:e,label:t==="de"?"Erstellt mit Somnus":"Built with Somnus"})})}export{be as BuiltWithSomnus,M as ChoiceMenu,le as ComparisonSlider,G as FilterPills,j as FloatingDock,p as Frame,re as SearchField,Q as SegmentedTabs,q as Slide,Z as SlideIndicator,U as Switch,_ as UnderlineTabs,ee as hexTone,te as toneHex};
