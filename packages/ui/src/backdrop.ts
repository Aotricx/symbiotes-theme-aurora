/** A theme's backdrop: a picture or an animated scene drawn behind the whole workspace, with the workspace's surfaces
 * made translucent over it. The art is pure (no DOM at import time, deterministic); the plugin that applies themes owns
 * the canvas, the frame loop, pausing and the reduced-motion fallback. Pure: no DOM, no React. */
import {contrastRatio,mixHex} from './contrast';

/** A still backdrop: an SVG document drawn behind the workspace. */
export interface PictureArt {
 kind:'picture';
 id:string;
 /** The SVG document (`viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"`). Deterministic; called lazily,
  * once, when the theme is previewed or applied. */
 svg():string;
 /** 4–8 `#rrggbb` colours spanning the picture's lightest and darkest large regions (the contrast test). */
 tones:readonly string[];
}
/** An animated backdrop drawn on a canvas the app owns. */
export interface SceneArt {
 kind:'scene';
 id:string;
 /** Backing-store scale relative to CSS pixels (device pixel ratio ignored); default .5, at most 1. */
 resolution?:number;
 /** Frames per second the scene needs; the app caps it at BACKDROP_MAX_FPS. */
 fps?:number;
 /** The renderer for this canvas (`webgl` preferred, `2d` allowed); null when the context is unavailable. */
 create(canvas:HTMLCanvasElement):SceneRenderer|null;
 /** A still SVG of the scene: picker cards and the fallback when the renderer is unavailable. */
 poster():string;
 tones:readonly string[];
}
export interface SceneRenderer {
 /** The app has set `canvas.width/height` to these backing-store pixels. */
 resize(width:number,height:number):void;
 /** Draw the frame at `t` seconds: a pure function of t. */
 render(t:number):void;
 dispose():void;
}
export type BackdropArt=PictureArt|SceneArt;

export interface ThemeBackdrop {
 art:BackdropArt;
 /** Opacity of the workspace's base over the art, .4–.97 (default BACKDROP_VEIL): the lower, the more art shows.
  * Panels add BACKDROP_PANEL over the base; raised surfaces, menus and dialogs stay opaque. */
 veil?:number;
 /** Blur behind translucent surfaces in px, 0–40 (default BACKDROP_BLUR). */
 blur?:number;
}
export const BACKDROP_VEIL=.78,BACKDROP_PANEL=.72,BACKDROP_BLUR=0,BACKDROP_MAX_FPS=30;
export type BackdropKind='picture'|'scene';
export const backdropKind=(backdrop:ThemeBackdrop|undefined):BackdropKind|undefined=>backdrop?.art.kind;
/** The still SVG for a backdrop (the picture, or the scene's poster). */
export const backdropStill=(art:BackdropArt)=>art.kind==='picture'?art.svg():art.poster();
export const backdropVeil=(backdrop:ThemeBackdrop)=>Math.max(.4,Math.min(.97,backdrop.veil??BACKDROP_VEIL));
export const backdropBlur=(backdrop:ThemeBackdrop)=>Math.max(0,Math.min(40,backdrop.blur??BACKDROP_BLUR));

/** Structural check of a backdrop; [] when it is usable. */
export function validateBackdrop(value:unknown):string[]{
 const b=value as Partial<ThemeBackdrop>|null,problems:string[]=[];
 if(!b||typeof b!=='object')return ['backdrop must be an object'];
 const art=b.art as {kind?:unknown;svg?:unknown;create?:unknown;poster?:unknown;tones?:unknown;resolution?:unknown}|undefined;
 if(!art||typeof art!=='object')return ['backdrop.art is required'];
 if(art.kind!=='picture'&&art.kind!=='scene')problems.push('backdrop.art.kind must be picture or scene');
 if(art.kind==='picture'&&typeof art.svg!=='function')problems.push('backdrop.art.svg must be a function');
 if(art.kind==='scene'&&(typeof art.create!=='function'||typeof art.poster!=='function'))problems.push('backdrop.art needs create() and poster()');
 if(!Array.isArray(art.tones)||!art.tones.length||art.tones.some(t=>typeof t!=='string'||!/^#[\da-f]{6}$/i.test(t)))problems.push('backdrop.art.tones must be #rrggbb colours');
 if(b.veil!==undefined&&!(typeof b.veil==='number'&&b.veil>=.4&&b.veil<=.97))problems.push('backdrop.veil must be .4–.97');
 if(b.blur!==undefined&&!(typeof b.blur==='number'&&b.blur>=0&&b.blur<=40))problems.push('backdrop.blur must be 0–40');
 if(art.kind==='scene'&&art.resolution!==undefined&&!(typeof art.resolution==='number'&&art.resolution>0&&art.resolution<=1))problems.push('backdrop.art.resolution must be in (0, 1]');
 return problems;
}

export interface BackdropContrastFailure {tone:string;surface:string;foreground:string;ratio:number;minimum:number}
/** Text over the translucent workspace: the base at `veil` over each of the art's tones, and a panel (surface at
 * BACKDROP_PANEL) over that base. Every text colour must still read (4.5:1) on both, over every tone. */
export function checkBackdropContrast(colors:Record<string,string>,backdrop:ThemeBackdrop):BackdropContrastFailure[]{
 const veil=Math.round(backdropVeil(backdrop)*100),panel=Math.round(BACKDROP_PANEL*100),failures:BackdropContrastFailure[]=[];
 for(const tone of backdrop.art.tones){
  const base=mixHex(colors.bg,veil,tone),shown={bg:base,surface:mixHex(colors.surface,panel,base)};
  for(const surface of ['bg','surface'] as const)for(const foreground of ['text','muted']){
   const ratio=contrastRatio(colors[foreground],shown[surface]);
   if(ratio+1e-9<4.5)failures.push({tone,surface,foreground,ratio:Math.round(ratio*100)/100,minimum:4.5});
  }
 }
 return failures;
}
