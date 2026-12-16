import {acting73,locomotion73,ease73} from './v73-acting.js';
import {handShape73} from './v73-hands.js';
import {backstepSample} from './v58-horror.js';
const clamp=x=>Math.min(1,Math.max(0,x));
export function pose74(t,d,a,b,{stress=.7,hit=-10,guard=0,moving=false,run=false,gesture='idle',reportHand}={}){
 const u=clamp(t/Math.max(.01,d)),g=gesture==='idle'?'idle':gesture;
 const keys=[{at:0,mood:a},{at:d*.5,mood:b,transition:Math.min(.4,d*.4)}];
 const p=acting73(t,keys,{duration:d,stress,hit,guard,moving,gesture:g,hand:'relaxed',otherHand:'relaxed'});
 const raise=clamp(guard*(.35+.65*Math.sin(Math.PI*u)**2)+ (t>=hit? .8*Math.exp(-(t-hit)*3)*(1-Math.exp(-(t-hit)*25)):0));
 const open=g==='guard'||g==='recoil'||g==='hesitate';
 const hand=run?handShape73('fist'):open?handShape73('relaxed','open',Math.min(1,raise*1.45)):handShape73('relaxed');
 return {...p,handShapes:[run?handShape73('fist'):open?handShape73('relaxed','open',raise):handShape73('relaxed'),hand],reportHand};
}
export function reach74(t,d){const u=clamp(t/Math.max(d,.01));const blend=ease73((u-.02)/.14)*(1-ease73((u-.27)/.08)),opening=ease73((u-.35)/.40),recoil=ease73((u-.35)/.31);return {blend,opening,recoil,shape:handShape73('relaxed','open',blend),fingerAngle:0,handFace:'palm',shoulderForward:9*blend};}
export const gait74=locomotion73;
export function recoil74(plan,t){return {...backstepSample(plan,t),mode:'recoil'};}
