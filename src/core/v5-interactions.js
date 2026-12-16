import {drawHorrorProp} from './v5-objects.js';
// Deterministic 2D arm IK and authored contact trajectories for V5.
export function easeContact(t,a,b){const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
export function gripLerp(a,b,u){return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
export function solveArm(shoulder,target,upper=79,lower=77){
 const dx=target[0]-shoulder[0],dy=target[1]-shoulder[1],raw=Math.hypot(dx,dy),d=Math.max(Math.abs(upper-lower)+.01,Math.min(upper+lower-.01,raw));
 const ux=raw>1e-8?dx/raw:0,uy=raw>1e-8?dy/raw:1;
 const a=(upper*upper-lower*lower+d*d)/(2*d),b=Math.sqrt(Math.max(0,upper*upper-a*a));
 return {elbow:[shoulder[0]+ux*a-uy*b,shoulder[1]+uy*a+ux*b],hand:[shoulder[0]+ux*d,shoulder[1]+uy*d],error:Math.abs(raw-d)};
}
// Props drawn at a hand anchor in rig units. The caller uses the same anchor for loose props.
export function drawGripProp(c,kind,x,y,angle=0,on=true){
 if(!['phone','flashlight','mug','key'].includes(kind)) return drawHorrorProp(c,kind,x,y,{angle,on});
 c.save();c.translate(x,y);c.rotate(angle);c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#080d15';
 const box=(x,y,w,h,r,fill)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();c.stroke()};
 if(kind==='phone'){box(-20,-63,40,84,8,'#0c1721');box(-15,-55,30,65,4,on?'#88b9cc':'#263542');c.fillStyle='#d4e6ef';c.fillRect(-10,-44,20,3);c.fillRect(-10,-35,15,3);c.fillStyle='#1b3546';c.fillRect(-8,1,16,3);}
 else if(kind==='flashlight'){box(-29,-14,67,28,9,'#364754');box(24,-20,23,40,6,'#25333e');box(43,-15,7,30,3,on?'#f9df9c':'#8e9ca5');c.fillStyle='#718997';c.fillRect(-16,-10,4,20);c.fillRect(-5,-10,4,20);}
 else if(kind==='mug'){box(-20,-39,40,49,8,'#914e43');c.beginPath();c.ellipse(0,-38,18,5,0,0,Math.PI*2);c.fillStyle='#452c26';c.fill();c.stroke();c.beginPath();c.arc(20,-16,13,-Math.PI/2,Math.PI/2);c.lineWidth=7;c.strokeStyle='#a87565';c.stroke();}
 else if(kind==='key'){c.strokeStyle='#c8a56b';c.lineWidth=6;c.beginPath();c.arc(-9,-12,9,0,Math.PI*2);c.moveTo(0,-7);c.lineTo(24,18);c.lineTo(28,11);c.stroke();}
 c.restore();
}
export function solveArmWithReachAssist(shoulder, target, upper = 79, lower = 77) {
  const sol = solveArm(shoulder, target, upper, lower);
  const maxReach = upper + lower - 2;
  const raw = Math.hypot(target[0] - shoulder[0], target[1] - shoulder[1]);
  const over = Math.max(0, raw - maxReach);
  const torsoLeanAssist = Math.min(0.11, over / 420); // subtle forward lean when target is near max extension
  return { ...sol, torsoLeanAssist };
}

export function twoHandGrip({ target, offhandOffset = [-14, 8], blend = 1, wristAngle = 0, prop = null } = {}) {
  return {
    target,
    blend,
    wristAngle,
    headTilt: true,
    prop,
    offhand: {
      target: [target[0] + offhandOffset[0], target[1] + offhandOffset[1]],
      blend,
      wristAngle: wristAngle * 0.85,
      grip: true
    }
  };
}

export function propTransfer({ t, pickupAt, releaseAt = Infinity, restPos, carryTarget, reachDur = 0.35, prop }) {
  if (t < pickupAt - reachDur) {
    return { worldPropPos: restPos, held: false, interaction: null };
  }
  if (t < pickupAt) {
    const u = easeContact(t, pickupAt - reachDur, pickupAt);
    return {
      worldPropPos: restPos,
      held: false,
      interaction: { target: restPos, blend: u, open: u < 0.75, grip: u >= 0.75, headTilt: true }
    };
  }
  if (t <= releaseAt) {
    const u = easeContact(t, pickupAt, pickupAt + 0.30);
    return {
      worldPropPos: null,
      held: true,
      interaction: { target: gripLerp(restPos, carryTarget, u), blend: 1, grip: true, headTilt: true, prop }
    };
  }
  const dropU = easeContact(t, releaseAt, releaseAt + reachDur);
  return {
    worldPropPos: dropU >= 1 ? restPos : null,
    held: dropU < 1,
    interaction: dropU < 1 ? { target: gripLerp(carryTarget, restPos, dropU), blend: 1, open: false, prop } : null
  };
}


// V5.7: select the anatomical elbow branch, keeping each arm on its own side.
export function solveDrivingArm(shoulder,target,side,upper=79,lower=77){
 if(side!==1&&side!==-1)throw Error('Invalid arm side');
 const s=solveArm(shoulder,target,upper,lower),[hx,hy]=s.hand,dx=hx-shoulder[0],dy=hy-shoulder[1],n=dx*dx+dy*dy;
 if(n<1e-8)return s;
 const k=((s.elbow[0]-shoulder[0])*dx+(s.elbow[1]-shoulder[1])*dy)/n;
 const alt=[2*(shoulder[0]+k*dx)-s.elbow[0],2*(shoulder[1]+k*dy)-s.elbow[1]];
 const cost=e=>Math.max(0,12-side*e[0])*20+Math.max(0,shoulder[1]+20-e[1])*4+Math.max(0,side*e[0]-145)*1.5+Math.abs(e[0]-shoulder[0])*.25;
 return {...s,elbow:cost(alt)<cost(s.elbow)?alt:s.elbow};
}
