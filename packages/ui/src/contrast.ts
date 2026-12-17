/** WCAG 2.x contrast arithmetic for theme tokens. Pure: no DOM, so tests, the theme registry and the Appearance
 * picker share it. Colours are `#rgb`, `#rrggbb` or `#rrggbbaa`; a translucent colour is flattened over its background. */
export interface Rgba {r:number;g:number;b:number;a:number}

export function parseHex(value:string):Rgba|null{
 const hex=value.trim().replace(/^#/,'');
 if(!/^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(hex))return null;
 if(hex.length<=4){const c=[...hex].map(h=>parseInt(h+h,16));return {r:c[0],g:c[1],b:c[2],a:c.length===4?c[3]/255:1};}
 return {r:parseInt(hex.slice(0,2),16),g:parseInt(hex.slice(2,4),16),b:parseInt(hex.slice(4,6),16),a:hex.length===8?parseInt(hex.slice(6,8),16)/255:1};
}
const channel=(v:number)=>{const c=v/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;};
/** Relative luminance (WCAG). */
export function luminance(color:string|Rgba):number{
 const c=typeof color==='string'?parseHex(color):color;if(!c)throw new Error(`Not a hex colour: ${String(color)}`);
 return .2126*channel(c.r)+.7152*channel(c.g)+.0722*channel(c.b);
}
/** Composite `top` over an opaque `base`. */
export function flatten(top:Rgba,base:Rgba):Rgba{
 return top.a>=1?top:{r:top.r*top.a+base.r*(1-top.a),g:top.g*top.a+base.g*(1-top.a),b:top.b*top.a+base.b*(1-top.a),a:1};
}
/** Contrast ratio of a foreground on a background, 1–21. */
export function contrastRatio(foreground:string,background:string):number{
 const bg=parseHex(background),fg=parseHex(foreground);
 if(!bg||!fg)throw new Error(`Not a hex colour: ${!bg?background:foreground}`);
 const a=luminance(flatten(fg,{...bg,a:1})),b=luminance({...bg,a:1});
 return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
/** Mix two hex colours in sRGB, `amount` (0–100) of `a`: mirrors CSS `color-mix(in srgb, a amount%, b)`. */
export function mixHex(a:string,amount:number,b:string):string{
 const x=parseHex(a),y=parseHex(b);if(!x||!y)throw new Error(`Not a hex colour: ${!x?a:b}`);
 const t=Math.max(0,Math.min(100,amount))/100;
 return '#'+(['r','g','b'] as const).map(k=>Math.round(x[k]*t+y[k]*(1-t)).toString(16).padStart(2,'0')).join('');
}
