import assert from 'node:assert/strict';
import {wrist73,handMirror73,fingerGeometry73,HAND_POSES,handShape73} from './src/core/v73-hands.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));let axes=0,poses=0;
for(let i=0;i<=360;i+=5){const a=i*Math.PI/180;for(let j=0;j<=360;j+=15){const target=j*Math.PI/180;for(const blend of [0,.25,.5,.75,1]){const w=wrist73(a,.14,target,blend);assert(Math.abs(wrap(w+Math.PI/2-a))<=55*Math.PI/180+1e-9);assert(Math.cos(w+Math.PI/2-a)>0);axes++;}}assert(Math.abs(wrap(wrist73(a,0,a)+Math.PI/2-a))<1e-9);}
for(const k of [-1,1]){assert.equal(handMirror73(k,'palm'),-k);assert.equal(handMirror73(k,'back'),k);}
for(const a of Object.keys(HAND_POSES))for(const b of Object.keys(HAND_POSES))for(let i=0;i<=20;i++){const pts=fingerGeometry73(handShape73(a,b,i/20));for(const finger of pts){assert(finger[1][1]>=finger[0][1]);assert(finger[2][1]>=finger[1][1]);}poses++;}
console.log(`V7.3.1: ${axes} wrist axis checks, ${poses} interpolated finger geometry checks, palm/back mirroring passed.`);
