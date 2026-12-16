// V5.8: opt-in 2D house art, grounded acting, light state and reversible stair traversal.
import {emotionalActing} from './v56-cinema.js';
import {createMotion,sampleMotion} from './v5-motion.js';
import {HOUSE,stairY,sampleStairs,drawStairs,drawDoor,wardrobe} from './v57-house.js';
import {lightPool,lightShaft} from './v5-lighting.js';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const ease58=n=>{n=clamp(n);return n*n*(3-2*n)};
const mix=(a,b,u)=>a+(b-a)*u;
export function fearActing(t,keys,{tension=.8,seed=8,startleAt=-10,yaw=0}={}){
 const p=emotionalActing(t,keys,{seed,tension,yaw}),v=p.v.slice(),s=clamp(tension),pulse=t>=startleAt?Math.exp(-(t-startleAt)*5):0;
 // Smaller pupils, narrowed inner brows, asymmetric gaze, tense closed jaw between gasps.
 v[0]=clamp(v[0]+s*1.3,12,19);v[1]=clamp(v[1]+4*pulse-2*s,3,24);v[2]=clamp(v[2]-1.5*s,6,12);
 v[4]=clamp(v[4]+3*s,-10,12);v[5]=clamp(v[5]-1.5*s,-9,8);v[7]=clamp(v[7]-2*s,6,20);
 v[8]=clamp(v[8]-2*pulse,-19,7);v[9]=clamp(v[9]+8*pulse-3*s,0,30);v[14]=clamp(v[14]+.032*s*Math.sin(t*2.3),-.14,.14);
 v[16]+=9*s+16*pulse;v[17]+=6*s+12*pulse;v[18]+=8*s+12*pulse;
 return {...p,v,asym:clamp(p.asym+1.1*s*Math.sin(t*1.6),-4,4)};
}
export function deepCrouch({x=210,y=HOUSE.floor,t=0,duration=1,from=0,to=1,dir=1}={}){
 const u=mix(from,to,ease58(t/Math.max(.01,duration))),b=Math.sin(t*3.7)*1.3*u;
 // Knees flex while both feet stay planted. Torso bends forward from pelvis.
 return {x,y,dir,view:'side',mode:'crouch',drop:mix(-11,174,u)+b,pelvisX:-35*u,lean:.68*u,swing:0,arm:0,feet:[{k:-1,local:-38,lift:0,planted:true},{k:1,local:38,lift:0,planted:true}]};
}
export function backstepPlan(from,to,duration,h=HOUSE.adult){return createMotion({from,to,duration,h,mode:'walk',view:'side',minSteps:3})}
export function backstepSample(plan,t){const m=sampleMotion(plan,t);return {...m,dir:-m.dir,feet:m.feet.map(f=>({...f,local:-f.local})),swing:-m.swing,lean:-.10*ease58(t/plan.duration)};}
export function stairReturnPlan(duration){return createMotion({from:635,to:150,duration,h:HOUSE.adult,view:'side',mode:'walk',minSteps:8})}
export function stairActing(plan,t){const m=sampleStairs(plan,t);return {...m,arm:Math.max(.35,m.arm),lean:.07*Math.sin(t*2),swing:m.swing*.65};}
// Each practical lamp turns off in sequence; no rapid strobing.
export function stairLightState(u,reverse=false){return [0,1,2,3].map(i=>reverse?0:1-ease58((u-(.20+i*.18))/.10))}
const rect=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
const rr=(c,x,y,w,h,r,f,s)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=2;c.stroke()}};
const path=(c,pts,f,s,w=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(f){c.closePath();c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.stroke()}};
const oval=(c,x,y,a,b,f)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=f;c.fill()};
const grad=(c,x,y,X,Y,a,b)=>{const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const rand=n=>{const f=Math.sin(n*127.1+311.7)*43758.5453;return f-Math.floor(f)};
export function wall58(c,{floor=HOUSE.floor}={}){
 rect(c,0,0,720,1280,grad(c,0,0,700,1100,'#4c5961','#222d36'));
 // Vertical wallpaper strips, scuffed plaster, lower timber panels and recessed trim.
 for(let i=0;i<12;i++){const x=i*64;rect(c,x,0,2,floor-20,'#a4aca313');rect(c,x+7,0,25,floor-20,'#101b2510');}
 for(let i=0;i<230;i++){let x=rand(i+120)*720,y=rand(i+491)*(floor-22),l=3+rand(i+133)*22;path(c,[[x,y],[x+l,y+rand(i)*2]],null,i%3?'#c2c5b315':'#10171c24',1);}
 rect(c,0,765,720,floor-765,grad(c,0,765,0,floor,'#3e4647','#293538'));rect(c,0,754,720,11,'#7b7565');rect(c,0,765,720,7,'#222a30');
 for(let x=12;x<720;x+=144){rr(c,x,790,120,Math.max(10,floor-823),2,'#303b3d','#5b6059');path(c,[[x+5,795],[x+115,795],[x+115,floor-38]],null,'#79817a22',2)}
 rect(c,0,floor-22,720,22,'#252b2e');rect(c,0,floor-24,720,3,'#8e8573');rect(c,0,floor,720,1280-floor,grad(c,0,floor,0,1280,'#66574a','#383538'));
 for(let i=-7;i<8;i++)path(c,[[360+i*76,floor],[360+i*145,1280]],null,'#25282a',2);
 for(let i=1;i<7;i++){let y=floor+(1280-floor)*(i/7)**1.4;path(c,[[0,y],[720,y]],null,'#211f21',2)}
 for(let i=0;i<100;i++){let x=rand(i+600)*720,y=floor+rand(i+790)*(1280-floor);path(c,[[x,y],[x+5+rand(i+120)*35,y+2]],null,'#b6a28820',1)}
}
export function bedroom58(c,t,{knock=0,lit=true,bed=true,curtainMotion=0}={}){
 wall58(c);rect(c,56,251,262,338,'#161f26');rect(c,69,264,236,313,grad(c,70,260,280,570,'#233c53','#809aa7'));
 // Distant silhouettes beyond the glass, moon glow and rain streaks.
 oval(c,240,305,28,28,'#d5d9ce');for(let i=0;i<9;i++){let x=80+i*27;path(c,[[x,576],[x+6,415-rand(i)*80],[x+12,576]],'#233947');}
 for(let i=0;i<26;i++){let x=76+rand(i+42)*219,y=270+(rand(i+8)*293+t*82)%293;path(c,[[x,y],[x-5,y+18]],null,'#d7e6eb40',1.2)}
 rect(c,183,264,8,313,'#14242e');rect(c,69,415,236,8,'#14242e');rect(c,47,577,279,12,'#65767b');
 for(const side of [-1,1]){const x=side<0?44:275, sway=curtainMotion*(Math.sin(t*1.9+side)*3+Math.sin(t*.73+side)*4);c.beginPath();c.moveTo(x,237);c.bezierCurveTo(x+side*9,337,x-side*18+sway*.4,487,x+side*4+sway,607);c.lineTo(x+side*49+sway,603);c.bezierCurveTo(x+side*26+sway*.4,457,x+side*55,318,x+side*43,237);c.closePath();c.fillStyle=grad(c,x,0,x+side*48,0,'#344857','#192a38');c.fill();for(let j=0;j<4;j++)path(c,[[x+side*j*12,245],[x+side*(j*12-4),420],[x+side*(j*12+3)+sway,595]],null,'#9daab426',2)}
 path(c,[[40,236],[329,236]],null,'#89857a',7);lightShaft(c,{x0:173,y0:540,x1:340,y1:1090,widthTop:130,widthBottom:330,strength:.11,time:t});
 wardrobe(c,t,{x:440,y:HOUSE.floor,w:235,h:650,knock});for(let k=0;k<2;k++){rr(c,453+k*117,477,91,245,3,'#473c35','#7b6b56');rr(c,453+k*117,745,91,325,3,'#403833','#6d5e4c');}rect(c,431,435,252,15,'#786653');rect(c,431,1084,252,15,'#302a29');
 // Bed and nightstand are behind the actor; draw the near blanket separately for occlusion.
 if(bed){rr(c,-27,808,312,245,18,grad(c,0,808,280,1040,'#5b493b','#30292a'),'#826b55');for(let j=0;j<5;j++)rect(c,10+j*55,830,2,120,'#ae947d22');
 rr(c,-15,921,323,85,18,'#8b9395','#4d5356');rr(c,8,904,126,52,15,'#b3b9b8','#727e83');rr(c,148,904,124,52,15,'#aeb7bb','#727e83');}
 rr(c,321,962,91,138,5,'#493d34','#89725b');rect(c,315,955,103,10,'#93806a');for(let j=0;j<2;j++){rr(c,330,978+j*55,73,45,3,'#3b3531','#6c5e4d');rect(c,356,997+j*55,22,4,'#c1ad82')}
 rect(c,365,879,7,76,'#a49676');oval(c,369,951,24,5,'#99886d');path(c,[[344,854],[393,854],[404,899],[331,899]],lit?'#b7a47e':'#555754','#777161');if(lit)lightPool(c,367,893,265,'255,205,144',.18);
}
export function bedFront58(c,{hiding=false}={}){
 // Near foreground bed is closer to camera in hiding shot; original scale otherwise.
 const top=hiding?842:964,w=hiding?360:320;if(hiding){path(c,[[0,top+4],[35,top-43],[315,top-43],[w,top+4]],'#98a5ab','#62747c',2);rr(c,18,top-35,134,24,9,'#b2bcbd','#7b8c91');}rr(c,-15,top,w+15,1100-top,14,grad(c,0,top,0,1100,'#607888','#2b3d4c'),'#75868a');
 for(let j=0;j<7;j++){const x=j*w/7;path(c,[[x,top+7],[x+8,top+55],[x+4,1092]],null,'#93aab53d',2)}
 path(c,[[0,top+7],[w-12,top+7]],null,'#b6c3c45b',3);rect(c,0,1095,w,8,'#26323b');
}
export function hall58(c,t){wall58(c);rr(c,35,326,180,228,4,'#2b2928','#9c8a70');rect(c,47,338,156,204,'#5a676b');for(let j=0;j<5;j++)path(c,[[48,527],[75+j*25,380+j*13],[201,530]],'#374b51');rect(c,48,523,155,19,'#27343a');
 rr(c,270,750,32,46,4,'#9a998b','#424748');rr(c,281,763,10,20,2,'#39464b');rr(c,40,949,120,151,5,'#443a33','#7a6c5b');rect(c,33,942,135,12,'#81715d');rr(c,48,966,104,55,3,'#4f443a','#756451');rect(c,91,988,24,5,'#bba17b');oval(c,98,936,30,8,'#1b2b32');
 lightPool(c,350,320,385,'181,207,221',.17);
}
export function stairs58(c,t,lights){drawStairs(c,t);for(let i=0;i<4;i++){const x=90+i*155,y=190+i*25;rect(c,x+31,y-35,17,22,'#383c3d');rr(c,x+13,y-16,54,25,7,lights[i]>.05?'#d0c09b':'#434d51','#827b69');if(lights[i]>.001)lightPool(c,x+40,y+15,160,'255,222,171',.24*lights[i]);}
 // Graduated darkness in the parts of the stairwell whose lamps have gone out.
 for(let i=0;i<4;i++){const x=i*180,g=c.createLinearGradient(x,0,x+180,0);g.addColorStop(0,`rgba(6,12,22,${.39*(1-lights[i])})`);g.addColorStop(1,`rgba(6,12,22,${.39*(1-lights[Math.min(3,i+1)])})`);rect(c,x,0,180,1280,g)}
}
export function hauntedDoor58(c,u,{eyes=false,t=0}={}){const d=drawDoor(c,u,{eyes:false});if(eyes&&d.openWidth>65){const px=d.x+d.openWidth*.47,py=d.y-d.h*.68;const g=c.createRadialGradient(px,py,2,px,py,55);g.addColorStop(0,'#c4d9ec19');g.addColorStop(1,'#c4d9ec00');c.save();c.beginPath();c.rect(d.x,d.y-d.h,d.openWidth,d.h);c.clip();rect(c,px-55,py-55,110,110,g);for(const k of [-1,1]){const x=px+k*15;oval(c,x,py,8,3.6,'#eef6f7');oval(c,x,py,4.8,2.5,'#ffffff');}c.restore();}return d;}
