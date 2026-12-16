// Original pale V5 hands, articulated in a stylized 2D silhouette. Palm anchor is fixed.
export const HAND_POSES=Object.freeze({relaxed:[.35,.40,.49,.58,.45],open:[0,0,0,0,.12],fist:[1,1,1,1,.88],point:[0,1,1,1,.72],grip:[.76,.83,.86,.90,.63],push:[.05,.06,.09,.12,.22],pinch:[.52,.88,.92,.96,.25]});
const clamp=n=>Math.min(1,Math.max(0,n));
export function handShape73(a='relaxed',b=a,u=0){if(!HAND_POSES[a]||!HAND_POSES[b])throw Error('Unknown hand pose');u=clamp(u);u=u*u*(3-2*u);return HAND_POSES[a].map((n,i)=>n+(HAND_POSES[b][i]-n)*u);}
// Angles use the forearm/finger axis (+Y in hand-local space), not the local X axis.
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function wrist73(forearm,offset=0,target=null,blend=1){
 const limit=Math.PI*55/180;
 const delta=target==null?0:wrap(target-forearm-offset);
 // Do not snap between opposite wrist bends when an unreachable target points behind the arm.
 const weight=target==null?0:clamp((Math.PI-Math.abs(delta))/(Math.PI/2));
 const d=offset+delta*clamp(blend)*weight;
 return forearm-Math.PI/2+Math.max(-limit,Math.min(limit,wrap(d)));
}
// k is the local arm side. A palm view has the opposite projected thumb side to a back view.
export function handMirror73(k,face='back'){if(k!==-1&&k!==1)throw Error('Invalid hand side');return face==='palm'?-k:k;}
export function fingerGeometry73(shape){return [17,20,18,14].map((L,i)=>{
 const k=clamp(shape[i]),x=-9+i*6;
 return [[x,6],[x+1.3*k,6+L*(.53-.28*k)],[x+1.7*k,6+L*(.88-.60*k)]];
});}
export function drawHand73(c,x,y,angle,shape,{mirror=1,face='back'}={}){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(mirror,1);const skin='#e7e8e7',ink='#080d15';
 const stroke=(points,w,col)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
 // Curl shortens the projected fingers instead of bending them backward across the wrist.
 const fingers=fingerGeometry73(shape);for(const pts of fingers){stroke(pts,7.5,ink);stroke(pts,5,skin);}
 c.beginPath();c.moveTo(-8,-15);c.quadraticCurveTo(-13,-7,-13,4);c.quadraticCurveTo(-13,12,-7,12);c.lineTo(8,12);c.quadraticCurveTo(13,11,13,4);c.quadraticCurveTo(12,-8,8,-15);c.closePath();c.fillStyle=skin;c.fill();c.strokeStyle=ink;c.lineWidth=2.6;c.stroke();
 const q=clamp(shape[4]),thumb=[[-10,-3],[-17+q*4,3],[-19+q*13,10+q*2]];stroke(thumb,10,ink);stroke(thumb,7,skin);
 if(face==='palm')stroke([[-8,3],[-3,8],[4,9]],1.3,'#9ca8b0');else {for(let i=0;i<4;i++)stroke([[-9+i*6,8],[-9+i*6,10]],.9,'#9ca8b0');}c.restore();
}
