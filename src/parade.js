// The rider has a separate four-legged mount and a seated body.
function modelRunner(skin){
 const type=CAST[skin].role;
 const e={id:13+skin,type,skin,hp:100,max:100,angle:.14,face:1,x:120,y:211,march:0,pulse:0,pack:2};
 for(const key of AILMENTS)e[key]=0;
 return e;
}
function makePortrait(skin){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=248;
 const c=canvas.getContext('2d'),e=modelRunner(skin);
 c.imageSmoothingQuality='high';c.lineJoin='round';c.lineCap='round';
 const q=motionState(e,{galleryTime:.3});
 q.portrait=true;q.blink=false;q.side=.34;q.wind=.12;q.shake=.12;q.phase=.2;q.a=.4*PI;q.dir=1;
 q.drive=.58;q.spring=.2;q.bob=1;q.breath=0;
 const z=230/Math.max(actorWidth(skin),CROWN[skin]+TOE[skin]);
 c.translate(124,124+(CROWN[skin]-TOE[skin])*z*.5);c.scale(z,z);
 paintRunner(c,q);
 return {canvas,url:canvas.toDataURL('image/webp',.96),w:1,h:1};
}
Object.assign(GardenInk.prototype,{
 fairHead(q,k){
   const {watch,cast,breathe,blink,shock,hit,awake,worry}=q;
   const key='fairhood'+k,size=[75,76,80,79,78,78,79,87,78][k];
   const h=size*Art.sprites[key].h;
   const shift=[0,0,1.4,1.4,-.3,0,0,-.3,0][k];
   const y=[8.5,4,5,6.5,6.1,7.2,6.7,5.7,5.3][k];
   Art.paint(this.c,key,0,25.1-h/2,size,watch<-.35?-1:1);
   this.part(watch*3.7+shift,y+.48*breathe+.74*hit,-.02*q.swing,()=>{
     for(const s of [-1,1]){
       const x=8.8*s;
       this.ball(16.7*s,4.4,5.9,2.33,'#ffabab',0,-s*.06);
       if(worry||k===2&&cast>.58)this.line([[x-3*s,-4],[x+3*s,-5.6]],PEN,1.97);
       const smile=awake>.65||q.skin===30&&s===1;
       if(hit>.25||blink||smile||q.asleep)this.eye(x,.3,q,2,-s,smile&&!worry?'happy':'dot');
       else this.ball(x,.3,2.2,2.27,'#311e1b');
     }
     if(shock>.28||hit>.35)this.ball(0,6.36,2.72,3.52,'#773936',1.33);
     else if(worry||q.asleep)this.curve(-4.7,6.5,0,2.8,4.7,6.5,PEN,2.24);
     else if(cast>.55||k===4||k===3||k===2||awake>.4)this.grin(0,5.7,.87);
     else this.curve(-6,5.1,0,10.1,6.3,5.1,PEN,2.29);
   });
 }
});

// Mounted parade. Independent hoof contact, hock flexion, rear-up,
// shoulder rotation and reins keep the seated rider over the saddle.
GardenInk.prototype.pony=function(r){
 const {e,dir,side,a,drive,wind,breath,hit}=r;
 const dash=e.dash>0,brace=clamp01(e.charge/.47);
 const rear=brace?sin(Math.pow(1-brace,.72)*PI)*.95:0;
 const stride=cos(a-.3)*drive;
 const bounce=(.5-.5*cos(2*a-1.28))*drive*(dash?5.48:3.54)+breath*.51;
 const y=-32-bounce-7*rear+hit*2;
 const lean=-.29*rear+.047*wind+(dash?.076:0);
 const breadth=.62+.38*Math.abs(side);
 this.part(0,0,0,()=>{
   const hoof=(front,near)=>{
     const step=ponyBeat(r,front,near,rear,breadth);
     const {x,sole,bend,tilt}=step;
     const ax=(front?17:-17)*breadth+(near?-2:2);
     const ay=y+6.12+ax*lean;
     this.ponyLeg(ax,ay,x,sole,bend,tilt,near);
   };
   hoof(false,false);hoof(true,false);
   this.part(0,y,lean,()=>{
     this.part(-22*breadth,-5,wind*.38+.12,()=>{
       this.shape('M4 0 Q-10 -12 -17 -1 Q-24 13 -29 10 Q-28 20 -20 18 Q-23 21 -20 24 Q-7 19 -9 10 Q-6 3 3 6Z','#81422f',2.18);
       this.stroke('M-22 14 Q-17 13 -15 4 Q-13 -2 -8 -3','#ba8052',1.85);
     });
     this.part(0,0,0,()=>{
       this.shape('M-27 -7 Q-22 -16 -7 -13 L17 -13 Q29 -9 27 2 Q28 16 4 16 Q-24 19 -28 6 Q-31 0 -27 -7Z','#deab73',2.66);
       this.stroke('M-24 4 Q-20 13 -6 12 M-23 -6 L-19 -9','#f6d599',2.8);
       this.shape('M-17 -13 Q-12 -17 15 -13 L15 5 Q1 12 -16 5Z','#d44b3c',2.1);
       this.stroke('M-14 2 Q0 9 13 1','#ffd14a',2.12);
       this.ball(-3,-12,19,4.88,'#824734',1.8);
     },breadth,1);
   });
   hoof(false,true);hoof(true,true);
   const q={...r,look:0,watch:Math.abs(side),breathe:breath,cast:rear,swing:wind,shock:hit,worry:r.panic,awake:dash?.79:.15};
   const seat=-4.1*breadth,hip=y-14-.31*bounce;
   this.part(seat,hip,lean+.065+(dash?.16:0),()=>{
     this.scarf(-4,-17,.12,.97,'#d04838','#ffd878',wind);
     this.shape('M-11 -22 L13 -19 L17 -5 Q1 6 -17 -3Z','#d44734',2.42);
     this.stroke('M-8 -12 L4 -4 L10 -8','#f9ca54',2.52);
     // The knee comes out of the tunic, the heel rests in a small stirrup.
     this.part(-3,-3,.05-.09*wind-.15*rear,()=>{
       this.shape('M-4 -1 C-3 -6 8 -6 11 0 Q13 3 10 8 C17 10 15 17 9 18 Q2 20 0 15 Q-2 10 1 5 Q-5 4 -4 -1Z','#fffdf9',2.45);
       this.stroke('M1 5 Q2.3 2.5 5.2 2.7','#ba8672',1.52);
       this.stroke('M2 14 Q4 17 10 15.2','#f4d6c7',2.1);
       this.stroke('M-2 12 Q-2 22 12 18 Q15 17 15 13',PEN,5.25);
       this.stroke('M-2 12 Q-2 22 12 18 Q15 17 15 13','#ffce57',2.33);
     });
     this.part(1,-37+2*breath-bounce*.17,-.08+wind*.06-hit*.16,()=>this.fairHead(q,1),.86);
   });
   const neck=22*breadth,ny=y-13+1.4*stride-rear*9;
   this.part(neck,ny,-.23*rear+.11*stride-.04,()=>{
     this.shape('M-12 10 Q-12 -8 3 -18 Q11 -25 17 -18 L24 -10 Q22 17 3 23','#dfad72',2.64);
     this.shape('M-6 -11 Q-17 -9 -17 0 L-12 -1 Q-22 5 -17 11 L-5 10 Q-8 3 2 1Z','#844832',2.15);
     this.part(9,-9,-.081+.07*wind,()=>{
       this.shape('M-10 -7 L-10 -20 Q-6 -21 -2 -13 Q10 -15 12 -5 Q18 -2 22 5 Q27 16 12 19 Q0 20 -9 9 Q-20 6 -10 -7Z','#e2b17a',2.56);
       this.shape('M-16 -1 Q-15 -17 -4 -15 Q-2 -22 10 -15 Q17 -13 16 -9 Q9 -5 5 -9 Q2 -5 -3 -5 L-5 -8Z','#8d5135',2.03);
       this.stroke('M-6 -11 Q-1 -16 5 -13','#c98658',1.78);
       this.ball(4,0,2.48,3.2,PEN);this.ball(4,-1,1,1.02,PAPER);
       this.ball(1,4,3.5,1.6,'#f58578');
       this.shape('M-9 6 Q-18 -9 -15 -13 Q-11 -17 -6 -8','#ebbd84',2.14);
       this.ball(13,11,11.98,8.61,'#ffe1b4',2.16,-.27);
       for(const s of [-1,1])this.ball(15+s*4,10,1.48,2.12,'#814b38',0,.11);
       this.stroke('M-4 12 Q-1 3 12 -2',PEN,5.23);this.stroke('M-4 12 Q-1 3 12 -2','#d04032',2.81);
       this.ball(1,4,3.3,3.3,'#ffda63',1.63);
     });
   });
   const grip=11+stride*2;
   this.curve(neck+8,ny-3,18,y+5,grip,hip-5,PEN,2);
   this.ribbon(seat-6,hip-12,-2,hip-3,grip,hip-6,PAPER,8,2.42);
   this.ball(grip+1,hip-7,5.44,5.24,PAPER,2.18);
 },dir,1);
};
