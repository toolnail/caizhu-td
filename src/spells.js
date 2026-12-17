// All five discs contain the origin. The outermost ray hit outlines the
// complete footprint, including targets reached only by a later impact.
function starReach(a){
 const u=cos(a),v=sin(a);
 return Math.max(...STAR_FALL.map(([x,y])=>x*u+y*v+Math.sqrt(STAR_RADIUS**2-(x*v-y*u)**2)));
}
const showerEdge=Array.from({length:112},(_,j)=>{
 const a=j*TAU/112,r=starReach(a);return [r*cos(a),r*sin(a)];
});
function starInTime(x,y,i){
 const [u,v]=STAR_FALL[i],p={x:x+u,y:y+v};
 return game.foes.some(e=>game.willCombo(e,me,i)&&near(e,p,STAR_RADIUS));
}
function aimStars(c,x,y){
 const chain=STAR_FALL.some((_,i)=>starInTime(x,y,i));
 const edge=chain?'#19618a':'#a8501d',tint=chain?'#7ceeff':'#ffd75b';
 const t=prefs.reduce?0:visual;
 const b=new GardenInk(c);
 c.save();c.translate(x,y);
 c.beginPath();
 for(const [u,v] of showerEdge)c.lineTo(u,v);
 c.closePath();c.fillStyle=chain?'#73e7fd3b':'#ff963333';c.fill();
 c.strokeStyle=edge;c.lineWidth=4.3;c.stroke();
 c.save();c.lineDashOffset=-t*24;c.setLineDash([13,7]);
 c.strokeStyle='#fffada';c.lineWidth=2.2;c.stroke();c.restore();
 for(let i=0;i<4;i++){
   const a=i*PI/2+t*.36,r=starReach(a);
   b.part(r*cos(a),r*sin(a),a,()=>b.shape('M-17 0 L8 -9 L4 0 L8 9Z',tint,2.38,edge));
 }
 c.restore();
}
// Keep the small landing points legible on top of towers, frost and feet.
function aimStarMarks(c,x,y){
 const b=new GardenInk(c),t=prefs.reduce?0:visual;
 c.save();c.translate(x,y);
 for(const [i,[u,v]] of STAR_FALL.entries()){
   const link=starInTime(x,y,i),tint=link?'#8ff3ff':'#ffda59',rim=link?'#205d96':'#a64f1c';
   const q=1+.12*sin(t*5-i);
   if(!i)oval(c,u,v,18*q,18*q,'#fffddb5e','#fffdf0',3);
   if(i)gleam(c,u,v,12*q,'#fffdf0',.13*t);
   b.star(u,v,(i?.75:1.51)*q,tint,t*.37);
   gleam(c,u,v,i?2.8:5.7,i?rim:'#fffee0',t*.37);
 }
 c.restore();
}
function starLanding(c,a){
 const d=a.life-a.age;
 if(d>.51)return;
 const f=clamp01(d/.51),r=prefs.reduce?24:10+f*39;
 oval(c,a.x,a.y+6,r,r*.56,'#ff80213b','#ad4b24',2.27);
 oval(c,a.x,a.y+6,r*.86,r*.47,'','#fff6b8',2.13);
 gleam(c,a.x,a.y+4,11,'#fffceb');
}
// The brush tails are sampled on the same falling curve as the gold core.
// They stay in front of the cast until the host resolves this particular hit.
function fallingStar(c,a){
 const remain=a.life-a.age;
 if(remain>STAR_LEAD||remain<=0)return;
 const u=remain/STAR_LEAD,dx=[.57,-.39,.75,.16,-.62][cap(num((a.life-STAR_LEAD)/STAR_INTERVAL),0,4)];
 const b=new GardenInk(c);
 if(prefs.reduce){b.star(a.x,a.y-14,1.39,'#ffdc5e');return}
 const x=a.x+u*208*dx,y=a.y-344*u*(1.32-.32*u);
 const angle=Math.atan2(-344*(1.32-.64*u),208*dx);
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=clamp01(9*(1-u));
 const len=104+44*(1-u);
 dashBrush(c,len*1.27,0,-4,0,dx*13,29,'#e55328e6','#ffca32');
 dashBrush(c,len*.97,4,0,3,5,21,'#ffac26','#fff8ae');
 for(const v of [-1,1]){
   const phase=frac(5*u+v*.24);
   dashBrush(c,89+v*18,18*v,0,10*v,11*v,8,'#ff7927d4','#fff2a0');
   gleam(c,34+77*phase,v*(24+7*sin(phase*PI)),3.3+4*(1-phase),'#fff4bc',u*6);
 }
 sheen(c,0,0,45,'#ffa52e',.97);
 b.star(0,0,3.52,'#ff8a29',-.19-.57*u);
 b.star(-.8,0,2.71,'#ffe360',-.19-.57*u);
 gleam(c,-7,-6,7.8,'#fffdec',.6);
 c.restore();
}
function starGround(c,e,t){
 const ice=e.points?.length>0,r=e.r*brake(t*1.28);
 const col=ice?'#48cced':'#ff7829';
 c.save();c.translate(e.x,e.y);c.scale(1,.78);c.globalAlpha*=.86*(1-t*.84);
 oval(c,0,0,r,r,col+'28',col,4.9);
 for(let j=0;j<5;j++){
   const a=j*TAU/5-.24+t*.38;
   sweepInk(c,0,0,r*.97,a,.82,7.7*(1-t),col,'#fffdd5');
   c.save();c.rotate(a);
   line(c,[[r*.27,3],[r*.43,-4],[r*.52,6],[r*.72,-2]],ice?'#4291b2':'#be6138',2.31);
   c.restore();
 }
 c.restore();
}
function starBurst(c,e,t){
 const b=new GardenInk(c),ice=e.points?.length>0,live=prefs.reduce?.5:t;
 const grow=brake(live),fade=1-live,angle=(e.x+e.y)*.007;
 const col=ice?'#7ceafa':'#ff9d24';
 c.save();c.translate(e.x,e.y);
 if(!prefs.reduce){
   sheen(c,0,-12,62,col,fade);
   for(let i=0;i<7;i++){
     const a=TAU*i/7+angle,h=i%2?78:52,d=grow*h;
     const x=d*cos(a),y=d*sin(a)*.59-30*sin(PI*live);
     dashBrush(c,x,y,x*.51,y*.51+12*live,5,7*fade,col,'#fffbd9');
     if(i%2)b.star(x,y,.65+.37*fade,i===1?'#fff6bf':'#ffc837',a+t*3);
     else gleam(c,x,y,9*fade+2,'#fff7b8',a+t);
   }
   gleam(c,0,-7,37*fade*fade,'#fffcea',angle);
 }else oval(c,0,0,36,21,col+'33',col,2.5);
 if(ice){
   if(!prefs.reduce)for(const [px,py] of e.points.slice(0,3)){
     for(let j=0;j<5;j++){
       const a=TAU*j/5+.3,d=27+31*grow;
       b.part(px-e.x+d*cos(a),py-e.y-24*sin(t*PI)+d*.63*sin(a),a+t,()=>{
         b.shape('M-10 0 L-1 -4 L11 0 L-2 5Z','#adf4ff',1.82,'#2189bb');
         b.stroke('M-6 0 L6 0','#fff',1.7);
       },.42+.68*fade);
     }
   }
   inkText(c,'合击',0,-52-live*27,25,'#fff4b1','#246285',5);
 }
 c.restore();
}
// A moving rim of snow settles only on frozen visitors. The HUD, foliage
// and ground keep their contrast throughout the cast.
function frostSweep(c,f){
 if(!game||prefs.reduce)return;
 const width=W+220,origin=-150+(width+220)*f;
 c.save();c.globalAlpha*=sin(PI*f);
 for(let j=0;j<4;j++){
   const y=117+j*167+32*cos(j+f*3);
   dashBrush(c,origin-286,y+26,origin+130,y-49,-57,14,'#68d7ee73','#f3ffffc4');
   dashBrush(c,origin-178,y+20,origin+60,y-14,-14,5,'#76eeffc7','#e3fdff');
 }
 for(let j=0;j<19;j++){
   const x=origin-180+((j*157)%347),y=71+(j*127)%652+35*sin(f*6+j*4);
   Art.paint(c,'ice',x,y,12+6*(j%3),1,j-f*2.12);
 }
 c.restore();
}
function frostGround(c,f){
 if(!game||prefs.reduce)return;
 const a=clamp01(f*1.72);
 let count=0;
 for(const e of game.foes){
   if(!e.freeze||count++>23)continue;
   const r=31+brake(a)*28;
   c.save();c.translate(e.x,e.y+8);c.scale(1,.47);c.globalAlpha*=(1-f)*.81;
   oval(c,0,0,r,r,'#87f2ff63','#43a8d7',2);
   for(let j=0;j<6;j++){
     const u=j*PI/3+e.id;
     line(c,[[14*cos(u),14*sin(u)],[r*cos(u),r*sin(u)]],'#edfffc',2.8);
     sweepInk(c,0,0,r,u+.09,.75,5,'#baf9ff','#fff');
   }
   c.restore();
 }
}
