// Opt-in V7.7 2D stage helpers. No modifications to V7.3.1 character anatomy.
import {ease73} from './v73-acting.js';
const lerp=(a,b,t)=>a+(b-a)*t;
export const clamp77=(x)=>Math.min(1,Math.max(0,x));
export const mix77=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u));
export function layers77(scroll){return {far:scroll*.22,mid:scroll*.57,world:scroll,near:scroll*1.24};}
export function shadow77(x,y,h,lx,ly){const dx=x-lx,dy=Math.max(80,y-ly),length=Math.min(h*.72,Math.abs(dx)*h/dy*.65);return {x,y,dx:Math.sign(dx)*length,dy:Math.min(35,length*.16),length};}
export function door77(t){const blend=ease73((t-.3)/.7)*(1-ease73((t-3.0)/.6)),open=ease73((t-1.1)/1.6);const hinge=540,width=150*Math.cos(open*1.25);return {blend,open,hinge,width,target:[hinge-width+17,750+open*8]};}
export function key77(t){const reach=ease73((t-.25)/.7),lift=ease73((t-1.0)/1.25),turn=ease73((t-2.5)/.65);return {blend:reach,held:t>=.95,target:mix77([403,780],[454,755],lift),angle:turn*Math.PI/2,turn};}
export function pickup77(t){const reach=ease73((t-.3)/.7),lift=ease73((t-1.0)/1),put=ease73((t-2.5)/.75),release=ease73((t-3.25)/.55);return {blend:reach*(1-release),held:t>=1&&t<3.25,target:mix77(mix77([405,780],[385,742],lift),[405,780],put)};}
export function camera77(t){let u=ease73((t-.65)/2.7);return {x:lerp(360,407,u),y:lerp(640,785,u),zoom:lerp(1,1.65,u)};}
export function fog77(t,i){return {x:((i*193+t*(12+i%3*7))%1100)-190,y:900+(i%4)*45,alpha:.04+(i%3)*.018};}
export function sit77(t){return ease73((t-.5)/1.2)*(1-ease73((t-2.55)/1.1));}
