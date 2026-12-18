// Screen-space ink for the defenders. The origin is midway between the eyes.
// One open line runs down the cheeks into the body. Keep the cheek bulge below
// eye level and leave the middle of the lower contour open at the shoulders.
const SOOT='#211f23',MILK='#fffefd',ROUGE='#ffbfc0',SUNNY='#ffce3e',CORAL='#ff675f';
const stickerPaths=new Map();
class Sticker {
 constructor(c){this.c=c}
 local(x,y,a,fn,s=1,h=s){
   const c=this.c;c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||h!==1)c.scale(s,h);
   fn();c.restore();
 }
 path(d,col,w=1.95,edge=SOOT){
   let p=stickerPaths.get(d);
   if(!p){p=new Path2D(d);stickerPaths.set(d,p)}
   const c=this.c;
   if(col){c.fillStyle=col;c.fill(p)}
   if(w){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
 }
 line(d,col=SOOT,w=1.9){this.path(d,null,w,col)}
 dot(x,y,r,col,ry=r,w=0,a=0,edge=SOOT){
   const c=this.c;c.beginPath();c.ellipse(x,y,r,ry,a,0,6.28318531);
   c.fillStyle=col;c.fill();
   if(w){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 }
 chain(x,y,u,v,x1,y1,col,w){
   const c=this.c;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,x1,y1);
   c.strokeStyle=col;c.lineWidth=w;c.stroke();
 }
 arm(x,y,u,v,X,Y,col=MILK,r=5.7,w=1.8){
   this.chain(x,y,u,v,X,Y,SOOT,r+w*2);
   this.chain(x,y,u,v,X,Y,col,r);
 }
 pair(fn){fn(-1);fn(1)}
 mirror(fn){this.pair(d=>this.local(0,0,0,()=>fn(d),d,1))}
 star(x,y,col=SUNNY,s=1,a=0){
   this.local(x,y,a,()=>this.path('M0 -7 L2.2 -2.6 7 -2 3.6 1.5 4.3 6.2 0 4 -4.3 6.2 -3.6 1.5 -7 -2 -2.2 -2.6Z',col,1.55),s);
 }
 heart(x,y,col=CORAL,s=1,a=0){
   this.local(x,y,a,()=>this.path('M0 6 C-3 4 -9 -1 -6 -5 Q-3 -8 0 -4 Q4 -8 6 -4 C9 0 3 4 0 6Z',col,1.4),s);
 }
 rosette(x,y,col,s=1,core=SUNNY,n=5){
   this.local(x,y,.1,()=>{
     for(let i=0;i<n;i++)this.local(0,0,6.283*i/n,()=>this.dot(0,-4.7,3.9,col,4.15,1.16));
     this.dot(0,0,3.41,core,3.41,1.3);
   },s);
 }
 leaf(x,y,col='#87c956',s=1,a=0){
   this.local(x,y,a,()=>{
     this.path('M0 0 Q-10 -6 -1 -17 Q9 -8 0 0Z',col,1.6);
     this.line('M0 0 L-.3 -9','#386a45',1.1);
   },s);
 }
 twig(x,y,s=1){
   this.local(x,y,0,()=>{this.leaf(0,0,'#98d154',.9,-.99);this.leaf(0,0,'#60bd6b',1,.71)},s);
 }
 bow(x,y,col='#f55d73',s=1,a=0){
   this.local(x,y,a,()=>{
     this.mirror(()=>{this.path('M2 -2 Q13 -12 13 -3 Q15 12 2 3Z',col,1.78);this.line('M4 0 L7 -1','#962948',1.25)});
     this.dot(0,0,3.9,col,4.4,1.68);
   },s);
 }
 sweat(x,y){
   this.local(x,y,-.19,()=>{this.path('M0 -6 Q6 2 2 4 Q-3 6 -3 1 Q-3 -2 0 -6Z','#83ddfa',1.3,'#467588');this.dot(-1,1,1,'#fff',1.5)});
 }
}
// The left cheek turns a little more quickly. Mirroring this path changes
// the facing direction without rotating the body upside down for high shots.
const SOFT_HEAD='M-14.2 23 C-28.5 21.3 -39 14 -34.6 2.3 C-33.1 -1.4 -30.9 -3.3 -29.6 -7.6 C-24.7 -21.1 -14.4 -28.8 .6 -29.3 C17 -29.9 30.3 -19.3 34.2 -4.9 C39 10.7 32 20 14.1 23.1';
const SOFT_BODY='M-12.1 19 Q-18.7 30 -14.1 40.7 C-13.8 43.9 -16.4 48.2 -13.1 49 Q-10.7 49.8 -8.4 44.5 C-3.7 45.9 3.6 46 8.7 44.4 Q10.4 49.7 13.2 49.2 C15.4 48.9 13.6 44.3 14.4 40.5 Q19.3 28.9 12.6 19';
const SOFT_RUN='M-12.1 19 Q-17 27 -15 39 Q-14.5 43 -19 45 Q-22 49 -16 49 Q-12 49 -9 44 Q0 47 8 43 Q14 42 15 38 Q16 27 12.2 19';
function babyExpression(b,mood,blink,aim=0,state=''){
 const busy=state==='push',oops=state==='oops';
 if(oops)mood='sweat';
 if(busy&&mood!=='pout')mood='brave';
 const wide=['sweat','round','snack','wow'].includes(mood);
 const eyebrows=['joy','chip','snack','nice','wink'].includes(mood);
 const closed=mood==='nap'||mood==='kiss',sly=mood==='smug';
 b.pair(d=>{
   const x=d*(wide?11.8:10.15),y=d*.07-(wide?.96:.23);
   b.dot(d*(wide?19.5:17.8),4.22,6.86,ROUGE,2.35,0,-.023*d);
   if(eyebrows)b.chain(x-3.3,-7.9,x,-14.1,x+3.3,-7.9,SOOT,1.62);
   if(mood==='brave')b.chain(x-2.8*d,-5.5,x,-6.4,x+2.5*d,-9,SOOT,1.9);
   if(mood==='tears'||mood==='sweat')b.chain(x-1.7*d,-10,x-.9*d,-7,x+3.5*d,-7,SOOT,1.7);
   if(blink||closed||mood==='wink'&&d<0||mood==='pout'){
     b.chain(x-2.95,y-.23,x,y+(closed?1.6:-.3),x+2.95,y,SOOT,1.85);
   }else if(wide){
     b.dot(x,y,5.63,MILK,5.83,1.92);
     b.dot(x+(mood==='wow'?1.24:mood==='snack'?-d*.7:0),y+(mood==='snack'?2.51:aim*.8),mood==='snack'?2.55:1.98,SOOT);
   }else if(sly){
     b.chain(x-4,.1,x,0,x+4,0,SOOT,2.12);b.dot(x-1.9,1,1.65,SOOT,1.52);
   }else if(mood==='cool'){
     b.local(x,0,-.05,()=>{b.path('M-5 -1.8 Q-6 2.3 -2 2 L4 2 Q6 2 5 -1.7 Q0 -2.4 -5 -1.8Z',SOOT,1.2);b.line('M.8 .1 H3.5',MILK,1.3)});
   }else if(mood==='tears'){
     b.dot(x,0,2.94,SOOT,3.4);b.dot(x-1,-1.4,1.29,'white');b.dot(x+.99,-.7,.59,'white');b.dot(x,2.8,2.86,'#7bd8ef',1.26);
   }else b.dot(x,y,2.32,SOOT,2.39);
 });
 if(mood==='sweat'){b.sweat(27,8);b.sweat(-25,11)}
 if(mood==='pout'||mood==='kiss')b.line('M1 3 C-3 1 -4 6 -.6 6 C-4 6 -3 11 1 9',SOOT,1.94);
 else if(mood==='snack')b.line('M-3.9 6 Q-3 8 -4.1 10 M4 6 Q3.1 8 4.1 10 M-3.5 8 Q0 9 3.8 8',SOOT,1.7);
 else if(['joy','brave','sweat','cool','wink','chip'].includes(mood)||state==='yay'){
   b.path('M-7.8 4.9 C-6.7 2.4 -3.8 5.6 0 5.2 C3.9 5.2 6.6 2.4 7.8 4.8 C9.1 10 -4.1 15.7 -7.8 4.9Z','#e64b53',0);
   b.path('M-6.2 7 Q-2.5 4.6 2 10 Q-3 11.5 -6.2 7Z','#ff9495',0);
   b.path('M-2.5 5.1 H2.2 V7.3 H-2.5Z','#fff',0);
   b.line('M-7.8 4.9 C-6.7 2.4 -3.8 5.6 0 5.2 C3.9 5.2 6.6 2.4 7.8 4.8 C9.1 10 -4.1 15.7 -7.8 4.9Z',SOOT,1.9);
 }else if(mood==='wow')b.dot(0,7.2,2.9,'#ef6e70',2.8,1.8);
 else if(mood==='tongue')b.path('M-4 4 L3 4 L0 14Z','#fa8179',1.6);
 else b.line(wide?'M-6.35 6.8 Q-.5 11.15 6.65 6.65':'M-7.15 5.7 Q-.5 10.15 7.35 5.55',SOOT,2.06);
}
function babyHair(b,kind,col='#f75855'){
 if(!kind||kind==='-')return;
 if(kind==='tuft'){
   b.path('M-15 -25 C-11 -29 -4 -31 0 -29 Q10 -30 15 -24 L10 -25.3 L10 -23 Q5 -23 0 -27 Q-1 -24.6 -9 -24 L-8.3 -26.3Z',SOOT,1.24);
   return;
 }
 b.mirror(()=>{
   b.path('M0 -29 C5 -33 19 -28 23 -21 C18 -19 3 -21 0 -29Z',SOOT,1.25);
   if(kind==='ties'){
     b.path('M19 -24 C24 -33 33 -34 31 -31 L28 -29 Q36 -32 35 -28 L31 -26 Q37 -27 36 -23 Q29 -25 22 -21Z',SOOT,1.52);
     b.line('M19 -26 L22 -21',col,3.64);
   }
 });
}
