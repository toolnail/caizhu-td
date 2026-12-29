// Use the same authoritative snapshots for PeerJS, Android nearby, LAN
// and practice. Only the host needs targeting decisions and action timers.
const FORD_UNIT_FIELDS='id k owner lane x y max hp hit age march wind ice slow shield boost dir walk runup delivered'.split(' ');
const FORD_STATS='look nectar played damage healed links ping lock emote asked'.split(' ');
function fordPlayerRow(p){
 const a=row(p,FORD_STATS);
 // A fraction still regenerating must never display as a playable point.
 a[1]=Math.floor(p.nectar*100+1e-6)/100;
 return [...a,+p.ready,...p.deck];
}
function fordFrame(g){
 return {ford:true,seed:g.seed,theme:g.theme,play:g.play,wave:g.wave,prep:compact(g.prep),time:compact(g.time),
   fair:[+g.spicy,g.lights,g.duets,g.stops,g.resolved,g.invite?.owner??-1,g.invite?.lane??-1,
     compact(g.invite?.left),g.dragon?.mask??0,compact(g.dragon?.age)],
   kills:g.kills,boss:g.boss,anger:g.anger,players:g.players.map(fordPlayerRow),
   towers:g.towers.map(t=>[t.hp,compact(t.hit)]),bonds:g.bonds.map(b=>row(b,['owner','left','rally'])),
   units:g.units.map(u=>[...row(u,FORD_UNIT_FIELDS),compact(u.marks[0]),compact(u.marks[1]),+!!u.mini])};
}
function fordUnpack(v,old){
 const invalid=()=>{throw Error('双桥合战数据异常')};
 if(v.ford!==true||!countValue(v.seed)||v.seed>0xffffffff||!countValue(v.theme)||!FORD.themes[v.theme]||
    !['pick','ready','wave','loss','win'].includes(v.play)||!countValue(v.wave)||v.wave>FORD.waves||
    !countValue(v.boss)||!countValue(v.kills)||![0,1].includes(v.anger)||!frameValue(v.time)||v.time<0||
    !frameValue(v.prep)||v.prep<0||v.prep>FORD.ready||!rowsOK(v.players,2,FORD_STATS.length+9)||v.players.length!==2||
    !rowsOK(v.towers,5,2)||v.towers.length!==5||!rowsOK(v.bonds,2,3)||v.bonds.length!==2||
    !rowsOK(v.units,160,FORD_UNIT_FIELDS.length+3))invalid();
 const g=Object.create(FordBattle.prototype);
 for(const key of ['seed','theme','play','wave','prep','time','kills','boss','anger','ford'])g[key]=v[key];
 g.duo=true;
 if(!rowsOK([v.fair],1,10))invalid();
 const [spicy,lights,duets,stops,resolved,owner,lane,left,mask,age]=v.fair;
 if(![0,1].includes(spicy)||![lights,duets,stops,resolved].every(countValue)||lights>LANTERN.need||
     stops>resolved||resolved>(spicy?LANTERN.spicy:LANTERN.regular).length||
     (owner===-1?lane!==-1||left!==0:![0,1].includes(owner)||![0,1].includes(lane)||left<0||left>LANTERN.reply||lights!==LANTERN.need)||
     ![0,1,2,3].includes(mask)||age<0||age>LANTERN.flight+.20||(!mask&&age!==0)||(mask&&(!duets||owner!==-1)))invalid();
 Object.assign(g,{spicy:!!spicy,lights,duets,stops,resolved,invite:owner===-1?null:{owner,lane,left},dragon:mask?{mask,age}:null});
 const prev=old?.ford&&old.seed===g.seed&&old.theme===g.theme?old:new FordBattle(g.seed,g.theme);
 g.schedule=prev.schedule;
 g.players=v.players.map(a=>{
   const p=fromRow(a,FORD_STATS);p.deck=a.slice(-8);p.ready=!!a.at(-9);
   if(![0,1].includes(a.at(-9))||!validFordDeck(p.deck)||!Number.isInteger(p.look)||!HERO[p.look]||
     p.nectar<0||p.nectar>10||p.lock<0||p.ping<0||p.emote<0||p.emote>2.4||p.asked<0||p.asked>1.1||![p.played,p.damage,p.healed,p.links].every(countValue))invalid();
   return p;
 });
 g.towers=v.towers.map(([hp,hit],i)=>{
   if(!countValue(hp)||hp>prev.towers[i].max||hit<0||hit>.2)invalid();
   return {...prev.towers[i],hp,hit};
 });
 g.bonds=v.bonds.map(([owner,left,rally])=>{
   if(![-1,0,1].includes(owner)||left<0||left>FORD.link||rally<0||rally>4.5)invalid();
   return {owner,left,rally};
 });
 const ids=new Set();
 g.units=v.units.map(a=>{
   const u=fromRow(a,FORD_UNIT_FIELDS);
   const pig=u.owner===2,spec=pig?FORD_PIGS[u.k]:FORD_CARDS[u.k];
   if(![0,1,2].includes(u.owner)||!countValue(u.id)||ids.has(u.id)||!Number.isInteger(u.k)||!spec||spec.spell||
      ![0,1].includes(u.lane)||!countValue(u.hp)||u.hp>u.max||u.max<1||u.max>10000||
      !a.slice(-3,-1).every(x=>x>=0&&x<=2.6)||u.runup<0||u.runup>150||![0,1].includes(u.delivered)||
      u.x<0||u.x>W||u.y<0||u.y>H||![-1,1].includes(u.dir)||![0,1].includes(a.at(-1))||
      ![0,1].includes(u.walk)||u.shield<0||u.shield>70)invalid();
   ids.add(u.id);u.marks=a.slice(-3,-1);u.king=pig&&u.k===8;u.post=!!spec.post;u.mini=!!a.at(-1);
   return u;
 });
 return g;
}
function validFordEvent(e){
 return countValue(e.k)&&e.k<=FORD_FX.rush&&e.x>=0&&e.x<=W&&e.y>=0&&e.y<=H&&
   (e.owner==null||[-1,0,1,2].includes(e.owner))&&
   (![FORD_FX.shot,FORD_FX.arc].includes(e.k)||(frameValue(e.tx)&&frameValue(e.ty)&&Number.isInteger(e.kid)&&e.kid>=-1&&e.kid<Math.max(FORD_PIGS.length,FORD_CARDS.length)))&&
   (![FORD_FX.flag,FORD_FX.invite].includes(e.k)||[0,1].includes(e.lane)&&[0,1].includes(e.owner))&&
   (![FORD_FX.block,FORD_FX.crash].includes(e.k)||[0,1].includes(e.lane))&&
   (e.k!==FORD_FX.react||[0,1].includes(e.owner)&&Number.isInteger(e.style)&&!!LANTERN.calls[e.style])&&
   (![FORD_FX.gust,FORD_FX.photo,FORD_FX.gift,FORD_FX.rush].includes(e.k)||[0,1].includes(e.owner))&&
   (e.k!==FORD_FX.dragon||[1,2,3].includes(e.style));
}
