// Plants share targeting and projectile flight. Effects operate on the same simulation
// on all platforms, including shots fired by helpers, delayed blasts and time fields.
const GROUND_ONLY=new Set(['chili','pumpkin','pineapple','gourd','banana','carrot','top','yarn','hoop','train']);
Object.assign(Battle.prototype,{
 targets(s){
   const focus=this.focusFor(s.owner),r=this.radius(s),q=TOWERS[s.k],ground=GROUND_ONLY.has(q.id);
   const score=e=>{
     let val=-e.left;
     if((q.id==='sonar'||q.id==='horn'||q.id==='camera')&&e.hide>0)val+=1e7;
     if(q.id==='stamp'&&(e.mail>0||e.posted))val-=1e5;
     if(q.id==='pine'&&this.flying(e))val+=1e7;
     if((q.id==='lemon'||q.id==='ufo')&&e.shield>0)val+=1e7;
     if(q.id==='tea'&&s.stock===3)val+=e.hp*150;
     if(q.id==='flytrap'&&e.hp<e.max*(.25+s.l*.06)&&!e.boss)val+=1e6;
     if((q.id==='garlic'||q.id==='gourd')&&e.immune>0)val-=1e5;
     if(q.id==='dandelion'&&e.fruit>0)val-=1e5;
     if(q.id==='berry'&&e.mark>0)val-=1e5;
     if(focus===e)val+=1e10;
     return val;
   };
   const a=this.foes.filter(e=>e.hp>0&&(near(s,e,r)||q.id==='lantern'&&near(s,e,r*1.73)&&near(this.relay(s,e),e,r*.82))&&(!ground||!this.flying(e))&&
     (q.id==='camera'||q.id==='sonar'||q.id==='horn'||e.hide<=0||this.hasKeeper(15)||focus===e||near(s,e,108)));
   a.sort((x,y)=>score(y)-score(x));
   if(focus?.object&&this.canReach(s,focus))a.unshift(focus);
   else if(this.combat&&!a.length){
     const b=this.sites.find(b=>b.object&&!b.feature&&near(s,b,r));if(b)a.push(b);
   }
   return a;
 },
 fireSpeed(t,level=t.l){
   const escort=this.cart&&near(t,this.goal,ESCORT_RANGE);
   const first=this.hasKeeper(25)&&t.l===0&&level>0?.12:0;
   return (1+t.perk-first+(escort?.22:0))*(t.web>0?.32:t.rime>0?.48:1);
 },
 grow(t,dt){
   for(const k of ['jump','jam','web','protect','moon','rime'])if(t[k]>0)t[k]=Math.max(0,t[k]-dt);
   if(t.jam>0||(!this.combat&&!this.players[t.owner].focusId)){t.wind=0;return}
   const q=TOWERS[t.k],l=t.l;
   const delta=dt*this.fireSpeed(t);
   t.cool=Math.max(0,t.cool-delta);
   if(this.combat){
     t.age+=delta;t.timer+=delta;
     switch(q.id){
       case 'sun':
         if(t.timer>=9){t.timer-=9;const n=[15,25,39][l];t.earned+=n;this.gain(n,t,t.owner,true)}
         break;
       case 'aloe':
         if(t.timer>=[3.6,2.95,2.3][l]){
           t.timer=0;let used=false;
           for(const s of this.sites)if(!s.object&&near(s,t,this.radius(t))){
             if(s.jam||s.web||s.moon||s.rime)used=true;
             s.jam=0;s.web=0;s.rime=s.moon=0;s.protect=1.05+.31*l;
           }
           if(used)this.emit('cleanse',t.x,t.y,{r:this.radius(t)});
         }
         break;
       case 'tea':t.stock=Math.min(3,Math.floor(Math.max(0,t.timer-q.rate[l])));break;
       case 'potato':
         if(t.timer>=q.rate[l]){t.timer-=q.rate[l];t.stock=Math.min(4,t.stock+1)}
         if(!t.stock)return;
         break;
     }
   }
   // Let the head or tool point and load before it releases. Reloading
   // overlaps the last part of a cooldown so the advertised rate is exact.
   const lead=Math.min(TECHNIQUE[t.k].load,q.rate[l]*.46);
   if(t.cool>lead){t.wind=0;return}
   const list=this.targets(t);
   if(!list.length){t.cool=0;t.wind=0;return}
   const angle=throwAngle(t,list[0]);
   t.aim+=Math.atan2(Math.sin(angle-t.aim),Math.cos(angle-t.aim))*.56;
   t.face=Math.cos(t.aim)<0?-1:1;
   t.wind=Math.min(1,t.wind+delta/lead);
   if(t.cool<=0&&t.wind>=.73)this.attack(t,list);
 },
 attack(t,list){
   const e=list[0],k=t.k,l=t.l,q=TOWERS[k],id=q.id;
   t.cool=q.rate[l];t.jump=.20;t.wind=0;t.aim=throwAngle(t,e);t.face=e.x<t.x?-1:1;
   const muzzle=outlet(t);
   t.combo=e.id===t.target?Math.min(t.combo+1,6):0;t.target=e.id;t.shots++;
   let power=this.attackPower(t);
   if(id==='canola')power*=1+t.neighbors*.22;
   if(id==='tea'){power*=1+t.stock*.58;t.timer=0;t.stock=0}
   if(id==='pea')power*=1+.12*t.combo;
   if(k>=INVENTION_START)return this.useGadget(t,list,power);
   if(e.object){
     // A plant uses its own attack when clearing. Only the focused object can
     // lose durability. Area and chain attacks still catch nearby animals.
     if(id==='corn'){
       const chain=[e,...list.slice(1).filter(a=>near(e,a,145)).slice(0,3+l)];
       this.emit('arc',muzzle.x,muzzle.y,{k,points:chain.map(a=>[num(a.x),num(a.y-23)])});
       chain.forEach((a,j)=>this.hit(a,power*.85**j,t));return;
     }
     if(id==='bamboo')this.emit('spear',muzzle.x,muzzle.y,{k,tx:e.x,ty:e.y-23});
     if(id==='cactus'){
       this.emit('needles',t.x,t.y,{k,r:this.radius(t)});
       for(const a of list.slice(1))this.launch(t,a,power*(this.flying(a)?2:1),t);
     }
     const n=id==='grape'?5+l:id==='potato'?Math.max(1,t.stock):id==='cherry'||id==='pea'&&l===2&&t.shots%3===0?2:1;
     for(let j=0;j<n;j++)this.launch(t,e,power*(id==='grape'?.8:1),t,(id==='cherry'?.25:.068)*j);
     if(id==='potato')t.stock=0;
     return;
   }
   if(k>=36&&this.useTool(t,list,power))return;
   if(id==='corn'){
     const chain=[e];
     while(chain.length<4+l){
       const prev=chain.at(-1);
       let n=null,d=(149+l*12)**2;
       for(const a of this.foes)if(a.hp>0&&!chain.includes(a)&&dist2(prev,a)<d){d=dist2(prev,a);n=a}
       if(!n)break;chain.push(n);
     }
     this.emit('arc',muzzle.x,muzzle.y,{k,points:chain.map(a=>[num(a.x),num(a.y-23)])});
     chain.forEach((a,j)=>this.hit(a,power*Math.pow(.85,j),t));return;
   }
   if(id==='cactus'){
     this.emit('needles',t.x,t.y,{k,r:this.radius(t)});
     for(const a of list)this.launch(t,a,power*(this.flying(a)?2:1),t);
     return;
   }
   if(id==='grape'){
     const n=5+l;
     for(let j=0;j<n;j++)this.launch(t,list[j%Math.min(5,list.length)],power*(list.length===1?.8:1),t,.045*j);
     return;
   }
   if(id==='bamboo'){
     const d=Math.max(1,Math.sqrt(dist2(t,e))),ux=(e.x-t.x)/d,uy=(e.y-t.y)/d;
     const r=this.radius(t)+42;
     this.emit('spear',muzzle.x,muzzle.y,{k,tx:t.x+r*ux,ty:t.y-23+r*uy});
     for(const a of this.foes.slice()){
       const x=a.x-t.x,y=a.y-t.y,p=x*ux+y*uy;
       if(a.hp>0&&p>=0&&p<=r&&Math.abs(ux*y-uy*x)<29+l*4)this.hit(a,power,t);
     }
     return;
   }
   if(id==='potato'){
     for(let j=0;j<Math.max(1,t.stock);j++)this.launch(t,list[j%list.length],power,t,j*.08);
     t.stock=0;return;
   }
   if(id==='flytrap'&&!e.boss&&e.hp/e.max<=.25+l*.06){
     e.shield=0;t.cool+=2;this.emit('bite',e.x,e.y);
     this.hit(e,e.hp+1,t,true);return;
   }
   if(id==='strawberry'&&t.timer>=6.5){
     t.timer=0;this.field('runner',e.x+24,e.y+36,4.8+.45*l,119,power*.82,t);
   }
   this.launch(t,e,power,t);
   if(id==='pea'&&l===2&&t.shots%3===0)this.launch(t,e,power,t,.115);
 },
 launch(src,e,power,t,delay=0,basic=false){
   const k=t?t.k:-1,id=t?TOWERS[k].id:'bell';
   const duration=cap(Math.sqrt(dist2(src,e))/(id==='melon'?485:710),.09,.49)*(t&&this.hasKeeper(21)?.65:1);
   const arc=t?shotArc(t,e):5;
   const dir=src===t&&id==='cactus'?throwAngle(t,e):t?.aim||0;
   const {x,y}=src===t?outlet(t,dir):{x:src.x,y:src.y-(t?12:17)};
   this.missiles.push({id:++this.serial,sx:x,sy:y,x,y,e,k,l:t?.l||0,power,t,age:-delay,duration,angle:Math.atan2(e.y-y-(e.object?4:19)-arc*4,e.x-x),arc,basic,shots:t?.shots||0});
   if(!delay)this.emit('fire',x,y,{k,dir});
   return this.missiles.at(-1);
 },
 blast(at,r,power,t,kind='splash',secondary=false,ground=false){
   this.emit(kind,at.x,at.y,{r,k:t?.k??-1,l:t?.l||0,after:at.kind==='cherry'});
   for(const a of this.foes.slice())if(a.hp>0&&near(a,at,r)&&(!ground||!this.flying(a)))this.hit(a,power,t,!t,secondary);
 },
 bloom(e,spread){
   e.fruit=0;
   const t=e.seeder,power=e.flower;
   if(spread&&e.gens>0){
     const hosts=this.foes.filter(a=>a!==e&&a.hp>0&&!a.fruit&&near(a,e,156)).slice(0,2);
     for(const a of hosts){a.fruit=1.62;a.seeder=t;a.flower=power*.74;a.gens=e.gens-1}
   }
   this.blast(e,68+10*t.l,power,t,'seeds',true);
 },
 impact(p){
   const {t,e,k,l,power}=p;
   if(t)this.emit('hitfx',p.x,p.y,{k,dir:p.angle,l:p.l,shots:p.shots});
   if(e.object){
     if(e.hp<=0||!t)return;
     this.hit(e,power,t);
     const id=TOWERS[k].id;
     if(['melon','tomato','cherry','pineapple'].includes(id))this.blast(e,82+l*8,power*.72,t,id==='melon'?'rind':'splash',true);
     return;
   }
   if(!t||p.basic){this.hit(e,power,t,!t);return}
   if(k>=INVENTION_START)return this.gadgetImpact(p);
   if(k>=36)return this.toolImpact(p);
   const id=TOWERS[k].id,path=this.way.paths[e.r];
   const crowd=(r,ground=false)=>this.foes.filter(a=>a.hp>0&&near(e,a,r)&&(!ground||!this.flying(a)));
   const flash=(r,kind='splash')=>this.emit(kind,e.x,e.y,{r,k,l});
   const doHit=(mult=1,pure=false)=>this.hit(e,power*mult,t,pure);
   switch(id){
     case 'mint':{
       const r=64+12*l;flash(r,'frost');
       for(const a of crowd(r)){
         a.cold=1.8;a.slow=Math.max(a.slow,.34+l*.08);
         this.hit(a,power*(a===e?1:.77),t);
       }return;
     }
     case 'tomato':{
       const r=83+12*l;flash(r);
       for(const a of crowd(r)){
         a.sauce=3+Math.min(l,1);if(l===2)a.expose=3;
         this.hit(a,power*(a===e?1:.8),t,true);
       }return;
     }
     case 'melon':{
       const r=134+12*l;flash(r,'rind');
       for(const a of crowd(r))if(a!==e&&dist2(a,e)>=42*42)this.hit(a,power*.58,t);
       doHit(1.25);return;
     }
     case 'chili':
       for(let j=0;j<4+l;j++){
         const z=path.at(Math.max(0,e.d+36-j*43));
         this.field('hot',z.x,z.y,2.75,29,power*.31,t,{group:p.id});
       }
       doHit();return;
     case 'cherry':{
       this.blast(e,76+l*9,power,t);
       const n=path.at(e.d+61);this.field('cherry',n.x,n.y,.59,82+l*10,power*1.1,t);return;
     }
     case 'pumpkin':
       this.field('roll',e.x,e.y,1.05+.23*l,48,power,t,{d:e.d,r:e.r,seen:new Set()});return;
     case 'pineapple':
       this.field('mine',e.x,e.y,2,91+l*10,power,t);return;
     case 'gourd':{
       const a=crowd(124,true).sort((a,b)=>(a===e?-1:b===e?1:a.left-b.left)).slice(0,2);
       for(const n of a){
         if(n.immune<=0){n.bind=(1.06+.21*l)*(n.boss?.4:1);n.immune=3.3}
         this.hit(n,power,t);
       }
       flash(68,'vine');return;
     }
     case 'onion':
       flash(81+l*10,'haze');
       for(const a of crowd(81+l*10)){
         a.mute=1.32+.24*l;a.hide=a.dash=a.boost=a.charge=a.glide=0;
         this.hit(a,power*.84,t);
       }
       return;
     case 'banana':
       if(e.hp>0&&!e.boss&&e.type!==11&&!this.flying(e)&&e.immune<=0){
         const old=e.d;this.moveTo(e,e.d-89-25*l);e.immune=2.55;
         this.emit('skid',e.x,e.y,{k,tx:p.x,ty:p.y});
         if(e.thorn>0)this.hit(e,(old-e.d)*e.cut,e.briar,true,true);
         for(const a of this.foes.slice())if(a!==e&&a.r===e.r&&a.d>=e.d-18&&a.d<=old&&!this.flying(a))this.hit(a,power*.78,t);
       }
       doHit();return;
     case 'garlic':
       if(!e.boss&&e.type!==11&&e.immune<=0){e.daze=1.07+.21*l;e.immune=5;flash(39,'haze')}
       doHit(e.boss?2.3+.25*l:1);return;
     case 'cotton':
       doHit();
       if(e.hp>0&&++e.layers>=3){e.layers=0;e.sleep=(1.25+.25*l)*(e.boss?.33:1)}
       return;
     case 'lotus':{
       const b=crowd(192+21*l).find(a=>a!==e);
       if(b&&e.hp>0){
         for(const [a,v] of [[e,b],[b,e]]){a.link=2.38;a.pair=v;a.share=.26+.08*l}
         this.emit('thread',e.x,e.y-24,{k,tx:b.x,ty:b.y-24});
       }
       doHit();return;
     }
     case 'carrot':flash(26,'root');doHit(1+1.35*e.armor,true);return;
     case 'apple':
       if(e.immune<=0){e.freeze=Math.max(e.freeze,(.39+l*.09)*(e.boss?.4:1));e.immune=1.68}
       doHit(1+Math.max(0,PIGS[e.type].size-56)*.044);return;
     case 'pine':
       if(this.flying(e)){
         e.land=3.5+l;e.hop=e.glide=0;this.blast(e,75,power*.68,t,'needles');doHit(1.55);
       }else doHit();return;
     case 'flytrap':flash(34,'bite');doHit(e.boss?1.73:1);return;
     case 'rose':
       e.thorn=2.3;e.cut=.16+.095*l+.12*l*l;e.briar=t;doHit();return;
     case 'dandelion':
       if(e.hp>0&&!e.fruit){e.seeder=t;e.fruit=2;e.flower=power*1.42;e.gens=1+l}
       doHit(.8);return;
     case 'berry':
       if(e.mark){doHit();return}
       doHit();
       if(e.hp>0){e.mark=4.6;e.marks=0;e.jamTower=t;e.jamPower=power*1.7}
       return;
     case 'lemon':
       if(e.shield>0){const acid=e.shield;e.shield=0;this.blast(e,94,acid*.83+power*.44,t,'acid')}
       doHit();return;
     case 'clover':
       if(p.shots%4===0){e.bounty=3.4;e.prize=4+3*l;flash(22,'lucky')}
       doHit();return;
     default:doHit();break;
   }
 },
 field(kind,x,y,life,radius,power,t,extra={}){
   this.fields.push({id:++this.serial,kind,x,y,life,age:0,pulse:0,radius,power,t,...extra});
 },
 tickFields(dt){
   for(let i=this.fields.length-1;i>=0;i--){
     const a=this.fields[i];a.age+=dt;a.pulse-=dt;
     const {kind,t,radius,power}=a;let done=a.age>=a.life;
     if(kind==='meteor'&&done){
       const before=this.damage,points=[];
       for(const e of this.foes.slice())if(e.hp>0&&near(a,e,radius)){
         const combo=this.canCombo(e,a.owner);
         if(combo){
           e.frostMask=0;
           if(points.length<6)points.push([num(e.x),num(e.y-14)]);
         }
         this.hit(e,power*(combo?1.5:1),null,true);
       }
       this.emit('meteor',a.x,a.y,{k:-1,r:radius,owner:a.owner,points});
       this.players[a.owner].damage+=this.damage-before;
     }
     if(kind==='cherry'&&done)this.blast(a,radius,power,t);
     if(kind==='hot'&&a.pulse<=0){
       a.pulse=.38;
       for(const e of this.foes.slice())if(e.hp>0&&!this.flying(e)&&near(e,a,radius+9)&&
          !(e.hotGroup===a.group&&this.tick-e.hotAt<.35)){
         e.hotGroup=a.group;e.hotAt=this.tick;this.hit(e,power,t);
       }
     }
     if(kind==='mine'){
       const enemies=this.foes.filter(e=>e.hp>0&&!this.flying(e)&&near(e,a,radius));
       if(enemies.length>=3)done=true;
       if(done){
         for(const e of enemies)e.shield=0;
         this.blast(a,radius,power,t,'mine',false,true);
       }
     }
     if(kind==='roll'){
       a.d-=245*dt;const pos=this.way.paths[a.r].at(a.d);a.x=pos.x;a.y=pos.y;
       if(a.d<=0)done=true;
       for(const e of this.foes.slice())if(e.hp>0&&!this.flying(e)&&near(e,a,radius)&&!a.seen.has(e.id)){
         a.seen.add(e.id);this.hit(e,power,t);
       }
     }
     if(kind==='runner'&&a.pulse<=0){
       const e=this.foes.find(e=>e.hp>0&&near(e,a,radius));
       if(e){a.pulse=.87;this.launch(a,e,power,t,0,true)}
     }
     if(t?.k>=INVENTION_START)done=this.gadgetTick(a,dt,done);
     else if(t?.k>=36)done=this.toolField(a,dt,done);
     if(done)this.fields.splice(i,1);
   }
 }
});
