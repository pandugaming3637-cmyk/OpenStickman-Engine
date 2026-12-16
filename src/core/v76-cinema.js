// V7.6 deterministic 2D railway staging. No changes to the approved character rig.
import {stage75,train75,text75,RAIL} from './v75-production.js';
import {lightPool,lightShaft} from './v5-lighting.js';
import {ease73} from './v73-acting.js';
export const RAIL76={...RAIL,gateOffset:720,escapeStart:235,escapeEnd:1090,key:[435,820],lock:[487,775]};
const clamp=x=>Math.max(0,Math.min(1,x));
const lerp=(a,b,u)=>a+(b-a)*u;
const n=i=>{let x=Math.sin(i*127.1+73.9)*43758.5453;return x-Math.floor(x)};
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const line=(c,pts,col,w=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke()};
const poly=(c,pts,col)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()};
const grad=(c,x,y,X,Y,a,b)=>{const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
export function boardState76(q){const switchAt=.55;return {destination:q<switchAt?'CENTRAL STATION':q<.88?['A_E_','AL_X','ALEX'][Math.min(2,Math.floor((q-switchAt)*10))]:'ALEX  —  ONE WAY',flash:Math.max(0,1-Math.abs(q-.68)/.17)};}
export function board76(c,q,t){const b=boardState76(q);rect(c,76,247,568,187,'#101920');rect(c,83,254,554,173,'#53636a');rect(c,90,261,540,159,'#101c22');rect(c,96,268,528,39,'#344652');text75(c,'DEPARTURES',360,287,23);text75(c,'03:12    •    PLATFORM 2',360,333,25,'#c9b78e');text75(c,b.destination,360,385,37,'#ffc67b');for(let y=352;y<411;y+=4)rect(c,102,y,516,1,'#06101738');if(b.flash)rect(c,96,348,528,62,`rgba(208,230,240,${b.flash*.24})`);}
export function key76(c,x=435,y=820){c.save();c.translate(x,y);line(c,[[0,-26],[0,-11]],'#9faeb3',3);c.strokeStyle='#e5b86a';c.lineWidth=5;c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.stroke();line(c,[[0,8],[0,34],[12,34],[12,27],[5,27]],'#e5b86a',6);c.restore();}
export function stage76(c,name,{time=0,board=true,boardTime=10,furniture=true}={}){const gate=name==='rail-gate';c.save();c.beginPath();c.rect(0,0,720,1280);c.clip();stage75(c,name,{time,board:false,furniture:false});
 // Roof trusses and receding soffit: purely painted perspective.
 poly(c,[[0,0],[720,0],[720,142],[0,213]],'#101b24');for(let x=-100;x<850;x+=185){line(c,[[x,0],[x+80,176],[x+185,0]],'#3b4e59',9);line(c,[[x+3,0],[x+83,176]],'#61717a',2)}line(c,[[0,206],[720,139]],'#74838a',5);
 for(const [x,y] of [[130,165],[405,140],[650,119]]){rect(c,x-45,y,90,9,'#b7d4d9');lightShaft(c,{x0:x,y0:y+8,x1:x-55,y1:1120,widthTop:85,widthBottom:275,strength:.105,time});}
 if(!gate){
  // Track bed behind the platform edge, rail highlights, distant tunnel ribs.
  rect(c,0,943,720,63,'#111a20');for(let x=-30;x<750;x+=45)poly(c,[[x,954],[x+23,954],[x+53,1004],[x+20,1004]],'#47515a');for(let y of [961,990]){rect(c,0,y,720,7,'#6d7980');rect(c,0,y,720,2,'#aeb7b7');}
  for(let x of [8,695]){rect(c,x,435,24,570,grad(c,x,0,x+24,0,'#4b5e68','#263942'));rect(c,x,435,4,570,'#82939a');}
  if(furniture){for(let x of [37,90,143]){rect(c,x,845,43,54,'#374c57');rect(c,x,845,43,4,'#7b8f96');}rect(c,32,906,158,18,'#566a72');for(let x of [42,174])line(c,[[x,925],[x,1061]],'#586872',8);rect(c,37,482,143,54,'#253843');text75(c,'PLATFORM 2',108,510,17);rect(c,610,700,54,102,'#344850');rect(c,616,711,42,8,'#101920');text75(c,'BIN',636,745,13);}
  if(board)board76(c,boardTime,time);
 }else{
  // Tiled exit wall, emergency key and overhead conduit. Key remains available at ending.
  for(let y=447;y<1030;y+=92)line(c,[[0,y],[400,y]],'#71848c28',2);for(let x=65;x<400;x+=105)line(c,[[x,447],[x,1080]],'#71848c22',2);line(c,[[0,245],[385,245],[385,366]],'#788a92',7);rect(c,405,794,62,82,'#252d31');rect(c,410,800,52,72,'#564c36');key76(c);text75(c,'EXIT KEY',435,885,14,'#f3ca86');lightPool(c,435,835,105,'244,193,104',.14);
 }
 // Wet floor scuffs and reflected practical lights, fixed world texture.
 for(let i=0;i<95;i++){const x=n(i)*720,y=1107+n(i+200)*170;line(c,[[x,y],[x+8+n(i+400)*28,y]],'#a5bfc014',1);}
 for(const x of [130,405,650])poly(c,[[x-7,1102],[x+7,1102],[x+53,1278],[x-66,1278]],grad(c,x,1102,x,1278,'#b1e0ed18','#b1e0ed03'));
 c.restore();}
export function train76(c,t,{arrival=1,open=0,eyes=false,approach=0}={}){const dx=(1-arrival)*760;train75(c,t,{arrival,open,eyes:false});c.save();c.translate(dx,0);for(let x=12;x<720;x+=27)line(c,[[x,465],[x+10,465]],'#b3c5cb38',2);rect(c,0,1010,720,17,'#131f28');rect(c,0,1070,720,22,'#14232c');for(let x of [100,305,565]){rect(c,x-36,1073,72,13,'#0d171d');line(c,[[x-33,1075],[x+33,1075]],'#495a63',2);}if(arrival<.995){lightPool(c,22,510,145,'224,234,208',.38);rect(c,8,501,28,13,'#f1f0c8');for(let i=0;i<15;i++){const x=n(i)*720,y=1060+n(i+50)*85;line(c,[[x-t*12%55,y],[x+45-t*12%55,y]],'#cad7d71b',3);}}
 if(eyes&&open>.5){const u=clamp(approach),x=552,y=605+u*13,k=1+u*.7;lightPool(c,x,y,70*k,'171,215,232',.15);for(const side of [-1,1]){c.beginPath();c.ellipse(x+side*20*k,y,9*k,4.5*k,0,0,Math.PI*2);c.fillStyle='#f1fbff';c.fill();}}
 c.restore();}
export function travelScroll76(x){return Math.max(0,Math.min(720,x-360));}
export function phonePickup76(u){const reach=ease73((u-.02)/.19),lift=ease73((u-.23)/.24);return {target:[lerp(409,414,lift),lerp(877,796,lift)],blend:reach,held:u>=.23};}
export function endingThreat76(u){return {x:lerp(40,105,ease73(u)),y:633,alpha:.25+.75*ease73((u-.15)/.55)};}
export function threat76(c,u){const p=endingThreat76(u);c.save();c.globalAlpha=p.alpha;lightPool(c,p.x,p.y,80,'137,192,212',.12);for(const k of [-1,1]){c.beginPath();c.ellipse(p.x+k*15,p.y,8,4,0,0,Math.PI*2);c.fillStyle='#d9f1f4';c.fill()}c.restore()}
