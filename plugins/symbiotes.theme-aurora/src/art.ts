import {createWebGLScene,rng,type SceneArt} from '../../../packages/theme-art/src';

const fragment=`#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 pixel;

vec3 seed(vec2 p){
 vec3 a=fract(p.xyx*vec3(.18327,.26181,.39971));
 a+=dot(a,a.yzx+31.37);
 return fract((a+a.zxy)*a.yzx);
}
float field(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(seed(i).x,seed(i+vec2(1,0)).x,f.x),
            mix(seed(i+vec2(0,1)).x,seed(i+1.).x,f.x),f.y);
}

// Vertical threads fan out from each fold as they climb.
vec3 curtain(vec2 p,float phase,float low,float slope){
 float t=time*.053+phase;
 float x=p.x*(1.-.18*p.y)+.06*p.y;
 float fold=sin(6.*x+t+.84*sin(10.*x-t*.43));
 float z=x+.042*fold;
 float rim=low+slope*x+.053*fold+.016*sin(16.*z+t*.62)+.005*sin(36.*z-.68*t);
 float y=p.y-rim;
 float flare=.54+.46*sin(9.*x-.72*t+1.);
 float fibers=.45+.44*field(vec2(z*49.+t,t*.34))+.24*field(vec2(z*174.-t,t*.5));
 float energy=.24+.75*flare+.24*sin(25.*z+t);
 float height=(y-.05)/(y<.05?.098:.22+.051*flare);
 float veil=exp(-height*height);
 vec3 tint=mix(vec3(.13,1.,.55),vec3(.02,.72,.76),smoothstep(0.,.16,y+.055*fold));
 tint=mix(tint,vec3(.69,.25,1.19),smoothstep(.075,.29,y));
 return tint*veil*fibers*energy;
}

float pine(float x){
 float h=.012+.049*seed(vec2(floor(x),3.)).y;
 float radius=abs(fract(x)-.5);
 return h*(1.-pow(radius*2.,.7))*(.82+.18*sin(radius*35.));
}
void main(){
 vec2 p=vec2((gl_FragCoord.x-.5*size.x)/size.y,gl_FragCoord.y/size.y);
 float water=.155-p.y;
 if(water>0.){
  // Scatter the reflection across a broader band than the silhouettes above.
  float ripple=field(p*vec2(15.,98.)+vec2(time*.032,time*.13))-.5;
  float level=.155+water*2.7+ripple*(.012+water*.21);
  vec2 mirror=vec2(p.x+.009*ripple,level);
  vec3 glow=vec3(0.);
  for(int i=-2;i<=2;i++){
   vec2 sampleAt=mirror+vec2(.009,.014)*float(i);
   glow+=curtain(sampleAt,2.4,.48,-.25)*.52+curtain(sampleAt,.2,.59,.28)*.77;
  }
  float mountain=.261+.052*sin(6.*p.x-1.2);
  float fade=smoothstep(mountain-.042,mountain+.063,level);
  vec3 lake=vec3(.012,.027,.062)+vec3(.042,.059,.091)*fade;
  lake+=.059*glow*fade+vec3(.014,.021,.029)*ripple;
  pixel=vec4(lake,1.);
  return;
 }
 float x=p.x,y=p.y;
 vec3 color=mix(vec3(.17,.265,.38),vec3(.015,.025,.095),smoothstep(.09,.83,y));
 color+=vec3(.16,.066,.09)*exp(-abs(y-.235)*14.);
 vec2 cell=p*29.;
 vec3 star=seed(floor(cell));
 vec2 r=(fract(cell)-.13-.74*star.xy)*size.y/29.;
 color+=vec3(.72,.84,1.)*exp(-dot(r,r)*1.47)*star.z*star.z*(.38+.093*sin(star.x*32.+time*.42));
 color+=curtain(p,4.1,.55,.15)*.29+curtain(p,2.4,.48,-.25)*.52+curtain(p,.2,.59,.28)*.77;
 if(y<.4){
  float rough=.036*field(vec2(28.*x,3.))+.013*field(vec2(123.*x,7.));
  float farHill=.248+.052*sin(6.*x-1.2)+rough;
  if(y<farHill)color=mix(vec3(.047,.082,.17),vec3(.147,.19,.28),smoothstep(0.,.115,.255+.052*sin(6.*x-1.2)-y));
  float nearHill=.198+.039*sin(x*8.+3.1)+rough*.42;
  if(y<nearHill)color=vec3(.032,.056,.105);
  float shore=.163+.038*smoothstep(.09,.76,abs(x))+.01*sin(14.*x);
  if(y<max(.161,shore+max(pine(95.*x)*.39,pine(x*51.+.34)*(.32+abs(x)))))color=vec3(.01,.023,.053);
 }
 pixel=vec4(color,1.);
}
`;

function poster(){
 const random=rng(819);
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#040719"/><stop offset=".72" stop-color="#1a3051"/><stop offset=".98" stop-color="#5a536e"/></linearGradient>
 <linearGradient id="veil" x2="0" y2="1"><stop stop-color="#7749cf" stop-opacity="0"/><stop offset=".34" stop-color="#893acf" stop-opacity=".25"/><stop offset=".72" stop-color="#0cbfb7" stop-opacity=".55"/><stop offset=".78" stop-color="#48ff9f"/><stop offset="1" stop-color="#00bf96" stop-opacity="0"/></linearGradient>
 <filter id="soft"><feGaussianBlur stdDeviation="6 28"/></filter>
 <filter id="water"><feGaussianBlur stdDeviation="8 27"/></filter><g id="land"><rect width="1600" height="845" fill="url(#sky)"/>`;
 let stars='';
 for(let i=0;i<800;i++)stars+=`M${Math.floor(random()*1600)} ${Math.floor(random()*800)}h.1`;
 svg+=`<path d="${stars}" stroke="#acbfed" stroke-width="2" stroke-linecap="round" opacity=".45"/>`;
 for(const [t,base,slope,opacity] of [[4.1,.55,.15,.29],[2.4,.48,-.25,.52],[.2,.59,.28,.77]] as const){
  let rays='';
  for(let i=-100;i<1700;i+=11){
   const x=(i-800)/1000,fold=Math.sin(6*x+t+.84*Math.sin(10*x-t*.43)),z=x+.042*fold;
   const y=1000*(1-base-slope*x-.053*fold-.016*Math.sin(16*z+t*.62)-.005*Math.sin(36*z-.68*t));
   const glow=.52+.3*Math.sin(9*x-.72*t+1)+.15*Math.sin(25*z+t);
   rays+=`<rect x="${i}" y="${Math.round(y)-430}" width="13" height="490" opacity="${(glow*(.58+.52*random())).toFixed(2)}"/>`;
  }
  svg+=`<g fill="url(#veil)" opacity="${opacity*1.17}"><g filter="url(#soft)">${rays}</g></g>`;
 }
 for(let j=0;j<3;j++){
  let d='M0 845';
  for(let i=0;i<=1600;i+=j===2?8:12){
   const x=(i-800)/1000;
   const y=j===0?735-52*Math.sin(x*6-1.2)-random()*22:j===1?800-39*Math.sin(x*8+3.1)-random()*10:830-38*Math.abs(x)-10*Math.sin(14*x);
   d+=`L${i} ${Math.floor(y)}`;
   if(j===2)d+=`l4 -${Math.round((8+random()*43)*(.4+Math.abs(x)))}L${i+8} ${Math.floor(y)}`;
  }
  svg+=`<path fill="${['#1b2949','#0c1424','#03060e'][j]}" d="${d}L1600 845Z"/>`;
 }
 return svg+'</g><rect y="845" width="1600" height="155" fill="#071427"/><use href="#land" transform="translate(0 1164.41) scale(1 -.378)" opacity=".32" filter="url(#water)"/></svg>';
}

export const art:SceneArt={kind:'scene',id:'aurora',resolution:.55,fps:12,
 create:canvas=>createWebGLScene(canvas,fragment),poster,
 tones:['#03060e','#05081d','#1a3051','#4e486b','#464384','#126b7c','#37d998']};
export const palette={
 mode:'dark',
 colors:{bg:'#071021',surface:'#0e1b2c','surface-raised':'#16293b',text:'#edfaff',muted:'#aec6d8','border':'#294457',accent:'#67edbe'},
 symbiote:{body:'#138e82',bodyShade:'#124159',eyes:'#e8fffb',smile:'#adffd9',glass:'#578aac',lid:'#99a0c6'},
} as const;
