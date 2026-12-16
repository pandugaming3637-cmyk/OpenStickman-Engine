import {acting72} from './v72-acting.js';
import {sampleMotion,samplePosture} from './v5-motion.js';
import {handShape73} from './v73-hands.js';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));export const ease73=u=>{u=clamp(u);return u*u*(3-2*u)};
const lerp=(a,b,u)=>a+(b-a)*u;
// Layered, time-seekable performance. No random state; all curves reproduce at any frame.
export function acting73(t,keys,{duration=4,stress=.7,hit=-10,guard=0,moving=false,look,hand='relaxed',otherHand='relaxed',gesture='idle'}={}){
 const p=acting72(t,keys,{duration,stress,hit,guard,moving}),v=p.v.slice(),u=clamp(t/duration),d=t-hit;
 const shock=d<0?0:(1-Math.exp(-d*35))*Math.exp(-d*4.2);
 const breathe=Math.sin(t*(2.2+stress*1.2));v[14]=clamp(v[14]+.018*breathe+.045*shock,-.16,.16);v[15]=clamp(v[15]-.13*shock,-.22,.16);v[18]+=2*breathe+7*shock;
 const g=clamp(guard*(.45+.55*Math.sin(Math.PI*u)**2)+shock*.75),l=ease73(u/.2)*(1-ease73((u-.82)/.18));
 let arms=[[-.12,-.25],[.13,.26]];if(gesture==='guard')arms=[[-.26-.22*g,-.35+3.12*g],[.24+.23*g,.32-3.04*g]];
 if(gesture==='point')arms=[[-.12,-.22],[.20+1.0*l,.25+1.22*l]];
 if(gesture==='hesitate')arms=[[-.14,-.26],[.24+.39*l,.25+1.85*l]];
 if(gesture==='recoil')arms=[[-.15-.35*g,-.3+2.9*g],[.18+.37*g,.30-2.8*g]];
 const shape=typeof hand==='string'?handShape73(hand):hand,other=typeof otherHand==='string'?handShape73(otherHand):otherHand;
 return {...p,v,gaze:look??p.gaze,armPose:moving?undefined:arms,shoulderOffset:[[-3*g,-6*g+breathe],[4*g,-8*g-breathe]],wristOffsets:[-.12*g,.14*g],handShapes:[other,shape],handFaces:gesture==='guard'||gesture==='recoil'?['palm','palm']:gesture==='point'?['back','back']:gesture==='hesitate'?['back','palm']:['back','back'],profileTilt:true};
}
// Preserve V5 foot trajectory; scale shoulder and elbow swing by acceleration envelope.
export function locomotion73(plan,t){const m=sampleMotion(plan,t),run=plan.mode==='run',en=m.arm,k=m.swing;
 return {...m,lean:en*(run?.26:.06),leanLimit:run?.29:.10,armAngles:[k*en*(run?1.03:.63),-k*en*(run?1.03:.63)],armBend:lerp(.23,run?1.42:.40,en),shoulderSway:k*en*(run?8:4)};}
export function crouch73(x,t,duration=4){const u=clamp(t/duration),q=ease73((u-.1)/.25)*(1-ease73((u-.68)/.24));return samplePosture({x,view:'side',mode:'crouch',from:0,to:92,t:q,duration:1});}
// Vertical jump with ballistic flight and planted preparation/landing. Ground y is kept separate for shadow.
export function jump73(t,{x=360,y=1010,height=105}={}){const a=.90,b=1.62,u=clamp((t-a)/(b-a));const air=t>a&&t<b;let q=t<a?ease73((t-.30)/.48)*(1-ease73((t-.76)/.14)):t>b?ease73((t-b)/.12)*(1-ease73((t-b-.15)/.42)):0;
 const m=samplePosture({x,view:'side',mode:'crouch',from:0,to:72,t:q,duration:1});return {...m,y:y-4*height*u*(1-u),groundY:y,flight:air,feet:m.feet.map(f=>({...f,planted:!air})),mode:'jump',lean:.07*q};}
// Reach, grip, carry and place back. Target and loose prop share the same coordinates.
export function transfer73(t,{rest=[425,705],carry=[410,675]}={}){const rise=ease73((t-.45)/.65),carryU=ease73((t-1.10)/.65)*(1-ease73((t-2.4)/.65)),release=1-ease73((t-3.05)/.60),blend=rise*release;
 const target=rest.map((n,i)=>lerp(n,carry[i],carryU));const held=t>=1.1&&t<=3.05;return {target,blend,held,shape:handShape73('open','grip',ease73((t-.85)/.25)*(1-ease73((t-3.05)/.35)))};}
