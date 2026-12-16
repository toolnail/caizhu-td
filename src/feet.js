// Use the same pink pencil wash as the illustrated belly, sampled from
// an interior area of the supplied green-hat portrait. No extra atlas.
let pinkWash;
function bellyPink(c){
 if(pinkWash)return pinkWash;
 const tile=document.createElement('canvas');
 tile.width=tile.height=48;
 tile.getContext('2d').drawImage(Art.sprites.ink0.source,195,246,48,48,0,0,48,48);
 pinkWash=c.createPattern(tile,'repeat');
 pinkWash.setTransform(new DOMMatrix().scaleSelf(.31));
 return pinkWash;
}
// Open, continuous ink silhouettes. The foot and the shin share their two
// contours. No stroked disk on top of a different, already outlined limb.
const BARE_HEMS=new Set([19,20,21,22,23,24,25,26,27,33]);
const BOOT_RED=13,BOOT_RAIN=18,BOOT_PETAL=50;
function shoeFor(k){return k===BOOT_RAIN||k===BOOT_RED||k===BOOT_PETAL}
function openHip(q){return q.kid?BARE_HEMS.has(q.skin):![4,6,8,40,42,44].includes(q.skin)}
function drawShortLeg(c,q,f){
 const {kid,dir,skin}=q,{x,sole,pitch,rootX,front,breadth}=f;
 const rootY=f.rootY-(front&&openHip(q)?0:kid?4.25:2.63);
 const shoe=kid&&shoeFor(skin);
 const shadow=!front&&breadth>.22;
 const main=kid?(shadow?'#f4e7df':skin<=26?'#fffefd':'#fefcf9'):'#ec968c';
 const pen=kid?'#39241b':'#2d1a13';
 const lineWidth=kid?1.83:2.43;
 const rx=kid?(shoe?5.86:5.52):2.81,ry=kid?(shoe?4.6:4.48):2.38;
 const dx=(x-rootX)*dir,dist=Math.max(1,sole-ry-lineWidth*.5-rootY);
 const sweep=Math.atan2(-dx,dist);
 const roll=(.48*sweep+.52*pitch)*(.88+.12*breadth);
 const si=sin(roll),co=cos(roll);
 const y=sole-(lineWidth*.5+Math.hypot(rx*si,ry*co));
 // Anchor the open end to the moving pelvis, while the round end rolls
 // about the contact point. Keep the left and right tangents independent.
 const vx=(rootX-x)*dir,vy=rootY-y;
 const X=vx*co+vy*si,Y=vy*co-vx*si;
 const d=Math.max(1,Math.hypot(X,Y)),nx=-Y/d,ny=X/d;
 const w=kid?4.34:2.41,lx=X-w*nx,ly=Y-w*ny,hx=X+w*nx,hy=Y+w*ny;
 const tuck=kid?.48+.54*f.fold:.43+1.4*f.fold;
 c.save();c.translate(x,y);c.scale(dir,1);c.rotate(roll);c.lineCap=c.lineJoin='round';
 const leg=new Path2D();leg.moveTo(lx,ly);
 leg.bezierCurveTo(lx-X*.36+tuck,ly-Y*.35,-rx-.19,-d*.33,-rx,.12);
 if(kid){
   leg.bezierCurveTo(-rx-.03,ry*.67,-rx*.62,ry,0,ry);
   leg.bezierCurveTo(rx*.62,ry,rx+.2,ry*.62,rx,-.48);
   leg.bezierCurveTo(rx-.25,-d*.34,hx-X*.39+tuck,hy-Y*.42,hx,hy);
 }else{
   leg.quadraticCurveTo(-rx-.07,ry-.34,-1.38,ry-.14);
   leg.quadraticCurveTo(1.51,ry+.2,3.63,ry-.33);
   leg.bezierCurveTo(4.7,1.55,4.82,-.19,4.58,-1.64);
   leg.quadraticCurveTo(4.4,-3.11,2.46,-1.59);
   leg.bezierCurveTo(2.12,-d*.39,hx-X*.4+tuck,hy-Y*.49,hx,hy);
 }
 c.fillStyle=kid||shadow?pigment(c,main):bellyPink(c);c.fill(leg);
 c.save();c.clip(leg);
 if(kid&&!shoe){
   c.beginPath();c.moveTo(-6,-1.76);c.bezierCurveTo(-4.16,2.55,-1.44,3.04,5,1.1);
   c.lineTo(6,6);c.lineTo(-6,6);c.closePath();c.fillStyle=shadow?'#d6bbb1':'#f3ded3';c.fill();
 }else if(shoe){
   const boot=skin===BOOT_RAIN,red=skin===BOOT_RED;
   const color=boot?(shadow?'#e49a24':'#ffcb37'):red?'#e55342':'#fca6aa';
   c.fillStyle=pigment(c,color);
   c.beginPath();c.moveTo(-7,boot?-4.9:-2.6);c.quadraticCurveTo(0,boot?-3.4:.12,7,boot?-4.9:-2.6);
   c.lineTo(7,7);c.lineTo(-7,7);c.closePath();c.fill();
   c.strokeStyle=boot?'#96511b':'#933825';c.lineWidth=1.06;
   c.beginPath();c.moveTo(-6,boot?-4.9:-2.7);c.quadraticCurveTo(0,boot?-3.4:.1,6,boot?-4.9:-2.7);c.stroke();
   c.fillStyle=boot?'#c26922':red?'#9a3829':'#bc5864';
   c.beginPath();c.moveTo(-7,1.35);c.quadraticCurveTo(-.3,4.7,7,1.2);c.lineTo(7,7);c.lineTo(-7,7);c.fill();
   if(boot){
     c.strokeStyle='#fff5b1';c.lineWidth=1.3;c.beginPath();c.moveTo(2,-1.85);c.quadraticCurveTo(3.58,-1.7,4,-.61);c.stroke();
   }else{
     c.fillStyle=red?'#ffcc4a':'#fff6de';
     for(let i=0;i<5;i++){
       c.beginPath();c.arc(.6+1.6*sin(i*TAU/5),.09+1.4*cos(i*TAU/5),1.02,0,TAU);c.fill();
     }
     c.fillStyle=red?'#b23729':'#e38633';c.beginPath();c.arc(.6,.09,.82,0,TAU);c.fill();
   }
 }else{
   // A dark end to the trotters replaces the wide rectangular 'shoe'.
   c.fillStyle=shadow?'#b26157':'#e28c80';c.beginPath();c.moveTo(-4,-.82);
   c.quadraticCurveTo(-1,2.23,4,.96);c.lineTo(4,4);c.lineTo(-4,4);c.fill();
   c.fillStyle=pen;
   c.beginPath();c.moveTo(1.25,3.34);c.quadraticCurveTo(2.36,1.28,2.08,-3.3);
   c.lineTo(5.52,-1.63);c.lineTo(5.57,3.19);c.fill();
 }
 c.restore();
 c.lineWidth=lineWidth;c.strokeStyle=pen;c.stroke(leg);
 c.restore();
}

function shadeSole(c,f,kid){
 // Leave contact shadows behind as the foot peels off the road.
 const v=1-clamp01((f.ground-f.sole)/3.4);
 if(v<=0)return;
 c.save();c.globalAlpha*=v*.27;
 oval(c,f.x,f.ground-.32,(kid?7.4:5.61)*(.7+.3*v),1.34,'#66391e');
 c.restore();
}
// A single tapered outline rounds the knee and hock. Draw the little
// sock and the hoof after it, about their own rolling contact point.
GardenInk.prototype.ponyLeg=function(ax,ay,x,sole,bend,tilt,near){
 const height=4.02+1.3*Math.abs(sin(tilt));
 const y=sole-height,dx=x-ax,dy=y-ay,d=Math.max(2,Math.hypot(dx,dy));
 this.part(ax,ay,-Math.atan2(dx,dy),()=>{
   const c=this.c,leg=new Path2D();
   leg.moveTo(-5.1,.87);
   leg.quadraticCurveTo(-4.8,-4.5,.2,-4.2);
   leg.quadraticCurveTo(5.33,-4.17,5.33,.22);
   leg.bezierCurveTo(5.33,d*.22,bend+4.51,d*.3,bend+4.51,d*.49);
   leg.bezierCurveTo(bend+4.6,d*.68,3.6,d*.77,3.44,d);
   leg.lineTo(-3.54,d);
   leg.bezierCurveTo(-3.76,d*.81,bend-4.52,d*.67,bend-4.52,d*.5);
   leg.bezierCurveTo(bend-4.51,d*.31,-5.14,d*.22,-5.1,.87);
   c.fillStyle=pigment(c,near?'#e4b177':'#a86d48');c.fill(leg);
   c.lineWidth=2.02;c.strokeStyle=PEN;c.stroke(leg);
   if(near)this.curve(-3.03,d*.09,-2.6,d*.23,bend-2.66,d*.43,'#fad798',1.32);
 },1);
 this.part(x,y,tilt,()=>{
   this.shape('M-3.74 -2 Q0 -4 3.8 -2 Q6.6 0 6 2 Q4 4 -3.11 3 Q-5 3 -3.74 -2Z',near?'#834632':'#603424',2.49);
   this.stroke('M-3.18 -2.32 Q-.35 -1.2 3.5 -2.9',near?'#ffe9c1':'#dfab7f',2.6);
 });
};

// Two dry-brush flecks at push-off, in the style of the original running
// portraits. A paused or planted runner leaves no marks in mid-air.
function kickMarks(c,q,back,near){
 const u=frac(q.phase*2+.251);
 if(u>.64)return;
 const v=sin(PI*u/.64),f=(back.x-near.x)*q.dir<0?back:near;
 const z=(.55+v*.45)*clamp01((Math.abs(q.side)-.5)*3);
 c.save();c.globalAlpha*=v*v*.84;
 c.translate(f.x-q.dir*(7.15+u*4.5),f.sole-1.52);
 c.scale(q.dir*z,z);c.fillStyle='#65351e';
 c.beginPath();c.moveTo(-1,1);c.quadraticCurveTo(-7,-1,-7,1);c.quadraticCurveTo(-7,3,-1,1);
 c.moveTo(-.5,-1);c.quadraticCurveTo(-6.3,-2.9,-4.78,-4.23);c.quadraticCurveTo(-3.42,-5.32,-.5,-1);
 c.fill();c.restore();
}
