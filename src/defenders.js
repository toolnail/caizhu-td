// All defender cards, the battlefield and the wardrobe use this articulated
// drawing. Art.gear is only the handheld item, never the whole character.
const BABY_KIT=TOWERS.map(t=>DRESS.get(t.id));
const faceLayers=new WeakMap();
function stickerLayer(b,pattern,fn){
 // Cache only the resting headdress on the small game board. Larger gallery
 // previews, portraits, movable hands and expressions remain vector drawn.
 if(!b.c.tinyHat){fn(b);return}
 let layer=faceLayers.get(pattern);
 if(!layer){
   layer=document.createElement('canvas');layer.width=200;layer.height=152;
   const c=layer.getContext('2d');c.lineCap=c.lineJoin='round';c.scale(2,2);c.translate(50,49);
   fn(new Sticker(c));faceLayers.set(pattern,layer);
 }
 b.c.drawImage(layer,-50,-49,100,76);
}
function defenderHead(b,q,blink,aim,action,breeze){
 b.path(SOFT_HEAD,MILK,2.04);
 // The white edge of the jaw merges with the belly; no chin strap across it.
 b.line('M-34 10 Q-31 17 -19 20.3 M32 9 Q30 16 20 19.3','#f1eee9',1.19);
 stickerLayer(b,q,p=>{
   babyHair(p,q.hair,q.hair==='ties'?'#f06060':q.col);
   dressHat(p,q,breeze);
 });
 b.local(-2.5,aim*1.19-.18,0,()=>babyExpression(b,q.mood,blink,aim,action));
}
function defenderTool(b,q,k,lead,action,angle){
 const col=q.col;
 if(lead){
   switch(q.id){
   case 'bell':case 'kite':case 'mist':case 'magic':case 'pilot':case 'chief':
     if(q.id==='bell'){
       b.bow(0,-8,CORAL,.66);
       b.dot(0,1,9,SUNNY,8.81,1.86);b.dot(0,4,2.12,SOOT);
       b.line('M0 4 V9 M-7 0 Q0 -1 7 0',SOOT,1.55);b.dot(-4,-3,2.49,'#fffdbb',1.15,0,-.56);
     }else if(q.id==='kite'){
       b.path('M0 -14 L11 -3 L0 12 L-11 -3Z','#92d9ff');b.path('M-11 -3 L0 -14 L0 -3Z',CORAL,1.28);
       b.line('M0 -13 V12 Q-2 17 4 14 M-11 -3 H11',SOOT,1.33);
     }else if(q.id==='magic'||q.id==='mist'){
       b.line('M-3 10 L3 -8',SOOT,4.37);b.line('M-3 10 L3 -8','#c88a54',1.8);b.star(4,-9,SUNNY,1.24,.21);
     }else Art.paint(b.c,'gear'+(q.id==='chief'?2:42),0,0,26);
     return;
   case 'dragon':
     b.line('M-13 -10 H12 M-12 -7 L12 -5','#594335',1.92);
     b.path('M-11 -2 L12 -2 Q10 9 0 9 Q-9 9 -11 -2Z','#7ad2ee');break;
   case 'pony':
     b.path('M-11 8 Q-15 -19 -3 -8 L5 -14 L6 -6 Q18 -2 10 4 L6 8Z','#c78750');b.dot(4,-3,1.72,SOOT);
     b.line('M-8 6 L8 2',CORAL,2.6);return;
   case 'duck':case 'pool':{
     const duck=q.id==='duck';
     b.dot(0,4,20,duck?SUNNY:col,6.1,1.81);b.dot(0,.6,11,MILK,2.61,1.44);
     if(duck){b.dot(-9,-3,8,SUNNY,7.9,1.72);b.dot(-12,-5,1.16,SOOT);b.dot(-17,-1,5.84,'#ff9537',2.01,1.55)}
     else b.pair(d=>b.dot(d*12,3.9,2.76,MILK,4.13));
     return;
   }
   case 'score':b.path('M-15 -9 H15 V8 H-15Z',MILK);b.line('M-9 -3 L-6 -5 V4 M3 -5 C-1 -5 -1 5 3 5 C9 5 9 -5 3 -5',CORAL,2.53);b.star(13,7,SUNNY,.65);return;
   case 'milk':
     b.line('M1 -6 L6 -17','#753f41',2.9);
     b.path('M-8 -6 H8 L6 10 H-6Z','#edbc7d');b.line('M-9 -6 H9',SOOT,2.72);
     for(const [x,y] of [[-3,2],[2,3],[-2,7],[3,7]])b.dot(x,y,1.71,'#56322b');return;
   case 'pack':b.path('M-13 -8 H13 V9 H-13Z','#f1b771');b.line('M-13 -3 H13 M0 -8 V-1','#8c5c45',1.5);b.dot(5,4,2.5,MILK,1.6);return;
   case 'veg':
     b.twig(-4,-3,.7);b.leaf(4,-2,'#63b669',.91,.65);b.dot(8,-3,5,CORAL,5,1.28);
     b.path('M-14 -3 H14 L10 9 H-10Z','#eaa661');b.line('M-10 2 H10 M-5 -3 V7 M3 -3 V7','#ae713e',1.51);return;
   case 'mop':
     b.line('M-7 -14 L6 7',SOOT,4.72);b.line('M-7 -14 L6 7','#d48b4b',2.14);
     b.path('M1 5 L8 1 L16 11 L5 16Z','#f5bc4f');b.line('M8 13 L6 8 M12 11 L10 7','#9a581d',1.45);return;
   case 'wealth':b.path('M-15 -4 L-7 -2 Q0 -14 7 -2 L15 -4 Q12 9 0 8 Q-13 8 -15 -4Z',SUNNY);b.line('M-7 -2 Q0 2 7 -2','#ce7626');return;
   case 'cloak':case 'petal':case 'fox':case 'hare':case 'fae':case 'lion':case 'rain':case 'leap':return;
   default:{
     const ids={jam:27,garden:18,bao:19,bee:40,chef:6,storm:53,frog:17,cap:47,thread:47,wrap:12,reader:46,bur:22};
     Art.paint(b.c,'gear'+ids[q.id],0,0,29);return;
   }
   }
   return;
 }
 // Use a clean silhouette for watermelon slices and the construction drill.
 if(k===TYPES.melon){
   b.path('M-15 6 L0 -10 L15 6 Q0 13 -15 6Z','#8fd35a',1.88);
   b.path('M-13 4 L0 -10 L13 4 Q1 9 -13 4Z','#ff5f5b',1.42);
   for(const [x,y] of [[-6,2],[1,0],[7,2]])b.dot(x,y,.99,SOOT,1.54);
 }else{
   const size=q.pose==='aim'||q.pose==='punch'?36:q.pose==='eat'?28:31.6;
   const flip=AXIAL_TOYS.has(q.id)||q.id==='bubble';
   Art.paint(b.c,'gear'+k,0,0,size,flip?-1:1,angle-(flip?.39:0));
 }
}
// The animated accessory only occupies the lower third of the face. Aim by
// shifting the grip and dipping the head. A high lob never hides the eyes.
function dressedBaby(c,k,{lead=false,clock=0,phase=0,load=0,kick=0,bounce=0,level=0,aim=0,still=false,jam=false,small=false,pose=null,stride=null}={}){
 const b=new Sticker(c),q=lead?LEADERS[k]:BABY_KIT[k],a=pose||q.pose;
 const motion=babyBeats(q,clock,phase,still);
 const upwards=cap(aim,-1,1),cut=WARDROBE.get(q.id);
 const pushed=jam?'oops':load>.65?'push':kick>.53||bounce>.61?'yay':'';
 const blink=!still&&frac(clock/(2.7+.07*(k%6))+phase*.34)>.959;
 Object.assign(motion,{pose:a,k,lead,load,kick,bounce,level,upwards,pushed,clock,still,jam});
 Object.assign(motion,babyStance(b,q,motion));
 if(stride!==null&&!motion.fly){
   // Stepping is measured in board distance. Let the original face,
   // headdress and hand rig keep their own blink and attack clocks.
   motion.stride=stride;motion.sit=false;motion.lift=false;motion.run=true;
   motion.seat=0;motion.rise+=2.6*Math.abs(sin(stride));motion.lean-=.05;
 }
 const {rise,hx,hy,lean,breeze,fly}=motion;
 const prev=c.tinyHat;c.tinyHat=small;
 b.local(0,-rise,0,()=>{
   dressBack(b,q,cut,fly&&!still?sin(clock*13+phase):breeze,kick);
   babyBody(b,q,motion);
   dressFront(b,q,cut,level);
   littleFeet(b,q,motion);
   b.local(hx,hy,lean,()=>defenderHead(b,q,blink,upwards,pushed,breeze));
   babyHands(b,q,motion);
 });
 c.tinyHat=prev;
}
function defenderIcon(k,lead=false){
 const tile=document.createElement('canvas');tile.width=tile.height=264;
 const c=tile.getContext('2d');c.lineJoin=c.lineCap='round';
 c.translate(132,125);c.scale(2.49,2.49);
 dressedBaby(c,k,{lead,still:true});
 return {canvas:tile,w:1,h:1,get url(){return this.uri||(this.uri=tile.toDataURL('image/png'))}};
}
function drawCaptain(node,k,clock,lead=true){
 const c=node.getContext('2d'),t=prefs.reduce?0:clock;
 const u=t%4.7;
 c.clearRect(0,0,node.width,node.height);c.save();c.lineJoin=c.lineCap='round';
 c.translate(node.width*.5,node.height*.53);const z=node.height/117;c.scale(z,z);
 new Sticker(c).dot(0,49,21,'#5439212b',3.45);
 dressedBaby(c,k,{lead,clock:t,still:prefs.reduce,kick:u>1.66&&u<2.22?sin((u-1.66)/.56*PI):0,
   load:u>1&&u<1.66?sin((u-1)/.66*PI):0,bounce:u>2&&u<2.43?sin((u-2)/.43*PI)*.55:0});
 c.restore();
}
function drawDefender(c,s,m){
 const {spin,load,kick,u,v}=m;
 const drop=mountDrop(s),z=.714+.009*s.l;
 const extra=s.jump>.2?sin(clamp01((s.jump-.2)/.18)*PI):0;
 const bounce=prefs.reduce?0:Math.max(0,extra);
 const angle=s.shots>0||load>0?v:0;
 c.save();c.translate(0,15+drop*.6-49*z);c.scale(u<0?z:-z,z);
 dressedBaby(c,s.k,{clock:spin,phase:s.id*.79,level:s.l,small:true,aim:angle,
   jam:s.jam>0,kick,load,bounce:bounce*.49,still:prefs.reduce});
 c.restore();
 if(s.k===TYPES.sun&&s.timer>6.5)Art.paint(c,'coin',21,-31,15);
}
