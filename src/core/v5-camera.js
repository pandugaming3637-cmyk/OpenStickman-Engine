// Stage 6: deterministic, resolution-independent 2D camera and layered composite.
const clampCam=(x,a,b)=>Math.min(b,Math.max(a,x));
const easeCam=u=>{u=clampCam(u,0,1);return u*u*(3-2*u)};
export function sampleCamera(t,{duration=1,from=[360,640,1],to=from,follow=null,width=720,height=1280,shake=0}={}){
 const u=easeCam(t/Math.max(.001,duration)),z=Math.max(1,from[2]+(to[2]-from[2])*u),w=width/z,h=height/z;
 let x=from[0]+(to[0]-from[0])*u,y=from[1]+(to[1]-from[1])*u;
 if(follow){x=follow[0];y=follow[1]}
 x=clampCam(x+shake*Math.sin(t*33),w/2,width-w/2);y=clampCam(y+shake*Math.sin(t*47),h/2,height-h/2);
 return {x,y,z,w,h,left:x-w/2,top:y-h/2,width,height};
}
export function projectCamera(cam,x,y){return [(x-cam.left)*cam.z,(y-cam.top)*cam.z]}
export function drawCamera(c,world,cam){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(world,cam.left,cam.top,cam.w,cam.h,0,0,c.canvas.width,c.canvas.height);c.restore()}
// Independent foreground plane: bigger image-space displacement than the world.
export function drawForeground(c,cam,draw,{depth=1.6}={}){
 c.save();c.scale(c.canvas.width/cam.width,c.canvas.height/cam.height);c.translate(cam.width/2,cam.height/2);c.scale(cam.z,cam.z);c.translate(-cam.width/2-(cam.x-cam.width/2)*depth,-cam.height/2-(cam.y-cam.height/2)*depth);draw(c);c.restore();
}

export function sampleCinematicCamera(t, {
  duration = 1,
  from = [360, 640, 1],
  to = from,
  keyframes = null,
  follow = null,
  followLag = 0,
  width = 720,
  height = 1280,
  shake = 0,
  handheld = 0,
  dutch = 0
} = {}) {
  let cx, cy, cz;
  if (Array.isArray(keyframes) && keyframes.length >= 2) {
    let a = keyframes[0], b = keyframes.at(-1);
    for (let i = 1; i < keyframes.length; i++) {
      if (t <= keyframes[i].at) { a = keyframes[i - 1]; b = keyframes[i]; break; }
    }
    const span = Math.max(1e-4, b.at - a.at);
    const u = easeCam((t - a.at) / span);
    cx = a.cam[0] + (b.cam[0] - a.cam[0]) * u;
    cy = a.cam[1] + (b.cam[1] - a.cam[1]) * u;
    cz = a.cam[2] + (b.cam[2] - a.cam[2]) * u;
  } else {
    const u = easeCam(t / Math.max(0.001, duration));
    cx = from[0] + (to[0] - from[0]) * u;
    cy = from[1] + (to[1] - from[1]) * u;
    cz = from[2] + (to[2] - from[2]) * u;
  }
  if (follow) {
    const k = followLag > 0 ? 1 - Math.exp(-3.5 / followLag) : 1;
    cx = cx + (follow[0] - cx) * k;
    cy = cy + (follow[1] - cy) * k;
  }
  const ca=Math.abs(Math.cos(dutch)),sa=Math.abs(Math.sin(dutch));
  const minSafeZoom = Math.max(ca+height/width*sa,ca+width/height*sa);
  const z = Math.max(1, minSafeZoom, cz);
  const w = width / z, h = height / z;
  const driftX = handheld * (Math.sin(t * 1.7) * 0.65 + Math.sin(t * 3.1) * 0.35);
  const driftY = handheld * (Math.cos(t * 1.3) * 0.65 + Math.sin(t * 2.7) * 0.35);
  const ex=(ca*w+sa*h)/2,ey=(sa*w+ca*h)/2;
  const x = clampCam(cx + driftX + shake * Math.sin(t * 33), ex, width - ex);
  const y = clampCam(cy + driftY + shake * Math.sin(t * 47), ey, height - ey);
  return { x, y, z, w, h, left: x - w / 2, top: y - h / 2, width, height, dutch };
}

export function drawCameraV52(c,world,cam){
 c.save();c.setTransform(1,0,0,1,0,0);c.translate(c.canvas.width/2,c.canvas.height/2);c.rotate(cam.dutch||0);c.scale(c.canvas.width/cam.w,c.canvas.height/cam.h);c.translate(-cam.x,-cam.y);c.drawImage(world,0,0,cam.width,cam.height);c.restore();
}
