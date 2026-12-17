function envelope(b){
 b.shape('M-9 -6 H9 V6 H-9Z','#fff5d6',1.9);
 b.line([[-9,-6],[0,1],[9,-6]],'#ae6f38',1.25);b.ball(0,1,2.35,2.35,'#db4333',.97);
}
// Local +X points along the instantaneous velocity, including the vertical
// component of a lob. Do not draw an entire tower on its way to the target.
function shotBody(b,k,n,age){
 const q=TOWERS[k];
 if(!q){b.star(0,0,1.22,'#ffe052',age*7);return}
 const color=q.color,twist=age*8;
 const bead=(x,y,r,col=color,ry=r)=>{
   b.ball(x,y,r,ry,col,1.99);
   b.ball(x-r*.28,y-ry*.44,r*.36,ry*.18,'#fff8ca',0,-.43);
 };
 const petals=(col,radius,count=5)=>{
   for(let j=0;j<count;j++){
     const a=j*TAU/count+twist;
     b.ball(radius*cos(a),radius*sin(a),radius*.91,radius*.59,col,1.43,a);
   }
   b.ball(0,0,radius*.69,radius*.69,'#ffbc27',1.4);
 };
 switch(q.id){
   case 'pea':fleck(b.c,0,0,0,17,.14*sin(twist));break;
   case 'mint':fleck(b.c,1,0,0,26);break;
   case 'tomato':case 'apple':case 'peach':
     b.part(0,0,twist,()=>{
       bead(0,0,9.4,q.id==='peach'?'#ff94a5':'#fa5334',8.34);
       b.leaf(-1,-6,-1.47,.38,'#8cca42');
       if(q.id==='tomato')b.leaf(0,-7,.49,.32);
     });break;
   case 'corn':fleck(b.c,2,0,0,19,twist);break;
   case 'cactus':
     b.shape('M-5 -4 L15 0 L-5 4 Z','#ffde4c',1.8);fleck(b.c,3,-3,0,18);break;
   case 'rose':case 'bamboo':
     b.shape('M-10 -3 L10 0 L-10 3 L-5 0Z',q.id==='cactus'?'#f8da8c':color,1.88);
     if(q.id==='rose')b.ball(-6,0,2.9,2.9,'#f13b76',1.3);break;
   case 'sun':case 'tea':
     b.shape('M8 0 Q-5 -10 -8 0 Q-5 10 8 0Z',q.id==='sun'?'#9a542e':'#71a836',1.94);
     b.stroke('M-5 0 L4 0',CREAM,1.56);break;
   case 'melon':
     b.part(0,0,twist,()=>{
       bead(0,0,12.3,'#97c945');
       b.stroke('M-8 -8 Q-13 1 -7 8 M-3 -11 Q-8 -1 -3 11 M4 -11 Q-1 0 5 10 M9 -7 Q6 0 10 6','#357642',2.78);
     });break;
   case 'chili':fleck(b.c,5,-1,0,32);break;
   case 'cherry':fleck(b.c,6,-6,-1,17,twist-.25);fleck(b.c,6,4,2,19,twist+.2);break;
   case 'pumpkin':bead(0,0,11.32,'#ff8b1e',9.32);b.ball(0,0,4.87,9.32,color,1.33,twist);break;
   case 'grape':case 'berry':
     bead(1,0,5.72,q.id==='grape'?'#a46ade':'#628dff');b.ball(-4,2,1.91,2.06,'#ebdbff',.8);break;
   case 'pineapple':
     b.star(0,0,1.39,'#b27422',twist);bead(0,0,6.75,'#ffce44');break;
   case 'gourd':b.stroke('M-12 -4 C-3 -13 3 4 -5 4 C-13 0 1 -6 7 1','#49642a',3.05);b.leaf(2,0,1,.47);break;
   case 'onion':
     b.shape('M-10 0 Q-3 -4 0 -7 Q9 -7 9 0 Q8 8 0 7Z','#c57bd7',1.7);
     b.stroke('M-3 -1 Q2 -5 6 -2','#efc6ff',1.65);break;
   case 'banana':b.shape('M-11 -6 Q-4 4 10 -4 Q5 10 -6 5Z','#ffda3e',1.98);break;
   case 'garlic':
     b.shape('M-9 1 Q-3 -6 3 -6 C10 -5 9 3 3 6 Q0 7 -9 1Z','#fff3cd',1.9);b.stroke('M-4 1 Q3 0 3 -2','#bc87b7',1.55);break;
   case 'cotton':
     b.ball(-3,-1,5.5,5.5,'#fff9e9',1.6);b.ball(2,2,6,6,'#fff9e9',1.6);b.ball(2,-3,4.14,5,PAPER,1);break;
   case 'lotus':fleck(b.c,13,0,0,22,.22*cos(twist));break;
   case 'carrot':
     b.shape('M-8 -5 Q-13 0 -7 6 L13 0Z','#ff9926',1.94);b.stroke('M-4 -3 v3 M1 1 v2','#a95128',1.3);b.leaf(-7,1,-1.79,.38);break;
   case 'pine':bead(0,0,8.14,'#ba7339',5.53);b.stroke('M-4 -4 L0 0 L-4 4 M1 -4 L5 0 L1 4','#684123',1.43);break;
   case 'flytrap':
     b.shape('M8 -8 L3 -2 L0 -5 L-3 -1 L-7 -6 L-9 -10Z M7 8 L4 3 L0 6 L-4 3 L-8 10Z',PAPER,1.7);break;
   case 'dandelion':fleck(b.c,15,0,0,24,2.5+.38*sin(twist));break;
   case 'strawberry':bead(0,0,6.54);for(let j=-1;j<=1;j++)b.ball(j*3,j%2?1:-2,1.06,1.41,'#ffe46d');break;
   case 'lemon':bead(0,0,7.41,'#ffe05b',5.26);b.ball(5.8,0,2.4,1.68,'#ffdd30');break;
   case 'potato':bead(0,0,7.64,'#d69854',6.12);b.ball(2,1,1.43,1.16,'#965524');break;
   case 'osmanthus':petals('#f2a52a',4.1,4);break;
   case 'clover':petals(n%4?'#98c340':'#ffca27',3.8,4);break;
   case 'willow':
     b.curve(-14,1,0,6,7,0,'#467440',2.2);
     for(let j=-1;j<=1;j++)b.leaf(j*7,1,.78+.56*j,.38,color);break;
   case 'canola':petals('#ffe54a',4.51,4);break;
   case 'honey':fleck(b.c,10,0,0,24);break;
   case 'kettle':case 'aloe':
     b.shape('M-10 0 L1 -6 C10 -8 12 8 1 6Z',k===40?'#ffc130':k===31?'#79e897':'#87d9ef',1.93);
     b.ball(4,-2,2.55,1.47,PAPER,0,.44);break;
   case 'camera':b.star(0,0,1.16,'#f8dc86',twist);break;
   case 'fan':
     b.stroke('M-15 -5 H3 Q11 -5 7 -10 M-10 1 H8 Q15 1 9 5 M-6 6 H2','#4c8176',4.17);
     b.stroke('M-15 -5 H3 Q11 -5 7 -10 M-10 1 H8 Q15 1 9 5 M-6 6 H2','#efffff',2.18);break;
   case 'clock':bead(0,0,7.44,'#fff4c8');b.stroke('M0 -5 V0 L3 3',PEN,1.65);break;
   case 'lantern':
     b.shape('M11 0 Q3 -10 -9 -6 L-5 -2 L-14 2 L-8 4 Q3 10 11 0Z','#ef7445',1.67);
     b.ball(3,0,5.23,3.86,'#fff487');break;
   case 'plane':
     b.shape('M-13 -9 L15 0 L-12 8 L-6 0Z',PAPER,2.09);
     b.shape('M-6 0 L10 0 L-6 5Z','#6ec1ee',1.15);break;
   case 'top':
     b.part(0,0,twist,()=>{
       b.shape('M-9 -5 Q0 -10 9 -5 Q11 1 0 11 Q-11 2 -9 -5Z','#f55037',1.8);
       b.stroke('M-8 -1 Q0 1 8 -1','#ffdd67',2.5);b.stroke('M-6 3 Q0 5 6 3','#4498db',2.64);
     });break;
   case 'chime':fleck(b.c,16,0,0,20,-.19+.17*sin(twist));break;
   case 'stamp':fleck(b.c,17,0,0,23,.21*cos(twist));break;
   case 'book':fleck(b.c,[12,14,8][(n-1)%3],0,0,22,twist);break;
   case 'yarn':bead(0,0,7.95,'#f096a6');b.stroke('M-4 -4 L5 1 M-6 0 L3 5 M-1 -6 L5 -3','#b23355',1.47);break;
 }
}
function drawShot(c,a){
 a=sampleMotion(a,game);
 if(a.age<0)return;
 if(a.k>=INVENTION_START){gadgetShot(c,a);return}
 const b=new GardenInk(c);
 b.part(a.x,a.y,a.angle||0,()=>{
   if(!prefs.reduce)shotStream(c,a);
   const size=1.13+(a.l||0)*.093;
   c.scale(size,size);
   shotBody(b,a.k,a.shots||1,a.age);
 });
}
