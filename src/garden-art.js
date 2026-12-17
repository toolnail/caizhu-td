// A large outer shape, a face and a short botanical cue. These drawings
// are shared by the cards and the moving canopy on the playfield.
function petals2D(b,x,y,count,len,wide,color,inner=null){
 for(let i=0;i<count;i++)b.at(x,y,2*Math.PI*i/count,()=>{
   b.oval(0,-len*.65,wide,len*.41,i%2&&inner?inner:color,1.61);
   b.light(-1,-len*.83,wide*.58,len*.064,.34);
 });
}
function sprig2D(b,x,y,size=1,col='leaf'){
 b.at(x,y,0,()=>{
   b.stroke('M0 3 Q6 -8 4 -13','#5a6630',3.35);
   b.leaf(0,0,1.03,.72,col);
   b.leaf(0,1,-1.23,.63,'grass');
 },size);
}
function drawGardenHead(b,k){
 const name=TOWERS[k].id;
 const sides=fn=>{for(const d of [-1,1])fn(d)};
 const bed=(y=21,h=1)=>{
   sides(d=>b.leaf(-2*d,y,d*1.27,.99*h,d===1?'leaf':'grass',1.03));
 };
 const dot=(x,y,r,c)=>b.ball(x,y,r,c,1.86);
 const frozen=(x,y)=>{
   b.at(x,y,0,()=>{for(let i=0;i<3;i++)b.at(0,0,i*Math.PI/3,()=>b.stroke('M0 -7 V7 M-2 -5 L0 -3 L2 -5 M-2 5 L0 3 L2 5','#fff',1.47))});
 };
 switch(name){
 case 'pea':
   b.stroke('M-22 8 Q-32 3 -28 -9 C-25 -20 -13 -14 -20 -8','#427328',3.6);
   b.at(0,2,-.29,()=>{
     b.cut('M-30 -2 Q-22 -20 1 -17 Q22 -15 31 -21 Q29 20 3 21 Q-23 24 -30 -2Z','grass',-16,23,2.6);
     for(const [x,y] of [[-17,1],[1,-2],[18,-3]])dot(x,y,10.6,'lime');
     b.eyes(1,-4,.72,4);
     b.cut('M-30 -2 Q-8 11 14 5 Q25 0 31 -12 Q30 19 7 22 Q-17 25 -30 -2Z','leaf',0,25,2.19);
     b.stroke('M-16 9 Q2 17 17 9','#dcff8a',2.66);
   });
   sprig2D(b,16,-16,.69);
   break;
 case 'mint':
   sides(d=>b.leaf(d*3,11,d*1.04,1.17,d>0?'grass':'teal'));
   b.leaf(0,-1,.13,1.12,'mint');
   b.oval(0,7,18,15,'mint',1.91);
   b.eyes(0,5,1.13,2);
   b.cut('M-20 13 Q-1 21 20 12 L19 20 Q0 29 -19 20Z','blue',12,25);
   frozen(1,-14);frozen(-18,1);break;
 case 'tomato':
   b.oval(0,4,26,22,'red',2.4);
   b.light(-14,-4,6,3.4,-.82);b.light(-8,-10,2.3,1.57);
   b.cut('M-3 -19 L6 -29 L10 -27 L5 -18 Q17 -21 24 -13 L10 -13 L15 -5 Q5 -7 0 -12 L-10 -5 L-8 -14 L-22 -12 Q-18 -20 -3 -19Z','leaf',-25,-7,2.14);
   b.eyes(2,5,1.33,3);break;
 case 'corn':
   b.oval(0,-1,18.5,27,'gold',2.37,.13);
   for(let i=0;i<3;i++)for(let j=-1;j<=1;j++)b.rect(j*9+1-i*.64-4,-23+i*7,8.8,7.3,3.6,'gold',.97,'#dc8528');
   b.eyes(0,3,1.01,2);
   sides(d=>b.at(0,2,0,()=>b.cut('M1 26 Q-16 -2 -27 -10 Q-29 24 1 26Z',d<0?'grass':'leaf',-10,24,2.31),d,1));
   for(const [x,y] of [[-13,-20],[-6,-26],[2,-25],[-6,-19]])dot(x,y,6.72,'cream');
   break;
 case 'cactus':
   sides(d=>b.at(20*d,4,.24*d,()=>{
     b.rect(-7,-15,14,29,7,'grass');dot(0,-8,9,'red');b.light(-3,-12,3,1.46);
   }));
   b.oval(0,2,18,25,'leaf',2.26);
   b.stroke('M-9 -18 Q-22 5 -9 20 M10 -17 Q21 6 11 17','#509f39',2);
   for(const d of [-13,13])b.stroke(d<0?'M-12 -9 L-15 -14 M-13 11 L-18 13':'M12 -9 L16 -14 M12 12 L18 13','#fff3b2',2.38);
   b.eyes(0,3,1.06,3);
   petals2D(b,-3,-21,5,9,4.75,'berry');b.stud(-3,-21,4);
   break;
 case 'sun':
   petals2D(b,0,0,13,29,7.74,'gold','orange');
   b.ball(0,0,18.25,'wood');b.eyes(0,0,1.25,1);
   for(const [x,y] of [[-5,-10],[0,-12],[5,-10]])b.oval(x,y,1.41,1.67,'#ad532a',0);
   break;
 case 'melon':
   b.ball(0,1,25.3,'leaf',2.45);
   b.stroke('M-6 -23 Q-17 -9 -14 2 Q-12 16 -5 25 M6 -23 Q18 -8 14 2 Q13 17 5 25 M-15 -18 Q-28 -1 -17 17 M16 -17 Q26 1 17 16','#268f50',4.61);
   b.cut('M-23 -6 Q0 6 23 -6 Q21 22 0 22 Q-22 21 -23 -6Z','red',-8,22,2.29,'#f6ffa9');
   b.eyes(0,8,1.03,3);
   b.stroke('M0 -24 Q-2 -34 8 -29','#35733e',3.43);
   b.light(-8,-14,5.39,2.1,-.78);break;
 case 'chili':
   b.cut('M-11 -15 Q12 -31 22 -11 Q27 22 -28 26 Q-9 12 -11 -15Z','red',-15,26,2.5);
   b.cut('M-16 -17 L-3 -22 L-4 -30 L2 -31 L5 -22 Q17 -26 23 -13 L10 -15 L6 -9 L-1 -15 L-12 -9Z','leaf',-31,-11,2.36);
   b.light(-6,-1,6.4,2.16,-1.32);
   b.eyes(7,-2,.99,3);
   b.at(-17,13,.52,()=>b.cut('M0 10 Q-14 2 -6 -8 L-3 -5 Q1 -13 0 -17 Q11 -3 7 5 L2 10Z','orange',-15,11,1.72));
   break;
 case 'cherry':
   b.stroke('M-15 7 Q3 -5 0 -24 Q11 -13 15 4','#41652b',4.2);
   b.leaf(0,-22,1.78,.84,'leaf');
   b.leaf(0,-21,-1.38,.67,'grass');
   dot(-12,7,16.86,'red');dot(14,7,16.3,'berry');
   b.eyes(-13,7,.85,2);b.eyes(14,7,.84,1);
   b.star(1,-21,5.65);break;
 case 'pumpkin':
   sprig2D(b,-3,-14,.99);
   b.stroke('M0 -14 Q6 -25 3 -29','#465c28',4.17);
   sides(d=>b.oval(15*d,4,14,18.6,'orange',2.1,d*.22));
   b.oval(0,3,17.7,22,'orange',2.22);b.light(-7,-11,6,2.35,-.55);
   b.eyes(1,4,1.19,3);break;
 case 'grape':case 'berry':{
   const grape=name==='grape';
   const balls=grape?[[0,18],[10,4],[-10,4],[-18,-8],[17,-8],[0,-9]]:
     [[-14,10],[14,10],[0,-10]];
   for(const [x,y] of balls){
     dot(x,y,grape?11.7:15.6,grape?'plum':'grape');
     if(!grape)b.star(x,y-7,4.2,'navy',.28);
   }
   b.eyes(0,grape?-10:-6,grape?.81:1.03,grape?4:2);
   sprig2D(b,grape?1:11,grape?-20:-18,.78);
   break;
 }
 case 'pineapple':
   for(let i=-2;i<=2;i++)b.leaf(0,-11,i*.51,.76,i%2?'leaf':'grass',.78);
   b.oval(0,6,21.3,22.1,'gold',2.4);
   b.stroke('M-16 -7 L-7 -1 L1 -7 L9 -1 L17 -6 M-16 15 L-8 21 L0 15 L8 21 L17 15','#de8521',2.03);
   b.eyes(0,6,1.23,3);b.light(-12,-8,4.2,2.2,-.67);break;
 case 'gourd':
   b.stroke('M14 -15 Q28 -28 29 -15 Q27 -6 24 -13','#34702e',3.21);
   b.at(0,0,.54,()=>{
     b.rect(-13,-27,27,54,13,'grass',2.36);
     b.stroke('M-6 -22 Q-13 2 -5 24 M7 -22 Q13 2 6 23','#bcf867',2.6);
     b.oval(0,0,13,10,'leaf',0);
     b.eyes(0,0,.91,1);
     b.leaf(0,-19,-1.28,.84,'lime');
     petals2D(b,0,23,5,7,3.6,'gold');b.stud(0,23,2.74,'orange');
   });break;
 case 'onion':
   b.cut('M-5 -26 L4 -26 Q5 -17 16 -12 C41 8 17 28 0 26 C-25 27 -33 6 -18 -9 Q-6 -18 -5 -26Z','plum',-26,26,2.51);
   b.stroke('M-4 -18 Q-26 1 -11 20 M5 -18 Q25 4 11 20','#f5dfff',2.28);
   b.leaf(0,-20,-1,.57);b.leaf(0,-20,.91,.64,'grass');
   b.eyes(0,5,1.15,1);
   b.oval(-11,11,3.28,5,'glass',1.25,.2);break;
 case 'banana':
   b.cut('M-20 -22 L-10 -24 Q-6 8 26 -2 Q10 23 -12 19 Q-29 11 -20 -22Z','gold',-20,19,2.37);
   b.cut('M-11 -8 Q7 5 26 -10 L31 -5 Q16 31 -9 25 Q-24 19 -24 9 Q-17 10 -11 -8Z','gold',-10,26,2.4);
   b.cut('M-22 -20 L-21 -28 L-9 -28 L-9 -21Z','wood',-30,-20);
   b.stroke('M-17 17 Q3 27 18 10','#fff6a2',3.2);b.eyes(0,8,1.09,2);break;
 case 'garlic':
   b.cut('M-3 -26 L7 -26 Q0 -15 17 -9 C35 2 24 27 0 24 C-27 26 -35 3 -16 -10 Q-5 -15 -3 -26Z','white',-26,25,2.4);
   b.oval(0,6,14,19,'cream',1.82);b.eyes(0,5,1.08);
   b.stroke('M0 26 V30 M-5 25 L-8 29 M5 25 L8 29','#cc8444',2.37);
   b.leaf(3,-20,.85,.6,'leaf');break;
 case 'cotton':
   bed(24,1.13);
   for(const [x,y,r] of [[-14,-5,16],[14,-6,16],[0,-14,16],[0,4,20]])dot(x,y,r,'white');
   b.oval(0,-5,22,14,'#fffdf6',0);b.eyes(0,4,1.19,1);b.star(18,-17,7.4);
   break;
 case 'lotus':
   b.oval(0,19,29,9,'grass',2.27);
   for(const i of [-2,2,-1,1,0]){
     b.at(0,13,i*.62,()=>{
       b.cut('M0 -39 Q-25 -12 0 1 Q23 -12 0 -39Z',i%2?'berry':'#ffacc9',-34,0,1.93,'#b53f76');
       b.stroke('M-5 -17 Q-5 -23 -1 -29','#ffedf4',2.43);
     },i===0?1:.88);
   }
   b.oval(0,8,15,11,'gold',1.91);b.eyes(0,7,.91,1);break;
 case 'carrot':
   b.at(0,3,.49,()=>{
     for(const i of [-1,0,1])b.leaf(0,-14,.71*i,.77,i?'leaf':'grass',.87);
     b.cut('M-18 -8 C-20 -26 20 -26 18 -8 Q16 9 3 26 Q0 31 -3 27 Q-16 11 -18 -8Z','orange',-23,26,2.4);
     b.light(-10,-11,5.28,2.32,-.61);b.eyes(0,-4,1.12,2);
     b.stroke('M-11 7 L-5 7 M8 13 L3 13 M-5 20 L-2 20','#bf4b21',2);
   });break;
 case 'bamboo':
   sides(d=>b.leaf(0,0,d*1.17,1.19,d<0?'grass':'leaf',.72));
   for(const [x,y,s] of [[-13,6,.75],[12,4,.8],[0,0,1.13]])b.at(x,y,x*.02,()=>{
     b.rect(-11,-19,22,41,8,'leaf');
     b.rect(-12,9,24,6,3,'lime',1.61);
     b.rect(-12,-17,24,5,3,'lime',1.61);
     b.oval(0,-18,12,6,'lime',2);
     b.oval(0,-18,7,2.5,'#34723a',.9);
     if(!x)b.eyes(0,-1,.86,3);
   },s);
   break;
 case 'apple':
   b.cut('M0 -14 C26 -29 33 2 17 21 Q11 29 0 24 Q-12 30 -20 18 C-33 -6 -18 -25 0 -14Z','red',-20,24,2.36);
   b.stroke('M-1 -12 Q-5 -21 0 -29','#6e4324',4.44);b.leaf(0,-18,1.27,.79);
   b.light(-13,-6,7,3.61,-.92);b.light(-17,1,1.67,1.66);
   b.eyes(0,6,1.3,2);break;
 case 'tea':
   for(const i of [-2,-1,0,1,2])b.leaf(0,1,.65*i,1.08,i%2?'mint':'grass',.81);
   b.oval(16,9,12,9,'gold');b.oval(16,9,8,5,'#4f9d52',0);
   b.cut('M-24 0 H18 Q21 26 -4 26 Q-25 25 -24 0Z','white',1,24,2.2);
   b.oval(-3,1,21,6,'cream',1.97);b.oval(-3,1,17,3.64,'grass',1.43);
   b.eyes(-4,12,1.1);break;
 case 'pine':
   b.rect(-7,10,14,19,4,'wood');
   for(const i of [2,1,0])b.at(0,i*11-10,0,()=>{
     b.cut('M-24 4 Q-9 -7 0 -20 Q13 -4 24 4 L19 4 L23 11 Q0 18 -23 11 L-18 4Z',i===0?'mint':i===1?'grass':'teal',-18,15,2.02);
     b.stroke('M-12 1 L-5 -6','#d6ff9e',2.28);
   },.84+i*.16);
   b.eyes(0,5,1.1);b.star(0,-24,7,'gold');break;
 case 'flytrap':
   bed(23,1.08);
   b.at(-1,-2,-.2,()=>{
     b.ball(-3,0,23,'red');
     b.cut('M-7 -7 L27 -14 Q34 -10 27 0 L20 11 L-6 10Z','#872750',-15,15,2.1);
     b.cut('M-9 -6 L24 -15 L22 -6 L18 -9 L13 -3 L8 -7 L2 -2 L-1 -6Z','white',-14,-2,1.16);
     b.cut('M-7 7 L2 3 L7 7 L13 2 L17 7 L22 3 L25 11 L-7 11Z','white',3,11,1.25);
     b.stroke('M-7 -7 L25 -14 M-7 10 L23 11','#faae2c',3.2);
     b.oval(-14,-5,2.4,4,'#48273c',0);
     b.light(-10,-14,5,2,-.21);
   });break;
 case 'rose':
   bed(24,1.12);
   for(let i=0;i<7;i++)b.at(0,-3,i*.898,()=>{
     b.oval(0,-13,14,13,i%2?'berry':'red',2.08);
     b.light(-3,-21,6,1.65,-.35);
   });
   b.oval(0,-5,17,16,'red',1.98);
   b.stroke('M-13 -11 Q-4 -20 8 -17 Q17 -14 4 -8 L-6 -10 Q-7 -14 0 -13','#ad2146',2.3);
   b.eyes(0,0,1.1,1);break;
 case 'dandelion':
   bed(27,.83);
   b.stroke('M0 17 L-3 25','#3c894d',6);
   for(let i=0;i<12;i++)b.at(0,-4,i*.524,()=>{
     b.stroke('M0 2 V-21','#487991',1.61);
     dot(0,-20,6.6,'white');
   });
   b.ball(0,-3,16,'cream');b.eyes(0,-4,1.09);
   b.star(20,12,6.06,'gold');break;
 case 'strawberry':
   b.cut('M-23 1 Q-28 -20 -5 -18 Q21 -24 24 -6 Q29 4 4 26 Q0 30 -6 26 Q-19 16 -23 1Z','red',-17,26,2.35);
   for(const [x,y] of [[-15,-3],[-17,5],[-11,13],[1,19],[11,11],[17,4],[14,-6]])b.oval(x,y,1.52,2.4,'#ffed8d',0,.12*x);
   b.eyes(0,4,1.18,4);
   for(const i of [-2,-1,0,1,2])b.leaf(0,-16,i*1.03,i===0?.51:.74,i%2?'grass':'leaf',.84);
   break;
 case 'lemon':
   b.at(0,0,-.58,()=>{
     b.cut('M-26 -7 Q-14 -25 4 -21 Q19 -20 26 -7 Q36 -2 28 6 Q10 27 -11 19 Q-23 16 -26 6 Q-35 -3 -26 -7Z','gold',-21,22,2.42);
     b.light(-8,-15,9,2.41,-.19);
     b.leaf(12,-13,1.04,.88);
     b.eyes(0,2,1.28,2);
   });break;
 case 'potato':
   b.oval(0,3,27,22,'wood',2.38,-.52);
   for(const [x,y,r] of [[-13,-8,2.6],[16,9,2.8],[-14,13,1.9],[11,-16,2.3],[-16,-2,1.4]])b.oval(x,y,r,.73*r,'#995026',0);
   sprig2D(b,1,-15,.83);b.eyes(1,3,1.39);
   b.light(-6,-12,5.5,2,-.57);break;
 case 'osmanthus':case 'canola':{
   const c=name==='canola';
   bed(26,1.15);
   if(c){
     b.stroke('M0 19 V-16 M0 13 L-15 -7 M0 11 L19 -11','#4d9436',5.66);
     for(const [x,y] of [[-15,-2],[15,-4],[0,-16]]){
       petals2D(b,x,y,4,13,7.48,'gold');
       dot(x,y,5.16,'orange');
     }
     b.oval(0,9,15,10,'lime');b.eyes(0,8,.89);
   }else{
     sides(d=>b.leaf(0,3,1.16*d,1.12,'grass'));
     b.oval(0,4,18,17,'orange');b.eyes(0,6,1.21,1);
     for(const [x,y] of [[-17,-4],[19,-7],[8,-18],[-7,-20],[-4,-7]]){
       petals2D(b,x,y,5,9.3,4.63,'gold');b.stud(x,y,3.32,'orange');
     }
   }
   break;
 }
 case 'aloe':
   for(const i of [-2,-1,0,1,2])b.at(0,14,i*.52,()=>{
     b.cut('M0 0 Q-17 -2 -9 -22 L-2 -42 Q14 -20 8 -5Z',i%2?'grass':'mint',-40,-2,2.05);
     b.stroke('M-5 -16 L-3 -29','#f0ffce',2.65);
   });
   b.rect(-21,5,42,20,8,'white');
   b.rect(-14,5,28,5,2,'sea',0);
   b.stroke('M0 10 V20 M-5 15 H5','#ff4652',5.2);
   break;
 case 'clover':
   for(let i=0;i<4;i++)b.at(0,0,i*Math.PI*.5+.28,()=>{
     b.cut('M0 3 C-29 -16 -10 -34 0 -22 C13 -35 28 -11 0 3Z',i%2?'leaf':'grass',-30,2,2.25);
     b.light(-8,-19,4.67,2.13,-.73);
   });
   b.ball(0,0,13.6,'gold');b.eyes(0,-1,.94,2);break;
 case 'willow':
   b.rect(-6,2,12,27,4,'wood');
   b.ball(0,-3,20,'lime');b.eyes(0,-1,1.1);
   for(const x of [-21,-15,16,22])b.at(x,0,0,()=>{
     b.cut('M0 -17 Q-11 4 1 23 Q10 -3 0 -17Z',Math.abs(x)>18?'grass':'leaf',-16,17,1.8);
   },1,1);
   for(let i=-2;i<=2;i++)b.leaf(0,-22,i*.69+Math.PI,.58,i%2?'lime':'leaf',.87);
   break;
 case 'peach':
   bed(23,1.11);
   b.cut('M0 -28 C3 -19 25 -16 25 1 C25 31 -26 32 -26 1 Q-26 -15 -7 -20Z','#ff94a1',-25,24,2.45,'#b44968');
   b.oval(-1,7,20,15,'#ffb593',0);
   b.stroke('M0 -17 Q7 -10 5 -4','#d55764',2.08);b.light(-10,-10,6,2.77,-.63);
   b.eyes(0,4,1.21,4);break;
 }
}
