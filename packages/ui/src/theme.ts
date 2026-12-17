/** The theme model. A theme is a token set: colours for a light and/or a dark variant, plus optional fonts, density and
 * corner style. Nothing else: every component reads `--symbiotes-*` custom properties, so a new theme never touches
 * component code. Themes reach the app through the `appearance.themes` slot (see THEME_SLOT), so a plugin that
 * contributes a theme set takes its themes away when it is disabled. Pure: no DOM, no React. */
import {contrastRatio,mixHex} from './contrast';
import {dataColors} from './data-palette';
import {variantScales,type ThemeScales} from './palette';
import {validateBackdrop,type ThemeBackdrop} from './backdrop';

export type ThemeMode='light'|'dark';
export type Density='comfortable'|'compact';
export type Corners='square'|'sharp'|'soft'|'round';

/** Colours every variant must give. */
export const REQUIRED_COLORS=['bg','surface','surface-raised','text','muted','border','accent'] as const;
/** Colours a variant may give; unset ones take the mode's default (status) or are derived (accent-text). */
export const OPTIONAL_COLORS=['accent-text','success','warning','danger','info','titlebar-color','titlebar-text','titlebar-muted'] as const;
/** Derived colours. The library computes them from the colours above with `color-mix`; a theme may pin any of them. */
export const DERIVED_COLORS=['surface-sunken','surface-overlay','surface-control','border-strong','border-subtle','subtle','hover','press','selected','accent-soft','accent-ink','focus','scrim','tooltip-bg','tooltip-text'] as const;
export type RequiredColor=typeof REQUIRED_COLORS[number];
export type ThemeColor=RequiredColor|typeof OPTIONAL_COLORS[number]|typeof DERIVED_COLORS[number];
export type ThemeVariant={[K in RequiredColor]:string}&{[K in Exclude<ThemeColor,RequiredColor>]?:string};

export interface Theme {
 /** Unique, lowercase: `graphite`, or `<plugin-id>/<name>` for a plugin's theme (`acme.themes/dune`). */
 id:string;
 name:string;
 /** One short line for the picker card ("Warm sand"). */
 description?:string;
 light?:ThemeVariant;
 dark?:ThemeVariant;
 /** CSS font-family lists. They apply while the user's own font setting is the default. */
 fonts?:{ui?:string;mono?:string};
 /** The theme's preferred density; the user's density setting wins once changed. */
 density?:Density;
 /** Corner style: the whole radius scale moves together. Default `soft`. */
 corners?:Corners;
 /** A free radius factor (0–2) over the soft scale; wins over `corners`. 0 square, .5 sharp, 1 soft, 1.5 round. */
 radiusFactor?:number;
 /** The 12-step accent and neutral scales per mode (generateTheme fills them). Without them the scale tokens are
  * generated from the variant's accent and background. */
 scales?:ThemeScales;
 /** Colours of the Symbiotes mascot (the jar) for this theme, per mode. Absent parts derive from the theme
  * (symbiotePalette). The picker's preview component draws it; the library never draws the mascot itself. */
 symbiote?:Partial<Record<ThemeMode,Partial<SymbiotePalette>>>;
 /** A picture or animated scene behind the workspace (packages/ui/src/backdrop.ts); the surfaces turn translucent over it.
  * The picker groups themes by it: none is Classic, a picture is Pictures, a scene is Animated. */
 backdrop?:ThemeBackdrop;
}
/** The mascot's parts, the same names the logo component takes. */
export const SYMBIOTE_PARTS=['body','bodyShade','eyes','smile','glass','lid','background'] as const;
export type SymbiotePalette=Record<typeof SYMBIOTE_PARTS[number],string>;
/** Props of a theme picker card's preview: the Appearance page renders the component injected into
 * THEME_PREVIEW_SLOT (one, `single` cardinality) with these, or a plain swatch when none is present. */
export interface ThemePreviewProps {theme:Theme;mode:ThemeMode;tokens:Record<string,string>;colors:Record<ThemeColor,string>;symbiote:SymbiotePalette;selected:boolean}
export const THEME_PREVIEW_SLOT='appearance.themePreview';
/** What a plugin injects into THEME_SLOT: `ctx.slots.inject(THEME_SLOT,{id:'acme-themes',themes:[…]})`. */
export interface ThemeSet {id:string;label?:string;themes:readonly Theme[]}
export const THEME_SLOT='appearance.themes';
/** The slot contribution for a theme set: `ctx.slots.inject(THEME_SLOT,themeSetContribution({id,label,themes}))`.
 * A data contribution renders nothing; the Appearance page reads `themes` and `label`. */
export function themeSetContribution(set:ThemeSet):ThemeSet&{component:()=>null}{return {...set,component:()=>null};}

/** Status colours for a variant that does not give its own. */
export const STATUS_DEFAULTS:Record<ThemeMode,Record<'success'|'warning'|'danger'|'info',string>>={
 dark:{success:'#3fb98a',warning:'#e3a74f',danger:'#e5606e',info:'#5aa9e6'},
 light:{success:'#1f9a6c',warning:'#b87412',danger:'#d23f50',info:'#2f7fc4'},
};
export const DEFAULT_ACCENT='#51c9c2';

/** A jar for a built-in theme: lit and dark body, eyes, smile, glass and lid, the same in both modes. */
const jar=(body:string,bodyShade:string,eyes:string,smile:string,glass:string,lid:string):Theme['symbiote']=>{const parts={body,bodyShade,eyes,smile,glass,lid};return {dark:parts,light:parts};};
const variant=(bg:string,surface:string,raised:string,text:string,muted:string,border:string,accent=DEFAULT_ACCENT):ThemeVariant=>({bg,surface,'surface-raised':raised,text,muted,border,accent});
/** The built-in themes, registered by symbiotes.styling through the same slot as any plugin's. */
export const BUILTIN_THEMES:readonly Theme[]=[
 {id:'graphite',name:'Graphite',description:'Neutral',dark:variant('#101217','#1b1f27','#262b35','#e8ecf1','#a4acb9','#363d4a'),light:variant('#f6f7f9','#ffffff','#eceff3','#1a202b','#566071','#d2d8e0'),symbiote:jar('#245599','#112d57','#fffbee','#fffbee','#777779','#838489')},
 {id:'ocean',name:'Ocean',description:'Cool blue',dark:variant('#0d171e','#13232e','#1c303d','#e2eef5','#9bb5c4','#294352','#5aaee8'),light:variant('#f0f6fa','#ffffff','#e1eef5','#142b3a','#4b6779','#c3d5e1','#2272ae'),symbiote:jar('#1b7f8c','#0b3a44','#f2fffd','#eafffb','#6f8489','#7d939a')},
 {id:'forest',name:'Forest',description:'Calm green',dark:variant('#101914','#19251d','#25352b','#e4eee5','#a4b9a7','#33473a','#62c98c'),light:variant('#f3f7f2','#ffffff','#e7f0e4','#1d3322','#53695a','#c8dac4','#257a48'),symbiote:jar('#238a4e','#0f432a','#f4ffd6','#e9fbc4','#68806f','#5f7a68')},
 {id:'rose',name:'Rose',description:'Warm pink',dark:variant('#1b131a','#281d25','#362932','#f1e5ed','#c4a9b9','#4a3743','#f07aae'),light:variant('#fbf4f7','#ffffff','#f5e8ee','#37202d','#7a5a6b','#e2c8d4','#b8326f'),symbiote:jar('#d44a8c','#6e1f49','#ffffff','#fff0f6','#8a7482','#c7a3b6')},
];

export const RADIUS_STEPS=['xs','sm','md','lg','xl','2xl'] as const;
/** Radius scale (px) per corner style; `md` is a control, `lg` a popover or small card, `xl` a card, `2xl` a dialog. */
export const CORNERS:Record<Corners,Record<typeof RADIUS_STEPS[number],number>>={
 square:{xs:0,sm:0,md:0,lg:0,xl:0,'2xl':0},
 sharp:{xs:2,sm:3,md:4,lg:6,xl:8,'2xl':10},
 soft:{xs:4,sm:6,md:8,lg:12,xl:16,'2xl':20},
 round:{xs:6,sm:9,md:12,lg:16,xl:22,'2xl':28},
};
/** The soft scale; a radius factor multiplies it (pills stay `radius-full`). */
export const RADIUS_BASE=CORNERS.soft;
/** The radius scale for a factor: 0 square, 0.5 sharp, 1 soft, 1.5 round (named styles keep their hand-set tables). */
export function radiusScale(factor:number):Record<typeof RADIUS_STEPS[number],number>{
 const f=Math.max(0,Math.min(2,Number.isFinite(factor)?factor:1));
 return Object.fromEntries(RADIUS_STEPS.map(step=>[step,Math.round(RADIUS_BASE[step]*f)])) as Record<typeof RADIUS_STEPS[number],number>;
}
/** The radius scale a theme sets. */
export const themeRadius=(theme:Pick<Theme,'corners'|'radiusFactor'>)=>theme.radiusFactor!==undefined?radiusScale(theme.radiusFactor):CORNERS[theme.corners??'soft'];
/** Control heights, list row height and card padding (px) per density. `touch` is the compact-layout minimum and never shrinks. */
export const DENSITY:Record<Density,{xs:number;sm:number;md:number;lg:number;space:number;row:number;pad:number}>={
 comfortable:{xs:24,sm:28,md:32,lg:36,space:16,row:36,pad:16},
 compact:{xs:22,sm:26,md:28,lg:32,space:10,row:28,pad:12},
};
export const TOUCH_TARGET=44;
const RADIUS_TOKEN:Record<typeof RADIUS_STEPS[number],string>={xs:'radius-xs',sm:'radius-sm',md:'radius',lg:'radius-lg',xl:'radius-xl','2xl':'radius-2xl'};

/** The variant a theme shows in `mode`; a single-appearance theme shows its only variant in both. */
export function themeVariant(theme:Theme,mode:ThemeMode):{mode:ThemeMode;colors:ThemeVariant}{
 const own=theme[mode];if(own)return {mode,colors:own};
 const other:ThemeMode=mode==='dark'?'light':'dark',colors=theme[other];
 if(!colors)throw new Error(`Theme ${theme.id} has no colours`);
 return {mode:other,colors};
}
/** Hex luminance > .3 is a light accent: dark text on it. Matches symbiotes.styling's rule. */
const lightAccent=(hex:string)=>{const c=hex.replace('#','');const [r,g,b]=[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b>.3;};

/** Every colour a variant resolves to, as hex, the way the stylesheet derives them. Used by the contrast check and by
 * previews; the live app derives the same values in CSS (styles.ts tokenSheet). */
export function resolveColors(theme:Theme,mode:ThemeMode):Record<ThemeColor,string>{
 const {mode:shown,colors}=themeVariant(theme,mode),c={...STATUS_DEFAULTS[shown],...colors} as Record<string,string>;
 const accentInk=c['accent-ink']??(shown==='light'?mixHex(c.accent,48,'#04201f'):c.accent);
 return {
  ...c,
  'accent-text':c['accent-text']??(lightAccent(c.accent)?'#0b1c1c':'#ffffff'),
  'surface-sunken':c['surface-sunken']??mixHex(c.bg,shown==='dark'?82:96,shown==='dark'?'#000000':'#5a6478'),
  'surface-overlay':c['surface-overlay']??c.surface,
  'surface-control':c['surface-control']??(shown==='dark'?c['surface-raised']:c.surface),
  'border-strong':c['border-strong']??mixHex(c.text,14,c.border),
  'border-subtle':c['border-subtle']??mixHex(c.border,60,c.surface),
  subtle:c.subtle??c.muted,
  hover:c.hover??mixHex(c.text,shown==='dark'?6:7,c.surface),
  press:c.press??mixHex(c.text,10,c.surface),
  'accent-soft':c['accent-soft']??mixHex(c.accent,shown==='dark'?14:20,c.surface),
  selected:c.selected??c['accent-soft']??mixHex(c.accent,shown==='dark'?14:20,c.surface),
  'accent-ink':accentInk,
  focus:c.focus??accentInk,
  scrim:c.scrim??(shown==='dark'?'#04060a9e':'#0f142070'),
  'tooltip-bg':c['tooltip-bg']??(shown==='dark'?mixHex(c.text,8,c['surface-raised']):'#1b1f27'),
  'tooltip-text':c['tooltip-text']??(shown==='dark'?c.text:'#f5f6f8'),
 } as Record<ThemeColor,string>;
}

/** The mascot palette for a theme and mode: the theme's own parts, the rest derived from its accent and surfaces. */
export function symbiotePalette(theme:Theme,mode:ThemeMode):SymbiotePalette{
 const c=resolveColors(theme,mode),shown=themeVariant(theme,mode).mode,own=theme.symbiote?.[shown]??theme.symbiote?.[mode]??{};
 return {
  body:own.body??c.accent,
  bodyShade:own.bodyShade??mixHex(own.body??c.accent,45,'#000000'),
  eyes:own.eyes??c['accent-text'],
  smile:own.smile??c['accent-text'],
  glass:own.glass??mixHex(c.text,shown==='dark'?16:10,c.surface),
  lid:own.lid??c['border-strong'],
  background:own.background??c['surface-raised'],
 };
}

/** The full `--symbiotes-*` token map a theme sets on a scope: colours, radius scale, density and fonts. */
export function themeTokens(theme:Theme,mode:ThemeMode,{density,fonts=true}:{density?:Density;fonts?:boolean}={}):Record<string,string>{
 const {mode:shown,colors}=themeVariant(theme,mode),out:Record<string,string>={};
 const c={...STATUS_DEFAULTS[shown],...colors} as Record<string,string>;
 if(!c['accent-text'])c['accent-text']=lightAccent(c.accent)?'#0b1c1c':'#ffffff';
 for(const [key,value] of Object.entries(c))out[`--symbiotes-${key}`]=value;
 const corners=themeRadius(theme);
 for(const step of RADIUS_STEPS)out[`--symbiotes-${RADIUS_TOKEN[step]}`]=`${corners[step]}px`;
 const d=DENSITY[density??theme.density??'comfortable'];
 out['--symbiotes-control-h-xs']=`${d.xs}px`;out['--symbiotes-control-h-sm']=`${d.sm}px`;out['--symbiotes-control-h-md']=`${d.md}px`;out['--symbiotes-control-h-lg']=`${d.lg}px`;out['--symbiotes-space']=`${d.space}px`;
 out['--symbiotes-row-h']=`${d.row}px`;out['--symbiotes-card-pad']=`${d.pad}px`;
 Object.assign(out,scaleTokens(theme,shown));
 if(fonts&&theme.fonts?.ui)out['--symbiotes-ui-font']=theme.fonts.ui;
 if(fonts&&theme.fonts?.mono)out['--symbiotes-mono-font']=theme.fonts.mono;
 return out;
}

/** `--symbiotes-accent-1…12` and `--symbiotes-neutral-1…12` for a theme and mode: its own scales when it has them,
 * else generated from the variant's accent and background (so hand-tuned themes offer the steps too). */
export function scaleTokens(theme:Theme,mode:ThemeMode,accentOverride?:string):Record<string,string>{
 const {mode:shown,colors}=themeVariant(theme,mode),own=accentOverride?undefined:theme.scales?.[shown];
 const scales=own??variantScales(accentOverride?{...colors,accent:accentOverride}:colors,shown),out:Record<string,string>={};
 scales.accent.forEach((value,index)=>{out[`--symbiotes-accent-${index+1}`]=value;});
 scales.neutral.forEach((value,index)=>{out[`--symbiotes-neutral-${index+1}`]=value;});
 return out;
}

export interface ContrastFailure {theme:string;mode:ThemeMode;foreground:string;background:string;ratio:number;minimum:number}
/** The pairs every theme must pass, per variant: WCAG AA 4.5:1 for text, 3:1 for UI parts and focus indicators. */
export const CONTRAST_PAIRS:readonly (readonly [foreground:ThemeColor,background:ThemeColor,minimum:number])[]=[
 ['text','bg',4.5],['text','surface',4.5],['text','surface-raised',4.5],['text','surface-control',4.5],['text','surface-sunken',4.5],['text','hover',4.5],['text','selected',4.5],
 ['muted','bg',4.5],['muted','surface',4.5],['muted','surface-raised',4.5],
 ['accent-text','accent',4.5],['accent-ink','surface',4.5],['accent-ink','accent-soft',4.5],['accent-ink','bg',4.5],
 ['tooltip-text','tooltip-bg',4.5],
 // The accent itself is a fill (a primary button carries its own label); indicators and focus use accent-ink.
 ['focus','bg',3],['focus','surface',3],
 ['success','surface',3],['warning','surface',3],['danger','surface',3],['info','surface',3],
];
/** Every pair below its minimum, for each variant the theme has. An empty list means the theme passes. */
export function checkThemeContrast(theme:Theme):ContrastFailure[]{
 const failures:ContrastFailure[]=[];
 for(const mode of ['dark','light'] as ThemeMode[]){
  if(!theme[mode])continue;
  const c=resolveColors(theme,mode);
  const pairs=[...CONTRAST_PAIRS];
  if(c['titlebar-color']&&c['titlebar-text'])pairs.push(['titlebar-text','titlebar-color',4.5]);
  for(const [fg,bg,minimum] of pairs){const ratio=contrastRatio(c[fg],c[bg]);if(ratio+1e-9<minimum)failures.push({theme:theme.id,mode,foreground:fg,background:bg,ratio:Math.round(ratio*100)/100,minimum});}
  // The categorical data palette is a graphic: 3:1 on the surface.
  dataColors(c.text,themeVariant(theme,mode).mode).forEach((color,index)=>{const ratio=contrastRatio(color,c.surface);if(ratio+1e-9<3)failures.push({theme:theme.id,mode,foreground:`data-${index+1}`,background:'surface',ratio:Math.round(ratio*100)/100,minimum:3});});
 }
 return failures;
}
/** Structural check of a contributed theme: id, name, at least one variant with every required hex colour. */
export function validateTheme(theme:unknown):string[]{
 const t=theme as Partial<Theme>|null,problems:string[]=[];
 if(!t||typeof t!=='object')return ['not an object'];
 if(typeof t.id!=='string'||!(BUILTIN_THEMES.some(b=>b.id===t.id)||/^[a-z\d][a-z\d.-]{0,80}\/[a-z\d-]{1,40}$/.test(t.id)))problems.push('id must be <plugin-id>/<name>: lowercase letters, digits, dots and dashes');
 if(typeof t.name!=='string'||!t.name.trim())problems.push('name is required');
 if(!t.light&&!t.dark)problems.push('needs a light or a dark variant');
 for(const mode of ['light','dark'] as const){const v=t[mode] as Record<string,unknown>|undefined;if(!v)continue;
  for(const key of REQUIRED_COLORS)if(typeof v[key]!=='string'||!/^#[\da-f]{6}$/i.test(v[key] as string))problems.push(`${mode}.${key} must be #rrggbb`);
  for(const [key,value] of Object.entries(v))if(![...REQUIRED_COLORS,...OPTIONAL_COLORS,...DERIVED_COLORS].includes(key as never))problems.push(`${mode}.${key} is not a theme colour`);else if(typeof value!=='string'||!/^#[\da-f]{6}([\da-f]{2})?$/i.test(value))problems.push(`${mode}.${key} must be a hex colour`);
 }
 if(t.corners!==undefined&&!(t.corners in CORNERS))problems.push('corners must be square, sharp, soft or round');
 if(t.radiusFactor!==undefined&&(typeof t.radiusFactor!=='number'||!(t.radiusFactor>=0&&t.radiusFactor<=2)))problems.push('radiusFactor must be a number from 0 to 2');
 if(t.scales!==undefined){if(!t.scales||typeof t.scales!=='object')problems.push('scales must be {light?,dark?}');else for(const [mode,set] of Object.entries(t.scales)){
  if(mode!=='light'&&mode!=='dark'){problems.push(`scales.${mode} is not a mode`);continue;}
  for(const kind of ['accent','neutral'] as const){const steps=(set as Record<string,unknown>|undefined)?.[kind];if(!Array.isArray(steps)||steps.length!==12||steps.some(v=>typeof v!=='string'||!/^#[\da-f]{6}$/i.test(v)))problems.push(`scales.${mode}.${kind} must be 12 #rrggbb steps`);}
 }}
 if(t.density!==undefined&&!(t.density in DENSITY))problems.push('density must be comfortable or compact');
 if(t.symbiote!==undefined){if(!t.symbiote||typeof t.symbiote!=='object')problems.push('symbiote must be {light?,dark?}');else for(const [mode,parts] of Object.entries(t.symbiote)){
  if(mode!=='light'&&mode!=='dark'){problems.push(`symbiote.${mode} is not a mode`);continue;}
  for(const [part,value] of Object.entries(parts??{}))if(!SYMBIOTE_PARTS.includes(part as never))problems.push(`symbiote.${mode}.${part} is not a part`);else if(typeof value!=='string'||!/^#[\da-f]{6}([\da-f]{2})?$/i.test(value))problems.push(`symbiote.${mode}.${part} must be a hex colour`);
 }}
 if(t.backdrop!==undefined)problems.push(...validateBackdrop(t.backdrop));
 if(t.fonts!==undefined)for(const key of ['ui','mono'] as const){const f=t.fonts?.[key];if(f!==undefined&&(typeof f!=='string'||!f.length||f.length>179||/[;{}<>]/.test(f)))problems.push(`fonts.${key} must be a CSS font-family list`);}
 return problems;
}
