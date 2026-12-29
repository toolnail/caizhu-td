// Use the same authoritative snapshots for PeerJS, Android nearby, LAN
// and practice. Only the host needs targeting decisions and action timers.
const FORD_UNIT_FIELDS='id k owner lane x y max hp hit age march wind ice slow shield boost dir walk runup delivered path ram air'.split(' ');
const FORD_STATS='look nectar played damage healed links ping lock emote asked load shots siege'.split(' ');
function fordPlayerRow(p){
 const a=row(p,FORD_STATS);
 // A fraction still regenerating must never display as a playable point.
 a[1]=Math.floor(p.nectar*100+1e-6)/100;
 // A partial draft is a prefix followed only by empty (-1) slots.
 return [...a,+p.ready,...p.deck,...Array(FORD.deck-p.deck.length).fill(-1)];
}
function fordFrame(g){
 return {ford:true,seed:g.seed,theme:g.theme,play:g.play,wave:g.wave,prep:compact(g.prep),time:compact(g.time),
   fair:[+g.spicy,g.lights,g.duets,g.stops,g.resolved,g.invite?.owner??-1,g.invite?.lane??-1,
     compact(g.invite?.left),g.dragon?.mask??0,compact(g.dragon?.age)],
   pin:g.pin?[g.pin.k,g.pin.owner,+g.pin.ack,compact(g.pin.left)]:[],
   siege:[g.keep.hp,compact(g.keep.hit),g.salvos,g.rams,g.interrupts,compact(g.frost)],
   isle:row(g.isle,['side','meter','lead','left','cool','uses','active','has']),
   sling:[g.isle.aim,g.isle.openLane,compact(g.isle.openLeft),g.isle.flight?.lane??-1,
          g.isle.flight?.payload??-1,compact(g.isle.flight?.age),g.isle.raid,compact(g.isle.warn)],
   growth:g.players.map(p=>[p.stars,...p.ranks]),
   volley:g.volley?row(g.volley,['x','y','left']):[],
   mark:g.mark?row(g.mark,['x','y','owner','left']):[],
   shells:g.shells.map(s=>[s.x,s.y,s.owner,compact(s.left),+s.pair,s.wall]),
   kills:g.kills,boss:g.boss,anger:g.anger,players:g.players.map(fordPlayerRow),
   towers:g.towers.map(t=>[t.hp,compact(t.hit)]),bonds:g.bonds.map(b=>row(b,['owner','left','rally'])),
   units:g.units.map(u=>[...row(u,FORD_UNIT_FIELDS),compact(u.marks[0]),compact(u.marks[1]),+!!u.mini])};
}
function fordUnpack(v,old){
 const invalid=()=>{throw Error('双桥攻城数据异常')};
 if(v.ford!==true||!countValue(v.seed)||v.seed>0xffffffff||!countValue(v.theme)||!FORD.themes[v.theme]||
    !['pick','ready','wave','loss','win'].includes(v.play)||!countValue(v.wave)||v.wave>FORD.waves||
    !countValue(v.boss)||!countValue(v.kills)||![0,1].includes(v.anger)||!frameValue(v.time)||v.time<0||
    !frameValue(v.prep)||v.prep<0||v.prep>FORD.ready||!rowsOK(v.players,2,FORD_STATS.length+1+FORD.deck)||v.players.length!==2||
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
 if(!rowsOK([v.pin],1,v.pin?.length?4:0)||!rowsOK([v.siege],1,6)||!rowsOK([v.isle],1,8)||!rowsOK(v.shells,2,6)||
    !rowsOK([v.volley],1,v.volley?.length?3:0)||!rowsOK([v.mark],1,v.mark?.length?4:0))invalid();
 const [hp,hit,salvos,rams,interrupts,frost]=v.siege;
 if(![hp,salvos,rams,interrupts].every(countValue)||hp>SIEGE.hp||hit<0||hit>.2||rams>2||frost<0||frost>5)invalid();
 const [side,meter,lead,remain,cool,uses,active,has]=v.isle;
 if(![-1,0,2].includes(side)||Math.abs(meter)>1||![-1,0,1].includes(lead)||
    remain<0||remain>PULL.window||cool<0||cool>PULL.cool||!countValue(uses)||active<0||active>7||
    ![0,1,2,3].includes(has)||(lead===-1?remain!==0:side!==0||cool>0))invalid();
 if(!rowsOK([v.sling],1,8)||!rowsOK(v.growth,2,1+FORD_CARDS.length)||v.growth.length!==2)invalid();
 const [aim,openLane,openLeft,path,payload,flightAge,raid,warn]=v.sling;
 if(side===2?![0,1].includes(raid)||warn<0||warn>SLING.reload:raid!==-1||warn!==0)invalid();
 if((lead===-1?aim!==-1:![0,1].includes(aim))||openLeft<0||openLeft>SLING.open||
    (openLane===-1?openLeft!==0:![0,1].includes(openLane)||!uses||!cool)||
    (path===-1?payload!==-1||flightAge!==0:
      ![0,1].includes(path)||![0,1,2].includes(payload)||openLane!==-1||
      flightAge<0||flightAge>3*SLING.hop||
      payload!==2&&(!uses||!cool||Math.abs(cool+flightAge-PULL.cool)>.02)))invalid();
 const flight=path===-1?null:{lane:path,payload,age:flightAge};
 g.isle={side,meter,lead,left:remain,cool,uses,active,has,aim,openLane,openLeft,flight,raid,warn};
 g.keep={...prev.keep,hp,hit};Object.assign(g,{salvos,rams,interrupts,frost});
 const point=(a,max,i)=>a[0]>=15&&a[0]<=1425&&a[1]>=97&&a[1]<=620&&a[i]>=0&&a[i]<=max;
 if(v.volley.length&&!point(v.volley,SIEGE.charge,2)||
    v.mark.length&&(!point(v.mark,SIEGE.reply,3)||![0,1].includes(v.mark[2])))invalid();
 g.volley=v.volley.length?fromRow(v.volley,['x','y','left']):null;
 g.mark=v.mark.length?fromRow(v.mark,['x','y','owner','left']):null;
 g.shells=v.shells.map(a=>{
   const [x,y,owner,left,pair,wall]=a;
   if(!point(a,SIEGE.flight,3)||![0,1].includes(owner)||![0,1].includes(pair)||![0,3,4,5].includes(wall))invalid();
   return {x,y,owner,left,pair:!!pair,wall};
 });
 g.players=v.players.map((a,i)=>{
   const p=fromRow(a,FORD_STATS),cards=a.slice(-FORD.deck),blank=cards.indexOf(-1);
   p.ready=!!a[FORD_STATS.length];p.offer=prev.players[i].offer;
   p.deck=blank<0?cards:cards.slice(0,blank);
   if(blank>=0&&cards.slice(blank).some(k=>k!==-1))invalid();
   if(![0,1].includes(a[FORD_STATS.length])||!validFordDraft(p.deck,p.offer)||
     (p.ready&&p.deck.length!==FORD.deck)||(!p.ready&&g.play!=='pick')||
     (prev.play!=='pick'&&(g.play==='pick'||p.deck.some(k=>!prev.players[i].deck.includes(k))))||
     !Number.isInteger(p.look)||!HERO[p.look]||
     p.nectar<0||p.nectar>10||p.lock<0||p.ping<0||p.emote<0||p.emote>2.4||p.asked<0||p.asked>1.1||p.load<0||p.load>SIEGE.load||p.siege>p.damage||
     ![p.played,p.damage,p.healed,p.links,p.shots,p.siege].every(countValue))invalid();
   p.stars=v.growth[i][0];p.ranks=v.growth[i].slice(1);
   if(!countValue(p.stars)||p.ranks.some((rank,k)=>![1,2,3].includes(rank)||
       rank!==1&&(g.play==='pick'||!p.deck.includes(k))))invalid();
   const spent=p.ranks.reduce((s,r)=>s+GROW.cost.slice(1,r).reduce((a,b)=>a+b,0),0);
   if(spent+p.stars!==GROW.start+Math.floor(g.kills/GROW.step)+uses+Number(p.links>0))invalid();
   return p;
 });
 if(g.play==='pick'&&g.players.every(p=>p.ready))invalid();
 g.towers=v.towers.map(([hp,hit],i)=>{
   if(!countValue(hp)||hp>prev.towers[i].max||hit<0||hit>.2)invalid();
   return {...prev.towers[i],hp,hit};
 });
 g.bonds=v.bonds.map(([owner,left,rally])=>{
   if(![-1,0,1].includes(owner)||left<0||left>FORD.link||rally<0||rally>4.5)invalid();
   return {owner,left,rally};
 });
 if(g.players[0].siege+g.players[1].siege!==SIEGE.hp-hp||
    g.play==='win'&&(hp||!g.hp)||g.play==='loss'&&g.hp)invalid();
 const ids=new Set();
 g.units=v.units.map(a=>{
   const u=fromRow(a,FORD_UNIT_FIELDS);
   const pig=u.owner===2,spec=pig?FORD_PIGS[u.k]:FORD_CARDS[u.k];
   if(![0,1,2].includes(u.owner)||!countValue(u.id)||ids.has(u.id)||!Number.isInteger(u.k)||!spec||spec.spell||
      ![0,1].includes(u.lane)||!countValue(u.hp)||u.hp>u.max||u.max<1||u.max>10000||
      !a.slice(-3,-1).every(x=>x>=0&&x<=2.6)||u.runup<0||u.runup>150||![0,1].includes(u.delivered)||
      ![0,1].includes(u.air)||u.air&&(pig||u.ram||u.path||!spec.speed)||
      ![0,1,2,3].includes(u.path)||![0,1].includes(u.ram)||u.ram&&(pig||u.k!==16||u.path)||
      u.x<0||u.x>W||u.y<0||u.y>H||![-1,1].includes(u.dir)||![0,1].includes(a.at(-1))||
      ![0,1].includes(u.walk)||u.shield<0||u.shield>70)invalid();
   ids.add(u.id);u.marks=a.slice(-3,-1);u.king=pig&&u.k===8;u.post=!!spec.post;u.mini=!!a.at(-1);
   return u;
 });
 g.pin=null;
 if(v.pin.length){
   const [k,caller,ack,duration]=v.pin;
   if(!countValue(k)||!SIEGE_CALLS[k]||!siegeTarget(g,k)||![0,1].includes(caller)||
      ![0,1].includes(ack)||duration<0||duration>5.5)invalid();
   g.pin={k,owner:caller,ack:!!ack,left:duration};
 }
 return g;
}
function validFordEvent(e){
 return countValue(e.k)&&e.k<=FORD_FX.raid&&e.x>=0&&e.x<=W&&e.y>=0&&e.y<=H&&
   (e.owner==null||[-1,0,1,2].includes(e.owner))&&
   (![FORD_FX.shot,FORD_FX.arc].includes(e.k)||(frameValue(e.tx)&&frameValue(e.ty)&&Number.isInteger(e.kid)&&e.kid>=-1&&e.kid<Math.max(FORD_PIGS.length,FORD_CARDS.length)))&&
   (![FORD_FX.flag,FORD_FX.invite].includes(e.k)||[0,1].includes(e.lane)&&[0,1].includes(e.owner))&&
   (![FORD_FX.block,FORD_FX.crash].includes(e.k)||[0,1].includes(e.lane))&&
   (e.k!==FORD_FX.react||[0,1].includes(e.owner)&&Number.isInteger(e.style)&&!!LANTERN.calls[e.style])&&
   (![FORD_FX.gust,FORD_FX.photo,FORD_FX.gift,FORD_FX.rush].includes(e.k)||[0,1].includes(e.owner))&&
   (![FORD_FX.blast,FORD_FX.launch].includes(e.k)||[0,1].includes(e.style)&&[0,1].includes(e.owner))&&
   (![FORD_FX.ram,FORD_FX.blast].includes(e.k)||countValue(e.value))&&
   (e.k!==FORD_FX.island||[0,2].includes(e.owner))&&(e.k!==FORD_FX.pull||[0,1].includes(e.owner)&&[0,1].includes(e.lane))&&
   (e.k!==FORD_FX.call||countValue(e.style)&&!!SIEGE_CALLS[e.style]&&[0,1].includes(e.owner)&&typeof e.ack==='boolean')&&
   (e.k!==FORD_FX.device||countValue(e.style)&&!!ISLANDS[e.style]&&[0,1].includes(e.lane)&&[0,1].includes(e.value))&&
   (e.k!==FORD_FX.raid||[0,1].includes(e.lane))&&
   (e.k!==FORD_FX.bounce||[0,1].includes(e.lane)&&[0,1,2].includes(e.style)&&[1,2,3].includes(e.value))&&
   (![FORD_FX.rank,FORD_FX.spark].includes(e.k)||[0,1].includes(e.owner)&&[2,3].includes(e.style))&&
   (e.k!==FORD_FX.rank||countValue(e.kid)&&!!FORD_CARDS[e.kid])&&
   (e.k!==FORD_FX.dragon||[1,2,3].includes(e.style));
}
