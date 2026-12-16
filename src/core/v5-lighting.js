// Stage 6: authored 2D lighting. No physical ray tracing or automatic occlusion.
export function contactShadow(c,x,y,h,{direction=1,length=.45,opacity=.30}={}){
 c.save();c.translate(x,y);c.transform(1,0,direction*.50,1,0,0);let g=c.createRadialGradient(direction*h*.14,-h*.035,0,direction*h*.14,-h*.035,h*.29);g.addColorStop(0,`rgba(4,9,16,${opacity})`);g.addColorStop(1,'rgba(4,9,16,0)');c.fillStyle=g;c.beginPath();c.ellipse(direction*h*.14,-h*.035,h*length,h*.07,-direction*.13,0,Math.PI*2);c.fill();c.restore();
}
export function lightPool(c,x,y,r,color='218,229,255',strength=.22){c.save();c.globalCompositeOperation='screen';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${color},${strength})`);g.addColorStop(.48,`rgba(${color},${strength*.34})`);g.addColorStop(1,`rgba(${color},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
export function flickerLevel(t){return 1-.55*Math.exp(-(((t-.72)/.075)**2))-.40*Math.exp(-(((t-1.34)/.12)**2))}
export function gradeLight(c,{tone='cool',amount=.10,edge=.23}={}){const w=c.canvas.width,h=c.canvas.height;c.save();c.globalCompositeOperation='multiply';c.fillStyle=tone==='warm'?`rgba(255,213,166,${amount})`:`rgba(157,192,243,${amount})`;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';const g=c.createRadialGradient(w*.5,h*.56,w*.28,w*.5,h*.56,h*.69);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(3,8,17,${edge})`);c.fillStyle=g;c.fillRect(0,0,w,h);c.restore()}
// Darkness with soft cone cutout. mask must be a separate canvas of identical size.
export function flashlightLight(c,mask,{x,y,angle=-Math.PI/2,range=900,spread=.32,ambient=.61}={}){
 const m=mask.getContext('2d'),w=c.canvas.width,h=c.canvas.height;m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,w,h);m.fillStyle=`rgba(3,8,17,${ambient})`;m.fillRect(0,0,w,h);m.globalCompositeOperation='destination-out';m.filter='blur(15px)';
 const cone=(a,s,r,alpha)=>{let g=m.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(0,0,0,${alpha})`);g.addColorStop(.6,`rgba(0,0,0,${alpha*.83})`);g.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=g;m.beginPath();m.moveTo(x,y);m.arc(x,y,r,a-s,a+s);m.closePath();m.fill()};
 cone(angle,spread*1.22,range,.28);cone(angle,spread,range,.86);cone(angle,spread*.76,range,.70);m.filter='none';m.globalCompositeOperation='source-over';c.drawImage(mask,0,0);c.save();c.globalCompositeOperation='screen';c.filter='blur(13px)';let g=c.createRadialGradient(x,y,0,x,y,range);g.addColorStop(0,'rgba(255,235,181,.18)');g.addColorStop(1,'rgba(255,235,181,0)');c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.arc(x,y,range,angle-spread,angle+spread);c.closePath();c.fill();c.restore();
}

export function lightShaft(c, { x0, y0, x1, y1, widthTop = 60, widthBottom = 210, color = '175,212,245', strength = 0.16, time = 0 } = {}) {
  c.save();
  c.globalCompositeOperation = 'screen';
  const g = c.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, `rgba(${color},${strength})`);
  g.addColorStop(0.75, `rgba(${color},${strength * 0.35})`);
  g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x0 - widthTop / 2, y0);
  c.lineTo(x0 + widthTop / 2, y0);
  c.lineTo(x1 + widthBottom / 2, y1);
  c.lineTo(x1 - widthBottom / 2, y1);
  c.closePath();
  c.fill();
  // Floating dust motes inside beam
  for (let i = 0; i < 14; i++) {
    const f = ((i * 0.37 + time * 0.08) % 1);
    const mx = x0 + (x1 - x0) * f + Math.sin(time * 1.4 + i) * 18;
    const my = y0 + (y1 - y0) * f;
    c.fillStyle = `rgba(${color},${strength * 1.8 * Math.sin(Math.PI * f)})`;
    c.beginPath();
    c.arc(mx, my, 1.5 + (i % 2), 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

export function lightningFlash(t, strikes = [2.4, 9.8]) {
  let flash = 0;
  for (const s of strikes) {
    const d = t - s;
    if (d >= 0 && d < 0.38) {
      flash = Math.max(flash, Math.exp(-d * 18) + 0.55 * Math.exp(-((d - 0.14) ** 2) / 0.0018));
    }
  }
  return Math.min(1, flash);
}
