// Original cut-paper and ink characters. Feet advance by distance travelled,
// so that accelerating, slowing and pausing all preserve the contact pose.
const PEN='#452b20',PINK='#ffbab0',BLUSH='#fa7773',CREAM='#fff4d9',PAPER='#fffdf7';
const figurePaths=new Map();
const frac=x=>x-Math.floor(x);
const softStep=u=>u*u*(3-2*u);
const clamp01=x=>Math.max(0,Math.min(1,x));
// Only recurring moves with a real cooldown anticipate a release. The dip
// happens before the authority applies a skill, and the spring on its cue.
const PREPARE_MOVE=new Set([4,5,6,7,9,10,11,12,13,15,19,20,21,22,23,25,27,30,40,41,42,43,46,48,49,50,53]);
function moveAct(e,skin,locked,quiet){
 if(locked||quiet||e.mute||e.daze)return {prep:0,cast:0};
 const prep=e.pulse>0&&e.pulse<.35&&PREPARE_MOVE.has(skin)?softStep(1-e.pulse/.35):0;
 const k=clamp01((1.18-(e.cue||0))/.45);
 return {prep,cast:k>=1?0:sin(PI*Math.sqrt(k))};
}
function motionState(e,view){
 const kind=e.type,skin=e.skin??kind,kid=CAST[skin].special===1,quiet=prefs.reduce,asleep=e.sleep>0,still=asleep||e.freeze>0,locked=still||e.bind>0||e.bite>0||e.drop>0;
 const time=quiet||still?0:(view.galleryTime??visual);
 const sped=!!e.dash||kind===1,slow=kind===8||kind===11||kind===14;
 const span=strideLength(kind,kid);
 // Match distance per stride to the enlarged mobile figure. Transient
 // crowd compression must not reset the phase halfway through a run.
 const stretch=ENEMY_SCALE[skin]/ACTOR_HEIGHT[skin]*figureScale(e,view);
 const phase=frac(e.march/(span*stretch*(e.mini?.68:1))+.413*e.id),a=TAU*phase;
 const drive=locked||e.charge>0?0:quiet?.43:1;
 const hop=e.hop>0?Math.max(0,sin(PI*e.hop/(kind===23?.62:.52))):0;
 const angle=(e.angle||0)+(e.daze>0?PI:0),side=cos(angle),depth=sin(angle);
 const hit=quiet?0:sin(clamp01(e.hit/.12)*PI);
 const blink=asleep||(!quiet&&!still&&frac(time/(2.1+e.id%5*.21)+e.id*.173)>.957);
 const breath=quiet||still?0:sin(time*3.9+e.id*4.35);
 const spring=(1-cos(2*a))*.5*drive;
 const bob=spring*(slow?2.3:sped?4.8:3.6)+breath*.62;
 const wind=sin(a-.45)*drive,shake=sin(a)*drive;
 const {prep,cast}=moveAct(e,skin,locked,quiet);
 const bank=e.glide>0?sin(PI*clamp01(e.glide/(kind===20?1.44:1.18))):0;
 const lift=e.drop>0?Math.min(32,e.drop*23):kind===12&&e.land<=0?16+(quiet?0:3.4*sin(time*9+e.id)+10*bank):
    e.hop>0?(kind===23?30:e.mini?21:27)*hop:kind===19&&e.land<=0?12+(quiet?0:3.5*sin(time*12+e.id)):kind===20?29*bank:0;
 return {e,view,kind,kid,skin,side,depth,dir:Math.abs(side)<.15?e.face||1:side<0?-1:1,phase,a,span,hit,hop,blink,breath,bob,wind,shake,drive,locked,
         prep,cast,bank,quiet,time,still,sped,asleep,lift,spring,panic:e.hp/e.max<.25||e.daze>0};
}
// Small, shared drawing primitives keep the line weights and palette consistent
// across actors. Static paths are reused. Moving joints have their own geometry.
class GardenInk{
 constructor(c){this.c=c}
 part(x,y,a,fn,s=1,h=s){
   const c=this.c;c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||h!==1)c.scale(s,h);fn();c.restore();
 }
 shape(d,color,w=2.35,ink=PEN){
   let p=figurePaths.get(d);
   if(!p){p=new Path2D(d);figurePaths.set(d,p)}
   const c=this.c;
   if(color){c.fillStyle=pigment(c,color);c.fill(p)}
   if(ink&&w){c.strokeStyle=pigment(c,ink);c.lineWidth=w*.78;c.stroke(p)}
 }
 stroke(d,color=PEN,w=1.95){this.shape(d,null,w,color)}
 ball(x,y,r,h,col,outline=0,angle=0,pen=PEN){oval(this.c,x,y,r,h,pigment(this.c,col),outline?pigment(this.c,pen):'',outline*.78,angle)}
 line(points,col=PEN,w=2){line(this.c,points,pigment(this.c,col),col===PEN&&w>4?w-1.12:w*.98)}
 curve(x,y,u,v,X,Y,col,w=2){
   const c=this.c;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,X,Y);c.strokeStyle=pigment(c,col);c.lineWidth=w;c.stroke();
 }
 ribbon(x,y,u,v,X,Y,col,w=7,edge=2){
   this.curve(x,y,u,v,X,Y,PEN,w+1.44*edge);
   this.curve(x,y,u,v,X,Y,col,w);
 }
 leaf(x,y,a,z,fill='#7ab15a'){
   this.part(x,y,a,()=>{
     this.shape('M0 0 C-5 -9 -3 -18 9 -21 Q15 -7 0 0Z',fill,2.2);
     this.stroke('M0 -1 Q2 -8 8 -16 M4 -9 L3 -14','#3a512b',1.4);
   },z);
 }
 star(x,y,z,fill='#ffce3a',a=0){
   this.part(x,y,a,()=>{
     this.shape('M0 -8 L2.45 -2.9 L8 -2.5 L4.1 1.6 L5 7 L0 4.2 L-5 7 L-4.1 1.6 L-8 -2.5 L-2.5 -2.9Z',fill,1.65);
     this.stroke('M-4 -1 L-1.8 -1.4 L-.4 -4',CREAM,1.34);
   },z);
 }
 bloom(x,y,z,col='#fff8e4'){
   this.part(x,y,0,()=>{
     for(let j=0;j<5;j++)this.ball(4.8*sin(j*TAU/5),4.8*cos(j*TAU/5),3.6,3.9,col,1.3,-j*TAU/5);
     this.ball(0,0,3.5,3.45,'#ffc535',1.1);
   },z);
 }
 eye(x,y,q,w=2.25,look=0,style='dot'){
   if(q.asleep){this.curve(x-3.5,y,x,y+3.8,x+3.5,y,PEN,2.4);return}
   if(q.hit>.48||style==='squeeze'){
     const s=look>=0?1:-1;this.line([[x-3*s,y-2],[x+2*s,y],[x-3*s,y+2]],PEN,2.15);return;
   }
   if(style==='happy'){this.curve(x-3.5,y+1,x,y-4.2,x+3.5,y+1,PEN,2.35);return}
   if(q.blink||style==='wink'){this.curve(x-3.6,y,x,y-1.75,x+3.6,y,PEN,2.2);return}
   this.ball(x,y,w,w*(style==='long'?1.66:1.32),PEN,0,.05*look);
   if(w>1.9)this.ball(x-.57,y-1.08,.68,.83,PAPER);
 }
 grin(x,y,r=1){
   this.part(x,y,0,()=>{
     this.shape('M-6 -2 Q0 -.4 6 -2 Q5 7 0 7 Q-5.6 7 -6 -2Z','#772f34',1.9);
     this.shape('M-3.5 3 Q-.5 .4 3.7 2 Q1.7 8 -2.5 5Z','#ff8886',0);
   },r);
 }
 dew(x,y,a=0){
   this.part(x,y,a,()=>{
     this.shape('M-2 -5 Q6 0 3 4 C-1 7 -5 3 -2 -5Z','#9ae7f5',1.45);
     this.ball(1,2,1,1.4,PAPER);
   });
 }
 scarf(x,y,a,z,col,glint,flap){
   this.part(x,y,a,()=>{
     const c=this.c,v=6*flap;
     c.beginPath();c.moveTo(1,0);c.bezierCurveTo(-16,-7,-20,v-11,-38,v-2);
     c.lineTo(-32,v);c.lineTo(-35,6+v);c.bezierCurveTo(-21,v-4,-17,6,0,6);
     c.closePath();c.fillStyle=pigment(c,col);c.fill();c.strokeStyle=pigment(c,PEN);c.lineWidth=1.6;c.stroke();
     this.curve(-5,2,-18,-6,-28,v-1,glint,1.7);
   },z);
 }
}

// The wardrobe and bestiary show the actual game rigs in a separate clock.
// No demonstration writes to the active team's simulation or cooldowns.
let bookPreview=null;
function advancePortrait(dt){
 if(modal!=='guide'&&modal!=='wardrobe'&&!(modal==='trial'&&trial?.star)){bookPreview=null;return}
 const node=document.querySelector('#veil canvas[data-cast],#veil canvas[data-keeper],#veil canvas[data-defender]');
 if(!node){bookPreview=null;return}
 if(bookPreview?.node!==node){
   const creature=node.hasAttribute('data-cast')?modelRunner(+node.dataset.cast):null;
   bookPreview={node,creature,dt:0,view:{galleryTime:0,hp:MAXHP,lifeHit:0,m:STAGES[0],foes:[]}};
 }
 const state=bookPreview,view=state.view,e=state.creature;
 if(prefs.reduce&&state.drawn)return;
 state.dt+=dt;if(state.drawn&&state.dt<1/40)return;
 state.drawn=true;
 const delta=Math.min(.1,state.dt);state.dt=0;
 view.galleryTime+=delta;
 const now=prefs.reduce?0:view.galleryTime,t=now%4.7;
 if(!e){
   const lead=node.hasAttribute('data-keeper');
   drawCaptain(node,lead?+node.dataset.keeper:+node.dataset.defender,now,lead);return;
 }
 const c=node.getContext('2d');c.clearRect(0,0,node.width,node.height);c.save();
 c.imageSmoothingQuality='medium';c.lineJoin='round';c.lineCap='round';const brush=new GardenInk(c);
 {
   const i=e.type;
   if(!prefs.reduce){
     e.dash=(i===5||i===10)&&t>2&&t<2.95?2.95-t:0;
     e.charge=i===10&&t>1.53&&t<2?2-t:0;
     e.hop=(i===13||i===23)&&t>2&&t<2.52?2.52-t:0;
     e.glide=(i===12||i===20)&&t>1.58&&t<2.76?2.76-t:0;
     e.shell=i===14&&t>1.6&&t<4.1?4.1-t:0;
     e.hide=i===15&&t>2&&t<3.6?1:0;
     e.pulse=t<2?2-t:4.16-(t-2);
     if(!e.charge)e.march+=delta*CAST[e.skin].speed*(e.dash?2:e.shell?.31:.76);
     e.angle=.32*sin(now*1.68);e.hit=t>3.85&&t<4.02?(.17-(t-3.85))*.63:0;
   }
   const q=motionState(e,view);
   const lift=i===12?23:i===13||i===23?30:i===19?14:i===20?27:0;
   const k=e.skin;
   const z=Math.min((node.width-16)/actorWidth(k),(node.height-14)/(CROWN[k]+TOE[k]+lift));
   c.translate(node.width*.5,node.height*.5+(CROWN[k]+lift-TOE[k])*.5*z);
   c.scale(z,z);shadow(c,0,-.5,i===10?38:24);
   if(e.hide)c.globalAlpha=.57;
   brush.part(0,-q.lift,0,()=>paintRunner(c,q));
 }
 c.restore();
}
