import assert from 'node:assert/strict';
import {layers77,shadow77,door77,key77,pickup77,camera77,fog77,sit77} from './src/core/v77-environment.js';
let prevDoor=0,prevZoom=1;
for(let i=0;i<=400;i++){
 const t=i/100, p=layers77(t*115), d=door77(t), k=key77(t), f=pickup77(t), cam=camera77(t), s=sit77(t);
 assert(p.far<=p.mid&&p.mid<=p.world&&p.world<=p.near);
 assert(d.open>=prevDoor-1e-9&&d.open<=1);prevDoor=d.open;
 assert(Math.abs(d.target[0]-(d.hinge-d.width+17))<1e-9);
 for(const a of [d,k,f]){assert(a.blend>=0&&a.blend<=1);assert(a.target.every(Number.isFinite));}
 assert.equal(k.held,t>=.95);assert.equal(f.held,t>=1&&t<3.25);
 assert(cam.zoom>=prevZoom-1e-9&&cam.zoom<=1.65+1e-9);prevZoom=cam.zoom;
 assert(s>=0&&s<=1);
 for(let j=0;j<14;j++){let fog=fog77(t,j);assert(fog.x>=-190&&fog.x<910&&fog.alpha>=0&&fog.alpha<=1);}
 for(const lx of [100,360,620]){const sh=shadow77(360,1000,490,lx,320);assert(Math.sign(sh.dx)===Math.sign(360-lx));assert(sh.length<=490*.72);}
}
assert.deepEqual(pickup77(4).target,[405,780]);assert.deepEqual(key77(4).target,[454,755]);assert.equal(door77(4).blend,0);assert.equal(sit77(0),0);assert.equal(sit77(4),0);assert.equal(sit77(2),1);
console.log('V7.7: 401 timeline samples; 5,614 fog samples; 1,203 shadow-direction checks; stage endpoints passed.');
