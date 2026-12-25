'use strict';
/* Art style for the whole game (2026-12-25 overhaul, Tristan picked "Sunset Pastel").
   One switch for both renderers, the characters and the menus:
     'pastel' (default)  golden-hour Miami: warm low sun, long soft shadows, peach-lilac sky, pastel surfaces
     'classic'           the old night look
   Saved in localStorage 'nvstyle'; window.NVSTYLE overrides it (tests, screenshots). Changing it reloads the page,
   because the shaders are built with it. The new renderer also knows 'noir', 'comic' and 'vhs' (sample looks). */
const ART_STYLE=(()=>{let v=typeof window!=='undefined'&&window.NVSTYLE;if(!v)try{v=localStorage.getItem('nvstyle');}catch(e){}
 return ['pastel','classic','noir','comic','vhs'].includes(v)?v:'pastel';})();
const ART_PASTEL=ART_STYLE==='pastel';
const ARTSET={get name(){return ART_STYLE;},
 label(){return ART_PASTEL?'SUNSET':'NIGHT';},
 /* options button: SUNSET <-> NIGHT */
 toggle(){try{localStorage.setItem('nvstyle',ART_PASTEL?'classic':'pastel');}catch(e){return false;}location.reload();return true;}};

/* The pastel surface transform, applied to every surface's own colour (atlas texel x vertex colour) before lighting,
   in sRGB. Softens saturation, lifts dark paint into dusty lilac and gives everything a creamy, sun-faded finish,
   so asphalt reads as warm grey, black walls as plum, bright neon paint as candy pastel. Glowing parts are left alone. */
const PASTEL_GLSL=`vec3 pastelC(vec3 c){float l=dot(c,vec3(0.299,0.587,0.114));
 c=mix(vec3(l),c,0.88);
 float k=(1.0-smoothstep(0.0,0.55,l))*0.5;c=mix(c,vec3(0.44,0.36,0.47),k);
 return c*0.86+vec3(0.12,0.105,0.1);}`;
/* the same in linear light (the new renderer works in linear colour) */
const PASTEL_GLSL_LIN=PASTEL_GLSL+`
vec3 pastelL(vec3 c){return pow(pastelC(pow(max(c,vec3(0.0)),vec3(1.0/2.2))),vec3(2.2));}`;
/* JS twin, for things painted on the CPU (HUD swatches, canvas art) */
function pastelRGB(r,g,b){const l=0.299*r+0.587*g+0.114*b;r=l+(r-l)*0.88;g=l+(g-l)*0.88;b=l+(b-l)*0.88;
 const t=Math.min(Math.max(l/0.55,0),1),k=(1-t*t*(3-2*t))*0.5;r+=(0.44-r)*k;g+=(0.36-g)*k;b+=(0.47-b)*k;
 return[r*0.86+0.12,g*0.86+0.105,b*0.86+0.1];}

/* Golden-hour light for a scene. Takes the scene's night light (what each level and hub already defines) and returns
   the sunset version: the sun sits low in the west-south-west and casts long shadows, the sky glows peach and the
   shade is lilac. A level's own mood (a red club, a cold garage) still tints it a little. */
const SUNSET_LIGHT={fogC:[0.96,0.74,0.68],amb:[0.44,0.39,0.47],lc:[0.8,0.6,0.44],ld:[-0.72,-0.56,-0.42],lamp:0.55};
function sunsetLight(o,kind){if(!ART_PASTEL)return o;
 const mood=(a,b,k)=>a.map((v,i)=>v*(1-k)+b[i]*k);
 const indoor=kind==='menu';
 o.fogC=indoor?[0.9,0.68,0.66]:SUNSET_LIGHT.fogC.slice();
 o.amb=mood(SUNSET_LIGHT.amb,o.amb.map(v=>Math.min(v*1.05,0.65)),0.3);
 o.lc=mood(SUNSET_LIGHT.lc,o.lc.map(v=>Math.min(v*1.1,0.85)),0.2);
 o.ld=SUNSET_LIGHT.ld.slice();
 return o;}

/* Menus and HUD: the neon palette of the page's stylesheet swapped for its sunset twin (same roles, softer colours;
   the dark panels turn plum so white text still reads on them). */
const PASTEL_CSS={'#ffd36b':'#ffc98a','#2de2e6':'#7fe3d4','#ff2d95':'#ff7fa8','#7dff9a':'#a8f0c0','#1a0c2a':'#3a2236','#e9c7ff':'#f8dcec',
 '#c9a8e8':'#e8bcd2','#4a2a6a':'#6e4766','#ff5fb8':'#ff9cc4','#2a1040':'#4a2c46','#120818':'#2c1a26','#ff3fa4':'#ff8db6','#24123a':'#43283f',
 '#f3e6ff':'#fff0ea','#f6ecff':'#fff3ee','#b9a7d0':'#d8b8c8','#2a1a3a':'#46303e','#cfc3e6':'#ecd2dc','#0e0614':'#2c1a26','#3a0b4f':'#6a3a5a'};
const PASTEL_RGBA={'8,0,16':'52,30,42','255,45,149':'255,127,168','45,226,230':'127,227,212','255,211,107':'255,201,138','14,6,26':'56,32,46','12,4,22':'54,31,44','10,4,18':'50,29,41','36,18,58':'67,40,63','255,95,184':'255,156,196'};
function pastelPage(){if(!ART_PASTEL||typeof document==='undefined')return;const re=/#[0-9a-fA-F]{6}\b/g;
 for(const st of document.querySelectorAll('style'))st.textContent=st.textContent.replace(re,m=>PASTEL_CSS[m.toLowerCase()]||m).replace(/rgba\((\d+,\d+,\d+)/g,(m,k)=>PASTEL_RGBA[k]?'rgba('+PASTEL_RGBA[k]:m);
 document.documentElement.classList.add('pastel');}
pastelPage();
