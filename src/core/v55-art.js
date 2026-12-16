// Reusable metric-to-screen scale model; perspective is authored 2D, not 3D.
import {samplePerformance} from './v5-character.js';
import {idlePerformance} from './v51-cinematic.js';
import {sideTaxi54,forest54,station54,wetRoad54} from './v54-staging.js';
export const DIMENSIONS=Object.freeze({adult:1.75,child:1.33,sedanLength:4.55,sedanWidth:1.80,sedanHeight:1.46,wheelDiameter:.64,doorHeight:1.03,chairSeat:.45,table:.74,bed:.52,roomDoor:2.03,ceiling:2.65});
export function projectedSize(name,unitsPerMeter,depth=1){if(!(name in DIMENSIONS)||!Number.isFinite(unitsPerMeter)||unitsPerMeter<=0||!Number.isFinite(depth)||depth<=0)throw Error('Invalid projection');return DIMENSIONS[name]*unitsPerMeter*depth;}
const ppm=520/DIMENSIONS.adult;
export const SCALE=Object.freeze({outside:projectedSize('adult',ppm),inside:projectedSize('adult',ppm,870/520),double:projectedSize('adult',ppm,450/520),doorFloor:1050,driverFloor:1110,roof:675,ground:1050});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
export function acting55(t,keys,{seed=7,locked=false}={}){
 const p=idlePerformance(samplePerformance(t,keys,{blinkSeed:seed}),t,{seed,strength:locked?.35:.85,locked});const v=p.v.slice();
 // Continuous emotional geometry. Keep the pale noseless face and avoid bulging eyes.
 const f=smooth((v[4]-2)/7)*smooth((v[1]-12)/10);v[0]=clamp(v[0]-.8*f,12,18);v[1]=clamp(v[1]-2*f,0,23);v[2]=clamp(v[2]+1.8*f,7.5,12);v[4]=clamp(v[4],-10,9);v[6]=clamp(v[6],-4,5);v[7]=clamp(v[7],7,20);v[8]=clamp(v[8],-16,7);v[9]=clamp(v[9],-6,27);v[14]+=.014*f*Math.sin(t*4);v[15]+=f*.009*Math.sin(t*2.3);v[18]+=f*(1.5+.7*Math.sin(t*3));return {...p,v};
}
const line=(c,pts,color,w=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()};
const rr=(c,x,y,w,h,r,f,s)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=2;c.stroke()}};
const oval=(c,x,y,a,b,f)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=f;c.fill()};
const grad=(c,x,y,X,Y,a,b)=>{let g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
export function wheelPose(cx,cy,r,t){const a=.12*Math.sin(t*1.8)+.035*Math.sin(t*4.1),angle=.37;const point=k=>{const q=k===1?-angle:Math.PI+angle;return [cx+r*Math.cos(q+a),cy+r*Math.sin(q+a)]};return {cx,cy,r,a,left:point(-1),right:point(1)};}
export {drawWheel} from './v53-cinematic.js';
export function seatTrim(c,x,y,w,h){rr(c,x,y,w,h,23,grad(c,x,y,x+w,y+h,'#45545e','#25343f'),'#758690');rr(c,x+12,y+12,w-24,h-24,18,grad(c,x,y,x+w,y+h,'#394b58','#2a3945'),'#526773');for(let i=0;i<5;i++)line(c,[[x+25,y+34+i*(h-65)/5],[x+w-25,y+34+i*(h-65)/5]],'#76879236',1.6);}
export function rearTrim(c){for(const x of [70,275,480]){seatTrim(c,x,655,170,265);line(c,[[x+142,645],[x+50,937]],'#16232b',15);line(c,[[x+142,645],[x+50,937]],'#61717d',2);rr(c,x+34,922,30,28,5,'#7b8388','#202c35');}for(let i=0;i<3;i++)line(c,[[80,962+i*35],[640,962+i*35]],'#75869040',2);}
export function cabinTrim(c){seatTrim(c,122,485,282,424);line(c,[[405,516],[365,895]],'#1a2832',12);line(c,[[405,516],[365,895]],'#71828b',2);}
// Seatbelt is drawn on the torso after the actor, before the wheel; camera/scale remain separate.
export function driverBelt(c,x,y){line(c,[[x+77,y-96],[x-32,y+56]],'#202a33',12);line(c,[[x+77,y-96],[x-32,y+56]],'#71838e',2);}
export function taxiFront55(c,{x=360,y=1060,scale=1,travel=0,headlights=true,t=0}={}){c.save();c.translate(x,y);c.scale(scale,scale);oval(c,0,-3,190,23,'#10191cb0');if(headlights){for(let k of [-1,1]){c.beginPath();c.moveTo(k*125-30,-75);c.lineTo(k*125+30,-75);c.lineTo(k*125+104,150);c.lineTo(k*125-104,150);c.closePath();c.fillStyle=grad(c,0,-75,0,150,'#f5deb350','#f5deb300');c.fill();}}
 for(const k of [-1,1]){rr(c,k*137-25,-94,50,96,15,'#11191e','#435460');for(let j=0;j<4;j++){let yy=-88+((j*19+travel*.4)%76+76)%76;line(c,[[k*137-17,yy],[k*137+17,yy]],'#53616c',2)}}
 c.beginPath();c.moveTo(-168,-66);c.quadraticCurveTo(-188,-109,-176,-152);c.quadraticCurveTo(-165,-180,-132,-187);c.quadraticCurveTo(-110,-232,-78,-242);c.quadraticCurveTo(0,-259,78,-242);c.quadraticCurveTo(110,-232,132,-187);c.quadraticCurveTo(166,-180,177,-153);c.quadraticCurveTo(189,-110,168,-66);c.quadraticCurveTo(0,-48,-168,-66);c.closePath();c.fillStyle=grad(c,0,-250,0,-60,'#879eaa','#344a59');c.fill();c.strokeStyle='#142630';c.lineWidth=4;c.stroke();
 c.beginPath();c.moveTo(-117,-187);c.quadraticCurveTo(-96,-228,-71,-230);c.quadraticCurveTo(0,-244,71,-230);c.quadraticCurveTo(97,-228,117,-187);c.closePath();c.fillStyle=grad(c,0,-237,0,-187,'#172b3b','#546d7c');c.fill();c.strokeStyle='#a0b2bb';c.lineWidth=3;c.stroke();line(c,[[-5,-236],[-5,-187]],'#8397a0',2);line(c,[[-99,-194],[-35,-225]],'#c0d5df39',5);
 for(const k of [-1,1]){rr(c,k*137-18,-193,36,19,8,'#526c79','#192c39');line(c,[[k*122,-184],[k*70,-151]],'#adc0c85c',2);rr(c,k*114-40,-143,80,29,11,headlights?'#f8e5b3':'#647981','#182630');if(headlights)oval(c,k*114,-128,29,8,'#fff6d8');}rr(c,-72,-131,144,37,10,'#16262f','#748b96');for(let j=0;j<4;j++)line(c,[[-60,-124+j*7],[60,-124+j*7]],'#536d7a',2);rr(c,-39,-88,78,21,4,'#c8c5aa','#23313b');c.fillStyle='#26303a';c.font='bold 12px Arial';c.textAlign='center';c.fillText('TAXI 13',0,-73);rr(c,-43,-261,86,21,6,'#c2a76c','#23343d');c.font='bold 15px Arial';c.fillText('TAXI',0,-245);c.restore();}
export function sideTaxi55(c,t,open){const g=sideTaxi54(c,t,open); // reuse verified hinge and contact geometry
 line(c,[[205,902],[300,894],[400,884]],'#b0c1c660',2);line(c,[[356,1009],[409,1009]],'#182b37',5);rr(c,365,798,40,17,7,'#526e7b','#203542');rr(c,220,855,60,13,5,'#d2c399','#52616b');return g;}
export function station55(c,t){station54(c,t);for(let k=0;k<5;k++){const x=165+84*k;line(c,[[x,468],[x,489]],'#b9c2be70',3);}for(const x of [182,312,442]){rr(c,x,487,78,112,4,grad(c,x,487,x,599,'#53616b','#263b48'),'#7c909a');line(c,[[x+10,584],[x+60,505]],'#c4d1d52a',5);}rr(c,263,390,192,39,6,'#243944','#799299');c.font='bold 21px Arial';c.fillStyle='#d8e2d8';c.textAlign='center';c.fillText('SERVICE',359,417);}
export {forest54 as forest55,wetRoad54 as wetRoad55};
