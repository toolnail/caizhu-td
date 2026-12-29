// A single authority runs the battle. Frames contain only visible state, with
// compact numeric rows rather than recursive references or executable code.
const SITE_KEYS='id x y k owner l total shots hits face aim wind jump perk reach stock timer energy earned neighbors web jam protect hp max hit feature zone opens pulse flash paired moon rime runner dig'.split(' ');
const FOE_KEYS='id x y type r hp max face march angle pulse pack hit shield cold freeze daze dash boost sauce expose bind mute sleep shell hide hop land bounty mark fruit thorn link charge glide dry mail sticky parasol photo bite drop left cue windwall petal wet bubble ink scorch coinTag skin'.split(' ');
const CART_KEYS='stop d fuel shield sweeps ward'.split(' ');
const DRIVE_KEYS=Object.keys(driver());
const FIELD_KEYS='id x y age life radius angle ox oy car'.split(' ');
const SHOT_KEYS='id x y k age duration angle shots value'.split(' ');
const FIELD_NAMES=['hot','cherry','mine','roll','runner','meteor','kettle','honey','plane','top','chime','yarn',...GEAR_FIELDS];
const compact=n=>Number.isFinite(n)?Math.round(n*100)/100:0;
const row=(v,keys)=>keys.map(k=>compact(v[k]));
function fromRow(a,keys){
 const out={};for(let i=0;i<keys.length;i++)out[keys[i]]=a[i];return out;
}
function viewFrame(g){
 if(g.ford)return fordFrame(g);
 return {
   stage:g.stage,seed:g.seed,split:!!g.zone,banks:bankState(g).map(r=>r.map(compact)),play:g.play,wave:g.wave,time:compact(g.time),tick:compact(g.tick),prep:compact(g.prep),
   hp:g.hp,kills:g.kills,damage:num(g.damage),built:g.built,battleTime:compact(g.battleTime),lifeHit:compact(g.lifeHit),
   pointer:g.pointer,
   trip:g.cart?{cart:[...row(g.cart,CART_KEYS),+g.cart.rolling,+g.cart.moving,+g.cart.halt,+g.cart.guard],drivers:g.players.map(p=>row(p,DRIVE_KEYS))}:null,
   players:g.players.map(p=>({look:p.look,keeper:p.keeper??p.look,focusId:p.focusId,gold:p.gold,builds:p.builds,damage:num(p.damage),cd:p.cd.map(compact),gift:compact(p.gift),ping:compact(p.ping)})),
   sites:g.sites.map(s=>row(s,SITE_KEYS)),foes:g.foes.map(e=>[...row(e,FOE_KEYS),+e.mini]),
   fields:g.fields.map(a=>[...row(a,FIELD_KEYS),FIELD_NAMES.indexOf(a.kind)]),
   missiles:g.missiles.map(p=>row(p,SHOT_KEYS)),
   // Optional extension keeps the wire rows compatible with earlier hosts.
   travel:g.foes.map(e=>[compact(e.d),compact(e.flank)]),
   frost:g.foes.map(e=>e.frostMask||0).join(''),
   shotLevels:g.missiles.map(p=>p.l||0).join('')
 };
}
// Decoder builds a view from the protocol's own fields. Never attach arbitrary
// peer data to a Battle or copy unvalidated strings into a player-facing menu.
const FRAME_NUMBERS='stage seed wave time tick prep hp kills damage built battleTime lifeHit pointer'.split(' ');
const EVENTS=new Set(('build focus ping gift upgrade sell start blizzard shower boss gold heart wake thorn poof rally shell dash heal aura web stomp leak end round hero cleanse arc needles spear bite fire skid thread clear tunnel hatch camp spirit frost splash rind vine haze root seeds acid berry mine lucky meteor snack petals lightning popcap dry return steam lens gust time drops relay echo stars yarn post hitfx depart arrive deck danger guard bell sweep talent prime crossing fork gadget ford').split(' '));
const frameValue=n=>Number.isFinite(n)&&Math.abs(n)<=4294967296;
const countValue=n=>Number.isSafeInteger(n)&&n>=0;
const rowsOK=(list,max,length)=>Array.isArray(list)&&list.length<=max&&list.every(a=>Array.isArray(a)&&a.length===length&&a.every(frameValue));
function validFrame(frame){
 return frame?.v===PROTOCOL&&countValue(frame.seq)&&countValue(frame.round)&&
   [frame.votes,frame.online].every(a=>Array.isArray(a)&&a.length===2&&a.every(x=>typeof x==='boolean'))&&
   Array.isArray(frame.ack)&&frame.ack.length===2&&frame.ack.every(countValue)&&
   Array.isArray(frame.events)&&frame.events.length<=512&&frame.events.every(e=>{
     if(!e||!EVENTS.has(e.kind)||!frameValue(e.x)||!frameValue(e.y))return false;
     if(e.kind==='ford'&&!validFordEvent(e))return false;
     if(e.r!=null&&(!frameValue(e.r)||e.r<0||e.r>1900))return false;
     if((e.kind==='prime'||e.kind==='crossing')&&(!Number.isInteger(e.k)||!CROSSINGS[e.k]))return false;
     if(e.kind==='gadget'&&(!Number.isInteger(e.k)||e.k<INVENTION_START||!TOWERS[e.k]||![0,1,2].includes(e.l)||!frameValue(e.tx)||!frameValue(e.ty)||!frameValue(e.r)))return false;
     if(e.kind==='talent'&&(!countValue(e.id)||!Number.isInteger(e.skin)||!CAST[e.skin]?.special||!frameValue(e.tx)||!frameValue(e.ty)))return false;
     if((e.kind==='arc'||e.kind==='fork')&&!rowsOK(e.points,8,2))return false;
     if(e.kind==='tunnel'&&(!frameValue(e.tx)||!frameValue(e.ty)))return false;
     if(e.kind==='crossing'&&(![120,154].includes(e.r)||typeof e.strong!=='boolean'))return false;
     return Object.keys(e).every(k=>k==='kind'||(k==='points'?rowsOK(e.points,8,2):typeof e[k]==='boolean'||frameValue(e[k])));
   });
}
function unpackFrame(v,old){
 if(v?.ford)return fordUnpack(v,old);
 const invalid=()=>{throw Error('房间数据不匹配')};
 if(!v||typeof v.split!=='boolean'||!FRAME_NUMBERS.every(k=>frameValue(v[k]))||!Number.isInteger(v.stage)||!STAGES[v.stage]||
   !Number.isInteger(v.seed)||!countValue(v.wave)||v.wave>routeMap(v.stage,!!v.trip).waves||v.hp<0||v.hp>MAXHP||
   !['ready','wave','win','loss'].includes(v.play)||!Array.isArray(v.players)||v.players.length!==2||
   !rowsOK(v.sites,320,SITE_KEYS.length)||!rowsOK(v.foes,640,FOE_KEYS.length+1)||
   !rowsOK(v.fields,1024,FIELD_KEYS.length+1)||!rowsOK(v.missiles,2048,SHOT_KEYS.length))invalid();
 const g=Object.assign(Object.create(Battle.prototype),{play:v.play,m:routeMap(v.stage,!!v.trip),cart:null,duo:true,mode:1,hero:0,endless:false});
 for(const k of FRAME_NUMBERS)g[k]=v[k];
 g.players=v.players.map(p=>{
   if(!p||!Number.isInteger(p.look)||!HERO[p.look]||!Number.isInteger(p.keeper)||!HERO[p.keeper]||!countValue(p.focusId)||!countValue(p.gold)||!countValue(p.builds)||
      !frameValue(p.damage)||!frameValue(p.gift)||!frameValue(p.ping)||!Array.isArray(p.cd)||p.cd.length!==2||!p.cd.every(frameValue))invalid();
   const {look,focusId,gold,builds,damage,cd,gift,ping}=p;return {look,keeper:p.keeper,focusId,gold,builds,damage,cd:cd.slice(),gift,ping};
 });
 const same=old?.m===g.m&&old.seed===g.seed;
 g.visitors=same?old.visitors:roomVisitors(g.stage,g.seed,!!v.trip);
 g.hands=[deckFor(g.stage,g.seed,0),deckFor(g.stage,g.seed,1)];
 g.goal=g.m.goal;g.land=same?old.land:makeLand(g.m,g.seed,true);
 g.zone=v.split?(same&&old.zone||splitLand(g.m,g.land)):null;
 if(v.trip){
   const {cart,drivers}=v.trip;
   if(!rowsOK([cart],1,CART_KEYS.length+4)||!rowsOK(drivers,2,DRIVE_KEYS.length)||drivers.length!==2)invalid();
   const a=fromRow(cart,CART_KEYS);
   g.cart=a;
   if(!countValue(a.stop)||a.stop>4||a.d<0||a.d>g.way.track.length+.01||
      !countValue(a.fuel)||![0,1].includes(a.shield)||
      !countValue(a.sweeps)||a.ward<0||a.ward>GUARD_CD||!cart.slice(-4).every(k=>k===0||k===1))invalid();
   a.needs=same?old.cart.needs:milestones(g.stage,true,g.seed);
   if(a.fuel>a.needs[4]||a.fuel<a.needs[a.stop])invalid();
   a.rolling=!!cart.at(-4);a.moving=!!cart.at(-3);a.halt=!!cart.at(-2);a.guard=!!cart.at(-1);
   g.goal=g.way.track.at(a.d);
   for(const [i,p] of g.players.entries()){
     const d=fromRow(drivers[i],DRIVE_KEYS);
     if(drivers[i].some(n=>n<0)||d.bell>BELL_CD)invalid();
     Object.assign(p,d);
   }
 }
 g.sites=v.sites.map(a=>{
   const s=fromRow(a,SITE_KEYS);s.object=s.k===-1;
   if(!countValue(s.id)||!countValue(s.runner)||s.dig<0||s.dig>DIG_TIME||s.rime<0||s.rime>1||s.moon<0||s.moon>2.21)invalid();
   if(s.object){
     const z=g.land.parcels[s.zone];
     if(!z||s.feature!==z.feature||s.x!==z.x||s.y!==z.y||s.max<=0)invalid();
   }else if(!TOWERS[s.k]||![0,1,2].includes(s.l)||![0,1].includes(s.owner)||!g.hands[s.owner].includes(s.k)||(g.zone&&g.zone.cells[gridKey(s.x,s.y)]!==s.owner)||s.reach<0||s.reach>1)invalid();
   return s;
 });
 g.crossings=newCrossings(g.m);restoreBanks(g,v.banks);linkBanks(g);
 if(v.travel!==undefined&&(!rowsOK(v.travel,640,2)||v.travel.length!==v.foes.length))invalid();
 if(v.frost!==undefined&&(typeof v.frost!=='string'||v.frost.length!==v.foes.length||/[^0123]/.test(v.frost)))invalid();
 g.foes=v.foes.map((a,i)=>{
   const e=fromRow(a,FOE_KEYS);e.mini=!!a[FOE_KEYS.length];e.boss=e.type===8;
   e.frostMask=Number(v.frost?.[i]||0);
   if(e.cue<0||e.cue>1.2||e.drop<0||e.drop>3.25||e.bite<0||e.bite>1.08||!PIGS[e.type]||CAST[e.skin]?.role!==e.type||!g.m.paths[e.r]||e.max<=0||e.march<0)invalid();
   const path=g.way.paths[e.r];
   if(!path)invalid();
   const [d,flank]=v.travel?.[i]??[roadDistance(path,e.x,e.y),0];
   e.d=cap(d,0,path.length);e.flank=cap(flank,-29,29);
   Object.assign(e,roadPose(path,e.d,e.flank));
   return e;
 });
 g.fields=v.fields.map(a=>{
   const f=fromRow(a,FIELD_KEYS);f.kind=FIELD_NAMES[a[FIELD_KEYS.length]];
   if(!f.kind||f.life<=0||f.radius<0||f.age<0)invalid();
   return f;
 });
 if(v.shotLevels!==undefined&&(typeof v.shotLevels!=='string'||v.shotLevels.length!==v.missiles.length||/[^012]/.test(v.shotLevels)))invalid();
 g.missiles=v.missiles.map((a,i)=>{
   const p=fromRow(a,SHOT_KEYS);p.l=Number(v.shotLevels?.[i]||0);if((p.k!==-1&&!TOWERS[p.k])||p.duration<=0)invalid();
   return p;
 });
 g.plan=same&&old.shownWave===g.shownWave?old.plan:g.wavePlan(g.shownWave);
 return g;
}
class Room{
 constructor(random=Math.random,escort=false,ford=false){
   this.ford=ford;
   this.escort=escort;
   this.random=random;this.online=[false,false];this.votes=[false,false];this.game=null;
   this.seq=0;this.events=[];this.accumulator=0;this.round=0;this.lastCmd=[0,0];this.dirty=true;
 }
 enter(who){
   this.online[who]=true;this.dirty=true;
   if(!this.game&&this.online.every(Boolean))this.createGame();
 }
 leave(who){
   this.online[who]=false;this.votes[who]=false;this.dirty=true;
 }
 createGame(){
   const stage=this.ford?0:pickMap(this.random,this.game?.stage);
   this.votes=[false,false];this.events=[];this.accumulator=0;this.round++;
   const seed=()=> (Math.floor(this.random()*0x7fffffff)+Math.imul(this.round-1,0x70126d35))>>>0;
   const emit=ev=>{
     if(ev.kind!=='fire'||this.events.length<6){
       if(this.events.length>=192)this.events.splice(0,64);
       this.events.push(ev);
     }
   };
   if(this.ford){
     const n=FORD.themes.length,theme=this.game?(this.game.theme+1+Math.floor(this.random()*(n-1)))%n:Math.floor(this.random()*n);
     const spicy=!!this.game?.spicy;
     this.game=new FordBattle(seed(),theme,emit);this.game.spicy=spicy;
   }else this.game=new Battle(stage,1,0,emit,true,seed(),this.escort,{split:this.random()>=.5});
   this.dirty=true;
 }
 command(who,c){
   // The connected seat can continue picking while the other reconnects.
   if(this.ford&&!this.online.every(Boolean)&&c?.op!=='draft')return '等同伴重新连上房间';
   if(!this.game||!this.online[who])return '同伴还没进房';
   if(!c||c.round!==this.round)return '对局已更新';
   if(!Number.isSafeInteger(c.seq)||c.seq<=this.lastCmd[who])return '操作已处理';
   this.lastCmd[who]=c.seq;this.dirty=true;
   if(c.op==='again'&&this.game.finished){
     this.votes[who]=true;
     if(this.votes.every(Boolean)&&this.online.every(Boolean))this.createGame();
     return '';
   }
   return this.game.act(who,c);
 }
 advance(seconds){
   if(!this.game||this.game.finished||seconds<=0)return;
   if(this.ford&&(!this.online.every(Boolean)||this.game.play==='pick'))return;
   this.accumulator+=seconds;
   while(this.accumulator>=STEP&&!this.game.finished){
     this.game.step();this.accumulator-=STEP;
     if(this.game.finished)this.dirty=true;
   }
 }
 frame(){
   const events=this.events.splice(0);this.dirty=false;
   return {v:PROTOCOL,seq:++this.seq,round:this.round,online:this.online.slice(),votes:this.votes.slice(),ack:this.lastCmd.slice(),
     state:this.game?viewFrame(this.game):null,events};
 }
}
