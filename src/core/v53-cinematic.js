// V5.3: authored, deterministic Canvas 2D staging. No mesh or 3D engine.
import {samplePerformance} from './v5-character.js';
import {idlePerformance} from './v51-cinematic.js';
export const clamp01=n=>Math.max(0,Math.min(1,n));
export const smooth=n=>{n=clamp01(n);return n*n*(3-2*n)};
export function acting(t,keys,{seed=7,strength=1,locked=false}={}){
 const p=idlePerformance(samplePerformance(t,keys,{intensity:1,blinkSeed:seed}),t,{strength:locked?.5:1.2,locked,seed});
 const v=p.v.slice();const fear=['worried','dread','startled','shocked','scared','terrified','panic-scream'].includes(p.mood);
 if(fear){v[0]=Math.min(21,v[0]*1.10);v[1]=Math.min(30,v[1]*1.20);v[2]=Math.max(4.5,v[2]*.79);v[4]+=2.5;v[6]+=2;v[7]*=1.13;v[8]-=2;v[9]+=3;v[14]+=.013*Math.sin(t*8);v[18]+=2*Math.sin(t*3.5);}
 if(p.mood==='sinister-grin'){v[7]=25;v[8]=-2;v[9]=12;v[10]=-5;v[11]=.94;v[1]=8;v[2]=6;v[14]+=.03*Math.sin(t*2);p.asym=2.2;}
 return {...p,v:v.map((x,i)=>p.v[i]+(x-p.v[i])*strength)};
}
const rect=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
const poly=(c,a,f,s=null,w=2)=>{c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
const line=(c,a,f,w=2)=>{c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.stroke()};
const ellipse=(c,x,y,a,b,f)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=f;c.fill()};
const rr=(c,x,y,w,h,r,f,s)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=3;c.stroke()}};
const grad=(c,x,y,X,Y,a,b)=>{let g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
export function forestDepth(c,t,x=0,y=0,w=720,h=650,speed=0){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();rect(c,x,y,w,h,grad(c,x,y,x,y+h,'#182b3b','#64747b'));
 for(let layer=0;layer<3;layer++){let step=layer===0?50:layer===1?89:143;for(let i=-2;i<Math.ceil(w/step)+3;i++){let a=x+i*step-(t*speed*(layer+1)*.35%step),base=y+h*(.85+layer*.075),top=y+h*(.09+(.11*Math.sin(i*2.9+layer)))-layer*h*.05;let H=base-top,col=['#425661','#2c414a','#182c35'][layer];poly(c,[[a-4,base],[a+2,top],[a+10,base]],col);for(let k=1;k<=5;k++){let yy=top+H*k/6,span=H*(.04+k*.014);poly(c,[[a+3,yy-H*.19],[a-span,yy+H*.1],[a+span*.9,yy+H*.08]],col)}}
 if(layer<2)rect(c,x,y+h*.60,w,h*.4,grad(c,x,y+h*.60,x,y+h,'#a4b6be00','#a4b6be28'));}c.restore();}
export function wetRoad(c,t){forestDepth(c,t,0,0,720,850);rect(c,0,810,720,470,'#25373a');poly(c,[[337,625],[386,625],[720,1280],[0,1280]],grad(c,0,625,0,1280,'#56636a','#26343f'));for(let k of [-1,1])line(c,[[360+k*24,625],[360+k*340,1280]],'#9da8a36e',3);for(let i=0;i<8;i++){let f=i/8,ff=(i+.45)/8;poly(c,[[360-2-4*f,625+655*f*f],[360+2+4*f,625+655*f*f],[360+2+4*ff,625+655*ff*ff],[360-2-4*ff,625+655*ff*ff]],'#c7b98c75');}for(let i=0;i<80;i++){let f=((i*37)%101)/101,y=805+f*470,x=(i*163)%720;line(c,[[x,y],[x+9+f*30,y+1]],'#bac4cc13',1+f*2);} }
export function taxiFront(c,{x=360,y=1060,scale=1,travel=0,headlights=true,t=0}={}){c.save();c.translate(x,y);c.scale(scale,scale);
 ellipse(c,0,0,185,28,'#10191cc0');if(headlights){for(let k of [-1,1]){let xx=k*110;poly(c,[[xx-30,-72],[xx+30,-72],[xx+100,125],[xx-100,125]],grad(c,xx,-72,xx,125,'#f5deb36e','#f5deb300'));}}
 for(let k of [-1,1]){rr(c,k*133-27,-92,54,99,14,'#11191e','#42505a');for(let j=0;j<3;j++){let yy=-84+((j*23+travel*.4)%69+69)%69;line(c,[[k*133-18,yy],[k*133+18,yy]],'#566168',2)}}
 poly(c,[[-164,-75],[-175,-152],[-133,-202],[-90,-285],[95,-285],[142,-200],[179,-151],[168,-75]],grad(c,0,-280,0,-75,'#7892a0','#304653'),'#14232d',4);
 poly(c,[[-119,-203],[-80,-270],[79,-270],[122,-203]],grad(c,0,-270,0,-203,'#172a38','#526c79'),'#a0b2bb',3);line(c,[[-10,-270],[-10,-205]],'#728896',2);line(c,[[-74,-213],[1,-248]],'#c0d5df40',4);line(c,[[12,-212],[87,-249]],'#c0d5df30',3);
 poly(c,[[-141,-193],[142,-193],[165,-145],[-166,-145]],grad(c,0,-193,0,-145,'#6e8792','#3b5261'),'#233844');rr(c,-167,-151,334,74,16,'#354957','#1a2831');rr(c,-65,-141,130,40,8,'#13222b','#8497a0');for(let i=0;i<4;i++)line(c,[[-52,-133+i*8],[52,-133+i*8]],'#526772',2);for(let k of [-1,1]){rr(c,k*113-37,-138,74,35,9,headlights?'#f8e5b3':'#647981','#182630');if(headlights)ellipse(c,k*113,-120,27,11,'#fff6d8');}rr(c,-39,-96,78,23,4,'#c8c5aa','#23313b');c.fillStyle='#26303a';c.font='bold 12px Arial';c.textAlign='center';c.fillText('TAXI  13',0,-80);rr(c,-49,-307,98,25,5,'#bfa66b','#27333c');c.fillStyle='#1d2931';c.font='bold 17px Arial';c.fillText('TAXI',0,-288);c.restore();}
export function doorGeometry(open){const u=clamp01(open),angle=u*1.35;const edge=696-310*Math.cos(angle);const top=392+65*u,bottom=1000-15*u;return {edge,top,bottom,handle:[edge+24,805+12*u],opening:[388,392,Math.max(0,edge-388),608]};}
export function carDoor(c,t,open){const g=doorGeometry(open);forestDepth(c,t,0,0,720,740);rect(c,0,1030,720,250,grad(c,0,1030,0,1280,'#39474e','#1d2d34'));ellipse(c,520,1054,270,22,'#09141c99');ellipse(c,420,1045,63,68,'#101a20');ellipse(c,420,1045,34,36,'#687b84');
 poly(c,[[295,1020],[300,640],[350,405],[430,310],[720,310],[720,1020]],grad(c,350,310,690,1020,'#536e80','#2b404e'),'#152631',5);poly(c,[[310,639],[365,430],[425,355],[720,355],[720,643]],'#223744','#8299a5',4);rr(c,388,392,308,608,22,'#12202b','#8498a2');rr(c,405,829,268,115,18,'#455764','#202d36');line(c,[[300,671],[720,671]],'#9aafb7',3);line(c,[[302,998],[720,998]],'#14242e',5);return {...g,paint(){poly(c,[[g.edge,g.top],[696,392],[696,1000],[g.edge,g.bottom]],grad(c,g.edge,g.top,696,1000,'#536c7d','#293f50'),'#111f29',5);poly(c,[[g.edge+12,g.top+24],[684,412],[684,644],[g.edge+12,644]],grad(c,g.edge,420,696,644,'#203746','#577481'),'#8499a4',3);line(c,[[g.edge+12,674],[689,674]],'#a1b1b8',3);line(c,[[g.handle[0]-10,g.handle[1]],[g.handle[0]+16,g.handle[1]]],'#bdcbd0',8);line(c,[[g.edge+13,g.bottom-13],[684,982]],'#132630',4);}};}
export function wheelPose(cx,cy,r,t){let a=.08*Math.sin(t*2.2);return {cx,cy,r,a,left:[cx-r*Math.cos(a),cy-r*Math.sin(a)],right:[cx+r*Math.cos(a),cy+r*Math.sin(a)]};}
export function drawWheel(c,p){c.save();c.translate(p.cx,p.cy);c.rotate(p.a);c.beginPath();c.arc(0,0,p.r,0,Math.PI*2);c.strokeStyle='#0a151e';c.lineWidth=15;c.stroke();c.strokeStyle='#6f8390';c.lineWidth=4;c.stroke();line(c,[[-p.r,0],[p.r,0]],'#17232c',9);line(c,[[0,0],[0,p.r]],'#17232c',9);ellipse(c,0,0,20,16,'#344a56');c.restore();}
