/** The categorical data palette: eight hues for telling series, projects and diagram strokes apart, published as
 * `--symbiotes-data-1` … `--symbiotes-data-8`. Each token is its mode's hue mixed a little towards the theme's text, so
 * it is derived per theme (and per `.sui-theme` scope) like every other computed token. The hues, in this fixed order,
 * pass the dataviz checks (lightness band, chroma, colour-vision separation of neighbours) and reach 3:1 on every
 * built-in theme's surface; `checkThemeContrast` holds every contributed theme to the same 3:1.
 * Order: blue, orange, aqua, yellow, magenta, green, violet, red. Assign in order, never cycle. Pure: no DOM. */
import {mixHex} from './contrast';
import {oklchToHex} from './oklch';

export const DATA_HUES={
 light:['#257de0','#e6651f','#009f80','#be8100','#d66996','#008a17','#6a4ce2','#ec4647'],
 dark:['#338ced','#e76624','#00a888','#c78600','#e24d8b','#0aac23','#9381e9','#eb6263'],
} as const;
export const DATA_COLOR_COUNT=8;
/** How much of the hue survives the mix with the theme's text colour. */
export const DATA_MIX=92;
/** The eight colours as hex for a theme's text colour and mode: what the stylesheet computes. */
export const dataColors=(text:string,mode:'light'|'dark'):string[]=>DATA_HUES[mode].map(hue=>mixHex(hue,DATA_MIX,text));
/** `var(--symbiotes-data-N)` for a zero-based series index; past eight it stays on the last slot ("Other"). */
export const dataColor=(index:number)=>`var(--symbiotes-data-${Math.max(0,Math.min(DATA_COLOR_COUNT-1,Math.trunc(index)||0))+1})`;

/** The project palette: sixteen hues for telling projects apart where more than the eight data hues are in play (the Chats
 * legend and the tile edge, the dashboard's rows), published as `--symbiotes-project-1` … `--symbiotes-project-16` and
 * mixed towards the theme's text like the data hues. Sixteen hues sit 22.5° apart on the OKLCH wheel; the slots are ordered so
 * the first eight are 45° apart and the next eight fill the gaps, a little lighter (dark) or darker (light) so a neighbour
 * is told apart by lightness as well as hue. Assign in order, least used first. Pure: no DOM. */
export const PROJECT_COLOR_COUNT=16;
const PROJECT_ORDER=[0,8,4,12,2,10,6,14,1,9,5,13,3,11,7,15];
const PROJECT_BASE={dark:{l:.74,c:.15,fill:.08},light:{l:.6,c:.16,fill:-.08}} as const;
const projectHues=(mode:'light'|'dark')=>PROJECT_ORDER.map(step=>{const {l,c,fill}=PROJECT_BASE[mode];return oklchToHex({l:l+(step%2?fill:0),c,h:(255+step*22.5)%360});});
export const PROJECT_HUES={light:projectHues('light'),dark:projectHues('dark')} as const;
/** The project colours as hex for a theme's text colour and mode: what the stylesheet computes. */
export const projectColors=(text:string,mode:'light'|'dark'):string[]=>PROJECT_HUES[mode].map(hue=>mixHex(hue,DATA_MIX,text));
/** `var(--symbiotes-project-N, fallback)` for a zero-based slot (wrapped past sixteen): the theme token, with the dark hue where the token is not defined (a web page with no theme). */
export const projectColor=(slot:number)=>{const index=((Math.trunc(slot)||0)%PROJECT_COLOR_COUNT+PROJECT_COLOR_COUNT)%PROJECT_COLOR_COUNT;return `var(--symbiotes-project-${index+1},${PROJECT_HUES.dark[index]})`;};
