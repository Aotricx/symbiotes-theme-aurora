/** OKLab / OKLCH colour maths, written here with no dependency: sRGB hex ↔ linear sRGB ↔ OKLab ↔ OKLCH, an sRGB gamut
 * check, and gamut mapping that lowers chroma at a fixed lightness and hue. OKLab is Björn Ottosson's perceptual space
 * (2020); the matrices are its published constants. Pure: no DOM. */
import {parseHex} from './contrast';

export interface Oklab {l:number;a:number;b:number}
/** `l` 0–1, `c` ≥ 0 (sRGB colours stay under ~0.33), `h` in degrees 0–360. */
export interface Oklch {l:number;c:number;h:number}
type Rgb=[number,number,number];

const toLinear=(v:number)=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const toGamma=(v:number)=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;

export function linearToOklab([r,g,b]:Rgb):Oklab{
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
 const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
 const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 return {l:.2104542553*l+.793617785*m-.0040720468*s,a:1.9779984951*l-2.428592205*m+.4505937099*s,b:.0259040371*l+.7827717662*m-.808675766*s};
}
export function oklabToLinear({l:L,a,b}:Oklab):Rgb{
 const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
 return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
}
export function oklabToOklch({l,a,b}:Oklab):Oklch{
 const c=Math.hypot(a,b);let h=Math.atan2(b,a)*180/Math.PI;if(h<0)h+=360;
 return {l,c,h:c<1e-4?0:h};
}
export function oklchToOklab({l,c,h}:Oklch):Oklab{const r=h*Math.PI/180;return {l,a:c*Math.cos(r),b:c*Math.sin(r)};}

/** `#rgb` / `#rrggbb` (alpha ignored) to OKLCH. */
export function hexToOklch(hex:string):Oklch{
 const c=parseHex(hex);if(!c)throw new Error(`Not a hex colour: ${hex}`);
 return oklabToOklch(linearToOklab([toLinear(c.r/255),toLinear(c.g/255),toLinear(c.b/255)]));
}
const EPS=1e-6;
/** Inside the sRGB gamut (a hair of tolerance for rounding). */
export function inGamut(color:Oklch):boolean{return oklabToLinear(oklchToOklab(color)).every(v=>v>=-EPS&&v<=1+EPS);}
/** The colour itself when sRGB can show it, otherwise the most saturated colour sRGB can show at the same lightness and
 * hue (binary search on chroma). Lightness and hue never move, so a scale keeps its steps and its tint. */
export function toGamut(color:Oklch):Oklch{
 const l=Math.min(1,Math.max(0,color.l));
 if(l<=0)return {l:0,c:0,h:color.h};if(l>=1)return {l:1,c:0,h:color.h};
 if(inGamut({...color,l}))return {...color,l};
 let lo=0,hi=color.c;
 for(let i=0;i<24;i++){const mid=(lo+hi)/2;if(inGamut({l,c:mid,h:color.h}))lo=mid;else hi=mid;}
 return {l,c:lo,h:color.h};
}
/** OKLCH to `#rrggbb`, gamut-mapped first. */
export function oklchToHex(color:Oklch):string{
 const rgb=oklabToLinear(oklchToOklab(toGamut(color)));
 return '#'+rgb.map(v=>Math.round(Math.min(1,Math.max(0,toGamma(Math.min(1,Math.max(0,v)))))*255).toString(16).padStart(2,'0')).join('');
}
/** CSS `oklch()` text, for stylesheets that want the wide-gamut original. */
export function formatOklch({l,c,h}:Oklch):string{return `oklch(${(l*100).toFixed(2)}% ${c.toFixed(4)} ${h.toFixed(2)})`;}
