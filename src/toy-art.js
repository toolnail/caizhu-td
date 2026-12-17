// Each model is articulated in local units. The aiming axis is positive x.
// Mirrors keep the cabin upright; the nozzle still lands at outlet(t).
const AXIAL_TOYS=new Set(['water','rocket','glove','horn','beam','auger','magnet']);
function pips(b,x,y,s,n){
 b.at(x,y,0,()=>{
   b.rect(-14,-14,28,28,6,'white',2,'#743c5c');
   const dot=(x,y)=>b.oval(x,y,2.48,2.48,n===1?'#ed3d59':'#4b3452',0);
   if(n%2)dot(0,0);
   if(n>1){dot(-7,7);dot(7,-7)}
   if(n>3){dot(-7,-7);dot(7,7)}
   if(n===6){dot(-7,0);dot(7,0)}
 },s);
}
function soapBall(b,x,y,r){
 b.at(x,y,0,()=>{
   b.oval(0,0,10,10,'#a6faff9e',1.34,0,'#3686b8');
   b.stroke('M-8 0 Q-7 -7 0 -8','#fff',2.5);
   b.stroke('M1 8 Q7 7 8 1','#ffadf2',2);
   b.light(5,-4,1.39,1.39);
 },r/10);
}
function missileModel(b){
 b.cut('M-7 -6 Q-11 -13 -19 -12 L-16 -3 L-18 4 L-20 12 Q-11 12 -7 6Z','red',-12,10,1.65);
 b.cut('M-13 -6 Q8 -11 20 0 Q8 11 -13 6Z','white',-7,7,1.72);
 b.cut('M7 -6 Q16 -5 20 0 Q16 5 7 6 Q10 0 7 -6Z','red',-6,6,1.53);
 b.ball(-2,0,3.9,'glass',1.37);
}
function toyBarrel(b,name,s){
 const {aim,l,load,recoil,spin}=s;
 const kick=Math.max(0,recoil),sgn=Math.cos(aim)<0?-1:1;
 const angle=sgn<0?Math.PI-aim:aim;
 b.at(0,0,0,()=>b.at(0,0,angle,()=>{
   switch(name){
   case 'water':
     b.rect(-22,-5,18,28,6,'blue');
     b.rect(-30,-13,26,19,7,'orange');
     b.at(-9,-16-load*2,0,()=>{
       b.rect(-14,-10,29,19,8,'glass',2.4);
       b.cut('M-12 1 Q-4 -4 1 0 T13 -2 Q14 7 7 7 L-6 7 Q-12 6 -12 1Z','#18c5db',0,0,0);
       b.light(-4,-6,7,1.8,0);
       b.rect(-8,-13,14,5,2,'gold',1.55);
     });
     b.rect(1,-8,29-5*kick,16,5,'cream');
     b.at(26-5*kick+1.5*load,0,0,()=>{
       b.rect(-6,-13,13,26,4,'gold',2.4);
       b.oval(7,0,4.8,12.5,'orange',1.95);
       b.oval(8,0,2.76,7,'#27468a',0);
       b.light(-1,-8,3.3,1.3,0);
     });
     b.rect(-23,-10,39,27,12,'sea',2.45);
     b.eyes(-5,3,.97,2);
     b.light(-11,-6,5,1.55,-.15);
     if(load>.14)b.ball(35,0,2+load*4.3,'glass',1.25);
     break;
   case 'rocket':
     b.cut('M-19 0 Q-22 -23 -8 -26 L7 -11 L-1 8 L-11 25 Q-21 23 -19 0Z','red',-25,22,2.1);
     b.rect(-28,-12,14,24,4,'gold');
     b.rect(-31,-7,7,14,3,'navy',1.9);
     b.rect(-21,-16,41,32,10,'navy',2.35);
     b.rect(-14,-15,23,29,5,'sea');
     b.at(14+load*4-kick*6,0,0,()=>{
       b.rect(-4,-17,12,34,4,'gold',2.3);
       b.oval(8,0,6,15.9,'navy',1.8);
       b.cut('M7 -11 Q16 -12 23 0 Q16 12 7 11 Q10 -1 7 -11Z','red',-11,10,2.12);
       b.light(14,-5,4,1.58,.51);
     });
     b.star(-4,0,9.8,'gold',.26);
     if(l>0)b.stroke('M-23 -6 L-23 6','#fff9d1',2.7);
     break;
   case 'magnet':
     b.at(-3,0,.08*Math.sin(spin*4)*load,()=>{
       b.stroke('M23 -17 H-4 A17 17 0 1 0 -4 17 H23','#552f59',18);
       b.stroke('M23 -17 H-4 A17 17 0 1 0 -4 17 H23','#fb4248',13.8);
       b.stroke('M-21 0 Q-20 17 -4 17 H23','#318dfa',13.6);
       b.stroke('M-23 -3 Q-21 -21 1 -20','#ffafa4',3);
       b.stroke('M-12 14 Q-6 17 8 15','#9adfff',3);
       for(const d of [-1,1])b.rect(13+3*load,17*d-7.8,15,15.6,3,'metal',2.05);
       b.light(20,-21,4,1.3,0);
       b.light(20,13,4,1.3,0);
       b.lightning(-15,0,.99);
       if(load>.16)b.lightning(21,0,.42+.32*load);
     });break;
   case 'glove':
     b.rect(-30,-14,14,28,5,'gold');
     b.oval(-25,-1,6.1,13.8,'navy',2);
     b.stroke('M-23 0 L-19 -9 L-15 9 L-10 -9 L-5 9 L-2 -7 L4 0','#344374',7.7);
     b.stroke('M-23 0 L-19 -9 L-15 9 L-10 -9 L-5 9 L-2 -7 L4 0','#ccecff',3.9);
     b.at(10-load*6+kick*7,0,s.shots%3===2?-.15*load:.06,()=>{
       b.rect(-19,-14,12,29,4,'blue');
       b.rect(-14,-15,8,31,3,'white',1.95);
       b.cut('M-7 -13 C-7 -27 20 -26 20 -12 L20 4 Q20 20 3 19 Q-9 18 -9 10 L-12 5Z','red',-22,19,2.45);
       b.stroke('M9 -9 C-9 -11 -11 -1 -4 5 Q2 10 5 3','#a82040',2.2);
       b.light(3,-17,7,2.7,-.25);b.light(13,-14,2,2);
       b.star(-13,0,5.5,'gold');
     });break;
   case 'horn':
     b.rect(-15,1,12,22,4,'red');
     b.oval(-18,0,12,12,'navy');
     b.rect(-19,-10,24,20,5,'red');
     b.cut('M-8 -8 Q11 -10 23 -24 L23 24 Q11 10 -8 8Z','gold',-20,23,2.3);
     b.stroke('M-3 -5 Q13 -10 18 -14','#fff699',3.8);
     b.at(23+kick*3,0,0,()=>{
       b.oval(0,0,10,24,'orange',2.2);
       b.oval(0,0,6.8,18.4,'#9b3c2a',1.4);
       b.oval(-1,0,4.1,9,'gold',1.56);
       b.light(-1,-20,3.2,1.15,.38);
     },1+.08*load,1+.09*kick);
     b.star(-11,0,6.8,'white');
     if(l>0)b.oval(-24,0,2,6,'gold',1.15);
     break;
   case 'beam':
     b.rect(-22,-11,47,22,9,'navy',2.34);
     for(const d of [-1,1])b.at(0,0,0,()=>{
       b.cut('M-26 4 L-28 15 Q-27 23 -12 21 L15 16 L19 8 L4 4Z','white',5,23,2.17);
       b.stroke('M-20 14 L-7 14','#ef3858',4.7);
     },1,d);
     b.rect(-18,-6,42,12,5,'red',2.11);
     b.stroke('M-14 -2 H23','#ffe7a0',2.6);
     b.at(22-load*3,0,0,()=>{
       b.rect(-8,-16,14,32,5,'gold');b.oval(5,0,7,14,'navy',1.9);
       b.oval(7,0,5.76,10+load*2,'red',1.84);b.light(9,-3,2,5,.16);
     });
     b.lightning(-15,-1,.81);
     break;
   case 'auger':
     b.rect(-31,-12,19,24,6,'navy');
     b.rect(-21,-1,15,24,5,'orange');
     b.rect(-24,-15,31,29,8,'gold',2.38);
     b.stroke('M-18 -5 L-11 -6 M-18 1 L-11 0 M-18 7 L-11 6','#62383a',2.4);
     b.light(-11,-11,7,1.4,0);
     b.rect(1,-16,11,32,4,'navy');
     b.at(10+kick*3,0,0,()=>{
       b.cut('M0 -12 L26 0 L0 12Z','metal',-12,12,2.35);
       for(let i=0;i<3;i++){
         const x=3+i*7+2*Math.sin((load*8+spin*9)*Math.min(1,load+kick)),h=(25-x)*.39;
         b.at(x,0,-.28,()=>b.rect(-2,-h,4,2*h,1.8,'blue',1.3));
       }
     });break;
   }
 }),sgn,1);
}
function drawToyHead(b,k,s){
 const name=TOWERS[k].id,{aim,l,spin:t,recoil,load,preview}=s;
 const kick=Math.max(0,recoil),v=t*3.6+.2;
 if(AXIAL_TOYS.has(name)){toyBarrel(b,name,s);return}
 const left=preview?1:Math.cos(aim)<0?-1:1;
 const roll=preview?0:Math.sin(aim)*.10*left;
 const fire=load>.1||kick>.05;
 b.at(0,0,roll,()=>{
 switch(name){
 case 'bubble':
   b.oval(-5,5,25,21,'berry',2.4);
   b.oval(-7,9,19,13,'cream',1.66);b.eyes(-7,7,.93,4);
   b.rect(-25,-14,31,11,5,'gold');
   b.at(10,-10-load*2,.22,()=>{
     b.oval(0,0,16,17,'blue',2.27);
     b.oval(1,0,12,13,'sea',1.98);
     b.oval(1,0,7.4,8.2,'#225185',0);
     b.light(-8,-11,4,1.8,-.65);
   });
   soapBall(b,14,-15,6.5+load*6);
   soapBall(b,-10,-24+2*Math.sin(v),6);
   soapBall(b,27,-24+2*Math.sin(v+.55),4.6);
   break;
 case 'prism':
   b.oval(0,14,25,10,'grape',2.28);
   b.oval(0,12,20,6,'gold',1.85);
   b.at(0,-6-load*3,Math.sin(v*.65)*.10,()=>{
     b.cut('M-27 -7 L-15 -20 H14 L27 -7 L0 21Z','glass',-21,19,2.26);
     b.cut('M-26 -7 H-9 L0 19Z','plum',-7,14,1.47);
     b.cut('M26 -7 H9 L0 19Z','blue',-7,12,1.47);
     b.cut('M-9 -7 L0 -19 L9 -7 L0 19Z','mint',-19,19,1.39);
     b.stroke('M-24 -7 H25 M-14 -19 L-8 -8 M15 -19 L8 -8','#ffffffce',1.78);
     b.light(-15,-12,6,1.91,-.76);
     b.star(6,-2,4+load*4.2,'white',v*.72);
   });
   b.star(0,19,7.2,'gold');
   break;
 case 'coil':
   for(const side of [-1,1])b.at(side*18,0,.27*side,()=>{
     b.rect(-4,-14,8,32,3,'navy',2);
     b.ball(0,-12,6.6,'gold');
   });
   b.rect(-11,-11,22,34,6,'navy');
   for(let i=0;i<3;i++)b.oval(0,15-i*(7+load*1.52),18-i*1.3,5.7,i%2?'blue':'sea',2.1,-.091);
   b.at(0,-13-4*load,0,()=>{
     b.ball(0,-1,15,'blue',2.46);
     b.lightning(0,-1,.89);
     if(fire)b.stroke('M-15 2 L-20 4 L-21 -2 M14 -4 L19 -7 L21 0','#fff996',2.57);
   });
   break;
 case 'marble':
   b.cut('M-27 -16 Q-28 -27 -15 -22 L0 -15 L16 -22 Q28 -25 27 -15 L20 17 Q0 31 -20 17Z','sea',-21,20,2.4);
   b.cut('M-19 -13 Q0 -4 19 -13 L12 10 Q0 21 -12 10Z','navy',-16,17,1.8);
   for(const side of [-1,1]){
     b.stud(side*20,-16,5.4,'gold');
     b.at(side*12,10,side*(-.36+load*.82-kick*.5),()=>b.rect(-10,-4,20,8,4,'red',2.0));
   }
   b.ball(7*Math.sin(v*.73),-6-load*12-kick*5,10,'metal',2.15);
   b.star(0,19,6.9,'gold');
   break;
 case 'dice':{
   b.at(0,2,.51+.43*load,()=>b.rect(-22,-22,44,44,10,'red',2.45));
   b.at(-3,-4-kick*5,-.26-.44*load,()=>{
     b.rect(-18,-18,36,36,9,'berry',2.46);
     pips(b,0,-2,1.19,preview?5:dieFace(s));
   });
   b.star(17,14,9,'gold',.23);
   break;
 }
 case 'hoop':
   b.rect(-16,1,32,24,9,'sea');
   b.eyes(0,15,.91);
   for(let i=0;i<3;i++){
     b.at(0,-1-i*(9+load*1.65),.14*Math.sin(v+i*1.55+load),()=>{
       b.oval(0,0,26-i,10,['orange','blue','red'][i],2.2);
       b.oval(0,0,18-i,4.73,'#462352',1.38);
       b.stroke('M-17 -5 Q-8 -9 1 -7','#fffbe3',2.5);
     });
   }
   b.star(7,-14,7.66,'gold',v*.21);break;
 case 'train':
   b.rect(-26,-18,26,33,5,'red');
   b.rect(-28,-21,31,8,4,'gold');
   b.rect(-20,-10,14,14,3,'glass');
   b.rect(9,-16-load*3,11,22,3,'navy');
   b.rect(6,-21-load*3,18,8,3,'red');
   b.rect(-5,-6,29,22,7,'sea',2.32);
   b.oval(21,5,8,12,'gold');b.light(21,2,3.3,5,.2);
   b.rect(-30,10,58,8,3,'red',2.17);
   for(const x of [-16,12])b.at(x,16,t+load*3,()=>{
     b.ball(0,0,10,'navy');b.stud(0,0,5);
     b.stroke('M-5 0 H5','#ffefab',2);
   });
   if(load>.28)b.ball(16,-26,5*load+1,'white',1.1);
   break;
 case 'dish':
   b.rect(-19,9,39,17,7,'blue');b.visor(0,17,.92);
   b.rect(-7,-5,16,21,6,'gold');
   b.at(-2,-4,.65+.28*load-.25*kick,()=>{
     b.cut('M-28 -4 C-30 26 28 26 28 -4Z','metal',-7,22,2.58);
     b.oval(0,-4,28,10,'navy');
     b.oval(0,-5,23,6,'blue',1.45);
     b.rect(-3,-24,6,22,3,'white',1.72);
     b.ball(0,-24,6.7,'red');
     b.stroke('M-18 6 Q-13 11 -5 12','#ffffff',2.72);
   });
   b.star(14,-23,5.4+load*2.5,'gold',.21*v);
   break;
 case 'ufo':
   b.at(0,-4+1.6*Math.sin(v*.83),.055*Math.cos(v),()=>{
     b.ball(0,-6,18.5,'glass',2.46);
     b.stroke('M-2 -7 L-5 -14 M3 -7 L6 -14','#215d46',2.1);
     b.oval(0,-4,12.8,10,'lime',1.75);
     b.eyes(0,-6,.77,4);
     b.oval(0,11,22,10,'navy',1.92);
     b.oval(0,8,30,10,'sea',2.47);
     for(let i=-1;i<=1;i++)b.stud(i*18+3*Math.cos(v+load*4),10-2*i*i,4.14,i?'gold':'red');
     b.oval(0,18,12,4.4,'gold',1.57);
   });
   if(fire)b.stroke('M-9 16 L-15 25 M0 16 V26 M9 16 L15 25','#5de4d2',3.4);
   break;
 case 'hourglass':
   b.at(0,0,load*-.35+kick*.26,()=>{
     b.cut('M-16 -20 H16 Q18 -10 6 0 Q18 10 16 20 H-16 Q-18 10 -6 0 Q-18 -10 -16 -20Z','glass',-20,20,2.0);
     b.cut('M-13 -15 H13 Q11 -7 0 1 Q-11 -7 -13 -15Z','gold',-13,1,1.4);
     b.stroke('M0 0 L0 16','#ffe775',2.5);
     b.cut('M-14 18 Q0 2 14 18Z','gold',9,20,1.26);
     for(const d of [-1,1]){
       b.rect(d*20-3,-21,6,42,3,'grape');
       b.rect(-25,22*d-4.7,50,10,4.6,'plum');
       b.rect(-18,22*d-1.59,36,3.1,1.4,'#fff193',0);
     }
     b.star(-20,1,6.45,'gold',.08*v);
     b.star(20,1,6.45,'gold',-.08*v);
     b.light(-9,-10,1.9,4.2,-.65);
   });break;
 case 'orbit':
   b.ball(0,-2,21+load*1.6,'plum',2.42);
   b.oval(8,-11,6,3.7,'#6d50be',0,.31);
   b.oval(-10,9,5,2.6,'#6d50be',0,.52);
   b.at(0,1,-.42+.065*Math.cos(v),()=>{
     b.stroke('M-17 -8 C-42 -8 -34 11 0 11 S43 -9 18 -8','#983c35',9.2);
     b.stroke('M-17 -8 C-42 -8 -34 11 0 11 S43 -9 18 -8','#ffcd35',5.3);
     b.stroke('M-26 5 Q-18 10 -5 10','#fff4ac',2);
     b.ball(25*Math.cos(v*.63),10*Math.sin(v*.63),5.3,'sea',1.67);
   });
   b.star(18,-20,7.3,'gold',.37*v);
   break;
 case 'sonar':
   b.rect(-23,5,46,20,8,'blue');
   b.oval(0,17,19,5,'navy',1.4);
   b.oval(0,-6,24,23,'sea',2.38);
   b.oval(0,-6,18,18,'navy',2.02);
   b.at(0,-6,t*1.55+load*2,()=>{
     b.oval(0,0,11,11,'#207181',1.22,0,'#64e5b9');
     b.cut('M0 0 L0 -16 A16 16 0 0 1 15 -5Z','#89f89b',0,0,0);
     b.stroke('M0 0 L0 -16','#efffd7',2);
   });
   b.ball(-9,-2,3.8,'gold',1.18);b.ball(4,-10,2.52,'white',1.12);
   b.visor(0,18,.72);break;
 case 'palette':
   b.cut('M-7 26 C-38 25 -39 -21 -8 -26 Q14 -30 25 -10 C37 12 14 17 11 7 Q4 1 1 10 Q9 27 -7 26Z','cream',-24,26,2.4);
   for(const [x,y,col] of [[-19,9,'blue'],[-20,-6,'sea'],[-11,-17,'leaf'],[4,-17,'gold'],[16,-7,'red']])b.ball(x,y,5.7,col,1.4);
   b.at(11,7,.72+.49*load-kick*.33,()=>{
     b.rect(-3,-14,6,38,3,'orange',1.76);
     b.rect(-5,-9,10,11,2,'metal',1.55);
     b.cut('M-4 -8 Q-14 -16 1 -29 C1 -21 15 -19 4 -8Z','berry',-25,-8,1.93);
     b.light(-3,-16,1.6,3,.47);
   });
   break;
 case 'forge':
   b.rect(-23,-17,45,40,9,'navy',2.26);
   b.rect(-25,-20,49,10,4,'orange');
   for(let i=-1;i<=1;i++)b.at(i*10,-18,i*.18,()=>{
     b.cut('M0 4 Q-9 1 -5 -5 Q0 -12 0 -14 Q12 1 0 4Z','red',-12,2,1.66);
   },1,(i?.61:.96)+load*.23);
   b.cut('M-18 19 V6 A18 18 0 0 1 18 6 V19Z','gold',-10,21,2.16);
   b.cut('M-13 17 V6 A13 13 0 0 1 13 6 V17Z','#7d2731',-5,17,1.68);
   b.at(0,15,0,()=>{
     b.cut('M0 0 C-14 -1 -11 -10 -8 -12 L-5 -8 Q0 -14 -3 -22 Q5 -20 7 -9 L10 -12 Q14 0 0 0Z','orange',-18,0,1.35);
     b.cut('M0 0 Q-6 -2 0 -12 Q9 -2 0 0Z','#fffb8e',0,0,0);
   },1,.69+.08*Math.sin(t*8)+load*.18+(s.stock?.21:0));
   b.rect(-25,18,50,8,3,'red');break;
 case 'genie':
   b.stroke('M-15 -5 C-40 -16 -33 16 -14 10','#8a4a22',8.76);
   b.stroke('M-15 -5 C-40 -16 -33 16 -14 10','#ffcd38',5.04);
   b.rect(-12,12,23,11,5,'gold');
   b.cut('M-19 -4 L11 -4 Q25 -6 28 -17 L34 -14 Q26 7 12 10 Q-7 27 -19 5Z','gold',-8,19,2.12);
   b.cut('M-20 -5 Q-18 -19 -3 -19 Q10 -19 14 -6Z','plum',-20,-4,2.1);
   b.rect(-22,-8,39,7,3,'gold',1.85);
   b.ball(-4,-20,6,'glass',1.73);
   b.star(-3,6,7.5,'plum',.34*t);
   b.star(25,-22-4*load,5.6+(s.energy>=3?2:0),'gold',.44*v);
   break;
 case 'icebox':
   b.rect(-21,4,42,22,6,'blue',2.46);
   b.rect(-14,-21,27,33,7,'glass');
   b.cut('M-13 -4 Q-4 -12 2 -6 Q9 -2 13 -9 V6 H-13Z','#d8ffff',0,0,0);
   for(let i=0;i<3;i++)b.at((i-1)*6,-6-4*(i%2),v*.67+i+load,()=>{
     b.rect(-5,-5,10,10,2,'glass',1.31);
     b.light(-1,-3,2.6,1,0);
   });
   b.rect(-20,-25,40,10,4,'sea');
   b.rect(-7,-30,14,6,3,'berry',1.6);
   b.visor(0,14,1.11);
   for(const d of [-1,1])b.at(d*19,0,-d*.33,()=>{
     b.cut('M0 -15 L7 -2 L0 8 L-7 -2Z','glass',-14,9,1.84);
     b.stroke('M0 -11 V3','#ffffff',1.87);
   });break;
 case 'lucky':
   b.at(0,0,-.08*Math.cos(v),()=>{
     b.oval(-2,11,18,16,'red');
     for(const d of [-1,1])b.at(-3+d*13,-19,.27*d,()=>{
       b.cut('M-8 9 Q-9 -13 -5 -13 Q4 -12 10 6Z','white',-12,8,2.16,'#853d37');
       b.cut('M-5 -5 L-4 2 L3 0Z','berry',-5,3,0);
     },d,1);
     b.oval(-3,-7,21,17.7,'white',2.26,0,'#853d37');
     b.oval(-3,-19,5,4,'gold',1.26);
     b.eyes(-3,-9,1.18,1);b.star(-3,10,7.1,'gold');
     b.at(19,3,-.45-load*.7+.26*Math.cos(v*1.27),()=>{
       b.rect(-6,-14,13,28,6,'white',2,'#853d37');
       b.oval(0,-9,4,3.5,'#ff9d92',0);
     });
     b.oval(-14,15,10,13,'gold',2.07,.44);
     b.rect(-18,10,8,9,1,'#af6425',0);
     b.light(-16,6,4,1.63);
   });break;
 }
 },left,1);
}
