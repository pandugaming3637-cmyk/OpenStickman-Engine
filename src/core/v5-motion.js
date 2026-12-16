// Stage 3D: world-space contacts, stride placement, flight and seat-aware pelvis.
const clamp01=x=>Math.max(0,Math.min(1,x));
const sm=x=>{x=clamp01(x);return x*x*(3-2*x)};
const lerpM=(a,b,u)=>a+(b-a)*u;
function progress(u){u=clamp01(u);const r=.12,n=1-r;if(u<r)return u*u/(2*r*n);if(u>1-r)return 1-(1-u)**2/(2*r*n);return (u-r/2)/n}
function timeForProgress(p){let a=0,b=1;for(let i=0;i<30;i++){const m=(a+b)/2;if(progress(m)<p)a=m;else b=m}return (a+b)/2}
export function createMotion({from,to,duration,h=620,characterScale=1,mode='walk',view='side',minSteps=3}={}){
 if(!Number.isFinite(from)||!Number.isFinite(to)||!Number.isFinite(duration)||duration<=0)throw Error('Invalid motion clip');
 const dir=to>=from?1:-1,scale=h/720*characterScale,sx=view==='side'?.82:view.includes('quarter')?.84:1,unit=scale*sx;
 const dist=Math.abs(to-from),stride=(mode==='run'?195:mode==='sneak'?100:142)*unit,spacing=10*unit;
 const feet=[from-dir*spacing,from+dir*spacing],events=[[],[]];
 if(dist<.001)return {from,to,duration,dir,scale,sx,mode,view,feet,events};
 const steps=Math.max(minSteps,Math.ceil(dist/stride)+1),step=dist/steps;
 for(let i=0;i<steps;i++){
  const k=i%2,last=i>=steps-2;
  const start=duration*timeForProgress(i/steps),end=duration*timeForProgress((i+1)/steps);
  // Swing leg reaches ahead of pelvis; last two contacts settle into standing stance.
  const target=last?to+dir*(k===0?-spacing:spacing):from+dir*(step*(i+1)+step*.48);
  const previous=events[k].length?events[k].at(-1).target:feet[k];
  const lead=mode==='run'&&i>0&&i<steps-1?.16:0;
  events[k].push({start:Math.max(0,start-(end-start)*lead),end,from:previous,target,k});
 }
 return {from,to,duration,dir,scale,sx,mode,view,feet,events};
}
export function sampleMotion(plan,t){
 const u=clamp01(t/plan.duration),x=lerpM(plan.from,plan.to,progress(u)),env=sm(u/.13)*sm((1-u)/.13);let cycle=0;
 const feet=plan.events.map((list,k)=>{let world=plan.feet[k],lift=0,planted=true,phase=0;
 for(const e of list){if(t>=e.end){world=e.target;continue}if(t>=e.start){const f=clamp01((t-e.start)/(e.end-e.start));world=lerpM(e.from,e.target,sm(f));lift=(plan.mode==='run'?74:plan.mode==='sneak'?25:48)*Math.sin(Math.PI*f)**1.45;planted=false;phase=f;cycle=Math.max(cycle,Math.sin(Math.PI*f));}break}
 return {k:k===0?-1:1,world,lift,planted,phase,local:(world-x)/(plan.dir*plan.scale*plan.sx)};});
 const flight=feet.every(f=>!f.planted);const armSwing=Math.max(-1,Math.min(1,(feet[1].local-feet[0].local)/(plan.mode==='run'?165:120)));
 const baseDrop=-15.3+env*(plan.mode==='run'?13-7*cycle:1.0*cycle);
 // Reachable pelvis height; no abrupt height switch at takeoff.
 const needed=Math.max(...feet.map(f=>262-f.lift-Math.sqrt(Math.max(1,277.6**2-(f.local-f.k*9)**2))));
 const drop=Math.max(baseDrop,needed);
 return {x,dir:plan.dir,view:plan.view,feet,drop,swing:armSwing,lean:env*(plan.mode==='run'?.10:plan.mode==='sneak'?.13:0),arm:env,mode:plan.mode,pelvisX:0,flight};
}
export function contactEvents(plan){return plan.events.flat().map(e=>({t:e.end,foot:e.k===0?'left':'right',x:e.target})).sort((a,b)=>a.t-b.t)}
export function solveLeg(hx,hy,fx,fy,upper=145,lower=133){
 const dx=fx-hx,dy=fy-hy,raw=Math.hypot(dx,dy),d=Math.max(Math.abs(upper-lower)+.01,Math.min(upper+lower-.01,raw));
 const ux=raw>1e-8?dx/raw:0,uy=raw>1e-8?dy/raw:1,a=(upper*upper-lower*lower+d*d)/(2*d),b=Math.sqrt(Math.max(0,upper*upper-a*a));
 return {knee:[hx+ux*a+uy*b,hy+uy*a-ux*b],error:Math.abs(d-raw)};
}
export function samplePosture({x,dir=1,view='side',from=0,to=0,t=0,duration=1,mode='crouch'}={}){
 const postureDrop=lerpM(from,to,sm(t/duration)),q=clamp01(postureDrop/(mode==='sit'?135:85)),drop=postureDrop-15.3*(1-q);
 return {x,dir,view,drop,swing:0,lean:mode==='sit'?.35*Math.sin(Math.PI*q):mode==='crouch'?.36*q:0,arm:0,mode,pelvisX:mode==='sit'?-88*q:mode==='crouch'?-34*q:0,seatBlend:mode==='sit'?q:0,feet:[{k:-1,local:-10,lift:0,planted:true},{k:1,local:10,lift:0,planted:true}]};
}
export function footRollAngle(planted, phase, mode = 'walk') {
  const scale = mode === 'run' ? 0.34 : mode === 'sneak' ? 0.14 : 0.22;
  if (planted) return 0;
  if (phase < 0.25) return scale * (1 - phase / 0.25);          // toe-off push
  if (phase > 0.72) return -scale * 0.85 * ((phase - 0.72) / 0.28); // heel-strike prep
  return 0;
}

export function turnPlan({ x, y = 1070, fromDir = 1, toDir = -1, duration = 0.42, h = 460 } = {}) {
  return { x, y, fromDir, toDir, duration: Math.max(0.12, duration), h };
}

export function sampleTurn(plan, t) {
  const u = clamp01(t / plan.duration);
  const dir = u < 0.5 ? plan.fromDir : plan.toDir;
  const view = u < 0.18 || u > 0.82 ? 'side' : u < 0.38 || u > 0.62 ? 'three-quarter' : 'front';
  const dip = 8 * Math.sin(Math.PI * u);
  const stepShift = Math.sin(Math.PI * u) * 6 * plan.fromDir;
  return {
    x: plan.x + stepShift,
    dir,
    view,
    drop: -15.3 + dip,
    swing: 0,
    lean: 0.03 * Math.sin(Math.PI * u),
    arm: 0,
    mode: 'turn',
    pelvisX: 0,
    flight: false,
    feet: [
      { k: -1, local: -10 + stepShift * 0.4, lift: u > 0.35 && u < 0.65 ? 10 * Math.sin(Math.PI * (u - 0.35) / 0.3) : 0, planted: !(u > 0.35 && u < 0.65), footAngle: 0 },
      { k: 1,  local: 10 - stepShift * 0.4,  lift: 0, planted: true, footAngle: 0 }
    ]
  };
}

