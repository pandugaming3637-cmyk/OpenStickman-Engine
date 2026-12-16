// V7.2 opt-in 2D acting: continuous expression and arm curves, anchored locomotion.
import {samplePerformance} from './v5-character.js';
import {sampleMotion} from './v5-motion.js';
import {ease58} from './v58-horror.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,u)=>a+(b-a)*u;
// Eye width/aperture/pupil, lid slope, brows, and mouth geometry. Fear has raised outer brows and exposed sclera; sadness has low lids and a downturned closed mouth.
const faces={worried:[15,14,10,-2,5,-1,1,12,-4,-1,0],dread:[17,18,8,-1,5,5,5,15,-5,3,0],scared:[18,21,7,0,7,6,7,17,-7,5,0],terrified:[19,24,6,0,8,8,9,18,-12,15,0],shocked:[18,24,7,0,4,7,8,13,-10,17,0],startled:[18,23,7,0,4,7,8,13,-9,12,0],sad:[15,9,10,-4,8,-4,0,12,-5,-4,0],angry:[17,10,10,8,-9,2,-2,15,-4,1,0],'panic-scream':[19,25,6,0,8,8,10,20,-16,30,0]};
function frame(key){const p=samplePerformance(0,[key],{blinks:[]}),v=p.v.slice();if(faces[key.mood]){v.splice(0,11,...faces[key.mood]);if(['scared','dread','terrified'].includes(key.mood))v[11]=.30;}return v;}
export function gesture72(t,d,{guard=0,hit=-10,moving=false}={}){
 const u=clamp(t/Math.max(d,.01)),g=clamp(guard),shock=t>=hit?Math.exp(-(t-hit)*3.2)*(1-Math.exp(-(t-hit)*25)):0;
 // Separate phases: protective near hand, scan, lowered hands, then renewed defense.
 const lift=clamp(g*(.32+.68*(1-ease58((u-.20)/.25)+ease58((u-.69)/.23)))+shock*.50);
 const far=clamp(lift*(.42+.16*Math.sin(t*2.6)),0,1);
 return {armPose:moving?undefined:[[-.12-.38*far,-.18-.74*far],[.14+.27*lift,-.12-2.75*lift]],shoulderOffset:[[-4*far,-8*far],[5*lift,-12*lift]],wristOffsets:[-.08*far,.19*lift],openHands:[false,lift>.40],lift};
}
export function acting72(t,keys,{duration=1,stress=.7,hit=-10,guard=0,moving=false}={}){
 const list=keys.length?keys:[{at:0,mood:'neutral'}];let a=list[0],b=a;for(let i=1;i<list.length;i++){if(t<list[i].at){b=list[i];break;}a=b=list[i];}
 const u=a===b?0:ease58((t-b.at+Math.min(b.at-a.at,b.transition??.45))/Math.max(.001,Math.min(b.at-a.at,b.transition??.45)));
 const p=samplePerformance(t,list,{blinkSeed:17}),vb=frame(b),v=frame(a).map((n,i)=>mix(n,vb[i],u));
 const fear=clamp(mix(faces[a.mood]&& !['sad','angry','worried'].includes(a.mood)?1:0,faces[b.mood]&&!['sad','angry','worried'].includes(b.mood)?1:0,u)*stress);
 const dt=t-hit,pulse=dt>=0?Math.exp(-dt*3.8)*(1-Math.exp(-dt*30)):0;
 v[1]=clamp(v[1]+3*pulse,2,26);v[2]=clamp(v[2]-pulse,5,12);v[6]+=2*pulse;v[9]+=4*pulse+.6*fear*Math.sin(t*15);v[10]+=.4*fear*Math.sin(t*12);v[14]=clamp(v[14]+.027*Math.sin(t*2.4)*stress-.045*pulse,-.14,.14);v[15]=clamp(v[15]-.055*pulse,-.15,.15);v[18]+=3*fear*(.5+.5*Math.sin(t*4));
 const g=gesture72(t,duration,{guard,hit,moving});return {...p,v,profileTilt:true,walkLean:moving?.055:0,armPose:g.armPose,shoulderOffset:g.shoulderOffset,wristOffsets:g.wristOffsets,openHands:g.openHands};
}
export function locomotion72(plan,t){const m=sampleMotion(plan,t),run=plan.mode==='run',en=m.arm;return {...m,lean:en*(run?.205:.045),leanLimit:run?.23:.09,armAngles:[m.swing*.74*en,-m.swing*.74*en],armBend:run?1.28:.32,shoulderSway:m.swing*en*(run?6:3)};}
// Hand is withdrawn as the door opens itself; never pretend it is still gripping a moving handle.
export function reach72(t,d){const u=clamp(t/Math.max(.01,d)),blend=ease58((u-.02)/.15)*(1-ease58((u-.30)/.13));return {blend,opening:ease58((u-.32)/.43),shoulderForward:8*blend,wristAngle:0,open:true,grip:false,recoil:ease58((u-.32)/.25)};}
