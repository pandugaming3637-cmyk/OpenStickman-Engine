// Seat anchor is the projected cushion contact under the pelvis, floorY is the
// projected floor beneath the shoes. All dimensions are in unscaled scene pixels.
// Match the approved actor's local pelvis (-290), outline radius (26), and shoe sole.
export function seatPose({seatX,seatY,floorY,h,characterScale=1,view='side',dir=1}) {
 const s=h/720*characterScale,sx=view==='side'?.82:view.includes('three-quarter')?.84:1;
 if (![seatX,seatY,floorY,s].every(Number.isFinite)||s<=0||floorY<=seatY) throw new Error('Invalid seat geometry');
 const drop=264-(floorY-seatY)/s;
 if(drop<0||drop>180)throw new Error('Seat height incompatible with character scale');
 const pelvisX=-88;
 const x=seatX-dir*pelvisX*s*sx;
 // Keep foot targets ahead of the hips, within the fixed-length leg reach.
 const vertical=262-drop;
 const forward=Math.min(145,Math.sqrt(Math.max(0,270**2-vertical**2))-12);
 const spread=view==='side'?9:45*.73;
 const feet=[-1,1].map(k=>({k,local:pelvisX+k*spread+forward,lift:0,planted:true}));
 return {x,dir,view,drop,swing:0,lean:0,arm:0,mode:'sit',pelvisX,seatBlend:1,feet};
}
