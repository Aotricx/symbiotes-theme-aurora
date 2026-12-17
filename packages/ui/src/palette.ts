/** Theme generation in OKLCH, no dependency. A 12-step scale per hue, with one role per step (the convention Radix
 * Colors describes; the tables here are our own):
 *   1 app background · 2 subtle background · 3 component · 4 hovered · 5 pressed/selected · 6 non-interactive border
 *   7 interactive border · 8 strong border · 9 solid (the brand colour, and the focus ring) · 10 hovered solid
 *   11 low-contrast text · 12 high-contrast text
 * Steps 7–8 sit under 3:1 on purpose (borders, not indicators): focus rings use step 9. Lightness follows a fixed table per
 * mode; chroma is the step's multiplier × the scale's chroma, then gamut-mapped at fixed L and H; contrast k moves steps 6–12
 * away from step 1. Steps 11 and 12 keep the table unless they miss 4.5:1 / 7:1 on steps 1–4 (1–5 for neutrals), so text
 * set in them always reads. `generateTheme` maps an accent and a neutral scale onto the theme colour tokens. Pure: no DOM. */
import {contrastRatio} from './contrast';
import {hexToOklch,oklchToHex,type Oklch} from './oklch';
import type {Corners,Density,SymbiotePalette,Theme,ThemeMode,ThemeVariant} from './theme';

export type ScaleKind='accent'|'neutral';
export interface ScaleOptions {
 hue:number;
 /** Chroma of the solid step (9). Accents default 0.14 (~0.06–0.25); a neutral scale takes 0.012 (a whisper of hue). */
 chroma:number;
 mode:ThemeMode;
 kind?:ScaleKind;
 /** Lightness of step 9 (default from the table; yellow and amber accents take 0.80 with dark text). */
 solidLightness?:number;
 /** Contrast k (1 = default): steps 6–12 move away from step 1 by this factor. */
 contrast?:number;
}
export interface Scale {
 /** Twelve `#rrggbb` steps, index 0 = step 1. */
 steps:string[];
 /** Text on step 9: white or near-black, whichever contrasts more (step 9 moves only if neither reaches 4.5:1). */
 solidText:string;
}
export const SCALE_STEPS=12;
/** Lightness per step and the chroma multiplier per step, per mode (accent and neutral share them). */
export const SCALE_L:Record<ThemeMode,readonly number[]>={
 dark:[.175,.205,.245,.275,.305,.345,.400,.485,.620,.660,.770,.950],
 light:[.993,.981,.955,.931,.904,.872,.827,.760,.550,.510,.500,.270],
};
export const SCALE_C:Record<ThemeMode,readonly number[]>={
 dark:[.25,.3,.55,.7,.75,.75,.8,.9,1,.95,.7,.3],
 light:[.1,.2,.35,.5,.6,.65,.75,.85,1,.97,.9,.4],
};
/** Yellow to amber (OKLCH degrees): a solid there reads as brown unless it stays light, with dark text. */
const isYellow=(hue:number)=>hue>=70&&hue<=115;
const hex=(l:number,c:number,h:number)=>oklchToHex({l:Math.min(1,Math.max(0,l)),c:Math.max(0,c),h});
/** Moves `l` by `step` until `fits` holds (or the end of the range). */
function search(l:number,step:number,make:(l:number)=>string,fits:(color:string)=>boolean):string{
 let color=make(l);
 for(let i=0;i<120&&!fits(color);i++){l+=step;if(l<0||l>1)break;color=make(l);}
 return color;
}
const worst=(color:string,backgrounds:string[])=>Math.min(...backgrounds.map(bg=>contrastRatio(color,bg)));

/** Twelve steps for one hue in one mode. */
export function generateScale({hue,chroma,mode,kind='accent',solidLightness,contrast:k=1}:ScaleOptions):Scale{
 const table=[...SCALE_L[mode]],cm=SCALE_C[mode];
 if(kind==='accent'&&isYellow(hue)&&solidLightness===undefined){table[8]=.80;table[9]=mode==='light'?.76:.84;}
 if(solidLightness!==undefined){table[8]=solidLightness;table[9]=mode==='light'?solidLightness-.04:solidLightness+.04;}
 const L=table.map((l,i)=>i>=5?table[0]+(l-table[0])*k:l);
 const steps=L.map((l,i)=>hex(l,chroma*cm[i],hue));
 // Step 9: white or near-black, whichever contrasts more; nudged only when neither reaches 4.5:1.
 const ink=hex(.2,Math.min(chroma*.3,.04),hue),white='#ffffff';
 const best=(fill:string)=>contrastRatio(white,fill)>=contrastRatio(ink,fill)?white:ink;
 let l9=L[8],text=best(steps[8]);
 for(let i=0;i<80&&contrastRatio(text,steps[8])<4.5;i++){l9+=text===white?-.01:.01;steps[8]=hex(l9,chroma*cm[8],hue);text=best(steps[8]);}
 // Steps 11 and 12 are text: kept at the table unless they miss 4.5:1 and 7:1 on steps 1–5 (selected rows sit on 5).
 const grounds=steps.slice(0,kind==='neutral'?5:4),dir=mode==='light'?-.01:.01;
 steps[10]=search(L[10],dir,l=>hex(l,chroma*cm[10],hue),color=>worst(color,grounds)>=4.6);
 steps[11]=search(L[11],dir,l=>hex(l,chroma*cm[11],hue),color=>worst(color,grounds)>=7.2);
 return {steps,solidText:text};
}

/** Status hues (OKLCH degrees). */
const STATUS_HUES={success:150,warning:75,danger:25,info:245} as const;
/** A status colour: a fixed hue, independent of the accent, at the solid step's lightness, reading at 3:1 on `surface`. */
function statusColor(hue:number,mode:ThemeMode,surface:string):string{
 return search(mode==='light'?.55:.70,mode==='light'?-.01:.01,l=>hex(l,mode==='light'?.15:.14,hue),color=>contrastRatio(color,surface)>=3.1);
}

export interface GenerateThemeInput {
 id:string;
 name:string;
 description?:string;
 /** The brand colour: `#rrggbb` (kept as the solid when it reads), or a hue and chroma. */
 accent:string|{hue:number;chroma:number};
 /** The grey family: defaults to the accent hue at chroma 0.012 (Hn, 0.012×m). */
 neutral?:{hue?:number;chroma?:number};
 /** Contrast k: 1 is the default; 1.1 pushes borders and text further from the page. */
 contrast?:number;
 /** Which variants to make; both by default. */
 modes?:readonly ThemeMode[];
 corners?:Corners;
 density?:Density;
 fonts?:{ui?:string;mono?:string};
 symbiote?:Partial<Record<ThemeMode,Partial<SymbiotePalette>>>;
}
export type ThemeScales=Partial<Record<ThemeMode,{accent:string[];neutral:string[]}>>;

/** One variant's colours from an accent and a neutral scale. Every pinned token comes from a scale step. */
export function variantFromScales(accent:Scale,neutral:Scale,mode:ThemeMode,neutralTint:{hue:number;chroma:number}):ThemeVariant{
 const A=(n:number)=>accent.steps[n-1],N=(n:number)=>neutral.steps[n-1];
 const light=mode==='light';
 const surface=light?N(1):N(3);
 const status=Object.fromEntries(Object.entries(STATUS_HUES).map(([name,hue])=>[name,statusColor(hue,mode,surface)]));
 return {
  bg:light?N(2):N(1),surface,'surface-raised':light?N(3):N(4),text:N(12),muted:N(11),border:N(6),accent:A(9),
  'accent-text':accent.solidText,
  'surface-sunken':light?N(3):hex(.135,neutralTint.chroma,neutralTint.hue),
  'surface-overlay':light?N(1):N(3),
  'surface-control':light?N(1):N(4),
  'border-strong':N(8),'border-subtle':N(5),
  subtle:N(11),
  hover:light?N(3):N(4),press:light?N(4):N(5),
  // Accent budget: the accent shows only on the primary action (9), selection (4, with step-12 text), focus (9) and live
  // state; hover, borders and chrome stay neutral.
  // Focus is step 9 where it reads at 3:1 on the page (a light solid, such as yellow, falls back to step 11).
  'accent-soft':A(3),selected:A(4),'accent-ink':A(11),focus:[N(1),N(2),N(3)].every(bg=>contrastRatio(A(9),bg)>=3)&&contrastRatio(A(9),surface)>=3?A(9):A(11),
  'tooltip-bg':light?N(12):N(5),'tooltip-text':light?N(1):N(12),
  ...status,
 } as ThemeVariant;
}

/** A complete theme (both variants by default) from one colour. Passes `checkThemeContrast` for any hue and chroma. */
export function generateTheme(input:GenerateThemeInput):Theme&{scales:ThemeScales}{
 const seed:Oklch=typeof input.accent==='string'?hexToOklch(input.accent):{l:NaN,c:input.accent.chroma,h:input.accent.hue};
 const solidLightness=typeof input.accent==='string'?seed.l:undefined;
 const tint={hue:input.neutral?.hue??seed.h,chroma:input.neutral?.chroma??.012};
 const k=input.contrast??1;
 const theme:Theme&{scales:ThemeScales}={id:input.id,name:input.name,scales:{}};
 if(input.description)theme.description=input.description;
 for(const mode of input.modes??['light','dark'] as ThemeMode[]){
  // An accent given as a colour keeps its own lightness as the solid in the mode it was picked for (dark text on a light
  // colour means a dark-mode-style pick); the other mode uses the table, so a light teal still gets a deep light-mode solid.
  const own=solidLightness!==undefined&&(mode==='dark'?solidLightness>=.55:solidLightness<=.7)?solidLightness:undefined;
  const accent=generateScale({hue:seed.h,chroma:seed.c,mode,solidLightness:own,contrast:k});
  const neutral=generateScale({hue:tint.hue,chroma:tint.chroma,mode,kind:'neutral',contrast:k});
  theme[mode]=variantFromScales(accent,neutral,mode,tint);
  theme.scales[mode]={accent:accent.steps,neutral:neutral.steps};
 }
 if(input.corners)theme.corners=input.corners;
 if(input.density)theme.density=input.density;
 if(input.fonts)theme.fonts=input.fonts;
 if(input.symbiote)theme.symbiote=input.symbiote;
 return theme;
}

/** The accent and neutral scales of any variant: its own when generated, else made from its accent and background. */
export function variantScales(colors:ThemeVariant,mode:ThemeMode):{accent:string[];neutral:string[]}{
 const a=hexToOklch(colors.accent),bg=hexToOklch(colors.bg);
 return {
  accent:generateScale({hue:a.h,chroma:a.c,mode}).steps,
  neutral:generateScale({hue:bg.c<.004?a.h:bg.h,chroma:Math.min(.03,Math.max(.004,bg.c)),mode,kind:'neutral'}).steps,
 };
}

/** Example generated themes for the gallery and the themes lane to start from. Not registered as built-ins. */
export const GENERATED_EXAMPLES:readonly Theme[]=[
 generateTheme({id:'symbiotes.ui-gallery/lagoon',name:'Lagoon',description:'Generated from teal',accent:'#2bb3a8'}),
 generateTheme({id:'symbiotes.ui-gallery/iris',name:'Iris',description:'Generated from violet',accent:{hue:285,chroma:.17},corners:'round'}),
 generateTheme({id:'symbiotes.ui-gallery/ember',name:'Ember',description:'Generated from orange',accent:'#e5793a',neutral:{chroma:.008}}),
 generateTheme({id:'symbiotes.ui-gallery/moss',name:'Moss',description:'Generated from olive green',accent:{hue:125,chroma:.12},neutral:{hue:110,chroma:.014}}),
 generateTheme({id:'symbiotes.ui-gallery/honey',name:'Honey',description:'Generated from amber',accent:{hue:85,chroma:.15}}),
 generateTheme({id:'symbiotes.ui-gallery/slate',name:'Slate',description:'Generated, near monochrome',accent:{hue:250,chroma:.05},neutral:{hue:250,chroma:.006},corners:'sharp'}),
 generateTheme({id:'symbiotes.ui-gallery/sakura',name:'Sakura',description:'Generated from pink',accent:'#e86aa0'}),
];
