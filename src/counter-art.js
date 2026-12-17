// Everyday objects keep the same outlines as the workshop pieces.
function drawCounterHead(b,k){
 const name=TOWERS[k].id;
 const knot=(x,y)=>b.at(x,y,0,()=>{
   b.cut('M0 1 C-20 -15 -16 13 0 3 C16 15 19 -12 0 1Z','red',-6,6,1.6);
   b.stud(0,1,3.91);
 });
 switch(name){
 case 'kettle':
   b.stroke('M-17 -9 C-38 -13 -36 12 -17 12','#165779',9);
   b.stroke('M-17 -9 C-38 -13 -36 12 -17 12','#4cdad0',4.71);
   b.cut('M11 14 Q27 8 28 -10 L33 -16 L20 -16 Q19 -6 8 -5Z','sea',-16,15,2.05);
   b.oval(-2,3,22,20,'sea',2.34);b.eyes(-2,3,1.14,1);
   b.oval(-2,-15,18,7,'mint',2.09);b.ball(-2,-22,5,'gold');
   b.stroke('M-15 15 Q-3 23 11 15','#fff68c',2.61);break;
 case 'camera':
   b.rect(-20,-24,21,12,4,'gold');b.rect(13,-24,10,12,3,'red');
   b.rect(-29,-17,58,39,8,'grape',2.53);
   b.rect(-27,-13,54,11,3,'cream',0);
   b.rect(-24,4,9,13,4,'navy',1.4);
   b.ball(6,4,18,'navy',2.25);b.ball(6,4,13.85,'blue');
   b.ball(7,5,8.6,'navy',1.64);b.light(2,-2,5.22,2.72,-.7);
   b.star(-12,-13,6.22);break;
 case 'fan':
   for(let i=0;i<4;i++)b.at(0,0,Math.PI*.5*i+.13,()=>{
     b.cut('M0 0 L-14 -22 Q0 -38 16 -24 L9 -4Z',['orange','sea','red','leaf'][i],-30,0,2.1);
     b.cut('M0 0 L-14 -22 L5 -14Z','gold',-22,0,1.72);
     b.stroke('M-2 -26 L5 -25','#ffffffcc',2.67);
   });
   b.stud(0,0,8.1);break;
 case 'clock':
   for(const d of [-1,1])b.at(d*16,0,d*.18,()=>{
     b.rect(-4,10,8,17,4,'navy');
     b.oval(0,-18,11,9,'red',2.32,d*.62);
     b.light(-1,-23,5,1.6,-.27);
   });
   b.ball(0,2,23,'red',2.4);b.oval(0,2,18.5,18.5,'cream',1.81);
   b.stroke('M0 -13 V-10 M0 14 V17 M12 2 H15 M-12 2 H-15','#954130',2.45);
   b.stroke('M-7 -6 L0 2 L8 -2','#374769',3.15);b.stud(0,2,3.44);break;
 case 'honey':
   b.rect(-15,-19,31,15,4,'wood');
   b.rect(-23,-15,46,40,15,'gold',2.26);
   b.cut('M-22 -14 H22 V-5 Q16 11 10 -2 Q7 -6 3 -3 Q-3 4 -9 0 Q-10 11 -16 6 Q-19 3 -18 -4Z','orange',-12,7,1.91);
   b.rect(-21,-21,42,10,4,'cream');b.stroke('M-15 -17 H13','#f95c3f',3.8);
   b.eyes(1,10,1.08,4);knot(10,-19);break;
 case 'lantern':
   b.rect(-12,-26,24,52,4,'gold');
   b.stroke('M-4 21 V30 M0 21 V31 M4 21 V30','#f74634',2.56);
   b.oval(0,0,25,22,'red',2.44);
   b.oval(0,0,15,22,'orange',1.81);b.star(0,0,12);
   b.rect(-13,-26,26,7,3,'gold');b.rect(-13,19,26,7,3,'gold');
   b.light(-16,-10,6,2.16,-.9);break;
 case 'plane':
   b.at(0,0,-.26,()=>{
     b.cut('M-30 -23 L32 -1 L-14 19 L-11 3Z','blue',-15,17,2.51);
     b.cut('M-30 -23 L32 -1 L-10 1Z','white',-23,1,2.24);
     b.cut('M-13 24 L0 0 L32 -1Z','glass',0,25,2.21);
     b.stroke('M-22 -17 L-12 -6 M-4 18 L6 8','#e05b39',3.57);
     b.star(1,-4,6.4,'gold');
   });break;
 case 'top':
   b.rect(-4,11,8,20,3,'gold');b.rect(-6,-29,12,25,3,'wood');
   b.cut('M-25 0 L25 0 Q22 14 0 23 Q-24 13 -25 0Z','blue',1,22,2.11);
   b.oval(0,-3,27,16,'red',2.42);
   b.stroke('M-24 1 Q1 19 24 1','#ffd54a',4.22);
   b.eyes(0,-4,1.15,2);b.stud(0,-19,5.5);break;
 case 'chime':
   b.stroke('M-21 0 Q-21 -19 0 -26 Q21 -19 21 0 M0 -26 V4','#765333',2.82);
   for(const i of [-1,1,0])b.at(i*19,i?1:10,i*.24,()=>{
     b.ball(0,14,3.67,'orange');
     b.cut('M-12 11 Q-9 6 -9 -4 A9 10 0 0 1 9 -4 Q9 6 12 11Z',i?'gold':'sea',-10,11,2.05);
     b.stroke('M-7 6 H7','#fff1a8',2.23);
     if(!i)b.star(0,-2,4.53);
   },i?.79:1.16);
   knot(0,-19);break;
 case 'stamp':
   b.rect(-7,6,14,21,4,'navy');
   b.rect(-22,-20,44,38,8,'red',2.42);
   b.oval(0,-16,22,8,'red',2.03);
   b.rect(-15,-12,30,7,3,'navy',1.81);
   b.rect(16,-25,5,24,2,'wood');
   b.cut('M21 -26 H31 V-15 H21Z','gold',-26,-15,1.89);
   b.rect(-12,-1,24,16,3,'cream',1.73);
   b.stroke('M-11 1 L0 7 L11 1','#a6693c',1.53);b.stud(0,7,3.12,'red');break;
 case 'book':
   for(const d of [-1,1])b.at(0,0,0,()=>{
     b.cut('M0 23 Q-10 17 -28 20 L-28 -14 Q-10 -22 0 -12Z','grape',-22,18,2.44);
     b.cut('M0 16 Q-9 10 -24 15 L-24 -20 Q-14 -24 0 -15Z','cream',-20,14,1.86);
     b.stroke('M-20 -12 L-8 -13 M-20 6 L-10 6','#d38b55',1.78);
   },d,1);
   b.star(-1,-4,14.77,'gold',.03);
   b.star(19,-20,6.7,'berry');break;
 case 'yarn':
   b.stroke('M12 13 Q13 25 28 18 Q35 15 30 10','#a3315a',5.71);
   b.stroke('M12 13 Q13 25 28 18 Q35 15 30 10','#ff86b4',2.63);
   b.stroke('M-17 4 L12 -26 M-7 2 L25 -18','#7c4f3c',4.2);
   b.stud(11,-25,4.2,'gold');b.stud(25,-18,4.29,'sea');
   b.ball(-3,1,23.14,'berry',2.38);
   b.stroke('M-25 6 Q-18 -14 7 -18 M-22 14 Q-16 -6 14 -13 M-9 22 Q-2 5 -19 -10 M0 22 Q10 4 -10 -17 M11 17 Q17 -4 1 -19','#ae3165',2.02);
   b.stroke('M-20 4 Q-10 -10 3 -12 M7 15 Q12 3 3 -8','#ffbcdb',2.78);break;
 }
}
