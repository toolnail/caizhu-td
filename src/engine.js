const PREP=18,TEAM_RANGE=166,TEAM_BOOST=.12;
const AILMENTS=['freeze','cold','daze','immune','dash','boost','sauce','expose','hit','webbed','charge','mute','sleep','bind','shell','hide','hop','land','mark','thorn','link','fruit','bounty','glide','mail','sticky','parasol','photo','cue','windwall','petal','bubble','soapWait','ink','coinTag','scorch','wet','timeLock'];
function newSite(id,x,y,k,owner){
 const q=TOWERS[k];
 if(!q)throw Error('无效的炮塔');
 return {id,x,y,k,owner,l:0,total:q.cost[0],cool:0,shots:0,combo:0,target:0,hits:0,
  face:1,aim:0,wind:0,jump:.27,perk:0,reach:0,neighbors:0,stock:q.id==='potato'?2:0,timer:0,energy:0,earned:0,
  web:0,jam:0,protect:0,age:0,moon:0,rime:0,payWave:0,paid:0};
}
function restoreKnown(defaults,saved){
 for(const key of Object.keys(defaults))if(Object.hasOwn(saved,key))defaults[key]=saved[key];
 return defaults;
}
class Battle{
 constructor(stage=0,mode=1,hero=0,fx=()=>{},duo=false,seed=1,escort=false,{split=false,archive=0,saved=false}={}){
   this.archive=archive;this.saved=saved;this.stage=stage;this.m=archive===3?OLD_EXPRESS[stage]:routeMap(stage,escort,saved);this.mode=mode;this.hero=hero;this.fx=fx;this.duo=duo;this.seed=seed;
   this.visitors=duo?roomVisitors(stage,seed,escort):null;
   this.hands=duo?[deckFor(stage,seed,0),deckFor(stage,seed,1)]:null;
   this.hp=MAXHP;this.wave=0;this.play='ready';this.endless=false;this.prep=duo?PREP:0;
   this.time=0;this.tick=0;this.battleTime=0;this.kills=0;this.built=0;this.damage=0;
   this.foes=[];this.bossSkin=8;this.missiles=[];this.fields=[];this.serial=0;this.heroCool=0;
   this.cart=escort?newCart(stage,duo,seed,archive>=2):null;
   this.plan=this.wavePlan(1);this.pointer=0;this.lifeHit=0;
   this.goal=escort?this.m.track.at(0):this.m.goal;this.startSnap=null;
   this.players=Array.from({length:duo?2:1},()=>({
     ...(escort?driver():{}),look:hero,focusId:0,gold:duo?(escort?480:435)+this.m.grade*15:this.m.gold+190+MODES[mode].cash+(this.hero===12?90:0),cd:[0,0],gift:0,ping:0,damage:0,builds:0
   }));
   this.crossings=newCrossings(this.m);this.land=makeLand(this.m,seed,duo,saved);this.meal=this.hero===12;this.prevented=false;
   this.zone=duo&&split?splitLand(this.m,this.land):null;
   // A new match contains scenery only. Building always pays the selected card's cost.
   this.sites=this.land.parcels.map(z=>newBlock(++this.serial,z,this.m));
   this.updateAura();
 }
 get way(){return this.archive===2?this.m.archived:this.m}
 get perkId(){return this.hero}
 get combat(){return this.play==='wave'}
 get finished(){return this.play==='loss'||this.play==='win'}
 get shownWave(){return this.play==='ready'?this.wave+1:this.wave}
 get stars(){return this.hp===MAXHP?3:this.hp>=7?2:1}
 // Focus belongs to a single seat. Teammates can flank independently or share a target.
 focusFor(owner=0){
   const id=this.players[owner]?.focusId;
   if(!id)return null;
   const target=this.foes.find(e=>e.id===id)||this.getSite(id);
   return target?.hp>0?target:null;
 }
 clearFocus(target){
   for(const p of this.players)if(!target||target.id===p.focusId)p.focusId=0;
 }
 canReach(s,target){
   const r=this.radius(s);
   if(near(s,target,r))return true;
   const z=target.object&&this.land.parcels[target.zone];
   return !!z&&z.cells.length>1&&z.cells.some(i=>near(s,gridCenter(i%COLS,Math.floor(i/COLS)),r));
 }
 shooters(owner,target){
   return this.sites.filter(s=>!s.object&&s.owner===owner&&this.canReach(s,target));
 }
 get focus(){return this.focusFor(0)}
 set focus(a){this.players[0].focusId=a?.id||0}
 wavePlan(w){return buildWave(this.stage,w,this.endless,this.duo,this.seed,!!this.cart)}
 baseRange(k,l=0){return num(TOWERS[k].range[l]*(this.hasKeeper(0)?1.08:1))}
 radius(s,level=s.l){return num(this.baseRange(s.k,level)*(1+s.reach)*(s.moon>0?.76:1))}
 rangeAt(k,pt){
   let reach=0;
   for(const a of this.sites)if(a.k===TYPES.willow&&near(pt,a,this.baseRange(a.k,a.l)))reach=Math.max(reach,.16+.07*a.l);
   return num(this.baseRange(k)*(1+reach));
 }
 partnerAt(pt,k,owner){
   return this.duo&&this.sites.find(a=>!a.object&&a.owner!==owner&&a.k!==k&&near(pt,a,TEAM_RANGE));
 }
 attackPower(t,level=t.l){
   return TOWERS[t.k].dmg[level]*(this.hasKeeper(3)?(this.hp<7?1.18:1.10):1)*(t.paired?1+TEAM_BOOST:1);
 }
 count(k,owner){return this.sites.filter(s=>s.k===k&&s.owner===owner).length}
 getSite(id){return this.sites.find(s=>s.id===id)}
 emit(kind,x,y,extra){this.fx({kind,x,y,...extra})}
 updateAura(){
   linkBanks(this);
   for(const s of this.sites)if(!s.object){
     s.perk=0;s.reach=0;s.paired=+!!this.partnerAt(s,s.k,s.owner);
     for(const a of this.sites)if(s!==a&&!a.object&&near(s,a,this.baseRange(a.k,a.l))){
       if(a.k===TYPES.osmanthus)s.perk=Math.max(s.perk,[.15,.23,.32][a.l]);
       if(a.k===TYPES.willow)s.reach=Math.max(s.reach,.16+.07*a.l);
     }
     if(this.hasKeeper(25)&&!s.l)s.perk+=.12;
     if(this.hasKeeper(29)&&this.sites.some(a=>!a.object&&a.k!==s.k&&near(a,s,2*TILE)))s.perk+=.07;
     if(s.k===TYPES.canola){
       s.neighbors=Math.min(6,new Set(this.sites.filter(a=>s!==a&&!a.object&&a.k!==s.k&&near(s,a,this.radius(s))).map(a=>a.k)).size);
     }
   }
 }
 placeError(x,y,owner){
   const why=groundError(this.m,x,y);
   if(why)return why;
   const pt=gridAt(x,y);
   if(this.zone&&owner!=null&&this.zone.cells[pt.index]!==owner)return '这里归队友，你负责'+regionName(this,owner);
   if(this.sites.some(s=>!s.object&&s.x===pt.x&&s.y===pt.y))return '这里已经有炮塔了';
   return this.section(x,y)?'点障碍让炮塔集火，清空后就能放塔':'';
 }
 buyError(k,owner=0){
   const q=TOWERS[k],p=this.players[owner];
   if(!Number.isInteger(k)||!q||!p)return '找不到这种炮塔';
   if(this.duo&&!this.hands[owner].includes(k))return '这座塔不在你本局的手牌里';
   if(this.count(k,owner)>=q.limit)return q.name+'每人限放 '+q.limit+' 座';
   if(p.gold<q.cost[0])return '还差 '+(q.cost[0]-p.gold)+' 金币';
   return '';
 }
 refund(t){return Math.floor(t.total*(this.hasKeeper(28)?.85:.75))}
 canUpgrade(s,owner){
   return !!(s&&!s.object&&!this.finished&&s.owner===owner&&s.l<2&&
     this.players[owner]?.gold>=TOWERS[s.k].cost[s.l+1]);
 }
 // Only this whitelist is callable over the network. No tick, player index,
 // currency, speed, pause, map, or start flag is accepted from a client.
 act(owner,c){
   const p=this.players[owner];
   if(!Number.isInteger(owner)||!p||this.finished||!c||typeof c!=='object')return '当前不能操作';
   const {op,id,k}=c;
   // Work in board coordinates. The last few pixels of the bottom tile
   // extend beyond the unscaled HUD height. Snap before rounding the tap.
   const cell=gridAt(c.x,c.y);
   const pt=!!cell||Number.isFinite(c.x)&&Number.isFinite(c.y)&&c.x>=0&&c.x<=W&&c.y>=0&&c.y<=H;
   const x=pt?Math.min(num(c.x),cell?X0+(COLS-.5)*TILE-1:W):0;
   const y=pt?Math.min(num(c.y),cell?Y0+(ROWS-.5)*TILE-1:H):0;
   if(op==='look'&&this.duo&&Number.isInteger(k)&&HERO[k]){
     p.look=k;
     if(!this.combat){p.keeper=k;this.updateAura()}
     return '';
   }
   if(op==='plant'){
     const err=this.buyError(k,owner)||(!cell?'请选择草地':this.placeError(cell.x,cell.y,owner));if(err)return err;
     const t=newSite(++this.serial,cell.x,cell.y,k,owner);
     p.gold-=t.total;p.builds++;this.built++;this.sites.push(t);this.updateAura();
     this.emit('build',t.x,t.y,{k,id:t.id,owner});return '';
   }
   if(op==='focus'){
     if(!id||p.focusId===id){p.focusId=0;return ''}
     const a=this.foes.find(e=>e.id===id)||this.sites.find(s=>s.object&&s.id===id);
     if(!a||a.hp<=0)return '目标已经离开';
     if(a.object&&!this.shooters(owner,a).length)return '你的炮塔够不到，先在附近放一座';
     p.focusId=id;this.emit('focus',a.x,a.y,{owner});return '';
   }
   if(op==='cast')return this.cast(owner,k,x,y,pt);
   if(op==='bell'&&this.cart)return this.ringBell(owner);
   if(this.duo&&op==='ping'&&pt){
     if(p.ping>0)return '刚标记过了';
     p.ping=1.1;this.emit('ping',x,y,{owner});return '';
   }
   if(this.duo&&op==='gift'){
     if(p.gold<50)return '赠送需要 50 金币';
     if(p.gift>0)return '稍等一下再送';
     p.gold-=50;p.gift=1.2;this.players[1-owner].gold+=50;
     this.emit('gift',0,0,{owner});return '';
   }
   if(op!=='upgrade'&&op!=='sell')return '未知操作';
   const t=this.getSite(id);
   if(!t||t.object)return '未选中炮塔';
   if(t.owner!==owner)return '这是队友的炮塔';
   if(op==='upgrade'){
     if(t.l===2)return '已经满级';
     const price=TOWERS[t.k].cost[t.l+1];
     if(!this.canUpgrade(t,owner))return '还差 '+(price-p.gold)+' 金币';
     t.l++;p.gold-=price;t.total+=price;t.jump=.38;this.updateAura();
     this.emit('upgrade',t.x,t.y,{k:t.k,owner});return '';
   }
   const amount=this.refund(t);p.gold+=amount;this.sites.splice(this.sites.indexOf(t),1);this.updateAura();
   const target=this.focusFor(owner);
   if(target?.object&&!this.shooters(owner,target).length)p.focusId=0;
   this.emit('sell',t.x,t.y,{amount,owner});return '';
 }
 snapshot(){
   if(this.duo)throw Error('联机由房间保存进度');
   return {layout:this.saved?1:2,...(this.archive?{archive:this.archive}:{}),rev:this.cart?10:7,banks:bankState(this),...(this.cart?{cart:{...this.cart,needs:undefined}}:{}),meal:this.meal,stage:this.stage,mode:this.mode,hero:this.hero,hp:this.hp,wave:this.wave,endless:this.endless,
     won:this.play==='win',kills:this.kills,built:this.built,damage:this.damage,battleTime:this.battleTime,seed:this.seed,
     players:this.players.map(p=>({...p,cd:p.cd.slice()})),serial:this.serial,sites:this.sites.map(s=>({...s}))};
 }
 static resume(a,fx=()=>{}){
   const escort=[8,9,10].includes(a?.rev),map=routeMap(a?.stage,escort);
   if(!a||![4,5,6,7,8,9,10].includes(a.rev)||!Number.isInteger(a.stage)||!STAGES[a.stage]||!MODES[a.mode]||!HERO[a.hero]||!Array.isArray(a.sites)||
      a.sites.length>300||!Number.isFinite(a.players?.[0]?.gold)||!Array.isArray(a.players[0].cd)||!Number.isInteger(a.wave)||
      a.hp<=0||a.hp>MAXHP||a.wave<0||(!a.endless&&a.wave>=map.waves&&!(a.won&&a.wave===map.waves)))throw Error('存档不匹配');
   // Import a previous campaign once. A saved board keeps its purchased
   // squares and current stop. No pre-2.5 commands are restored.
   const archive=a.rev===8?3:a.rev===9?1+a.cart?.road:a.rev===10?(a.archive??0):0;
   if(![0,1,2,3].includes(archive)||archive&&a.layout===2)throw Error('地图版本不匹配');
   const g=new Battle(a.stage,a.mode,a.hero,fx,false,a.seed,escort,{archive,saved:a.layout!==2});
   for(const k of ['hp','wave','endless','kills','built','damage','battleTime','serial','meal'])g[k]=a[k];
   // Restore only active game fields. Obsolete options cannot leak into new saves.
   g.players=a.players.map(p=>({...restoreKnown(g.players[0],p),cd:p.cd.slice()}));
   if(a.banks!=null)restoreBanks(g,a.banks);
   const original=g.sites;g.sites=[];
   const used=new Set(),ids=new Set();
   const reject=()=>{throw Error('存档地块不匹配')};
   if(g.players.length!==1||!Number.isSafeInteger(g.serial))reject();
   if(escort){
     const b=a.cart,p=g.players[0];
     if(a.rev>=9){
       if(!b||!Number.isSafeInteger(b.sweeps)||b.sweeps<0||!Number.isFinite(b.ward)||b.ward<0||b.ward>GUARD_CD)reject();
       g.cart.sweeps=b.sweeps;g.cart.ward=b.ward;
     }
     if(!b||a.endless||![0,1,2,3,4].includes(b.stop)||!!a.won!==(b.stop===4)||
        !Number.isSafeInteger(b.fuel)||b.fuel<0||b.fuel>g.cart.needs[4]||b.fuel<g.cart.needs[b.stop]||
        typeof b.guard!=='boolean'||![0,1].includes(b.shield)||b.moving||
        !Number.isFinite(b.d)||b.d<b.stop*g.way.track.length/4-.01||b.d>haulDistance(g.way.track,{...b,needs:g.cart.needs})+.01)reject();
     for(const k of Object.keys(driver()))if(!Number.isFinite(p[k])||p[k]<0)reject();
     Object.assign(g.cart,{stop:b.stop,d:b.d,fuel:b.fuel,guard:b.guard,shield:b.shield});
     g.goal=g.way.track.at(b.d);
   }
   const add=t=>{
     if(!Number.isSafeInteger(t.id)||ids.has(t.id)||t.id<1)reject();
     ids.add(t.id);g.serial=Math.max(g.serial,t.id);g.sites.push(t);
   };
   // Both free placement and the original 21 by 9 board migrate to the closest
   // cell, opening ordinary ground under a paid tower without new rewards.
   for(const s of a.sites.filter(s=>!s.object)){
     if(!TOWERS[s.k]||![0,1,2].includes(s.l)||!Number.isFinite(s.x)||!Number.isFinite(s.y))reject();
     const legacy=a.rev<7;
     const pos=legacy?{x:LANE_X+(s.x-80)/1280*(LANE_COLS-1)*TILE,y:LANE_Y+(s.y-123)/512*(LANE_ROWS-1)*TILE}:s;
     const cell=legacy?closestPoint(plots(g.m).filter(p=>!used.has(p.index)),pos):gridAt(s.x,s.y);
     // A full legacy field can hold more towers. Credit the complete build
     // cost of any excess instead of leaving a save that cannot be opened.
     if(legacy&&!cell){
       g.players[0].gold+=TOWERS[s.k].cost.slice(0,s.l+1).reduce((t,n)=>t+n,0);continue;
     }
     if(!cell||used.has(cell.index)||groundError(g.m,cell.x,cell.y)||a.rev>=7&&(s.x!==cell.x||s.y!==cell.y))reject();
     used.add(cell.index);
     add({...restoreKnown(newSite(s.id,cell.x,cell.y,s.k,0),s),x:cell.x,y:cell.y,owner:0});
   }
   if(a.rev>=7){
     for(const block of a.sites.filter(s=>s.object)){
       const z=g.land.parcels[block.zone];
       if(!z||z.feature!==block.feature||block.x!==z.x||block.y!==z.y||block.hp<=0||z.cells.some(k=>used.has(k)))reject();
       z.cells.forEach(k=>used.add(k));add({...block});
     }
   }else{
     g.players[0].focusId=0;
     for(const site of original.filter(o=>o.object)){
       const old=a.sites.find(o=>o.object&&o.feature===site.feature);
       if(!isObstacle(site)&&!old||g.land.parcels[site.zone].cells.some(k=>used.has(k)))continue;
       if(!isObstacle(site)&&old.hp>0)site.hp=Math.min(site.max,old.hp);
       add({...site,id:++g.serial});
     }
   }
   if(a.rev>=7){const order=new Map(a.sites.map((s,i)=>[s.id,i]));g.sites.sort((x,y)=>order.get(x.id)-order.get(y.id))}
   if(a.won&&!g.endless)g.play='win';
   g.plan=g.wavePlan(g.shownWave);g.updateAura();return g;
 }
 start(){
   if(this.duo||this.play!=='ready')return false;
   this.startSnap=this.snapshot();
   this.missiles=[];this.fields=[];this.heroCool=0;
   if(!this.focusFor()?.object)this.clearFocus();
   for(const s of this.sites)if(!s.object){s.cool=0;s.combo=0;s.target=0}
   this.nextWave();return true;
 }
 nextWave(){
   this.lostHeart=false;
   if(this.duo){
     // A change mid-wave is cosmetic until the next wave. Apply each shared
     // perk once, including one helping of rice balls for the opening.
     for(const p of this.players)p.keeper=p.look;
     this.updateAura();
     if(!this.wave&&this.hasKeeper(12))this.teamCoins(90,this.goal);
   }
   this.wave++;this.prevented=false;this.play='wave';this.pointer=0;this.time=0;
   this.plan=this.wavePlan(this.wave);
   this.bossSkin=this.plan.events.find(a=>a.type===8)?.skin??8;
   this.emit('start',0,0,{wave:this.wave,boss:this.plan.boss,skin:this.bossSkin});
 }
 toEndless(){
   if(this.cart||this.duo||this.play!=='win')return false;
   this.endless=true;this.play='ready';this.plan=this.wavePlan(this.wave+1);return true;
 }
 skillCooldown(k){
   return SKILLS[k].cd*(this.hasKeeper(4)?.8:1)*(this.duo?1.38:1);
 }
 cast(owner,k,x,y,valid){
   const p=this.players[owner];
   if(!this.combat||!this.foes.some(e=>e.hp>0))return '等敌人出现再放技能';
   if(!Number.isInteger(k)||!SKILLS[k]||(k===1&&!valid))return '请先选落点';
   if(p.cd[k]>0)return '还需 '+Math.ceil(p.cd[k])+' 秒';
   p.cd[k]=this.skillCooldown(k);
   if(k===0){
     for(const e of this.foes){
       e.freeze=Math.max(e.freeze,(this.hasKeeper(4)?4:3)*(e.boss?.5:1));
       if(!e.dry)e.frostMask=(e.frostMask||0)|(1<<owner);
     }
     if(this.hasKeeper(34))for(const t of this.sites)if(!t.object)t.web=t.jam=t.moon=t.rime=0;
     this.emit('blizzard',0,0,{owner});
   }else{
     for(const [i,[dx,dy]] of STAR_FALL.entries())
       this.field('meteor',x+dx,y+dy,STAR_TIMES[i],STAR_RADIUS,(26+this.wave*8)*(this.hasKeeper(5)?1.3:1),null,{owner});
     this.emit('shower',x,y,{owner});
   }
   return '';
 }
 // The bonus belongs to the visitors actually caught by the other seat's
 // frost, never to a timer on the team. New arrivals and tower slows don't qualify.
 canCombo(e,owner){
   return e.hp>0&&e.freeze>0&&!e.dry&&!!(e.frostMask&(1<<(this.duo?1-owner:owner)));
 }
 // The spell is resolved after the walkers on each tick. A target thawing
 // before the indicated star arrives must not light up the combination hint.
 willCombo(e,owner,i=0){
   return this.canCombo(e,owner)&&e.freeze>Math.ceil(STAR_TIMES[i]/STEP)*STEP+1e-6;
 }
 // A folded track can bring the egg alongside a distant lane. Try another
 // open approach rather than dropping support straight onto the cart.
 reinforce(type,r,preferred,...args){
   if(this.towerDemo||this.visitorDemo)return this.spawn(type,r,preferred,...args);
   const paths=this.way.paths,choices=[r];
   if(this.cart)for(const i of paths.keys())if(r!==i&&paths[i].opens<=this.cart.stop)choices.push(i);
   const occupied=this.foes.filter(e=>e.hp>0&&(e.drop||e.mini||!e.march));
   for(const route of choices){
     const p=paths[route],limit=this.cart?p.stopAt(this.cart.d):p.length;
     const d=arrivalDistance(this.m,p,preferred,limit,this.goal,occupied);
     if(d!=null)return this.spawn(type,route,d,...args);
   }
   // Only an old campaign can lack a safe interval on every open road.
   return this.spawn(type,r,0,...args);
 }
 spawn(type,r,d=0,mult=1,mini=false,w=this.wave,skin=type){
   const q=PIGS[type],path=this.way.paths[r],pos=path.at(d),boss=type===8;
   // A costume determines both durability and the reward for a defeat.
   const look=CAST[skin]||q;
   const hp=num(hpAt(this.m,w,this.mode,this.duo)*look.hp*mult*(this.cart?1+.008*(w-1):1)*(boss?(w<this.m.waves?.74:.91):1));
   const e={id:++this.serial,type,skin,r,w,d,...pos,hp,max:hp,mini,boss,armor:look.armor,face:Math.cos(pos.angle)<-.1?-1:1,
     left:(this.cart?path.stopAt(this.cart.d):path.length)-d,bite:0,pace:look.speed*MODES[this.mode].pace*(mini?1.29:1)*(1+Math.min(.23,(w-1)*.008)),
     slow:0,shield:0,pulse:[5,9,12].includes(type)?1.27:2.38,summon:false,march:0,flank:0,pack:0,layers:0,marks:0,dry:+(type===18),posted:0,syrup:0};
   for(const key of AILMENTS)e[key]=0;
   e.frostMask=0;
   if(type>=18)e.pulse=[0,.6,1.5,1.9,2.5,1.4,.3,1.6,.2][type-18];
   if(skin===37)e.pulse=0;
   if(look.special&&skin>=27)e.pulse=({27:.84,30:.48,46:.55,48:1.36,49:1.65,50:.9,53:1.02})[skin]||0;
   this.foes.push(e);if(boss)this.emit('boss',e.x,e.y);return e;
 }
 flying(e){return e.drop>0||([12,19].includes(e.type)&&e.land<=0)||e.hop>0||e.glide>0}
 payDefeat(e){
   const look=CAST[e.skin],coins=e.mini?2:this.duo?look.teamGold:look.gold;
   for(const p of this.players)p.gold+=coins;
 }
 gain(n,at,owner=-1,bonus=false){
   if(owner>=0)this.players[owner].gold+=n;
   else for(const p of this.players)p.gold+=this.duo?Math.ceil(n*.55):n;
   if(bonus)this.emit('gold',at.x,at.y,{amount:this.duo&&owner<0?Math.ceil(n*.55):n,owner});
 }
 heart(at,owner=-1){
   if(this.hp<MAXHP){this.hp++;this.emit('heart',at.x,at.y)}
   else this.gain(20,at,owner,true);
 }
 hit(e,power,t=null,pure=false,secondary=false){
   if(!e||e.hp<=0||this.finished||power<=0)return;
   if(this.cart&&this.duo&&t&&this.players.every(p=>p.focusId===e.id))power*=1.35;
   if(e.object){
     if(!t)return;
     if(this.hasKeeper(17)&&!isObstacle(e))power*=2;
     if(this.hasKeeper(7)&&isObstacle(e))power*=1.6;
   }
   if(!e.object){
     if(t&&this.hasKeeper(6)&&e.d<2*TILE)power*=1.22;
     if(t&&this.hasKeeper(20)&&e.boss)power*=1.26;
     if(t&&this.hasKeeper(24)&&e.hp<e.max*.30)power*=1.24;
     if(t&&this.hasKeeper(32)&&near(e,this.goal,2*TILE))power*=1.18;
     if(t&&this.hasKeeper(11)&&this.flying(e))power*=1.36;
     if(t&&this.hasKeeper(13)&&e.shield>0)power*=1.4;
     if(t&&this.hasKeeper(14)&&(e.cold||e.bind))power*=1.16;
     if(t&&this.hasKeeper(15)&&e.hide>0)power*=1.25;
     if(t&&this.hasKeeper(16)&&e.mini)power*=2;
     if(e.parasol>0&&!pure&&!secondary&&t){e.parasol=0;this.emit('popcap',e.x,e.y);return}
     if(!pure&&e.windwall>0)power*=.70;
     if(!pure)power*=(1-(e.sauce>0?0:e.armor*(this.hasKeeper(26)?.6:1)))*(e.shell>0?.21:1);
     if(e.expose>0)power*=1.18;
     if(e.photo>0)power*=1.21;
     if(e.sleep>0&&!secondary){power*=2.6;e.sleep=0;this.emit('wake',e.x,e.y)}
     if(e.shield>0){const absorb=Math.min(e.shield,power);e.shield-=absorb;power-=absorb}
     if(e.type===17&&e.mute<=0&&e.pulse<=0&&t&&near(t,e,156)&&!t.protect){
       t.jam=Math.max(t.jam,this.hasKeeper(9)?.285:.57);e.pulse=2.5;this.babyCue(e,t);this.emit('thorn',e.x,e.y,{tx:t.x,ty:t.y});
     }
   }
   const dealt=Math.min(e.hp,power);
   e.hp=Math.max(0,e.hp-power);e.hit=.11;
   if(e.object){
     if(!e.hp){
       this.freeLand(e,t.owner);
     }
     return;
   }
   if(e.hp>0&&dealt>0){
     if(e.skin===38&&!e.summon&&e.hp<=e.max*.5){
       e.armor=.23;e.summon=true;
       if(!e.mute){e.boost=Math.max(e.boost,.85);this.pigCue(e)}
     }
     if(t&&!secondary)this.keeperShot(e);
     this.babyHit(e,t,secondary);
   }
   this.damage+=dealt;
   if(t){t.hits+=dealt;this.players[t.owner].damage+=dealt}
   if(!e.hp){
     this.clearFocus(e);
     if(this.cart){this.resolveGuard(e);if(!e.mini&&!e.raider)this.collectCharge(e.boss?5:1)}
     this.kills++;this.collectWishes(e,t);this.keeperKill(e);this.feedBasket(e);this.payDefeat(e);
     if(e.bounty>0)this.gain(e.prize,e,-1,true);
     this.emit('poof',e.x,e.y,{type:e.type,skin:e.skin,dir:e.face,mini:e.mini,charge:!!this.cart&&!e.raider&&!e.mini,royal:e.boss});this.revive(e);
     if(this.hasKeeper(1)&&this.kills%12===0)this.gain(35,this.goal,-1,true);
     for(const a of this.sites)if(a.k===TYPES.peach&&near(e,a,this.radius(a))&&++a.energy>=28-a.l*5){
       a.energy=0;this.heart(a,a.owner);
     }
     if(e.type===3||e.skin===36)this.partingGift(e);
     if(e.fruit>0)this.bloom(e,true);
   }
   // A copied or triggered hit must never recursively retrigger a lock or a mark.
   if(secondary||!dealt)return;
   if(e.ink||e.bubble)this.onPartnerHit(e,t,secondary);
   if(e.link>0&&e.pair?.hp>0)this.hit(e.pair,dealt*e.share,t,true,true);
   if(e.mark>0&&++e.marks>=3){
     e.mark=0;this.blast(e,81,e.jamPower,e.jamTower,'berry',true);
   }
 }
 enemySkill(e,dt){
   if(e.mute>0||e.daze>0||e.sleep>0)return;
   if(e.skin>=27&&CAST[e.skin].special){this.outfitMove(e,dt);return}
   if(e.boss&&!e.summon&&e.hp<e.max*.5){
     e.summon=true;
     const party=this.duo?(e.skin===44?[this.visitors[0],38]:[1,2]):e.skin===44?[29,38,13]:[1,2,1];
     party.forEach((skin,i)=>this.reinforce(CAST[skin].role,e.r,Math.max(0,e.d-86-73*i),i===1?.65:.8,false,e.w,skin));
     e.cue=1.18;this.emit('rally',e.x,e.y,{skin:e.skin,type:e.type});
   }
   if(e.type===14&&!e.summon&&e.hp<=e.max*.5){e.shell=2.5;e.summon=true;this.babyCue(e);this.emit('shell',e.x,e.y)}
   if(e.type===24&&!e.summon&&e.hp<e.max*.5){
     e.summon=true;for(const n of this.foes)if(n.hp>0&&near(n,e,124))n.hide=1.86;
     this.babyCue(e);this.emit('petals',e.x,e.y,{r:124});
   }
   if([10,23].includes(e.type)&&e.charge>0){
     e.charge=Math.max(0,e.charge-dt);
     if(!e.charge&&e.type===23&&e.land<=0){e.hop=.62;e.splashReady=true;}
     else if(!e.charge&&e.type===10){
       e.dash=.81;this.emit('dash',e.x,e.y);
       const tower=closestPoint(this.sites.filter(t=>!t.object&&!t.protect&&near(t,e,159)),e);
       if(tower)tower.cool+=this.hasKeeper(9)?.18:.36;
       this.babyCue(e,tower||e);
     }
   }
   if((e.pulse-=dt)>0)return;
   if(e.type<9){this.pigMove(e);return}
   if(e.type===9){
     const targets=this.sites.filter(s=>!s.object&&!s.protect&&s.web<=0&&near(e,s,176));
     targets.sort((a,b)=>TOWERS[a.k].rate[a.l]-TOWERS[b.k].rate[b.l]);
     const t=targets[0];e.pulse=t?3.9:.32;
     if(t){this.babyCue(e,t);t.web=this.hasKeeper(9)?1.65:3.3;this.emit('web',e.x,e.y,{tx:t.x,ty:t.y})}
   }
   if(e.type===10){e.charge=.54;e.pulse=4.2}
   if(e.type===11){
     e.pulse=4.15;
     for(const t of this.sites)if(!t.object&&!t.protect&&near(e,t,137))t.jam=Math.max(this.hasKeeper(9)?.46:.92,t.jam);
     this.babyCue(e);this.emit('stomp',e.x,e.y,{r:137});
   }
   // Gliders gain speed and altitude while following the same curves.
   if((e.type===12||e.type===20)&&e.land<=0&&!e.glide){
     const span=Math.min(e.type===20?186:164,e.left-(this.cart?lampDistance(e):0)-.5);
     if(span<58){e.pulse=.25;return}
     e.pulse=e.type===20?4.3:3.68;e.glide=e.type===20?1.44:1.18;
     e.flight=e.d+span;e.flightSpan=span;
     this.flightGift(e);
   }
   if(e.type===19){
     e.pulse=2.68;
     if(this.sites.some(s=>near(e,s,139)&&(s.object?[16,20,24].includes(s.feature):[5,17,24,25,30,32,34,35].includes(s.k)))){
       if(mend(e,.13*e.max)){this.babyCue(e);this.emit('heal',e.x,e.y)}
     }
   }
   if(e.type===21){
     const target=this.foes.filter(n=>n!==e&&n.hp>0&&near(n,e,151)&&n.hp<n.max).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
     e.pulse=target?3.1:.3;
     if(target){
       if(mend(target,.25*e.max))this.emit('heal',target.x,target.y);target.boost=1.56;
       this.babyCue(e,target);this.emit('snack',e.x,e.y,{tx:target.x,ty:target.y});
     }
   }
   if(e.type===22){
     const target=this.sites.filter(s=>!s.object&&s.jam<=0&&!s.protect&&near(s,e,166)).sort((a,b)=>b.l-a.l)[0];
     e.pulse=target?3.7:.34;
     if(target){
       target.jam=this.hasKeeper(9)?.62:1.24;
       this.babyCue(e,target);this.emit('lightning',e.x,e.y,{tx:target.x,ty:target.y});
     }
   }
   if(e.type===23&&e.land<=0){e.pulse=2.49;e.charge=.28;this.babyCue(e)}
   if(e.type===25){e.pulse=3.14;e.parasol=1.88;this.babyCue(e)}
   if(e.type===26){
     e.pulse=.76;let n=0;
     for(const buddy of this.foes)if(buddy!==e&&CAST[buddy.skin].special===1&&buddy.hp>0&&near(e,buddy,156)){
       n++;if(buddy.mute<=0)buddy.boost=1.16;
     }
     if(n&&e.armor===.08)this.babyCue(e);
     e.armor=.08+Math.min(3,n)*.13;
   }
   if(e.type===13&&e.land<=0){e.pulse=2.79;e.hop=.52;this.deflect(e,false)}
   if(e.type===15){e.pulse=4.55;e.hide=2.25;this.babyCue(e)}
   if(e.type===16){
     const prior=e.pack;e.pulse=.55;e.pack=Math.min(3,this.foes.filter(n=>n!==e&&n.hp>0&&n.type===16&&near(e,n,210)).length);
     if(!e.reading||e.pack&&!prior)this.babyCue(e);
     e.reading=true;e.armor=.08+.1*e.pack;
   }
 }
 moveTo(e,d){
   const path=this.way.paths[e.r];e.d=Math.max(0,d);
   if(this.cart){
     e.d=Math.min(e.d,path.stopAt(this.cart.d)-lampDistance(e));
     if(e.bite&&this.nextDistance(e)>lampDistance(e)+.01)e.bite=0;
   }
   e.left=this.nextDistance(e);
   Object.assign(e,roadPose(path,e.d,e.flank));
   const dir=Math.cos(e.angle)*(e.daze>0?-1:1);
   if(Math.abs(dir)>.15)e.face=dir<0?-1:1;
 }
 // Two queues sharing a road match strides. A sprint, leap or immobilised
 // leader opens the line for passing. No hard position snaps or spill onto grass.
 walkingPace(e){
   if(e.bind||e.bubble||e.freeze||e.sleep||e.digging||e.charge||e.bite)return 0;
   let v=e.pace*(1-Math.max(e.slow,e.syrup)*(e.boss||e.type===5?.5:1))*(e.boost>0?1.28:1)*(e.shell>0?.31:1);
   const special=CAST[e.skin].special;
   if(e.dash>0)v*=special?(e.skin===10?1.36:1.25):2.28;
   if(e.hop>0)v*=special?1.22:1.94;
   if(e.glide>0)v*=1.18;
   // Apply one limit after all boosts. A leap and a drum aura cannot
   // multiply into a four-cell sprint, even on the last endless wave.
   if(special)v=Math.min(v,e.dash||e.hop||e.glide?154:136);
   return e.daze>0?-(special?Math.min(136,e.pace*.85):e.pace*.85):v;
 }
 steer(e,dt,speed){
   if(e.boss||speed<0||this.flying(e)){e.flank*=Math.exp(-9*dt);return 1}
   const normal=((e.id%5)-2)*3.4,ux=Math.cos(e.angle),uy=Math.sin(e.angle);
   let factor=1,busy=0,left=0,mid=0,right=0;
   for(const a of this.foes){
     if(a===e||a.hp<=0||a.digging||this.flying(a)||Math.abs(a.x-e.x)>123||Math.abs(a.y-e.y)>123)continue;
     const dot=Math.cos(e.angle-a.angle);
     const dx=a.x-e.x,dy=a.y-e.y,gap=dx*ux+dy*uy,lead=this.walkingPace(a);
     // Arc distance, even when the two heads are on opposite sides of a
     // right-angle bend. A merged lane uses the projection on the tangent.
     const space=a.r===e.r?a.d-e.d:dot>.94&&Math.abs(dy*ux-dx*uy)<28?gap:Infinity;
     // Give the horse room to rear and a leaper room to take off. A long
     // freeze still leaves a passing lane for the following pack.
     if(space<116&&(space>.01||space>=0&&a.id<e.id)&&!e.dash&&e.left>95&&(a.charge||lead>=speed*.60)){
       const stride=e.mini||a.mini?47:a.boss||a.skin===10||e.skin===10?96:78+7*Math.abs(uy);
       factor=Math.min(factor,cap((lead+1.85*(space-stride))/speed,a.charge?.34:.52,1));
     }
     if(Math.abs(dot)<.66)continue;
     const change=cap((lead*dot-speed)*.26,-44,44);
     const d=Math.min(Math.abs(gap),Math.abs(gap+change));
     if(d>92)continue;
     const side=cap(e.flank+dy*ux-dx*uy,-30,30);
     const w=(1-d/92)*(a.boss?1.37:a.mini?.74:1);
     const radius2=Math.max(430,4550-d*d);
     const overlap=n=>1/(1+(n-side)**2*2.1/radius2);
     left+=w*overlap(-29);mid+=w*overlap(0);right+=w*overlap(29);
     // Commit both animals to opposite sides when their centres coincide.
     const favor=dot<0?true:Math.abs(side-e.flank)>4?side<e.flank:e.id<a.id;
     if(favor)left+=.18*w;else right+=.18*w;
     busy=Math.max(busy,w);
   }
   let target=normal;
   if(busy>.065){
     // A small cost for crossing lanes stops two neighbours swapping sides
     // repeatedly on a shared bend. Return gradually once they part.
     const keep=e.flank*.0092;
     left+=keep;right-=keep;
     const lane=mid<Math.min(left,right)?0:left<right?-29:29;
     target=lerp(normal,lane,cap((busy-.06)*3.51,0,1));
   }
   e.flank+=(target-e.flank)*(1-Math.exp(-dt*(busy>0?7.15:3.5)));
   return factor;
 }
 walk(e,dt){
   if(e.hp<=0)return;
   if(e.drop>0){e.drop=Math.max(0,e.drop-dt);return}
   if(e.fruit>0&&e.fruit<=dt){this.bloom(e,false);if(e.hp<=0)return}
   if(e.berries)this.sweetTick(e,dt);
   if(e.bubble>0&&e.bubble<=dt){this.popBubble(e);if(e.hp<=0)return}
   if(e.skin===52&&e.summon&&e.dash<=dt)e.armor=PIGS[e.type].armor;
   for(const k of AILMENTS)if(k!=='charge'&&k!=='glide'&&e[k]>0)e[k]=Math.max(0,e[k]-dt);
   if(e.cold<=0)e.slow=0;
   if(e.petal>0&&(e.cold||e.sticky))e.petal=e.cold=e.sticky=e.slow=e.syrup=0;
   if(e.skin===10&&e.charge&&(e.freeze||e.bind||e.mute))e.charge=0;
   if(e.skin===23&&e.splashReady&&e.hop<=0)this.frogLanding(e);
   if(e.sticky<=0)e.syrup=0;
   if(e.dry&&(e.cold||e.freeze||e.bind||e.sticky)){
     e.cold=e.freeze=e.bind=e.sticky=e.slow=e.syrup=e.dry=e.immune=0;
     this.emit('dry',e.x,e.y);if(e.skin===45)this.duckBubble(e);else this.babyCue(e);
   }
   if(!e.freeze)e.frostMask=0;
   if(e.link<=0)e.pair=null;
   if(e.freeze>0||e.bubble>0||e.sleep>0||e.digging)return;
   if(this.cart&&!e.bind&&this.nibble(e,dt))return;
   this.enemySkill(e,dt);
   if(e.bind>0||e.charge>0)return;
   let v=this.walkingPace(e);
   if(v<0)e.glide=0;
   const before=e.d;
   v*=this.steer(e,dt,v);
   this.moveTo(e,e.d+v*dt);
   // Short flights near the cart still have a complete ascent and landing.
   if(e.glide>0)e.glide=(e.type===20?1.44:1.18)*cap((e.flight-e.d)/e.flightSpan,0,1);
   const travel=Math.abs(e.d-before);e.march+=travel;
   if(e.thorn>0){
     this.hit(e,travel*e.cut,e.briar,true,true);
     if(e.hp<=0)return;
   }
   if(e.mail>0&&e.left<152&&!e.posted){
     const x=e.x,y=e.y;
     e.posted=1;e.mail=e.glide=0;this.moveTo(e,e.d-e.postBack);
     this.emit('return',x,y,{tx:e.x,ty:e.y});
   }
   if(e.left<=0)this.loseLife(e);
 }
 reward(){
   if(this.hasKeeper(23)&&!this.lostHeart)this.teamCoins(20,this.goal);
   const reward=32+this.m.grade*3;
   for(const p of this.players)p.gold+=this.duo?num(reward*.70):reward;
   if(this.hasKeeper(2)&&this.wave%2===0)this.heart(this.goal);
   return reward;
 }
 finishWave(){
   this.missiles=[];this.fields=[];this.clearFocus();
   const reward=this.reward();
   if(!this.endless&&this.wave>=this.m.waves){
     this.play='win';this.emit('end',0,0,{win:true});
   }else{
     this.play='ready';this.plan=this.wavePlan(this.wave+1);
     this.emit('round',0,0,{reward,wave:this.wave});
   }
 }
 step(dt=STEP){
   if(this.finished)return;
   this.tick+=dt;this.lifeHit=Math.max(0,this.lifeHit-dt);
   for(const p of this.players){p.gift=Math.max(0,p.gift-dt);p.ping=Math.max(0,p.ping-dt)}
   if(this.duo&&this.play==='ready'){
     this.prep=Math.max(0,this.prep-dt);
     if(!this.prep)this.nextWave();
   }
   if(this.combat){
     this.time+=dt;this.battleTime+=dt;
     if(this.cart){this.tickCart(dt);if(this.finished)return}
     for(const p of this.players)for(let i=0;i<2;i++)p.cd[i]=Math.max(0,p.cd[i]-dt);
     if(this.duo&&this.time>=this.plan.time&&this.wave<this.m.waves){
       // Keep projectiles, enemies, debuffs, focus and cooldowns intact.
       const carry=this.time-this.plan.time;this.reward();this.nextWave();this.time=carry;
     }
     const events=this.plan.events;
     while(this.pointer<events.length&&this.time>=events[this.pointer].time){
       const p=events[this.pointer++];
       const route=this.cart?availableRoad(this.m,p.route,this.cart.stop):p.route;
       this.spawn(p.type,route,0,1,false,this.wave,p.skin);
     }
     for(const e of this.foes){this.walk(e,dt);if(this.finished)return}
     this.heroCool-=dt;
     if(this.heroCool<=0){
       let victim=null;
       for(const e of this.foes)if(e.hp>0&&near(e,this.goal,this.hasKeeper(5)?330:158)&&(!victim||e.left<victim.left))victim=e;
       if(victim){
         this.heroCool=.82;
         this.launch(this.goal,victim,(14+this.wave*2.1)*(this.hasKeeper(5)?2:1),null);
         this.emit('hero',this.goal.x,this.goal.y);
       }
     }
   }
   if(this.combat)this.tickBanks(dt);
   this.tickLand(dt);
   for(const s of this.sites){
     if(s.object)continue;
     this.grow(s,dt);
   }
   for(let i=this.missiles.length-1;i>=0;i--){
     const p=this.missiles[i];p.age+=dt;
     if(p.age<0)continue;
     if(p.age<dt&&p.t&&p.age>0&&p.age!==dt){p.t.jump=.17;this.emit('fire',p.x,p.y,{k:p.k,dir:p.angle})}
     if(advanceShot(p)){this.missiles.splice(i,1);this.impact(p)}
   }
   this.tickFields(dt);
   if(this.combat){
     this.foes=this.foes.filter(e=>e.hp>0);
     if(this.pointer===this.plan.events.length&&!this.foes.length&&(!this.duo||this.wave===this.m.waves)){
       // A survivor must still reach the inn. Never fall through to the
       // stationary game's wave victory, and never strand the last cart.
       if(this.cart){
         if(this.wave===this.m.waves){this.cart.guard=true;this.cart.fuel=this.cart.needs[CHECKPOINTS]}
         this.beginTrip();if(this.cart.moving||this.cart.rolling)return;
       }
       this.finishWave();
     }
   }
 }
}
