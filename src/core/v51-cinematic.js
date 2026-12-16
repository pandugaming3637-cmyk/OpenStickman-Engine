// V5.1 opt-in cinematic helpers. Deterministic at arbitrary frame times.
// Never changes an existing locomotion pose or a planted foot anchor.
export function idlePerformance(perf,t,{strength=1,locked=false,seed=0}={}){
 const a=Math.sin(t*2.05+seed),b=Math.sin(t*.87+seed),s=strength;
 const v=perf.v.slice(),gaze=perf.gaze.slice();
 v[14]+=s*(.024*b+.012*a);v[15]+=s*(locked?.007:.017)*b;
 v[16]+=s*(locked?1.4:4.5)*a;v[17]+=s*2.5*b;v[18]+=s*2.5*a;
 gaze[0]=Math.max(-1,Math.min(1,gaze[0]+s*.12*b));gaze[1]=Math.max(-1,Math.min(1,gaze[1]+s*.08*a));
 return {...perf,v,gaze};
}
// Screen-space reflection for a flat pane. Coordinates and mirror origin must be authored
// in the same shot as the real actor. Clip and restore canvas state even on errors.
export function glassReflection(c,{x,y,w,h,opacity=.52,mirrorX,draw,drawBehind}){
 c.save();try{c.beginPath();c.roundRect(x,y,w,h,12);c.clip();
 c.save();try{c.globalAlpha*=opacity; c.translate(2*mirrorX,0);c.scale(-1,1);draw(c);}finally{c.restore()}
 if(drawBehind){c.save();try{c.globalAlpha*=opacity*.86;drawBehind(c);}finally{c.restore()}}
 const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#92bad323');g.addColorStop(.45,'#2945580a');g.addColorStop(1,'#0a1c3048');c.fillStyle=g;c.fillRect(x,y,w,h);
 c.strokeStyle='#c6deed35';c.lineWidth=4;c.beginPath();c.moveTo(x+18,y+16);c.lineTo(x+w*.6,y+16);c.stroke();
 c.strokeStyle='#dbe7ef15';c.lineWidth=12;c.beginPath();c.moveTo(x+25,y+h*.48);c.lineTo(x+w*.45,y+25);c.stroke();
 }finally{c.restore()}
}
// A soft pool of attention with a cooler surrounding exposure. No full black mask.
export function selectiveDark(c,{x=360,y=600,r=650,ambient=.28}={}){
 c.save();const g=c.createRadialGradient(x,y,r*.12,x,y,r);g.addColorStop(0,'rgba(4,10,20,0.035)');g.addColorStop(.55,`rgba(4,10,20,${ambient*.45})`);g.addColorStop(1,`rgba(4,10,20,${ambient})`);c.fillStyle=g;c.fillRect(0,0,720,1280);c.restore();
}
export function brakingDistance(t,duration,speed){const u=Math.max(0,Math.min(duration,t));return u===duration?0:-speed*(duration-u)**2/(2*duration)}
