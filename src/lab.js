import {setCtx} from './core/lib.js';
import {actor} from './core/v5-character.js';
import {createMotion,turnPlan,sampleTurn} from './core/v5-motion.js';
import {backstepPlan,backstepSample} from './core/v58-horror.js';
import {drawGripProp} from './core/v5-interactions.js';
import {acting73,locomotion73,crouch73,jump73,transfer73,ease73} from './core/v73-acting.js';
import {handShape73,drawHand73,handMirror73} from './core/v73-hands.js';
const c=document.querySelector('#cv').getContext('2d');setCtx(c);
const floor=1000,h=515;const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const walk=createMotion({from:150,to:555,duration:3.4,h,mode:'walk',view:'side',minSteps:5});
const run=createMotion({from:140,to:570,duration:2.35,h,mode:'run',view:'side',minSteps:5});
const recoil=backstepPlan(440,270,1.4,h);const turn=turnPlan({x:360,y:floor,fromDir:1,toDir:-1,duration:1.05,h});
const moods=['neutral','worried','scared','terrified','panic-scream','sad','angry','relieved'];
const faceKeys=[{at:0,mood:'neutral'},{at:.8,mood:'worried',transition:.42},{at:1.5,mood:'scared',transition:.36},{at:2.3,mood:'terrified',transition:.28},{at:3.1,mood:'panic-scream',transition:.35},{at:4,mood:'scared',transition:.5}];
const still=(t,keys,opts)=>acting73(t,keys,{duration:4,...opts});
const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
function text(s,x,y,size=25,col='#e6edf0',align='left'){c.fillStyle=col;c.font=`${size>=32?'bold ':''}${size}px Arial`;c.textAlign=align;c.fillText(s,x,y)}
function ellipse(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
function background(){const g=c.createLinearGradient(0,0,0,1280);g.addColorStop(0,'#1c303d');g.addColorStop(.76,'#14222d');g.addColorStop(1,'#0d1822');rect(0,0,720,1280,g);const light=c.createRadialGradient(340,430,10,340,430,570);light.addColorStop(0,'#52677840');light.addColorStop(1,'#52677800');rect(0,0,720,1280,light);rect(0,floor,720,280,'#16242f');rect(0,floor-3,720,3,'#647a86');for(let x=80;x<720;x+=80){rect(x,floor,1,15,'#8296a3');}}
function drawActor(t,opts={}){const p=opts.performance??still(t,[{at:0,mood:'neutral'}]);actor({x:360,y:floor,h,t,character:'mia',view:'front',...opts,performance:{...p,reportHand:r=>window.labHands.push(r)}});}
function face(t,keys,opts={}){c.save();c.translate(360,635);c.scale(2.0,2.0);c.translate(-360,-585);drawActor(t,{x:360,y:1010,h:515,performance:still(t,keys,opts)});c.restore();}
function panel(x,y,w,h){c.fillStyle='#233744';c.strokeStyle='#5c7887';c.lineWidth=2;c.beginPath();c.roundRect(x,y,w,h,12);c.fill();c.stroke()}
const clips=[
 ['Fear progression','Neutral → worry → fear → panic',t=>face(t,faceKeys,{stress:1,hit:1.4,guard:.75,gesture:'guard',hand:'open',otherHand:'open'})],
 ['Emotion contrast','Sadness → anger → relief',t=>face(t,[{at:0,mood:'sad'},{at:1.4,mood:'angry',transition:.55},{at:3.1,mood:'relieved',transition:.55}],{stress:.25})],
 ['Gaze and blink','Eyes track a moving target',t=>{const x=360+220*Math.sin(t*1.6),y=470+100*Math.cos(t*1.7);drawActor(t,{h:680,lookAt:[x,y],performance:still(t,[{at:0,mood:'suspicious'}],{stress:.2})});ellipse(x,y,7,7,'#8bd1d6');}],
 ['Mouth shape test','Silent illustrative open / wide / round',t=>{const p=still(t,[{at:0,mood:'neutral'}],{stress:0}),f=t%1;let v=p.v.slice();v[7]=11+8*Math.sin(Math.PI*f)**2;v[8]=-2-7*Math.sin(Math.PI*f)**2;v[9]=3+18*Math.sin(Math.PI*f)**2;if(t>2)v[7]=8+3*Math.sin(Math.PI*f);c.save();c.translate(360,635);c.scale(2,2);c.translate(-360,-585);drawActor(t,{y:1010,performance:{...p,v}});c.restore();}],
 ['Walk','Acceleration • grounded foot contacts • opposite arm swing',t=>{let m=locomotion73(walk,clamp(t-.3,0,walk.duration));drawActor(t,{locomotion:m,performance:still(t,[{at:0,mood:'neutral'}],{moving:true,stress:.1})});}],
 ['Panic run','Forward lean • bent elbows • takeoff and stop',t=>{let m=locomotion73(run,clamp(t-.6,0,run.duration));drawActor(t,{locomotion:m,performance:still(t,[{at:0,mood:'terrified'}],{moving:true,stress:1,hand:'fist',otherHand:'fist'})});}],
 ['Turn','Staged side / quarter / front views',t=>{const m=sampleTurn(turn,clamp(t-1,0,1.05));drawActor(t,{locomotion:m,performance:still(t,[{at:0,mood:'suspicious'}],{stress:.3})});}],
 ['Crouch and rise','Lower the pelvis • keep feet anchored',t=>drawActor(t,{locomotion:crouch73(360,t),performance:still(t,[{at:0,mood:'scared'}],{gesture:'guard',guard:.8,hand:'open',otherHand:'open'})})],
 ['Jump and land','Preparation • flight • landing recovery',t=>{const m=jump73(t,{y:floor});ellipse(360,floor+2,70-(floor-m.y)*.22,9,'#070f18aa');drawActor(t,{locomotion:m,groundShadow:false,performance:still(t,[{at:0,mood:'startled'}],{gesture:'guard',guard:.7,hand:'open',otherHand:'open'})});}],
 ['Startle and recoil','Defensive arms • backward steps • settle',t=>{const m={...backstepSample(recoil,clamp(t-1.0,0,1.4)),mode:'recoil'};drawActor(t,{locomotion:m,performance:still(t,[{at:0,mood:'neutral'},{at:1,mood:'shocked',transition:.13},{at:2.2,mood:'terrified'}],{hit:1,gesture:'recoil',guard:1,hand:'open',otherHand:'open'})});}],
 ['Hand pose lab','Right / left palms: relaxed, open, fist, point, grip, push, pinch',t=>{const names=['relaxed','open','fist','point','grip','push','pinch'];names.forEach((n,i)=>{const x=190+(i%2)*340,y=310+Math.floor(i/2)*185;panel(x-145,y-75,290,155);c.save();c.translate(x,y-4);c.scale(2.1,2.1);drawHand73(c,-21,0,Math.PI,handShape73(n),{mirror:handMirror73(-1,'palm'),face:'palm'});drawHand73(c,21,0,Math.PI,handShape73(n),{mirror:handMirror73(1,'palm'),face:'palm'});c.restore();text(n,x,y+62,23,'#dce7ed','center')});}],
 ['Pickup and release','Reach • grip phone • carry • return',t=>{const x=350,y=floor,rest=[425,705],carry=[400,670],tr=transfer73(t,{rest,carry});rect(417,730,145,12,'#77929f');rect(540,742,12,258,'#475a66');const p=still(t,[{at:0,mood:'worried'}],{hand:tr.shape,stress:.3,gesture:'hesitate'});const drawPhone=()=>{c.save();c.translate(...tr.target);c.scale(h/720*.83,h/720);drawGripProp(c,'phone',0,0,0,true);c.restore()};if(!tr.held)drawPhone();drawActor(t,{x,y,view:'side',performance:p,interaction:{target:tr.target,blend:tr.blend,grip:tr.held,open:!tr.held,fingerAngle:0,handFace:'palm',report:r=>window.labContact=r}});if(tr.held)drawPhone();}],
 ['Push and pull','Bilateral targets • controlled reach and withdrawal',t=>{let u=ease73((t-.4)/.65)*(1-ease73((t-3.1)/.6)),travel=20*ease73((t-1.1)/.7)*(1-ease73((t-2.3)/.7));let a=[306,700-travel],b=[414,700-travel];panel(265,648-travel,190,50);rect(287,694-travel,146,11,'#8fa5b0');let p=still(t,[{at:0,mood:'determined'}],{stress:.6,hand:'push',otherHand:'push'});drawActor(t,{performance:p,interaction:{target:b,blend:u,grip:false,open:true,bend:'driving',handFace:'palm',report:r=>window.labContact=r,offhand:{target:a,blend:u,grip:false,open:true,bend:'driving',handFace:'palm',report:r=>window.labOffContact=r}}});rect(318,695-travel,84,8,'#9fb4bf');}],
 ['Defensive and pointing','Protective posture → point toward the threat',t=>{let keys=[{at:0,mood:'dread'},{at:2,mood:'scared'}],a=still(t,keys,{gesture:'guard',guard:.9,hit:.7,hand:'open',otherHand:'open'}),b=still(t,keys,{gesture:'point',guard:.9,hit:.7,hand:'point',otherHand:'open'}),u=ease73((t-1.7)/.6);drawActor(t,{performance:{...a,armPose:a.armPose.map((q,i)=>q.map((n,j)=>n+(b.armPose[i][j]-n)*u)),handShapes:[a.handShapes[0],handShape73('open','point',u)],handFaces:['palm','palm']},lookAt:[600,410]})}]
];
export function renderLab(i,t){i=clamp(Math.floor(i),0,clips.length-1);t=clamp(t,0,4);window.labContact=null;window.labOffContact=null;window.labHands=[];background();const [name,desc,draw]=clips[i];draw(t);rect(0,0,720,132,'#101b26');text('OPENSTICKMAN  /  V7.3.1',34,41,21,'#a9c9d3');text(`${String(i+1).padStart(2,'0')}  ${name}`,34,99,35);rect(0,1080,720,200,'#101b26');text(desc,32,1132,Math.min(25,640/(desc.length*.53)));text(`${t.toFixed(2)} s  /  4.00 s`,32,1190,24,'#b4c5cf');rect(32,1225,656,6,'#3a505e');rect(32,1225,656*t/4,6,'#8dcbd3');}
window.renderLab=renderLab;window.labClips=clips.map(v=>v[0]);
let index=0,t=0,playing=true,last=performance.now(),rate=1;const seek=document.querySelector('#seek'),status=document.querySelector('#status'),list=document.querySelector('#clips'),play=document.querySelector('#play');
function paint(){renderLab(index,t);seek.value=t;status.textContent=`${clips[index][0]} · ${t.toFixed(2)} seconds`;[...list.children].forEach((b,i)=>b.classList.toggle('active',i===index));}
function stop(){playing=false;play.textContent='Play'}function select(i){index=i;t=0;paint()}
clips.forEach((v,i)=>{let b=document.createElement('button');b.textContent=`${i+1}. ${v[0]}`;b.onclick=()=>select(i);list.append(b)});
play.onclick=()=>{playing=!playing;play.textContent=playing?'Pause':'Play';last=performance.now()};document.querySelector('#reset').onclick=()=>{t=0;paint()};document.querySelector('#prev').onclick=()=>{stop();t=clamp(t-1/30,0,4);paint()};document.querySelector('#next').onclick=()=>{stop();t=clamp(t+1/30,0,4);paint()};seek.oninput=()=>{stop();t=+seek.value;paint()};document.querySelector('#speed').onchange=e=>rate=+e.target.value;
function tick(now){if(playing){t+=(now-last)/1000*rate;if(t>4){t=0;if(document.querySelector('#all').checked)index=(index+1)%clips.length}paint()}last=now;requestAnimationFrame(tick)}
window.pauseLab=stop;paint();requestAnimationFrame(tick);
