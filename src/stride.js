// Reuse poses only on straight segments of a normal run. Each pose is
// drawn by the actual joint rig, indexed by the distance travelled. A blink,
// turn, cast, jump, stagger or stop immediately goes back to the live rig.
const runningFrames=new Map();
let runningArea=0;
// A single traveller on a short straight rarely visits the same pose twice.
// Keep only repeated costume / heading pairs in the raster cache. Otherwise
// painting a fresh canvas for each step evicts all the common runners.
const strideDemand=new Uint8Array(CAST.length*6);
function strideId(k,side,depth,face){
 return k*6+(Math.abs(side)>.5?(side<0?1:0):(depth>0?2:4)+(face<0?1:0));
}
function planStrides(foes){
 strideDemand.fill(0);
 if(prefs.reduce||foes.length<2)return;
 const common=[];
 for(const e of foes){
   if(e.charge||e.dash||e.glide||e.hop||e.freeze||e.bite||e.sleep||e.bind||e.boost||e.drop)continue;
   const a=e.angle||0,u=cos(a),v=sin(a);
   if(Math.min(Math.abs(u),Math.abs(v))>.001)continue;
   const id=strideId(e.skin??e.type,u,v,e.face);
   if(++strideDemand[id]===2)common.push(id);
 }
 const limit=ANDROID?2:4;
 if(common.length>limit){
   common.sort((a,b)=>strideDemand[b]-strideDemand[a]||a-b);
   for(let i=limit;i<common.length;i++)strideDemand[common[i]]=0;
 }
}
function paintRunner(c,q){
 const b=new GardenInk(c);
 if(q.skin===10)b.pony(q);
 else if(CAST[q.skin].special)paintFestivalPig(c,q);
 else b.costumed(q);
}
function steadyRun(q){
 const {kind:i,e,side,depth}=q;
 if(q.panic||q.locked||q.blink||q.hit||q.quiet||q.prep||q.cast||e.dash||e.charge||e.hop||e.glide||e.shell||e.daze||e.boost)return false;
 if(Math.min(Math.abs(side),Math.abs(depth))>.001)return false;
 // Preserve continuous time on the drummer, flyers and independently
 // moving ears. The remaining wind-up windows use the live rig too.
 if(i===6||i===12||i===13||i===19||i===23||q.skin===24||q.skin===48)return false;
 if(i===4&&e.pulse>2.63||i===7&&e.pulse>3.82||i===9&&e.pulse>3.4||
    i===11&&(e.pulse<.75||e.pulse>3.77)||i===17&&e.pulse>1.94||i>=18&&e.pulse<.67)return false;
 return true;
}
function runningPose(q,id){
 const i=q.kind;
 const phase=Math.round(q.phase*32)%32;
 const density=resolution>1.23?1.62:1.31;
 const skin=q.skin;
 const key=(id*32+phase)*2+(density>1.4?1:0);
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
 const id=strideId(q.skin,q.side,q.depth,q.dir);
 if(c===ctx&&q.view===game&&strideDemand[id]>1&&steadyRun(q)){
   const a=runningPose(q,id);
   c.drawImage(a.tile,x-zoom*a.width/2,foot-zoom*a.y,zoom*a.width,zoom*a.height);
 }else{
   c.save();c.translate(x,foot);c.scale(zoom,zoom);paintRunner(c,q);c.restore();
 }
}
