// V5.4: perspective staging in the existing V5 Canvas 2D coordinate system.
import {acting,wheelPose,drawWheel} from './v53-cinematic.js';
export {wheelPose,drawWheel};
export const SCALE=Object.freeze({outside:520,inside:870,double:450,doorFloor:1050,driverFloor:1110,roof:675,ground:1050});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const rect=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
const line=(c,pts,f,w=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.stroke()};
const poly=(c,pts,f,s,w=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}};
const rr=(c,x,y,w,h,r,f,s)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=3;c.stroke()}};
const oval=(c,x,y,a,b,f)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=f;c.fill()};
const grad=(c,x,y,X,Y,a,b)=>{const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const noise=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
export function acting54(t,keys,opts={}){
 const p=acting(t,keys,opts),v=p.v.slice();
 // Smooth, continuous enhancement from measured expression geometry, not abrupt mood switching.
 const fear=smooth((v[1]-17)/10)*smooth((v[4]+1)/9),breathe=Math.sin(t*3.1+(opts.seed??7));
 v[0]=clamp(v[0]+2*fear,10,22);v[1]=clamp(v[1]+2.6*fear,0,29);v[2]=clamp(v[2]-1.3*fear,4,12);
 v[4]+=2.5*fear;v[6]+=1.7*fear;v[14]+=fear*.025*Math.sin(t*5.4);v[18]+=fear*(3+1.2*breathe);
 v[15]=clamp(v[15]+.012*breathe,-.12,.15);v[9]+=fear*(2+.8*Math.sin(t*7));
 return {...p,v};
}
export function forest54(c,t,x=0,y=0,w=720,h=800,speed=0){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();rect(c,x,y,w,h,grad(c,x,y,x,y+h,'#152838','#718189'));
 for(let layer=0;layer<3;layer++){const step=[48,79,139][layer],col=['#52656c','#354b53','#1d3039'][layer];
  for(let i=-3;i<Math.ceil(w/step)+4;i++){const n=i+layer*300,a=x+i*step+(noise(n)-.5)*step*.75-((t*speed*(layer+1)*.29)%step),base=y+h*(.84+layer*.08),top=y+h*(.06+noise(n+8)*.24)-layer*h*.06,H=base-top,lean=(noise(n+4)-.5)*38;
   poly(c,[[a-5-layer*3,base],[a+lean,top],[a+6+layer*3,base]],col);
   for(let k=1;k<=7;k++){const f=k/8,yy=top+H*f,xx=a+lean*(1-f),span=H*(.026+f*.075)*( .72+noise(n+k*13)*.65);poly(c,[[xx,yy-H*.18],[xx-span,yy+H*.045],[xx-span*.35,yy+H*.015],[xx-span*.7,yy+H*.09],[xx+span*.85,yy+H*.065],[xx+span*.43,yy+H*.01],[xx+span,yy+H*.035]],col);}
   if(layer===2)line(c,[[a-3,base],[a+lean*.45,base-H*.55]],'#4b60644d',2);
  }
  if(layer<2)rect(c,x,y+h*.48,w,h*.52,grad(c,x,y+h*.48,x,y+h,'#c5d1d500','#c5d1d52a'));
 }
 for(let j=0;j<22;j++){const a=x+noise(j+821)*w,b=y+h*(.84+noise(j+64)*.16);line(c,[[a,b],[a-10,b-8-noise(j)*20],[a+3,b-5]],'#182b31',1.4)}c.restore();}
export function door54(open){const u=clamp(open),hinge=410,closed=652,edge=hinge+(closed-hinge)*Math.cos(u*1.33),top=714+22*u,bottom=1021-12*u;return {hinge,edge,top,bottom,handle:[edge-24,849+8*u],opening:[edge,710,Math.max(0,closed-edge),315]};}
export function sideTaxi54(c,t,open){const g=door54(open);forest54(c,t,0,0,720,825);rect(c,0,1010,720,270,grad(c,0,1010,0,1280,'#45535a','#22343c'));oval(c,507,1055,300,25,'#10191dbd');
 // Low sedan silhouette, not an upright room-shaped door. Ground and roof are shared with scale checks.
 for(const x of [303,704]){oval(c,x,1005,53,52,'#0a151d');oval(c,x,1005,32,32,'#687e88');oval(c,x,1005,13,13,'#263e4b');for(let k=0;k<5;k++){const a=k*Math.PI*2/5;line(c,[[x,1005],[x+23*Math.cos(a),1005+23*Math.sin(a)]],'#a1b0b5',2)}}
 poly(c,[[196,978],[202,857],[256,827],[337,802],[414,698],[470,675],[612,675],[688,718],[733,823],[775,847],[793,982],[759,1012],[755,971],[727,946],[686,945],[652,978],[651,1018],[357,1018],[351,980],[323,946],[282,945],[246,979],[244,1018]],grad(c,0,675,0,1020,'#7591a0','#344a59'),'#142530',4);
 poly(c,[[352,799],[427,709],[470,693],[491,693],[491,803]],'#294150','#9aadb6',3);
 rr(c,410,710,242,315,12,'#152630','#8a9ea7');rr(c,430,935,212,69,17,'#435966','#182c38');line(c,[[211,856],[407,815]],'#93aab4',3);line(c,[[214,980],[247,980]],'#f0d2a0',9);
 rr(c,502,652,86,24,5,'#c2a76c','#23343d');c.fillStyle='#26313a';c.font='bold 15px Arial';c.textAlign='center';c.fillText('TAXI',545,669);
 return {...g,paint(){poly(c,[[410,710],[g.edge,g.top],[g.edge,g.bottom],[410,1021]],grad(c,410,710,g.edge,1021,'#68818f','#354c5b'),'#12232d',4);poly(c,[[421,722],[g.edge-10,g.top+12],[g.edge-10,814],[421,814]],'#2b4352','#98aeb8',3);line(c,[[418,825],[g.edge-7,825]],'#a3b6be',3);line(c,[[g.handle[0]-9,g.handle[1]],[g.handle[0]+9,g.handle[1]]],'#c3d0d5',7);line(c,[[420,1008],[g.edge-8,g.bottom-9]],'#172934',3)}};
}
export function station54(c,t){
 for(const x of [175,289,405])line(c,[[x,495],[x,740]],'#8aa1a86e',3);line(c,[[175,615],[405,615]],'#8aa1a875',3);rr(c,435,475,104,158,5,'#1a2d39','#677f8a');line(c,[[487,480],[487,629]],'#617681',2);for(const x of [210,445]){line(c,[[x+65,699],[x+83,733],[x+84,830],[x+64,843]],'#141f28',7);rr(c,x+15,729,38,12,3,'#263844','#67828a');}line(c,[[150,454],[570,454]],'#acb4b068',3);
for(let k=0;k<14;k++){const x=30+k*53;line(c,[[x,1055],[x-45,1280]],'#879ca321',2)}for(let j=0;j<9;j++)line(c,[[0,1080+j*j*3],[720,1080+j*j*3]],'#8ea2ac14',2);
 // Weathered foreground pavement and service-station window mullions; no photo or mesh assets.
 for(let i=0;i<65;i++){const x=noise(i+311)*720,y=1075+noise(i+622)*205;line(c,[[x,y],[x+4+noise(i)*19,y+1]],'#cad5d320',1.4)}
}

export function wetRoad54(c,t){forest54(c,t,0,0,720,850);rect(c,0,810,720,470,'#283c40');poly(c,[[337,625],[386,625],[720,1280],[0,1280]],grad(c,0,625,0,1280,'#63747a','#27363f'));for(const k of [-1,1])line(c,[[360+k*24,625],[360+k*340,1280]],'#a4aba36e',3);for(let i=0;i<8;i++){const f=i/8,g=(i+.45)/8;poly(c,[[358-4*f,625+655*f*f],[362+4*f,625+655*f*f],[362+4*g,625+655*g*g],[358-4*g,625+655*g*g]],'#c8ba9075');}for(let i=0;i<90;i++){const f=noise(i+144),y=805+f*470,x=noise(i+221)*720;line(c,[[x,y],[x+8+f*30,y+1]],'#bac4cc16',1+f*2);}}
