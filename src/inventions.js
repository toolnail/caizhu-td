// Rules for the workshop, arcade, space port and curio shelves.
// Every moving effect advances in Battle.step. A guest only paints numeric
// snapshots. There are no timers on the drawing side that can deal damage.
const GEAR_FIELDS=['hoop','train','beam','dish','hourglass','orbit','sonar'];
function dieFace(t){
 // Each block of six throws is a complete permutation, independent of the
 // frame rate, the time a guest joined and the order of other towers' shots.
 const n=t.shots,block=Math.floor(n/6);
 const random=rngSeed(Math.imul(t.id,0x85ebca6b)^Math.imul(1+block,0xc2b2ae35));
 const faces=[1,2,3,4,5,6];
 for(let i=5;i>0;i--){
   const j=Math.floor(random()*(i+1));
   [faces[i],faces[j]]=[faces[j],faces[i]];
 }
 return faces[n%6];
}
function lineHits(a,b,p,pad){
 const x=b.x-a.x,y=b.y-a.y;
 const f=cap(((p.x-a.x)*x+(p.y-a.y)*y)/Math.max(.01,x*x+y*y),0,1);
 return (a.x+x*f-p.x)**2+(a.y+y*f-p.y)**2<=pad*pad;
}
function canRewind(e){return !e.boss&&e.type!==11&&!e.digging&&!e.drop}
function mend(e,amount){
 if(e.hp<=0||e.scorch>0||e.hp>=e.max)return false;
 e.hp=Math.min(e.max,e.hp+amount);return true;
}
Object.assign(Battle.prototype,{
 // One short stroke, one local impact. Draw the exact target for this
 // tick, including any reflection or a return arc to the other player.
 gadgetFx(t,from,to=from,r=0,value=0){
   this.emit('gadget',from.x,from.y,{k:t.k,l:t.l,tx:to.x,ty:to.y,r,value});
 },
 nearbyFoes(center,r){
   return this.foes.filter(e=>e.hp>0&&near(center,e,r));
 },
 ripple(center,r,t,amount,except=null,pure=false){
   this.gadgetFx(t,center,center,r);
   for(const e of this.nearbyFoes(center,r))if(e!==except)this.hit(e,amount,t,pure,true);
 },
 useGadget(t,list,power){
   const e=list[0],q=TOWERS[t.k],l=t.l,origin=outlet(t),r=this.radius(t);
   const eye=a=>({x:a.x,y:a.y-(a.object?4:19)});
   const ray=(a,b,variant=0)=>this.gadgetFx(t,a,b,0,variant);
   if(q.id==='auger')t.cool/=1+Math.min(4,t.combo)*(.11+.03*l);
   // The player must explicitly select an obstacle. Beams, melee attacks
   // and multi-hit weapons retain their own rhythm while clearing land.
   if(e.object){
     if(q.id==='beam')this.field('beam',e.x,e.y,1.1,r,power,t,{e,pulse:.04});
     else if(['glove','auger','coil','prism','magnet','horn','sonar','ufo'].includes(q.id)){
       ray(origin,eye(e));this.hit(e,power*(q.id==='auger'?2:q.id==='glove'&&t.shots%3===0?1.55:1),t);
     }else this.launch(t,e,power*(q.id==='rocket'&&!near(e,t,2*TILE)?1.4:1),t);
     return;
   }
   switch(q.id){
     case 'magnet':{
       const rear=this.foes.filter(n=>n!==e&&n.hp>0&&n.r===e.r&&n.d<e.d&&e.d-n.d<151+18*l&&!n.drop)
         .sort((a,b)=>b.d-a.d)[0];
       const heavy=!canRewind(e);
       const from=eye(e);
       if(rear&&!heavy&&e.immune<=0){
         this.moveTo(e,Math.max(e.d-78-l*18,rear.d+Math.min(21,e.d-rear.d)));
         e.immune=1.16;
         this.hit(rear,power*.88,t);
         ray(from,eye(e),1);
       }
       ray(origin,eye(e));
       this.hit(e,power*(heavy?1.52:1),t);return;
     }
     case 'prism':{
       const dx=e.x-t.x,dy=e.y-t.y,split=[null,null];
       for(const a of this.nearbyFoes(e,133+22*l)){
         if(a===e)continue;
         const u=a.x-e.x,v=a.y-e.y;
         if(dx*u+dy*v<-.63*Math.hypot(dx,dy)*Math.hypot(u,v))continue;
         const j=+(dx*v>dy*u);
         if(!split[j]||dist2(a,e)<dist2(split[j],e))split[j]=a;
       }
       ray(origin,eye(e));this.hit(e,power*(split.some(Boolean)?1:1.42),t);
       for(const [i,n] of split.entries())if(n){ray(eye(e),eye(n),i+1);this.hit(n,power*.75,t)}
       return;
     }
     case 'coil':{
       const anchor=closestPoint(this.sites.filter(a=>!a.object&&a!==t&&near(t,a,r+35)),e);
       const strike=(v,amount)=>this.hit(v,amount*(v.wet>0?1.5:1),t);
       ray(origin,eye(e));strike(e,power);
       if(anchor){
         ray(eye(e),{x:anchor.x,y:anchor.y-10},1);
         for(const a of this.foes.slice())if(a.hp>0&&a!==e&&lineHits(e,anchor,a,27+l*7))strike(a,power*.88);
       }
       return;
     }
     case 'glove':{
       const upper=t.shots%3===0,charge=!!(e.dash||e.charge||e.hop);
       ray(origin,eye(e),+upper);
       if(upper){
         e.charge=e.hop=e.dash=0;
         e.freeze=Math.max(e.freeze,(.43+.12*l)*(e.boss?.32:1));
       }
       this.hit(e,power*(upper?(charge?2.6:1.56):1),t);return;
     }
     case 'dice':{
       const face=dieFace({...t,shots:t.shots-1});
       const n=face%2?Math.min(list.length,face):1;
       const sum=face===6?2.2+.3*l:face%2?1+(face-1)*.32:1+face*.16;
       for(let i=0;i<n;i++){
         const p=this.launch(t,list[i],power*sum/n,t,.055*i);
         p.value=face;
       }
       return;
     }
     case 'horn':{
       this.gadgetFx(t,t,eye(e),r);
       const dx=e.x-t.x,dy=e.y-t.y,half=(32+8*l)*Math.PI/180;
       for(const a of this.nearbyFoes(t,r)){
         if(a!==e&&dx*(a.x-t.x)+dy*(a.y-t.y)<Math.cos(half)*Math.sqrt(dist2(t,e)*dist2(t,a)))continue;
         const interrupted=a.hide||a.dash||a.boost;
         a.hide=a.dash=a.boost=0;
         this.hit(a,power*(interrupted?2:1),t);
       }
       return;
     }
     case 'beam':
       this.emit('fire',origin.x,origin.y,{k:t.k,dir:t.aim});
       this.field('beam',e.x,e.y,1.1,r,power,t,{e,pulse:.04});return;
     case 'dish':
       this.field('dish',e.x,e.y,.55,143+31*l,power,t);
       ray(origin,{x:e.x,y:e.y},1);return;
     case 'ufo':{
       ray(eye(e),origin);
       if(e.shield>0){
         e.shield=Math.max(0,e.shield-power*2.6);
         const next=this.sites.filter(n=>!n.object&&n!==t&&n.cool>0&&near(n,t,r))
            .sort((a,b)=>b.cool-a.cool)[0];
         if(next){next.cool=Math.max(0,next.cool-.50-.23*l);ray(origin,next,1)}
       }else e.pulse=Math.min(6,Math.max(0,e.pulse)+.45);
       this.hit(e,power,t);return;
     }
     case 'sonar':
       this.emit('fire',origin.x,origin.y,{k:t.k,dir:t.aim});
       this.field('sonar',t.x,t.y,.64-.11*l,r,power,t,{seen:new Set()});return;
     case 'genie':
       if(t.energy>=3){
         t.energy-=3;
         const threat=this.foes.filter(a=>a.hp>0).sort((a,b)=>a.left-b.left)[0];
         if(threat){
           const p=this.launch(t,threat,power*(1.9+.4*l),t,.08,true);
           p.value=1;p.arc=55;p.duration=.49;
         }
       }
       break;
     case 'orbit':{
       const angle=Math.atan2(e.y-t.y,e.x-t.x);
       for(let j=0;j<=l;j++){
         const start=angle+2*Math.PI*j/(1+l),span=Math.sqrt(dist2(e,t));
         this.field('orbit',t.x,t.y,1.33,span,power*(.85-l*.145),t,{start,angle:start,seen:new Set([e.id])});
       }
       break;
     }
   }
   const p=this.launch(t,e,power,t);
   if(q.id==='water'&&t.shots%4===0)p.value=1;
   if(q.id==='marble')p.value=2+l;
   if(q.id==='rocket'&&!near(e,t,2*TILE)){p.power*=1.4;p.value=1}
   if(q.id==='forge'){
     if(t.shots%5===0)t.stock=Math.min(6,t.stock+1);
     if(t.stock>0){p.value=1;t.stock--}
   }
 },
 gadgetImpact(p){
   const {t,k,l,e,power,value}=p,id=TOWERS[k].id;
   switch(id){
     case 'water':
       e.wet=2;
       if(value){
         e.pulse=Math.min(6,Math.max(0,e.pulse)+.5+.2*l);
         this.gadgetFx(t,e,e,42,1);
       }
       this.hit(e,power*(value?1.64:1),t);return;
     case 'rocket':
       this.hit(e,power,t);
       this.ripple(e,77+12*l,t,power*.72,e);return;
     case 'bubble':
       this.hit(e,power,t);
       if(e.hp>0&&!e.bubble&&!e.soapWait&&!e.dry){
         e.bubble=(.82+.18*l)*(e.boss?.34:1);e.soapWait=2.65;
         e.soap=t;e.soapPower=power*.86;
       }else if(e.dry)e.bind=.04;
       return;
     case 'marble':{
       const other=closestPoint(this.foes.filter(n=>n!==e&&n.hp>0&&near(n,e,166)),e);
       this.hit(e,power*(other||value<2+l?1:1.78),t);
       if(other&&value>0){
         const next=this.launch(e,other,power*.74,t);
         next.value=value-1;next.duration=Math.min(.19,next.duration);
       }
       return;
     }
     case 'dice':this.hit(e,power,t,value===6);return;
     case 'hoop':
       this.field('hoop',e.x,e.y,2.1,77+9*l,power*.82,t,{inside:new Set(),caught:new Set()});
       this.hit(e,power,t);return;
     case 'train':{
       const n=l===2?4:3;
       for(let j=0;j<n;j++){
         // Each car follows actual route distance; never run across grass.
         this.field('train',e.x,e.y,1.15,33,power*.66,t,{d:e.d-30-42*j,r:e.r,angle:e.angle,car:j,seen:new Set()});
       }
       this.hit(e,power*.44,t);return;
     }
     case 'hourglass':
       if(e.hp>0)this.field('hourglass',e.x,e.y,.92+.14*l,31,power,t,{e,d:e.d});
       this.hit(e,power*.57,t);return;
     case 'palette':
       this.hit(e,power,t);
       if(e.hp>0){e.ink=2.68;e.artist=t;e.inkPower=power*(1.05+.20*l)}return;
     case 'forge':
       this.hit(e,power,t,!!value);
       if(value)this.ripple(e,88,t,power*.90,e,true);
       return;
     case 'icebox':{
       const shatter=e.cold||e.freeze||e.sticky;
       e.cold=Math.max(e.cold,1.85);e.slow=Math.max(e.slow,.24+.06*l);
       if(shatter)for(const a of this.nearbyFoes(e,136).filter(a=>a!==e).slice(0,3+l)){
         const next=this.launch(e,a,power*.82,t,0,true);
         next.value=1;next.arc=0;
       }
       this.hit(e,power,t);return;
     }
     case 'lucky':
       this.hit(e,power,t);
       if(e.hp>0){e.coinTag=2.24;e.cat=t}return;
     default:this.hit(e,power,t);
   }
 },
 gadgetTick(a,dt,done){
   const {kind,t,power,radius:r,e}=a;
   switch(kind){
     case 'beam':{
       if(e.hp<=0||t.jam>0||!this.sites.includes(t)||!this.canReach(t,e))return true;
       if(e.object&&(e.feature||!this.combat)&&this.focusFor(t.owner)!==e)return true;
       const o=outlet(t,t.aim=throwAngle(t,e));t.face=e.x<t.x?-1:1;
       a.x=e.x;a.y=e.y-(e.object?4:19);a.ox=o.x;a.oy=o.y;
       if(a.pulse<=0){
         a.pulse+=.22;
         if(!e.object)e.scorch=.31;
         this.hit(e,power,t);
       }
       break;
     }
     case 'dish':
       if(done){
         this.gadgetFx(t,a,a,r);
         for(const n of this.foes.slice())if(n.hp>0){
           const x=Math.abs(n.x-a.x),y=Math.abs(n.y-a.y);
           if(Math.min(x,y)<=40&&Math.max(x,y)<=r)this.hit(n,power,t,true);
         }
       }
       break;
     case 'train':{
       const road=this.way.paths[a.r];
       a.d+=295*dt;
       const pos=road.at(a.d);a.x=pos.x;a.y=pos.y;a.angle=pos.angle;
       if(a.d<0)break;
       if(a.d>road.length||this.cart&&a.d>road.stopAt(this.cart.d)-44)return true;
       for(const n of this.nearbyFoes(a,r+7))if(!this.flying(n)&&!a.seen.has(n.id)){
         a.seen.add(n.id);this.hit(n,power,t);
       }
       break;
     }
     case 'hoop':
       for(const n of this.foes.slice())if(n.hp>0&&!this.flying(n)&&!a.caught.has(n.id)){
         if(near(n,a,r))a.inside.add(n.id);
         else if(a.inside.has(n.id)){
           a.caught.add(n.id);
           n.bind=Math.max(n.bind,(.46+.13*t.l)*(n.boss?.34:1));
           this.hit(n,power,t);this.gadgetFx(t,n,n,36);
         }
       }
       break;
     case 'hourglass':
       if(e.hp<=0)return true;
       if(done){
         const steps=cap(e.d-a.d,0,165);
         this.gadgetFx(t,e,a,30);
         if(steps&&canRewind(e)&&!e.timeLock){
           this.moveTo(e,Math.max(a.d,e.d-165));e.timeLock=3;
         }
         this.hit(e,power*(.7+steps*.008),t);
       }
       break;
     case 'orbit':
       a.angle=a.start+Math.PI*2*a.age/a.life;
       a.x=t.x+Math.cos(a.angle)*r;a.y=t.y+Math.sin(a.angle)*r;
       for(const n of this.nearbyFoes(a,39))if(!a.seen.has(n.id)){
         a.seen.add(n.id);this.hit(n,power,t);
       }
       break;
     case 'sonar':
       for(const n of this.nearbyFoes(t,r*Math.min(1,a.age/a.life)))if(!a.seen.has(n.id)){
         const high=this.flying(n)||n.hide;
         n.hide=0;
         if(high){n.land=2.1;n.hop=n.glide=0}
         a.seen.add(n.id);this.hit(n,power*(high?2:1),t);
       }
       break;
   }
   return done;
 },
 popBubble(e){
   e.bubble=0;
   this.ripple(e,81+8*e.soap.l,e.soap,e.soapPower);
 },
 onPartnerHit(e,t,secondary){
   if(secondary||!t)return;
   if(e.bubble>0)this.popBubble(e);
   if(e.ink>0&&t.k!==TYPES.palette){
     const painter=e.artist;
     e.ink=0;this.ripple(e,t.owner===painter.owner?75:75+TILE,painter,e.inkPower);
   }
 },
 collectWishes(e,t){
   for(const site of this.sites)if(site.k===TYPES.genie&&near(e,site,this.radius(site))){
     site.energy=Math.min(6,site.energy+1);
   }
   if(!e.coinTag||!t||t===e.cat||!this.sites.includes(e.cat))return;
   const cat=e.cat;
   if(cat.payWave!==this.wave){cat.payWave=this.wave;cat.paid=0}
   if(cat.paid>=6)return;
   const coins=5+cat.l*2;
   cat.paid++;cat.earned+=coins;
   this.gain(coins,e,cat.owner,true);
   if(cat.owner!==t.owner)this.gain(coins,e,t.owner,true);
 }
});
