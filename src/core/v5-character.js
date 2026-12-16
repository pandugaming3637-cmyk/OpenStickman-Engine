import {drawHand73,wrist73,handMirror73} from './v73-hands.js';
import {EXTRA_PERF,applySpeech,resolveWorldGaze,autoBlinks} from './v52-performance.js';
import {footRollAngle} from './v5-motion.js';
// Enhanced Stickman V5: Stage 1 revision B canvas character rig. Local coordinates; ground at y=0.
// Art is procedural. Motion and hand constraints are still prototype-only.
import {ctx} from './lib.js';
import {solveArm,solveDrivingArm} from './v5-interactions.js';
import {solveLeg} from './v5-motion.js';
const INK='#080d15', EDGE='#627080';
const presets={sam:{coat:'#384c45',pants:'#1f2629',hair:'#2c1e18',style:'parted'},elena:{coat:'#4f354c',pants:'#222430',hair:'#19141c',style:'bob'},detective:{coat:'#4a4339',pants:'#23262d',hair:'#262930',style:'parted',accessories:['badge']},nurse:{coat:'#9aa8b2',pants:'#32424d',hair:'#3b2820',style:'bun',accessories:['badge']},alex:{coat:'#263342',pants:'#202936',hair:'#10151e',style:'swept'},mia:{coat:'#94373e',pants:'#232b39',hair:'#211b27',style:'ponytail'},ryan:{coat:'#245379',pants:'#3d4145',hair:'#171e29',style:'cap'},kid:{coat:'#b18330',pants:'#303947',hair:'#342830',style:'tousled',scale:.76},elder:{coat:'#72503b',pants:'#343941',hair:'#b6bbc2',style:'elder'}};
function path(d,fill,stroke=INK,w=5){const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke(p)}}
function ell(x,y,rx,ry,fill,stroke=null,w=4){ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function line(points,c,w){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
function shade(hex,f){let n=parseInt(hex.slice(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,'0')).join('')}
function grad(x0,x1,c){let g=ctx.createLinearGradient(x0,0,x1,0);g.addColorStop(0,shade(c,.68));g.addColorStop(.45,c);g.addColorStop(1,shade(c,1.24));return g}
function sleeve(points,c,width){line(points,INK,width+10);line(points,shade(c,.72),width);line(points.slice(0,2),c,width-8);line(points.slice(1),c,width-10);}
function shoe(x,y,k,side,angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(side?1:k,1);path('M -19 -24 Q -5 -31 14 -23 L 28 -14 Q 48 -14 49 -3 L 47 6 Q 14 12 -26 5 L -27 -12 Z','#18222e');path('M -27 -2 Q 11 4 48 -4 L 47 6 Q 14 12 -26 5 Z','#c5ced6',INK,3);path('M 22 -14 Q 40 -15 47 -6 L 23 -3 Z','#dce4ea',INK,2);for(let i=0;i<3;i++)line([[3+i*6,-19+i*2],[16+i*6,-15+i*2]],'#aebbc5',3);ctx.restore()}
function hand(x,y,angle=0,grip=false,open=false){ctx.save();ctx.translate(x,y);ctx.rotate(angle);path(open?'M -9 -15 Q -14 -18 -16 -11 L -15 4 Q -22 0 -23 6 Q -22 11 -12 18 Q -4 22 6 17 L 15 4 Q 18 -2 14 -4 Q 11 -6 8 1 L 9 -12 Q 7 -18 3 -14 L 1 -2 L -1 -17 Q -4 -22 -7 -17 L -7 -2 Z':grip?'M -12 -15 Q -5 -19 7 -15 Q 15 -12 15 -2 L 14 10 Q 9 18 -2 16 Q -13 16 -15 7 L -15 -4 Q -19 -9 -13 -12 Z':'M -12 -14 Q 0 -19 12 -14 L 14 -2 L 11 14 Q 4 21 -5 18 Q -14 16 -15 7 L -15 -4 Z','#e7e8e7',INK,3.5);if(grip)line([[8,-3],[4,6],[8,9]],'#a0aab3',2);ctx.restore()}
// Lever-specific grip; the curled fingers and thumb overlap the handle center.
function leverHand(x,y,angle){ctx.save();ctx.translate(x,y);ctx.rotate(angle);path('M -9 -16 Q -17 -15 -16 -6 L -15 5 Q -14 13 -7 14 L 8 13 Q 14 11 14 5 L 13 -5 Q 13 -10 8 -11 L 2 -11 L 0 -16 Q -3 -20 -9 -16 Z','#e7e8e7',INK,3);path('M -12 -8 Q -7 -12 -2 -8 L 3 -2 Q 4 2 1 4 Q -3 6 -7 1 L -11 -1 Z','#f1f2f1','#788591',1.8);for(let j=0;j<3;j++)line([[3+j*3,-5],[4+j*3,4]],'#8b98a1',1.7);ctx.restore()}
// Independent eye, eyebrow and mouth shapes. Legacy moods remain supported.
export const EXPRESSIONS=Object.freeze(['neutral','slight-smile','suspicious','confused','worried','shocked','scared','terrified','panic-scream','angry','sad','crying','exhausted','sinister-grin','relieved',...Object.keys(EXTRA_PERF)]);
const aliases={calm:'neutral',smile:'slight-smile',worry:'worried',surprise:'shocked',shock:'shocked',fear:'scared',panic:'panic-scream',tired:'exhausted'};
const moodName=m=>aliases[m]||(EXPRESSIONS.includes(m)?m:'neutral');
// Stage 2: deterministic geometry-based performance, independent of playback rate.
// eye width, height, pupil radius, lid slope, inner/outer brow lift, brow height,
// mouth width, top/bottom curvature, corner slope, teeth, tongue, tears,
// head tilt, torso lean, arm lift/spread, shoulder hunch, eye smile.
const PERF={
 ...EXTRA_PERF,
 // width, aperture, pupil, lid slope, brow inner/outer/rise, mouth width/top/bottom/asymmetry,
 // teeth/tongue/tears, head tilt, body lean, arm lift/spread, shoulder hunch, eye-smile.
 neutral:[14,18,11,0,0,0,0,11,0,0,0,0,0,0,0,0,0,0,0,0],
 'slight-smile':[14,16,11,0,1,0,0,17,4,5,-1,0,0,0,.022,-.015,0,2,0,.15],
 suspicious:[16,10,10,4,-5,3,-2,13,0,0,-2,0,0,0,-.055,.025,6,5,2,0],
 confused:[15,17,10,0,4,0,1,8,-2,6,1,0,0,0,.075,-.025,12,6,2,0],
 worried:[15,15,10,-2,7,-3,1,14,-5,-2,0,0,0,0,-.025,.04,18,3,6,0],
 shocked:[18,23,8,0,3,2,6,10,-11,17,0,0,.35,0,-.035,-.075,27,13,10,0],
 scared:[16,19,9,-2,8,-3,3,15,-7,3,0,.55,0,0,-.045,.07,46,9,12,0],
 terrified:[18,24,6,-1,9,-2,5,16,-11,12,0,.4,.35,0,-.05,-.065,65,16,17,0],
 'panic-scream':[18,22,7,-1,10,-1,5,18,-17,34,0,.65,.55,0,-.055,-.095,100,23,19,0],
 angry:[17,10,10,9,-9,4,-2,16,-7,2,0,.65,0,0,.025,.075,16,12,5,0],
 sad:[15,10,9,-3,8,-4,-1,12,-5,-5,0,0,0,0,.075,.07,0,-5,-4,0],
 crying:[15,4,8,-2,9,-4,1,16,-10,9,0,0,.35,1,.035,.085,55,1,10,.15],
 exhausted:[15,6,10,0,0,-3,-4,10,-2,1,0,0,0,0,.065,.09,0,-7,-5,0],
 'sinister-grin':[16,10,9,7,-5,3,-2,19,3,8,-4,.25,0,0,-.05,.045,3,2,0,0],
 relieved:[15,1,8,0,0,0,-1,15,4,6,0,0,0,0,.022,-.04,5,5,-5,1]
};
const limit=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=v=>{v=limit(v);return v*v*(3-2*v)};
const mix=(a,b,v)=>a+(b-a)*v;
export function samplePerformance(t,keys=[],options={}){
 const list=keys.length?keys:[{at:0,mood:'neutral'}];
 let a=list[0],b=a;
 for(let i=1;i<list.length;i++){if(t<list[i].at){b=list[i];break}a=list[i];b=a}
 const duration=Math.max(.001,Math.min(b.transition??.45,b.at-a.at||.45));
 const u=a===b?0:smooth((t-(b.at-duration))/duration);
 const pa=PERF[moodName(a.mood)],pb=PERF[moodName(b.mood)],v=pa.map((n,i)=>mix(n,pb[i],u));
 const ga=a.gaze||[0,0],gb=b.gaze||[0,0];
 const gaze=[limit(mix(ga[0],gb[0],u),-1,1),limit(mix(ga[1],gb[1],u),-1,1)];
 // Distinct emotion intensities, with the same neutral geometry as baseline.
 const strength=limit(options.intensity??mix(a.intensity??1,b.intensity??1,u));
 for(let i=0;i<v.length;i++)v[i]=mix(PERF.neutral[i],v[i],strength);
 const asymmetry=m=>({confused:4,suspicious:2.5,'sinister-grin':1.8}[moodName(m)]||0);
 const asym=mix(asymmetry(a.mood),asymmetry(b.mood),u)*strength;
 const cry=mix(moodName(a.mood)==='crying'?1:0,moodName(b.mood)==='crying'?1:0,u)*strength;
 // Asymmetric blink: fast close, slower reopen. No randomness or frame state.
 let blink=0;const times=options.blinks??(options.blinkSeed!==undefined?autoBlinks(Math.max(20,t+3),options.blinkSeed):[1.8,4.6,8.1,11.7]);
 for(const start of times){const d=t-start;if(d>=0&&d<.19)blink=Math.max(blink,d<.065?smooth(d/.065):1-smooth((d-.065)/.125))}
 return {v,gaze,blink,asym,cry,mood:moodName(u>.5?b.mood:a.mood)};
}
function animatedFace(perf,profile,offset){
 const [ew,eh,pr,slope,inner,outer,rise,mw,top,bottom,slant,teeth,tongue,tears,tilt,lean,armLift,spread,hunch,smile]=perf.v;
 const eyes=profile?[52]:[-35,35];
 for(const e of eyes){
  const k=e<0?-1:1;ctx.save();ctx.translate(e+offset,-575);ctx.scale(k,1);
  // Brows are lower and clear of most fringe. Inner corners respond independently.
  const asym=k*(perf.asym||0),by=v=>Math.max(-36,v);
  path(`M -17 ${by(-27-inner-rise-asym)} Q -2 ${by(-29-(inner+outer)*.5-rise-asym)} 17 ${by(-27-outer-rise-asym)}`,null,INK,4.3);
  const aperture=Math.max(0,(eh+asym*.35)*(1-perf.blink)),lid=slope*(1-perf.blink);
  // Blend to a single relaxed lid as the eye closes (no creases or panic strokes).
  if(aperture<2.4){path(`M ${-ew} 0 Q 0 ${3-9*limit(smile)} ${ew} 0`,null,INK,3.5)}
  else{
   const outline=`M ${-ew} ${lid*.45} C ${-ew*.95} ${-aperture*1.23+lid*.4} ${ew*.91} ${-aperture*1.15-lid*.65} ${ew} ${-lid*.45} C ${ew*.94} ${aperture*.92-lid*.25} ${-ew*.92} ${aperture*.91+lid*.2} ${-ew} ${lid*.45} Z`;
   path(outline,'#f7f8f8',INK,2.6);ctx.save();ctx.clip(new Path2D(outline));
   const px=perf.gaze[0]*k*Math.max(2,ew-pr*.65)*.68,py=perf.gaze[1]*Math.max(2,aperture-pr*.5)*.55;
   ell(px,py,pr,pr*1.42,INK);ell(px-2*k,py-4,1.9,2.6,'#edf3f8');ctx.restore();
  }ctx.restore();
 }
 ctx.save();ctx.translate(offset+(profile?61:0),-535);
 // Shared mouth path: closed smiles/frowns stay thin; only genuine open mouths have interior.
 const mouth=`M ${-mw} ${-slant} C ${-mw*.8} ${top} ${mw*.8} ${top} ${mw} ${slant} C ${mw*.8} ${bottom} ${-mw*.8} ${bottom} ${-mw} ${-slant} Z`;
 if(Math.abs(bottom-top)<3.5){path(`M ${-mw} ${-slant} Q 0 ${(top+bottom)/2} ${mw} ${slant}`,null,INK,3.3)}
 else{path(mouth,INK,INK,2.7);ctx.save();ctx.clip(new Path2D(mouth));
 if(teeth>.015){ctx.globalAlpha=limit(teeth);path(`M ${-mw} -26 L ${mw} -26 L ${mw} ${top*.18} Q 0 ${top*.5+3} ${-mw} ${top*.18} Z`,'#f3f4f3',null)}
 if(tongue>.015){ctx.globalAlpha=limit(tongue);ell(0,Math.max(2,bottom*.38),mw*.42,Math.max(2,bottom*.19),'#9d606a')}ctx.restore();}ctx.restore();
 // Only crying has tears. Fear, terror and panic remain completely unmarked.
 if((perf.cry||0)>.08){ctx.save();ctx.globalAlpha=limit(perf.cry);tear(offset-39,-548,.45);if(!profile)tear(offset+40,-544,.48);ctx.restore()}
}
function tear(x,y,size=1){ctx.save();ctx.translate(x,y);ctx.scale(size,size);path('M 0 -14 C -5 -4 -12 4 -10 11 Q 0 24 10 11 C 12 3 5 -5 0 -14 Z','#83c7e7','#407b9d',1.8);ctx.restore()}
// Sculpted, individually outlined locks; separate silhouettes for each preset.
function hairArt(style,hair,back,side){
 const hg=grad(-122,122,hair),hi=shade(hair,1.9),lo=shade(hair,.66);
 const lock=(d)=>path(d,grad(-115,115,hair),lo,2.6);
 const shine=d=>path(d,null,hi,3.3);
 if(['bob','bun','parted','hooded','braid'].includes(style)){
  if(style==='hooded'){path('M -117 -570 Q -139 -705 0 -738 Q 139 -705 117 -570 L 100 -540 L 96 -627 Q 90 -711 0 -714 Q -90 -711 -96 -627 L -100 -540 Z',hg,INK,6);shine('M -108 -620 Q -110 -710 -16 -727');return;}
  if(style==='bun')ell(15,-704,45,34,hg,INK,4);
  path(style==='bob'?'M -108 -550 Q -132 -690 -37 -712 Q 70 -736 111 -651 L 112 -540 L 80 -550 L 78 -628 Q 45 -652 20 -680 Q -20 -644 -80 -620 L -80 -545 Z':'M -104 -576 Q -133 -663 -65 -701 Q 26 -735 101 -666 Q 121 -621 101 -576 L 79 -606 L 73 -641 Q 40 -645 15 -682 Q -21 -641 -76 -625 L -88 -576 Z',hg,INK,5);
  if(back){lock('M -103 -643 Q -79 -717 0 -704 Q 74 -716 108 -641 L 82 -570 Q 0 -550 -82 -570 Z');}else{lock('M -108 -637 Q -103 -704 -5 -710 Q 5 -687 -21 -658 Q -62 -631 -93 -617 Z');lock('M 10 -705 Q 91 -710 107 -643 L 90 -609 Q 61 -647 42 -666 Z');}shine('M -85 -659 Q -45 -704 -11 -697 M 32 -697 Q 76 -692 94 -648');return;
 }
 if(style==='cap'){
  path('M -106 -578 Q -124 -635 -96 -658 Q -74 -692 0 -687 Q 90 -694 109 -625 L 102 -572 Q 84 -590 78 -606 Q 69 -588 49 -602 L 20 -622 L -7 -599 L -31 -620 Q -48 -595 -66 -601 L -79 -576 Z',hg,INK,5);
  path(back?'M -112 -627 Q -114 -711 0 -713 Q 113 -711 115 -627 Q 0 -606 -112 -627 Z':'M -112 -633 Q -111 -708 -9 -711 Q 91 -721 109 -638 Q 0 -611 -112 -633 Z',grad(-112,112,'#354355'),INK,5);
  if(back){path('M -43 -640 Q 0 -679 43 -640 L 43 -624 L -43 -624 Z',lo,INK,4);line([[-44,-622],[44,-622]],'#687a8d',5)}else{path('M -110 -633 Q 4 -648 113 -637 Q 142 -625 149 -614 Q 112 -601 74 -611 Q -20 -625 -110 -622 Z','#263342',INK,4);shine('M -87 -633 Q 20 -644 99 -633')}
  path('M -9 -707 Q -48 -677 -45 -636 M -5 -707 Q 35 -682 43 -638',null,'#657487',3);return;
 }
 if(style==='elder'){
  path('M -101 -580 Q -124 -632 -92 -672 Q -57 -716 16 -704 Q 92 -705 108 -651 L 103 -580 L 82 -619 Q 71 -656 40 -666 Q -15 -633 -61 -644 L -83 -605 Z',hg,INK,5);
  if(back){lock('M -91 -668 Q -34 -721 11 -701 Q -28 -652 -55 -570 Q -99 -599 -91 -668 Z');lock('M 11 -701 Q 89 -704 105 -650 L 74 -566 Q 58 -630 11 -701 Z')}
  else{lock('M -105 -634 Q -90 -704 -9 -704 Q -40 -681 -58 -650 Q -80 -646 -105 -634 Z');lock('M -74 -660 Q -14 -726 61 -689 Q 20 -684 -1 -652 Q -40 -635 -74 -660 Z');lock('M 4 -651 Q 58 -684 71 -681 Q 106 -657 106 -615 Q 79 -640 60 -648 Z')}
  for(let i=0;i<4;i++)shine(`M ${-81+i*23} -663 Q ${-48+i*22} -697 ${-17+i*20} -683`);return;
 }
 if(style==='ponytail'){
  path('M -105 -583 Q -121 -630 -91 -673 Q -48 -719 13 -706 Q 98 -707 110 -634 L 99 -571 Q 82 -585 78 -624 Q 62 -657 36 -669 Q -9 -637 -52 -612 L -71 -575 L -82 -601 Z',hg,INK,5);
  if(back){lock('M -104 -630 Q -91 -705 -22 -703 Q -54 -648 -50 -575 Q -83 -586 -104 -630 Z');lock('M -22 -703 Q 65 -719 103 -652 Q 70 -618 58 -573 Q 10 -581 -50 -575 Q -53 -645 -22 -703 Z');shine('M -18 -690 Q -49 -647 -48 -598 M 27 -690 Q 66 -656 59 -603')}
  else{lock('M -105 -628 Q -88 -695 -9 -704 Q -27 -666 -78 -605 L -91 -577 Q -85 -609 -105 -628 Z');lock('M -75 -638 Q -42 -704 30 -701 Q 61 -686 70 -669 Q 18 -672 -6 -638 Q -31 -614 -75 -607 Q -61 -620 -75 -638 Z');lock('M 42 -689 Q 114 -667 107 -604 L 99 -571 Q 84 -610 76 -638 Q 66 -661 42 -689 Z');shine('M -85 -637 Q -60 -685 -17 -693 M -47 -638 Q -7 -677 33 -686 M 69 -677 Q 95 -645 99 -609')}
  return;
 }
 if(style==='tousled'){
  path('M -109 -598 Q -131 -625 -113 -643 Q -132 -660 -104 -674 Q -104 -701 -75 -691 Q -53 -721 -25 -704 Q 3 -729 31 -706 Q 67 -724 81 -690 Q 115 -698 116 -666 Q 139 -651 115 -628 Q 122 -605 100 -581 L 82 -607 Q 65 -590 53 -618 Q 25 -596 5 -624 Q -22 -599 -42 -624 Q -66 -597 -80 -617 L -95 -584 Z',hg,INK,5);
  if(back){lock('M -109 -629 Q -120 -687 -64 -698 Q -27 -707 -24 -665 Q -42 -611 -76 -580 Q -110 -596 -109 -629 Z');lock('M -24 -665 Q -25 -714 34 -705 Q 104 -711 116 -649 Q 97 -601 66 -574 Q 18 -555 -19 -585 Q 7 -634 -24 -665 Z')}
  else{lock('M -111 -645 Q -116 -690 -68 -694 Q -30 -706 -34 -668 Q -62 -627 -94 -608 Q -79 -640 -111 -645 Z');lock('M -55 -670 Q -28 -721 20 -699 Q 52 -686 30 -652 Q 11 -626 -27 -623 Q -2 -648 -7 -666 Q -23 -645 -55 -670 Z');lock('M 20 -698 Q 61 -717 96 -681 Q 129 -655 108 -619 Q 95 -609 83 -628 Q 66 -610 46 -633 Q 72 -652 49 -669 Z')}
  shine('M -94 -664 Q -77 -686 -55 -681 M -22 -688 Q 9 -704 19 -679 M 57 -686 Q 83 -683 94 -652');return;
 }
 // Alex: asymmetric swept fringe, tapered layered spikes, dark blue highlights.
 if(back){path('M -105 -574 Q -124 -613 -105 -645 L -130 -652 Q -102 -671 -76 -676 L -97 -693 Q -65 -691 -38 -699 L -50 -715 Q -9 -705 13 -715 L 10 -727 Q 39 -717 50 -703 Q 107 -700 118 -648 L 106 -582 L 85 -593 L 67 -551 L 43 -568 L 18 -546 L -5 -563 L -36 -549 L -58 -576 L -82 -563 Z',hg,INK,5);lock('M -100 -648 Q -72 -694 -19 -703 Q -51 -650 -59 -578 Q -96 -602 -100 -648 Z');lock('M -19 -703 Q 39 -725 69 -686 Q 35 -649 18 -560 Q -15 -579 -59 -578 Q -53 -651 -19 -703 Z');lock('M 69 -686 Q 116 -672 109 -622 L 85 -584 L 67 -551 L 43 -568 Q 43 -634 69 -686 Z');shine('M -85 -653 Q -58 -689 -29 -694 M -28 -605 Q -8 -674 23 -699 M 65 -604 Q 86 -648 85 -670');return;}
 path('M -104 -578 Q -120 -607 -104 -639 L -130 -644 Q -107 -664 -77 -673 L -98 -690 Q -63 -691 -38 -701 L -49 -716 Q -12 -706 15 -715 L 11 -730 Q 39 -720 56 -704 Q 109 -699 116 -652 Q 122 -617 103 -583 L 89 -606 L 78 -633 Q 56 -620 26 -614 L 45 -640 Q 6 -625 -27 -619 L -12 -642 Q -49 -617 -72 -589 L -80 -609 L -94 -575 Z',hg,INK,5);
 lock('M -121 -645 Q -92 -677 -37 -688 Q -66 -666 -76 -641 Q -101 -628 -121 -645 Z');
 lock('M -87 -676 Q -52 -707 15 -707 Q -4 -688 -36 -670 Q -67 -652 -90 -623 Q -78 -656 -87 -676 Z');
 lock('M -40 -698 Q -8 -715 26 -716 Q 59 -703 62 -687 Q 23 -685 -6 -655 Q -32 -626 -72 -589 Q -63 -622 -45 -647 Q -21 -670 -40 -698 Z');
 lock('M 26 -708 Q 72 -714 98 -677 Q 80 -685 59 -664 Q 41 -636 26 -614 L 45 -640 Q 11 -623 -27 -619 Q 0 -646 10 -674 Q 16 -690 26 -708 Z');
 lock('M 76 -687 Q 116 -674 116 -640 Q 119 -612 103 -583 Q 92 -616 78 -633 Q 90 -654 76 -687 Z');
 shine('M -108 -649 Q -80 -670 -59 -674 M -64 -652 Q -34 -688 7 -700 M -39 -643 Q -8 -676 29 -699 M 15 -645 Q 45 -684 72 -690 M 93 -673 Q 106 -648 104 -623');
}
export function actor({x,y,h=720,t=0,mode='idle',dir=1,mood='calm',coat,hold,view,character='alex',pants,hair,performance:perf,locomotion:motion,interaction,hairStyle,accessories,lookAt,speech,expressionIntensity,blinkSeed,rimLight,groundShadow=true}={}){
 const p={...(presets[character]||presets.alex)};p.style=hairStyle||p.style;accessories=accessories||p.accessories||[];
 // Targets are in world coordinates, not physical canvas pixels.
 const baseTransform=ctx.getTransform();
 const worldTarget=a=>a?baseTransform.transformPoint({x:a.target[0],y:a.target[1]}):null;
 if(!perf)perf=samplePerformance(t,[{at:0,mood,gaze:moodName(mood)==='sad'?[0,.55]:[0,0]}],{intensity:expressionIntensity,blinkSeed});coat=coat||p.coat;pants=pants||p.pants;hair=hair||p.hair;
 if(motion){x=motion.x;y=motion.y??y;dir=motion.dir;view=motion.view;mode=motion.mode;}
 const v=view||((mode==='walk'||mode==='run')?'three-quarter':'front'),back=v==='back'||v==='three-quarter-back',side=v==='side',quarter=v==='three-quarter'||v==='three-quarter-back',sx=side?.82:quarter?.84:1;
 const moving=mode==='walk'||mode==='run'||mode==='sneak',phase=t*Math.PI*2*(mode==='run'?2.4:1.4),swing=motion?motion.swing:(moving?Math.sin(phase):0),bob=motion?-motion.drop:moving?Math.abs(Math.cos(phase))*8:Math.sin(t*(2+Math.max(0,perf.v[18])*.13))*(1.15+Math.max(0,perf.v[18])*.025);
 const scale=h/720*(p.scale||1);if(lookAt)perf={...perf,gaze:resolveWorldGaze(x,y-595*scale,lookAt,dir,Math.max(100,h*.6))};if(speech)perf=applySpeech(perf,speech.mouth,speech.time??t,speech.speaker);ctx.save();ctx.translate(x,y);ctx.scale(dir*scale,scale);
 if(groundShadow)ell(0,2,107*sx,13,'#0006');ctx.scale(sx,1);
 // Back hair and ponytail sit behind the neck, not over the clothing.
 const drawBackHair=()=>{ if(p.style==='ponytail'||p.style==='braid'){ctx.save();const sway=motion?Math.max(-.12,Math.min(.12,-(motion.swing||0)*.085)):0;ctx.translate(-86,-649);ctx.rotate(sway);ctx.translate(86,649);path('M -66 -665 C -118 -710 -164 -665 -155 -614 C -145 -571 -184 -535 -151 -501 Q -129 -483 -111 -503 Q -139 -521 -119 -560 Q -92 -592 -104 -625 Q -104 -653 -66 -637 Z',grad(-165,-65,hair),INK,5);path('M -105 -665 Q -151 -655 -139 -608 Q -131 -571 -155 -536 Q -163 -518 -145 -505',null,shade(hair,1.9),4);ell(-86,-649,10,15,'#a4414c',INK,3);ctx.restore()}};if(!perf.handShapes)drawBackHair();
 const legs=[];for(const k of [-1,1]){const spread=side?19:45,hip=(motion?.pelvisX||0)+k*(side?9:spread*.73),anchor=motion?.feet.find(f=>f.k===k),foot=anchor?anchor.local:k*spread+swing*k*(mode==='run'?105:62),lift=anchor?anchor.lift:moving?Math.max(0,Math.cos(phase)*k)*(mode==='run'?60:35):0;legs.push({k,hip,foot,lift,angle:anchor?.footAngle??(anchor?footRollAngle(anchor.planted,anchor.phase??0,mode):0)})}
 for(const {k,hip,foot,lift,angle} of legs){const c=k===-1&&side?shade(pants,.52):pants;const [kx,ky]=motion?solveLeg(hip,-290-bob,foot,-28-lift).knee:[hip+(foot-hip)*.50+(moving?10:0),-151-lift*.5];sleeve([[hip,-290-bob],[kx,ky],[foot,-28-lift]],c,42);line([[kx-11,ky-14],[kx-13,ky+19]],shade(c,1.5),3);path(`M ${kx-15} ${ky-27} l 26 0 l -2 34 l -24 0 Z`,shade(c,.85),INK,2);line([[foot-17,-34-lift],[foot+17,-34-lift]],shade(c,1.5),3);shoe(foot,-10-lift,k,side||quarter,angle)}
 ctx.save();ctx.translate(motion?.pelvisX||0,-bob);if(perf){ctx.translate(0,-290);ctx.rotate(mode==='walk'?(perf.walkLean??0):motion&&mode==='run'?Math.min(motion.leanLimit??.14,Math.max(0,motion.lean+perf.v[15]*.12)):perf.v[15]+(motion?.lean||0));ctx.translate(0,290)}if(perf.handShapes){ctx.save();if(!back&&(!side||interaction?.headTilt||perf.profileTilt)){ctx.translate(0,-520);ctx.rotate(perf.v[14]);ctx.translate(0,520);}drawBackHair();ctx.restore();}const arm=(k,far=false)=>{const lift=perf?perf.v[16]:0,spread=perf?perf.v[17]:0,hunch=perf?perf.v[18]:0;const act=k===1?interaction:interaction?.offhand;const targetPixel=worldTarget(act);const idx=k===1?1:0,so=perf.shoulderOffset?.[idx]??[0,0];const shoulder=[k*(side?14:73)+(act?.shoulderForward||0)+so[0]+k*(motion?.shoulderSway??0),-457-hunch*.3+so[1]];let elbow,hx,hy;
 if(motion?.armAngles&&moving){const a=motion.armAngles[idx]*(mode==='run'?1.65:1),b=a+motion.armBend;elbow=[shoulder[0]+Math.sin(a)*79,shoulder[1]+Math.cos(a)*79];hx=elbow[0]+Math.sin(b)*77;hy=elbow[1]+Math.cos(b)*77;}
 else if(motion?.escape&&mode==='run'){const a=-k*swing*1.52*motion.arm-.15,b=a+1.45;elbow=[shoulder[0]+Math.sin(a)*79,shoulder[1]+Math.cos(a)*79];hx=elbow[0]+Math.sin(b)*77;hy=elbow[1]+Math.cos(b)*77;}
 else if(motion&&moving){const swingAngle=-k*swing*(mode==='run'?1.40:.62)*motion.arm;const a=swingAngle,b=a+(mode==='run'?1.02:.42);elbow=[shoulder[0]+Math.sin(a)*79,shoulder[1]+Math.cos(a)*79];hx=elbow[0]+Math.sin(b)*77;hy=elbow[1]+Math.cos(b)*77;}
 else if(motion?.seatBlend>0){const q=motion.seatBlend;elbow=[shoulder[0]+38*q,shoulder[1]+78];hx=elbow[0]+65*q;hy=elbow[1]+72-22*q;}
 else if(perf.armPose){const [a,b]=perf.armPose[k===1?1:0];elbow=[shoulder[0]+Math.sin(a)*79,shoulder[1]+Math.cos(a)*79];hx=elbow[0]+Math.sin(b)*77;hy=elbow[1]+Math.cos(b)*77;}
 else{elbow=[k*((side?22:104)+spread*.75)+swing*k*26,-375-lift*.28-hunch*.2];hx=k*((side?23:100)+spread*.65-lift*.14)+(hold&&k===1?62:0);hy=hold&&k===1?-414:-307-lift;}
 // Optional near-hand screen-space contact. Invert the actual body transform so rotation, facing and scale are respected.
 let contact=null;if(act){const m=ctx.getTransform(),p=m.inverse().transformPoint(targetPixel);const blend=limit(act.blend??1);if(blend>0){const target=[mix(hx,p.x,blend),mix(hy,p.y,blend)],sol=act.bend==='driving'?solveDrivingArm(shoulder,target,k):solveArm(shoulder,target);elbow=sol.elbow;[hx,hy]=sol.hand;if(act.bend===-1||act.bend==='inward'){const dx=hx-shoulder[0],dy=hy-shoulder[1],n=dx*dx+dy*dy;if(n>1e-8){const k=((elbow[0]-shoulder[0])*dx+(elbow[1]-shoulder[1])*dy)/n;const alt=[2*(shoulder[0]+k*dx)-elbow[0],2*(shoulder[1]+k*dy)-elbow[1]];const cost=e=>Math.abs(e[0]-shoulder[0])*.7+Math.max(0,shoulder[1]+40-e[1])*2+Math.max(0,Math.abs(e[0])-120)*2;if(act.bend===-1||Math.abs(alt[0])<Math.abs(elbow[0]))elbow=alt;}}const actual=m.transformPoint({x:hx,y:hy});contact={x:actual.x,y:actual.y,blend,error:Math.hypot(actual.x-targetPixel.x,actual.y-targetPixel.y),ikError:sol.error,side:k,elbowLocal:elbow.slice(),handLocal:[hx,hy]};}else{const actual=m.transformPoint({x:hx,y:hy});contact={x:actual.x,y:actual.y,blend,error:Math.hypot(actual.x-targetPixel.x,actual.y-targetPixel.y),ikError:0};}act.report?.(contact);}
 const col=far?shade(coat,.58):coat;const aa=Math.atan2(hy-elbow[1],hx-elbow[0]),ux=Math.cos(aa),uy=Math.sin(aa),wx=hx-ux*12,wy=hy-uy*12;sleeve([shoulder,elbow,[wx,wy]],col,38);line([[wx-uy*14,wy+ux*14],[wx+uy*14,wy-ux*14]],shade(col,1.5),4);let wrist=aa-Math.PI/2+(perf.wristOffsets?.[idx]??0);if(contact&&act.wristAngle!==undefined){const worldAngle=act.wristAngle;const inv=ctx.getTransform().inverse();const a=inv.transformPoint({x:0,y:0}),b=inv.transformPoint({x:Math.cos(worldAngle),y:Math.sin(worldAngle)});const want=Math.atan2(b.y-a.y,b.x-a.x);let delta=Math.atan2(Math.sin(want-wrist),Math.cos(want-wrist));wrist+=delta*contact.blend*.75;}if(contact&&act.leverGrip&&contact.blend>.8)leverHand(hx,hy,wrist);else if(perf.handShapes?.[idx]){const face=act?.handFace??perf.handFaces?.[idx]??'back';let target=null;if(contact&&act.fingerAngle!==undefined){const inv=ctx.getTransform().inverse(),a=inv.transformPoint({x:0,y:0}),b=inv.transformPoint({x:Math.cos(act.fingerAngle),y:Math.sin(act.fingerAngle)});target=Math.atan2(b.y-a.y,b.x-a.x);}const w=wrist73(aa,perf.wristOffsets?.[idx]??0,target,contact?.blend??0);drawHand73(ctx,hx,hy,w,perf.handShapes[idx],{mirror:handMirror73(k,face),face});perf.reportHand?.({k,face,angle:w,forearm:aa,mirror:handMirror73(k,face),hx,hy});}else hand(hx,hy,wrist,!!(contact&&contact.blend>.8&&act.grip!==false)||mode==='run',!!(contact&&act.open&&contact.blend>.45)||(!contact&&!!perf.openHands?.[idx]));if(interaction&&k===1&&interaction.prop){interaction.prop(ctx,hx,hy);if(interaction.grip!==false){ // thumb in front of prop, hand behind it
 ctx.save();ctx.translate(hx,hy);path('M -15 -5 Q -9 -11 2 -6 L 10 0 Q 11 7 3 9 L -9 5 Z','#e7e8e7',INK,3);ctx.restore();}}
 if(hold&&k===1&&!interaction)hold(hx,hy)};
 const frontHands=!!perf.handShapes&&!side&&!back; if(!frontHands)arm(-1,true);
 // Hoodie silhouette with shaped shoulders, hem, seam, pockets, and fabric highlights.
 path('M -34 -496 Q -77 -493 -90 -467 L -77 -396 L -65 -301 Q 0 -282 65 -301 L 77 -396 L 90 -467 Q 77 -493 34 -496 Z',grad(-95,95,coat),INK,7);
 path('M -35 -493 Q -54 -474 -50 -447 Q -19 -426 0 -454 Q 19 -426 50 -447 Q 54 -474 35 -493 Z',shade(coat,.75),INK,4);
 if(back){path('M -54 -475 Q 0 -511 54 -475 Q 49 -427 0 -421 Q -49 -427 -54 -475 Z',grad(-55,55,coat),INK,4);line([[0,-418],[0,-311]],shade(coat,1.35),3);path('M -48 -418 Q 0 -435 48 -418 L 53 -322 Q 0 -308 -53 -322 Z',shade(coat,.86),INK,4);line([[-39,-353],[39,-353]],shade(coat,1.5),4)}else if(side){line([[58,-452],[55,-318]],shade(coat,1.5),4);path('M -39 -417 L -12 -417 L -12 -337 L -39 -337 Z',shade(coat,.8),INK,3)}else{path('M -24 -466 L 0 -451 L 24 -466 L 17 -304 L -17 -304 Z','#bac4cb',INK,3);line([[0,-449],[0,-305]],'#111923',5);for(const k of [-1,1]){line([[k*32,-454],[k*28,-400]],'#a6b2be',3);line([[k*53,-361],[k*30,-336]],INK,5);line([[k*58,-360],[k*34,-335]],shade(coat,1.5),2)}}
 if(accessories.includes('badge')&&!back){path('M 31 -421 l 19 0 l -3 21 l -14 5 l -5 -5 Z','#c5ac68',INK,2)}if(accessories.includes('scarf')){line([[-33,-481],[30,-481]],'#754650',18);line([[30,-481],[43,-413]],'#754650',12)}
 line([[-61,-308],[0,-300],[61,-308]],shade(coat,1.3),4);if(frontHands)arm(-1,false);arm(1);
 // Neck and round pale stickman head. Side/back are explicit drawing variants, not mirrored front faces.
 path('M -23 -527 L -20 -480 Q 0 -465 20 -480 L 23 -527 Z','#b8c1cb',INK,5);
 ctx.save();if(side)ctx.scale(1.04,1);else if(quarter)ctx.scale(1.10,1);if(!back&&(!side||interaction?.headTilt||perf.profileTilt)){ctx.translate(0,-520);ctx.rotate(perf.v[14]);ctx.translate(0,520);}
 const yaw=back||side?0:Math.max(-1,Math.min(1,perf.headYaw||0));if(yaw){ctx.translate(yaw*9,0);ctx.scale(1-Math.abs(yaw)*.12,1);}const skin=ctx.createLinearGradient(-100,-650,105,-502);skin.addColorStop(0,'#f6f6f3');skin.addColorStop(.65,'#e6e9ec');skin.addColorStop(1,'#b7c4d0');
 if(side&&!back){path('M -94 -620 Q -91 -693 -13 -696 Q 64 -700 91 -648 Q 103 -625 101 -599 Q 103 -575 98 -546 Q 92 -514 53 -500 Q -4 -489 -52 -515 Q -99 -547 -94 -620 Z',skin,INK,7)}else ell(0,-595,102,100,back?hair:skin,INK,7);
 if(!back){ell(side?-60:-95,-575,12,18,'#d4dae0',INK,4);if(!side&&!quarter)ell(95,-575,12,18,'#d4dae0',INK,4);animatedFace(perf,side,(quarter?13:0)+yaw*21)}
 hairArt(p.style,hair,back,side);
 if(rimLight){ctx.save();ctx.globalAlpha=Math.min(.65,Math.max(0,rimLight.strength??.25));path('M -99 -610 Q -102 -665 -59 -688',null,rimLight.color||'#9dc3db',3);ctx.restore()}
 if((p.style==='elder'||accessories.includes('glasses'))&&!back){for(const e of side?[22]:[-35,35]){ctx.save();ctx.translate(e+(quarter?13:0),-581);path('M -23 -19 Q 0 -23 23 -19 L 23 18 Q 0 25 -23 18 Z',null,'#293039',5);ctx.restore()}if(!side)line([[-12+(quarter?13:0),-585],[12+(quarter?13:0),-585]],'#293039',4)}
 ctx.restore();ctx.restore();ctx.restore();
}
