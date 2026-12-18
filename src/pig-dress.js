// The eyes are the origin. The 36 extra costumes share the cabbage pig's
// protruding cheek, tall round belly, tiny triangular ears and pencil wash.
// The lower contour lands at +62. Never squash the head into the shoulders.
const pigHeads=new Map();
const PIG_CROWN={
 9:33,10:27,11:33,12:37,13:21,14:32,15:27,16:28,17:30,
 18:28,19:37,20:28,21:39,22:33,23:31,24:28,25:33,26:32,
 27:25,28:27,29:28,30:25,31:21,32:22,33:24,34:25,35:21,
 45:38,46:32,47:33,48:30,49:33,50:39,51:29,52:30,53:27
};
function pigPortraitLayer(k){
 if(pigHeads.has(k))return pigHeads.get(k);
 const can=document.createElement('canvas'),w=96,h=74;
 can.width=w*3;can.height=h*3;
 const a=can.getContext('2d');a.lineJoin=a.lineCap='round';
 a.scale(3,3);a.translate(48,44);
 const b=new PigPencil(a),pink=bellyPink(a);
 b.path('M-26.5 25 C-38 22 -43 8 -26.4 .8 Q-24 -5 -20 -9 Q-17 -25 -12 -14 Q-2 -19 11 -14 Q18 -25 20 -10 Q29 -2 26.6 22.6',pink,2.93);
 b.path('M-20 -8 Q-19 -20 -16 -18 L-12 -14 Q-17 -12 -20 -8 M12 -14 Q19 -24 20 -9',pink,2.13);
 b.line('M-18 -12 L-17 -14 M16 -14 L17 -16','#e18073',1.6);
 // Reuse the original painted face inside the new outline (no accessory or
 // fixed hand in this region). Eyes, cheeks, nose and pupils keep their spacing.
 a.save();a.clip(new Path2D('M-33 8 Q-22 -7 -12 -7 L14 -4 14 10 4 10 2 21 -25 21Z'));
 a.drawImage(Art.sprites.ink0.source,106,121,170,94,-33.79,-7.44,52.7,29.14);
 a.restore();
 pigCap(b,k);
 if(k===15){
   a.save();a.clip(new Path2D('M-24 -2 Q-14 -6 1 -2 L1 9 Q1 18 -11 18 Q-25 18 -25 9Z'));
   a.drawImage(Art.sprites.ink0.source,106,121,170,94,-33.79,-7.44,52.7,29.14);a.restore();
 }
 pigHeads.set(k,can);
 return can;
}
function pigFace(b,q){
 const k=q.skin;
 b.c.drawImage(pigPortraitLayer(k),-48,-44,96,74);
 const fierce=q.cast>.22||q.prep>.39||q.e.dash||q.e.boost;
 for(const d of [-1,1]){
   const x=-11.4+4.96*d;
   if(q.blink||q.asleep||q.hit>.24){
     b.dot(x,-.65,2.6,PIG_PINK,3.59);
     b.chain(x-2.44,1,x,q.hit>.24?-3:q.asleep?2.5:0,x+2.44,1,PIG_INK,2.11);
   }else if(fierce||q.panic){
     b.chain(x-d*2.18,-4.54,x,-4.62,x+2.1*d,q.panic?-3.75:-6.41,PIG_INK,1.57);
   }
 }
 if(q.cast>.61||q.e.bite)b.path('M-17 19 Q-11 21 -7 19 Q-12 25 -17 19Z','#bf4a3e',1.8);
}
function mountedPig(c,q){
 const b=new PigPencil(c);
 b.local(0,-4,0,()=>{pigFace(b,q);pigCollar(b,q,PIG_DRESS.get(10))},-.94,.94);
}
function pigBelly(b){
 b.path('M-26.3 22.7 C-34 47 -22 60.6 -2 62 Q37 61 26.5 21.2',bellyPink(b.c),2.92);
 b.line('M-21.7 38 Q-22 41 -20.8 43 M-18.5 44 L-16.7 48 M-16.3 42 L-15.4 44 M-12.9 48 L-11.1 51 M23.4 38 Q24.1 42 22.3 44 M21.4 46 L19.3 49.1',PIG_SHADE,1.03);
}
function pigTrain(b,q,kit){
 const {skin:k,wind,cast}=q,{col,trim}=kit;
 if([10,15,20,26,33,49].includes(k)){
   b.local(18,26,.11*wind-.18*cast,()=>{
     const scarf=k===15||k===20||k===10;
     const fill=k===20?'#d14130':col;
     b.path(scarf?'M0 0 Q12 3 24 -6 Q33 -11 40 -6 L33 0 39 8 Q27 4 20 9 Q10 13 0 9Z':
       'M0 0 C12 12 27 2 38 17 Q23 14 18 27 Q12 34 -2 29Z',fill,2.42);
     if(scarf)b.line('M6 5 Q14 7 22 1 Q30 -5 34 -4','#fedca0',1.56);
     else {b.line('M7 26 Q14 26 17 21 Q22 14 31 15',trim,1.96);b.star(12,19,'#ffed9c',.57,.26)}
   });
 }else if([12,19,24,48].includes(k)){
   const flap=q.quiet||q.locked?0:sin(q.time*16+q.e.id)*.41*q.drive;
   b.local(21,30,-.09+.17*wind+flap,()=>{
     const fill=k===48?col:k===24?'#c9abee':'#d5eff7';
     b.path(k===48?'M0 4 L8 -12 32 -18 24 -5 29 7 8 2Z':'M0 -3 Q23 -33 36 -17 Q35 -8 22 -4 Q33 -3 25 5 Q18 11 0 6Z',fill,2.38);
     b.line('M2 4 Q11 -8 28 -15 M7 2 L21 1',k===24?'#ffe6ac':'#83adbc',1.55);
   });
 }else if([13,31,35,47,50].includes(k)){
   b.local(26,46,.21*wind,()=>{
     b.line('M0 -2 Q8 1 10 -8 C12 -16 1 -12 8 -7 Q16 -4 18 -13',PIG_INK,5.03);
     b.line('M0 -2 Q8 1 10 -8 C12 -16 1 -12 8 -7 Q16 -4 18 -13','#ffa49a',1.88);
   });
 }
}
function pigCollar(b,q,kit){
 const {skin:k}=q;
 const col=k===20||k===21?'#cd3e30':kit.col,trim=k===20?'#ffda8b':kit.trim;
 if([9,10,11,15,20,21,26,33,47,49].includes(k)){
   b.path('M-25 23 Q-6 30 21 21 Q32 16 29 30 Q8 40 -27 32 Q-33 28 -25 23Z',col,2.39);
   b.line('M-24 29 Q-6 34 22 26',trim,1.67);
   if(k===21||k===47)b.bow(-9,30,col,.89,.23);
   else if(k===33||k===26||k===49)b.star(-12,30,'#fbca46',1.06,.1);
   else if(k!==15)b.dot(-10,30,3.43,'#ffd05b',3.42,1.8);
 }else if([14,23,25,50].includes(k)){
   b.path('M-25 24 Q-15 29 -4 28 Q-4 36 -19 40 L-17 35 Q-28 38 -34 33Z',k===25?'#eec27e':'#7f9e42');
   b.path('M-5 28 Q16 26 25 20 L35 33 27 32 Q33 39 20 39 Q4 40 -5 28Z',k===25?'#eec27e':'#92b24e');
   b.line('M-24 32 L-9 30 18 33','#ebcf78',1.67);b.bow(-6,30,k===25?'#c84643':trim,.69,.16);
 }else if(k===18||k===22||k===53||k===16){
   b.path('M-26 24 Q-10 30 25 21 Q31 31 32 45 Q31 56 18 57 Q-14 63 -30 51Z',col,2.57);
   b.line('M-26 49 Q-11 58 26 50 M-19 27 L-7 36 6 26 M-7 36 L-8 53',trim,2.26);
   b.dot(-5,40,1.83,'#ffc349',1.76,.9);b.dot(-5,48,1.83,'#ffc349',1.76,.9);
   if(k===18)b.sweat(19,39);
   if(k===22)b.star(-8,30,trim,.75);
 }else if([12,29,31,34,35,51].includes(k)){
   b.line('M-23 25 L20 47',PIG_INK,7.42);
   b.line('M-23 25 L20 47',col,3.5);
   b.path('M9 39 L26 33 30 47 Q30 53 13 55Z',col,2.02);
   b.line('M12 43 L26 39',trim,1.59);
 }else if(k===19){
   b.path('M-27 32 Q-7 40 26 29 L28 48 Q3 65 -25 48Z','#edb139',2.23);
   b.line('M-25 39 Q-5 47 26 37 M-19 48 Q0 55 21 48','#593625',4.17);
 }else if(k===24||k===30){
   b.line('M-24 24 Q0 38 25 23','#66843d',4.2);
   b.rosette(-9,29,kit.trim,.95);
 }
}
function paintFestivalPig(c,q){
 const {e,skin:k,dir,hit,wind,panic}=q,kit=PIG_DRESS.get(k),b=new PigPencil(c);
 const pose=groundStride(q),{hip,y,slope,squash}=pose;
 const back=groundFoot(q,pose,dir),front=groundFoot(q,pose,-dir);
 const scale=88/(62+PIG_CROWN[k]);
 if(!q.portrait&&!e.bite&&!pose.air&&!q.hop){shadeSole(c,back,false);shadeSole(c,front,false)}
 const joint=openHip(q);
 drawShortLeg(c,q,back);if(!joint)drawShortLeg(c,q,front);
 b.local(hip,y,slope,()=>{
   c.translate(0,-62);
   pigTrain(b,q,kit);
   pigBelly(b);
   const nod=wind*.035+hit*.083-.055*q.cast+.042*q.prep+.014*q.breath;
   b.local(0,22,nod,()=>{c.translate(0,-22);pigFace(b,q)});
   pigCollar(b,q,kit);
   pigGesture(b,q,kit);
 },-dir*scale*(1+squash),scale*(1-squash));
 if(joint)drawShortLeg(c,q,front);
 if(panic&&!q.quiet)b.sweat(hip-30*dir,y-39);
}