// Reuse poses only on straight segments of a normal run. Each pose is
// drawn by the actual joint rig, indexed by the distance travelled. A blink,
// turn, cast, jump, stagger or stop immediately goes back to the live rig.
const runningFrames=new Map();
let runningArea=0;
function paintRunner(c,q){
 const {kind,e}=q,b=new GardenInk(c);
 if(q.skin===10)b.pony(q);else b.costumed(q);
}
function steadyRun(q){
 const {kind:i,e,side,depth}=q;
 if(q.panic||q.locked||q.blink||q.hit||q.quiet||e.dash||e.charge||e.hop||e.glide||e.shell||e.daze)return false;
 if(Math.min(Math.abs(side),Math.abs(depth))>.001)return false;
 // Preserve continuous time on the drummer, flyers and independently
 // moving ears. The remaining wind-up windows use the live rig too.
 if(i===6||i===12||i===13||i===19||i===23)return false;
 if(i===4&&e.pulse>2.63||i===7&&e.pulse>3.82||i===9&&e.pulse>3.4||
    i===11&&(e.pulse<.75||e.pulse>3.77)||i===17&&e.pulse>1.94||i>=18&&e.pulse<.67)return false;
 return true;
}
function runningPose(q){
 const {kind:i,e,side,depth}=q;
 const dir=Math.abs(side)>.5?side>0?0:2:depth>0?1:3;
 const phase=Math.round(q.phase*32)%32;
 const density=resolution>1.23?1.62:1.31;
 const skin=q.skin;
 const key=((((skin*4+dir)*32+phase)*2+(i===0&&e.id%3===0?1:0))*2+(density>1.4?1:0))*2+(q.dir>0?1:0);
 let entry=runningFrames.get(key);
 if(entry){
   runningFrames.delete(key);runningFrames.set(key,entry);
   return entry;
 }
 const width=actorWidth(skin);
 const height=CROWN[skin]+TOE[skin]+13,y=CROWN[skin]+6;
 const scale=Math.min(1.86,Math.max(1,ENEMY_SCALE[skin]/ACTOR_HEIGHT[skin]*density));
 const tile=document.createElement('canvas');
 tile.width=Math.ceil(width*scale);tile.height=Math.ceil(height*scale);
 const area=tile.width*tile.height,budget=ANDROID?4000000:7100000;
 while(runningFrames.size&&runningArea+area>budget){
   const k=runningFrames.keys().next().value;
   runningArea-=runningFrames.get(k).area;runningFrames.delete(k);
 }
 const c=tile.getContext('2d');
 c.lineCap='round';c.lineJoin='round';c.imageSmoothingQuality='low';c.poseScale=scale;
 c.scale(tile.width/width,tile.height/height);c.translate(width*.5,y);
 // Centre every cached stride at the exact phase sample. Preserve the
 // two-beat bounce, joint flex, tail curl and follow-through of loose cloth.
 const p=phase/32,a=TAU*p;
 const spring=(1-cos(2*a))*.5;
 const fixed={...q,phase:p,a,breath:0,spring,wind:sin(a-.45),shake:sin(a),bob:spring*([8,11,14].includes(i)?2.3:q.sped?4.8:3.6)};
 paintRunner(c,fixed);
 entry={tile,width,height,y,area};runningFrames.set(key,entry);runningArea+=area;
 return entry;
}
function drawRunner(c,x,foot,zoom,q){
 if(c===ctx&&q.view===game&&steadyRun(q)){
   const a=runningPose(q);
   c.drawImage(a.tile,x-zoom*a.width/2,foot-zoom*a.y,zoom*a.width,zoom*a.height);
 }else{
   c.save();c.translate(x,foot);c.scale(zoom,zoom);paintRunner(c,q);c.restore();
 }
}
