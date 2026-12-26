// Use the same authoritative snapshots for PeerJS, Android nearby, LAN
// and practice. Only the host needs targeting decisions and action timers.
const FORD_UNIT_FIELDS='id k owner lane x y max hp hit age march wind ice slow shield boost dir walk'.split(' ');
const FORD_STATS='look nectar played damage healed links ping lock'.split(' ');
function fordPlayerRow(p){
 const a=row(p,FORD_STATS);
 // A fraction still regenerating must never display as a playable point.
 a[1]=Math.floor(p.nectar*100+1e-6)/100;
 return [...a,+p.ready,...p.deck];
}
function fordFrame(g){
 return {ford:true,seed:g.seed,theme:g.theme,play:g.play,wave:g.wave,prep:compact(g.prep),time:compact(g.time),
   kills:g.kills,boss:g.boss,anger:g.anger,players:g.players.map(fordPlayerRow),
   towers:g.towers.map(t=>[t.hp,compact(t.hit)]),bonds:g.bonds.map(b=>row(b,['owner','left','rally'])),
   units:g.units.map(u=>[...row(u,FORD_UNIT_FIELDS),+!!u.mini])};
}
function fordUnpack(v,old){
 const invalid=()=>{throw Error('双桥合战数据异常')};
 if(v.ford!==true||!countValue(v.seed)||v.seed>0xffffffff||!countValue(v.theme)||!FORD.themes[v.theme]||
    !['pick','ready','wave','loss','win'].includes(v.play)||!countValue(v.wave)||v.wave>FORD.waves||
    !countValue(v.boss)||!countValue(v.kills)||![0,1].includes(v.anger)||!frameValue(v.time)||v.time<0||
    !frameValue(v.prep)||v.prep<0||v.prep>FORD.ready||!rowsOK(v.players,2,FORD_STATS.length+9)||v.players.length!==2||
    !rowsOK(v.towers,5,2)||v.towers.length!==5||!rowsOK(v.bonds,2,3)||v.bonds.length!==2||
    !rowsOK(v.units,160,FORD_UNIT_FIELDS.length+1))invalid();
 const g=Object.create(FordBattle.prototype);
 for(const key of ['seed','theme','play','wave','prep','time','kills','boss','anger','ford'])g[key]=v[key];
 g.duo=true;
 const prev=old?.ford&&old.seed===g.seed&&old.theme===g.theme?old:new FordBattle(g.seed,g.theme);
 g.schedule=prev.schedule;
 g.players=v.players.map(a=>{
   const p=fromRow(a,FORD_STATS);p.deck=a.slice(-8);p.ready=!!a.at(-9);
   if(![0,1].includes(a.at(-9))||!validFordDeck(p.deck)||!Number.isInteger(p.look)||!HERO[p.look]||
     p.nectar<0||p.nectar>10||p.lock<0||p.ping<0||![p.played,p.damage,p.healed,p.links].every(countValue))invalid();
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
      u.x<0||u.x>W||u.y<0||u.y>H||![-1,1].includes(u.dir)||![0,1].includes(a.at(-1))||
      ![0,1].includes(u.walk)||u.shield<0||u.shield>70)invalid();
   ids.add(u.id);u.king=pig&&u.k===8;u.post=!!spec.post;u.mini=!!a.at(-1);
   return u;
 });
 return g;
}
function validFordEvent(e){
 return countValue(e.k)&&e.k<=FORD_FX.boom&&e.x>=0&&e.x<=W&&e.y>=0&&e.y<=H&&
   (e.owner==null||[-1,0,1,2].includes(e.owner))&&
   (![FORD_FX.shot,FORD_FX.arc].includes(e.k)||(frameValue(e.tx)&&frameValue(e.ty)&&Number.isInteger(e.kid)&&e.kid>=-1&&e.kid<FORD_PIGS.length))&&
   (e.k!==FORD_FX.flag||[0,1].includes(e.lane)&&[0,1].includes(e.owner));
}
