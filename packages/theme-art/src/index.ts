/** Shared code of the single-theme plugins (`plugins/symbiotes.theme-<slug>`): the art contract, the seeded generator, the
 * WebGL full-screen-triangle scene helper and the theme-set contribution. Each theme plugin bundles this module; no plugin
 * imports another plugin. Art modules are pure: no DOM at import time, no Math.random (use `rng(seed)`), no network, no
 * third-party code. The app owns the animation loop, sizing, pausing and the reduced-motion fallback; art only draws. A
 * scene's `render(t)` is a pure function of t and costs under 0.5 ms of main-thread time at 1440×900 CSS px. */
import type {Theme} from '../../ui/src/theme';
import {THEME_SLOT,themeSetContribution} from '../../ui/src/theme';
import type {SceneRenderer} from '../../ui/src/backdrop';
import type {UiPluginContext} from '../../client/src/api';

export type {PictureArt,SceneArt,SceneRenderer,BackdropArt} from '../../ui/src/backdrop';

export interface ArtPalette {readonly mode:'dark'|'light';readonly colors:Readonly<Record<'bg'|'surface'|'surface-raised'|'text'|'muted'|'border'|'accent',string>>;readonly symbiote:Readonly<Record<'body'|'bodyShade'|'eyes'|'smile'|'glass'|'lid',string>>}
export interface ArtModule {art:import('../../ui/src/backdrop').BackdropArt;palette:ArtPalette}

/** A theme made of one art module and the palette and jar made for it. `id` is `<plugin-id>/<name>`. */
export function artTheme({art,palette}:ArtModule,id:string,name:string,description:string,veil?:number):Theme{
 return {id,name,description,[palette.mode]:{...palette.colors},symbiote:{[palette.mode]:{...palette.symbiote}},backdrop:{art,...(veil?{veil}:{})}};
}

/** Contributes themes to Settings → Appearance (symbiotes.styling reads THEME_SLOT). Disabling the plugin takes them away;
 * a saved choice of one paints Graphite until the plugin is back. */
export function contributeThemes(ctx:UiPluginContext,label:string,themes:readonly Theme[]){
 ctx.slots.inject(THEME_SLOT,themeSetContribution({id:ctx.id,label,themes}));
}

/** Mulberry32: a small seeded PRNG so art is deterministic. */
export function rng(seed:number):()=>number{
 let a=seed>>>0;
 return ()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}

/** Draw a full-screen triangle. Each scene supplies its fragment shader and owns one program per canvas. */
export function createWebGLScene(canvas:HTMLCanvasElement,fragment:string):SceneRenderer|null{
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
 if(!gl)return null;
 const program=gl.createProgram();
 if(!program)return null;

 const attach=(stage:number,source:string)=>{
  const shader=gl.createShader(stage);
  if(!shader)return;
  gl.shaderSource(shader,source);
  gl.compileShader(shader);
  gl.attachShader(program,shader);
  gl.deleteShader(shader);
 };
 attach(gl.VERTEX_SHADER,`#version 300 es
 void main(){
  gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
 }`);
 attach(gl.FRAGMENT_SHADER,fragment);
 gl.linkProgram(program);

 const dispose=()=>{
  gl.deleteProgram(program);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
 };
 // A missing or uncompiled shader also fails the link. Returning null selects the poster.
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
  dispose();
  return null;
 }

 gl.useProgram(program);
 const size=gl.getUniformLocation(program,'size');
 const time=gl.getUniformLocation(program,'time');
 return {
  resize(w,h){
   gl.viewport(0,0,w,h);
   gl.uniform2f(size,w,h);
  },
  render(t){
   gl.uniform1f(time,t);
   gl.drawArrays(gl.TRIANGLES,0,3);
  },
  dispose,
 };
}
