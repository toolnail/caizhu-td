// Additional seams and ornaments sit outside the expression area. The same
// linework is used on small cards and the larger animated wardrobe preview.
function dressHat(b,q,wind){
 const {id,col,trim,hat}=q;
 if(id==='rain'){
   b.path('M-16 23 C-42 23 -47 15 -38 -3 C-31 -23 -12 -38 10 -38 C22 -38 26 -26 35 -13 Q46 6 41 17 Q34 25 15 24 L14 21 C35 17 35 6 26 -3 Q12 -20 -9 -17 Q-24 -16 -32 4 Q-36 16 -14 21Z','#ffcf33',1.92);
   b.line('M-36 -3 Q-14 -34 34 -11 M2 -26 Q11 -29 14 -34','#be721b',1.3);
   b.line('M-28 -16 Q-17 -27 -6 -30','#fffaaf',2.2);
   b.line('M-39 9 L-38 14 -35 17 M-31 19 L-26 20 M32 18 L36 14 M39 9 L38 5','#a56623',1.36);
   return;
 }
 if(id==='chef'){
   b.path('M-32 -7 Q-30 -35 0 -35 Q28 -34 33 -6 Q0 -21 -32 -7Z',col,1.98);
   b.mirror(()=>{
     b.path('M6 -34 Q17 -29 14 -13 L8 -14 Q12 -27 1 -34Z','#286744',0);
     b.path('M20 -29 Q28 -22 28 -9 L22 -12 Q22 -23 15 -31Z','#286744',0);
   });
   b.local(0,-23,.13,()=>{
     b.path('M-12 -7 Q-20 -7 -19 -14 Q-19 -20 -11 -18 Q-5 -25 2 -21 Q8 -23 12 -17 Q21 -16 17 -9 Q17 -6 11 -6 L10 -1 Q0 -3 -12 -2Z','#fff5e3',1.89);
     b.line('M-11 -3 Q0 -6 9 -3 M-8 -6 L-9 -11 M0 -6 L-1 -10 M7 -5 L8 -9','#bb9476',1.46);
   });
   return;
 }
 if(id==='cap'){
   b.path('M-41 -4 Q-27 -18 1 -17 Q26 -18 41 -4 Q42 6 36 9 C29 -6 19 -13 0 -13 Q-21 -14 -34 6 Q-43 3 -41 -4Z','#f2cb8e',1.74);
   b.mirror(()=>b.line('M22 -10 L26 -12 M26 -7 L33 -9 M30 -3 L37 -5 M33 1 L38 1','#a86641',1.49));
   b.path('M-41 -4 C-37 -21 -16 -39 0 -39 C20 -38 39 -20 41 -4 Q2 -29 -41 -4Z','#ef513d',2.13);
   for(const [x,y,r] of [[-30,-15,3.8],[-19,-24,5.1],[-3,-32,4.53],[2,-22,3.55],[15,-27,5.32],[28,-16,4.69]])b.dot(x,y,r,FLOUR,.76*r,0,x*.024);
   b.line('M-26 -23 L-22 -26 M10 -32 L15 -30','#ffaca0',1.38);
   return;
 }
 if(hat==='aviator'){
   // A leather shell behind brass-rimmed lenses and stitched ear flaps.
   const leather=id==='pilot'?'#85573b':'#48749b';
   b.path('M-31 -7 Q-32 -36 1 -35 Q32 -37 32 -4 Q22 -13 1 -14 Q-19 -14 -31 -7Z',leather,2.05);
   b.mirror(()=>{
     b.path('M27 -17 Q36 -11 36 2 L39 15 Q36 23 31 17 L28 5 25 -9Z',leather,1.92);
     b.line('M30 -10 L32 -6 M33 -3 V1 M34 5 V9 M35 12 V14 M14 -15 L17 -14 M20 -13 L23 -12','#ffdb92',1.22);
     b.dot(14,-24,12.45,'#462e26',9.45,1.91,.27);
     b.dot(14,-24,10.12,'#f4bf62',7.57,1.44,.28);
     b.dot(14,-24,7.93,'#91c0cf',5.83,1.42,.26);
     b.line('M10 -22 L15 -27 M15 -21 L18 -24','#ffffeb',1.65);
     b.dot(35,14,1.38,GILT);
   });
   b.path('M-3 -26 Q0 -29 3 -26 V-23 Q0 -25 -3 -23Z','#b67d45',1.61);return;
 }
 if(id==='storm'){
   b.path('M-38 -9 C-42 -20 -35 -26 -28 -24 Q-25 -37 -12 -31 C-6 -43 9 -43 16 -30 Q29 -31 29 -22 Q40 -22 38 -10 Q35 -3 24 -8 Q13 -7 8 -14 Q0 -8 -10 -14 Q-18 -7 -27 -12 Q-32 -6 -38 -9Z','#646174',1.99);
   b.line('M-29 -17 Q-27 -23 -21 -20 Q-15 -30 -8 -24 M12 -22 C18 -26 23 -21 21 -17 Q27 -19 29 -14','#a29cb6',2.2);
   b.path('M-4 -35 H9 L2 -26 10 -26 -5 -11 -1 -22 -9 -22Z',GILT,1.56);
   b.mirror(()=>b.local(37,-9,0,()=>{b.line('M0 0 L2 11',SOOT,1.24);b.sweat(2,11)},.73));return;
 }
 costumeHat(b,q,wind);
 if(hat==='hive'){
   b.line('M-25 -13 Q-12 -17 16 -16','#fbe091',1.93);
   b.mirror(()=>b.dot(19,-37,3.54,'#553324',3.49,1.65));
 }else if(id==='frog'){
   b.path('M-37 -7 C-25 -16 -19 -23 1 -24 Q17 -23 35 -8 Q27 -4 18 -8 Q5 -4 -2 -13 Q-12 -11 -17 -15 Q-27 -8 -37 -7Z','#64983f',1.67);
   b.line('M-25 -12 Q-6 -23 2 -22 L16 -9 M2 -22 L25 -10 M2 -22 L4 -12 M2 -22 L-12 -15','#dced85',1.29);
   for(const [x,y] of [[-18,-15],[19,-13],[27,-9]]){b.dot(x,y,1.94,'#addeb4',1.98,1.02);b.dot(x-.56,y-1,.81,MILK)}
 }else if(id==='fae'){
   b.line('M-19 -21 Q-1 -30 19 -21 M-27 -16 L-32 -6 M27 -16 L32 -6','#84612e',2.07);
   b.mirror(()=>{
     b.leaf(17,-24,MOSS,.72,.91);b.leaf(24,-19,'#71b14e',.8,1.44);
     b.rosette(18,-24,MILK,.68);
     for(let i=0;i<6;i++){
       const x=[24,28,32,34,35,33][i],y=-18+5*i;
       b.dot(x,y,3.91-i*.23,i%2?'#bc96e0':'#d8a9eb',5.24-i*.2,1.14,.62);
       b.dot(x-1,y-1,1.29,'#ffdcfa',1.02);
     }
   });
 }else if(hat==='tomato'){
   b.line('M-22 -17 Q-23 -22 -15 -25 M-13 -25 L-11 -26','#ffccb2',2.22);
   b.line('M9 -26 Q21 -21 25 -13','#ce3832',1.51);
 }else if(hat==='straw'||hat==='samurai'){
   b.line('M-23 -15 Q-1 -18 22 -15 M-17 -21 L-13 -19 M-10 -25 L-5 -23 M6 -22 L11 -24',FLOUR,1.31);
   if(hat==='straw'){b.leaf(19,-19,'#76b550',.72,1.42);b.rosette(21,-12,FLOUR,.72)}
 }else if(hat==='wizard'||hat==='moon'){
   b.line('M-26 -13 L-21 -14 M-18 -15 L-13 -16 M12 -16 L17 -15 M21 -14 L25 -13',GILT,1.33);
   b.star(-13,-23,GILT,.42);b.star(9,-29,FLOUR,.38,.52);
 }else if(id==='bell'){
   b.local(19,-20,.47,()=>{b.bow(0,0,'#e34a43',.76);b.dot(.4,2.94,3.8,GILT,3.9,1.44);b.line('M-2 4 H3 M0 4 V6',SOOT,1.13)});
 }else if(id==='score'){
   b.path('M17 -23 L23 -25 27 -18 20 -16Z','#fbdd86',1.28);b.star(20,-20,RUBY,.51);
 }else if(id==='milk'){
   b.path('M-20 -19 Q-22 -27 -15 -30 Q-15 -38 -8 -37 Q-5 -31 -10 -29 Q-5 -28 -7 -22Z','#965c46',1.61);
   b.rosette(-12,-25,'#fef1cc',.48);
 }else if(id==='veg'){
   b.mirror(()=>b.rosette(21,-22,'#ffdf4f',.55));
 }else if(id==='cloak')b.star(21,-19,GILT,.79,-.22);
}
