// A self-contained demonstration runs the real combat rules. It owns its own
// clock, budget, status effects and projectiles. None of it goes to the room.
let trial=null;
const SHOWCASE=[
 [11,2,0],[1,1,0,0],[2,2,14],[0,0,0,0,0,0],[12,0,12,13],[0,0],
 [11,0,4,0],[0,0,0,0,0],[0,1,0,1],[0,2,0,0,2],[2,0,1,0],[2,2,2,7],
 [10,10,0],[15,5,6],[1,0,2,0],[0,0,0],[11,0],[2,2,0],
 [2,2,0],[0,0,2,0,0],[11,8],[11,2,4],[12,12,0],[2,0,4],
 [10,1,13,1],[0,0,0,0,0],[11,0,2],[2,0,2,0],[2,7,0],[2,0,0,0],
 [11,0,0],[9,9,2],[0,1,0,1],[2,0,1],[0,1,0,1],[11,2,0],
 [2,7,0,10],[15,24,3,16],[19,12,2,0],[0,0,2,0],[18,0,3,1,2],[2,11,12],
 [0,2,0,0],[2,1,3,1,6],[26,18,24,0,2],[2,1,0,1],[2,14,11,0],[0,2,0,0,0,0],
 ...INVENTIONS.map(row=>row.at(-1))
];
function trialBattle(k,level,listen=null){
 const q=TOWERS[k],id=q.id,fx=[];
 const g=new Battle(0,1,0,e=>{
   listen?.(e);
   if(!['fire','poof','boss','end','start','leak'].includes(e.kind))
     fx.push({...e,age:0,duration:PAINT_TIMES[e.kind]||(['gold','heart'].includes(e.kind)?1.4:.57)});
   else if(e.kind==='poof')fx.push({...e,age:0,duration:.43});
 });
 // Extend the lane into the wings. Keep the initial group in the same
 // part of the range circle regardless of the display aspect ratio.
 const lead=270;
 const path=makeRoute(id==='bamboo'?[[-40-lead,207],[453,207],[470,121],[1060,121]]:
   [[-50-lead,202],[150,202],[270,216],[525,216],[653,177],[1060,177]],47);
 g.towerDemo=true;
 g.hero=-1;g.m={...STAGES[0],paths:[path],hp:1};g.goal=path.end;g.heroCool=1000;
 g.hp=8;g.wave=5+level*2;g.play='wave';
 const types=SHOWCASE[k],first=gapForTrial(id);
 g.plan={events:[{route:0,type:types[0],time:2.2},{route:0,type:0,time:3.35},{type:0,route:0,time:1000}],time:1001};
 g.sites=[];g.players[0].gold=0;
 const add=(k,x,y,l=0)=>{
   const s=newSite(++g.serial,x,y,k,0);s.l=l;g.sites.push(s);return s;
 };
 const t=id==='bamboo'?add(k,563,207,level):add(k,375,Math.max(77,230-q.range[level]),level);
 if(id==='sun')t.timer=7.55;
 if(id==='tea')t.timer=6;
 if(id==='strawberry')t.timer=6.35;
 if(id==='potato')t.stock=4;
 if(id==='peach'){t.energy=27-5*level;add(TYPES.pea,464,79)}
 if(id==='clover')t.shots=3;
 if(id==='fan'||id==='clock')t.shots=2;
 if(id==='lucky'||id==='palette'||id==='bubble')add(TYPES.water,469,91);
 if(id==='coil')add(TYPES.water,253,250);
 if(id==='ufo')add(TYPES.rocket,263,76);
 if(id==='genie')t.energy=3;
 if(id==='forge')t.stock=2;
 if(id==='glove'||id==='water')t.shots=id==='glove'?2:3;
 if(id==='lantern')add(TYPES.aloe,254,78);
 if(id==='clock')add(TYPES.tomato,474,79);
 if(['osmanthus','aloe','berry','willow'].includes(id)){
   const friend=add(TYPES.pea,id==='willow'?486:467,79,1);
   if(id==='aloe'){friend.web=3.2;t.timer=2.1-level*.5}
 }
 if(id==='canola'){
   add(TYPES.cactus,251,103);add(TYPES.pea,531,80);add(TYPES.mint,454,81);
 }
 g.updateAura();
 const base=[340,325,300][level],looks=[0,28,0,36,32,0];
 let basic=0;
 for(const [i,type] of types.entries()){
   const skin=type===0&&types.length>=4?looks[basic++]:type;
   const target=g.spawn(type,0,lead+base+first.start-i*first.gap,1,false,g.wave,skin);
   if(type===12)target.pulse=.76;
   if(id==='lemon'||id==='pineapple'||id==='kettle'||id==='ufo')target.shield=.33*target.max;
   if(type===15)target.hide=2.2;
   if(id==='stamp'){target.hp*=3;target.max*=3;target.pace*=1.35}
   if(id==='onion'&&type===5)target.dash=1.2;
   if(id==='flytrap'&&i===0){target.hp=target.max*.13;target.shield=target.max*.36}
   if(id==='dandelion'||id==='clover'||id==='peach')target.hp=Math.max(7,q.dmg[level]*.55);
   if(id==='banana')target.pace*=.78;
   if(id==='cotton'||id==='garlic')target.pace*=.65;
   if(['gourd','rose'].includes(id)&&i===0)target.pulse=.28;
 }
 return {g,t,k,level,fx,clock:0,dt:0,canvas:$('trialBoard')};
}
function gapForTrial(id){
 if(id==='bamboo')return {start:104,gap:68};
 if(id==='fan')return {start:59,gap:113};
 if(id==='apple')return {start:16,gap:120};
 if(id==='corn')return {start:0,gap:73};
 if(id==='pineapple')return {start:18,gap:49};
 if(id==='rose'||id==='gourd')return {start:-84,gap:88};
 if(id==='willow')return {start:-12,gap:80};
 return {start:0,gap:66};
}
function startTrial(k,level=0){
 const q=TOWERS[k],keep=modal==='trial';
 bookTab=0;bookItem=k;bookPage=q.group;
 const tiers=badgeNames.map((s,i)=>btn('trialLevel:'+i,s,i===level?'on':'')).join('');
 const use=game&&!game.finished&&(!game.duo||game.hands[me].includes(k))?btn('usePlant:'+k,ico('sprout',24)+'选用'+q.name,'btn primary'):'';
 const pos='<span class="badge">'+(k+1)+' / '+TOWERS.length+'</span>';
 dialog('trial','技能演示','sprout',`<div class="trial-body">
 <aside class="trial-card">
   <div class="flower-print" style="--tint:${q.color}">${Art.tag('p'+k,'',q.name)}</div>
   <h3>${q.name}　<span class="tag">${q.tag}</span></h3>
   <p>${q.tip}</p>
   <div class="growth">${ico('up',22)} ${q.growth}</div>
 </aside>
 <div class="trial-info">
   <div class="trial-row"><div class="tabs">${tiers}</div><span class="grow"></span>${btn('trialLevel:'+level,ico('refresh',22)+'重播','plain')}</div>
   <canvas id="trialBoard" width="1488" height="554" aria-label="${q.name}技能演示"></canvas>
   <div class="book-stats"><span>${level?'升级':'建造'}<b>${coin(q.cost[level])}</b></span><span>基础攻击<b>${q.dmg[level]}</b></span><span>射程<b>${q.range[level]}</b></span><span>攻击间隔<b>${q.rate[level].toFixed(2)} 秒</b></span></div>
   <p class="trial-tip">${ico('sprout',25)} <span>${q.tactic}</span></p>
 </div></div>
 <div class="row menu-foot">${circle('trialNext:-1','prev','上一座',23)}<b>${CATEGORIES[q.group]}</b>${circle('trialNext:1','next','下一座',23)}
 <span class="note">演示使用预设队伍和蓄力，不消耗金币。</span><i class="grow"></i>
 ${btn('back',ico('book',23)+'返回图鉴','btn')}${use}</div>`,'trial',pos+(game?.duo?'<span class="tag level3">联机战斗仍在继续</span>':''));
 if(keep)$('veil').querySelector('.panel').style.animation='none';
 trial=trialBattle(k,level,demoCue);runTrial(0);
}
function runTrial(dt){
 if(!trial?.canvas?.isConnected){trial=null;return}
 if(!game||!game.duo)visual+=dt;
 if(trial.star&&trial.clock>4.65)trial=visitorTrial(trial.skin,demoCue);
 if(!trial.star&&(trial.clock>8.4||trial.clock>5.85&&!trial.g.foes.length))trial=trialBattle(trial.k,trial.level,demoCue);
 const d=trial;d.dt+=dt;d.clock+=dt;
 while(d.dt>=STEP){if(d.star)visitorStep(d);else d.g.step();d.dt-=STEP}
 if(d.star)setText('moveStatus',d.g.usedMove?'已触发 · '+CAST[d.skin].tag:'即将出招');
 // trialBattle's event callback keeps the same queue for the whole demo.
 // Compact it in place so later hits reach the view after the first frame.
 for(let i=d.fx.length-1;i>=0;i--){
   const fx=d.fx[i];fx.age+=dt;
   if(fx.age>=fx.duration)d.fx.splice(i,1);
 }
 const {g,canvas,t}=d,c=canvas.getContext('2d'),m=g.m;
 // Widen the meadow on long phones, never the character sprites.
 const span=Math.max(640,Math.round(277*canvas.clientWidth/Math.max(1,canvas.clientHeight)));
 const offset=(span-744)/2;
 if(canvas.width!==span*2)canvas.width=span*2;
 c.setTransform(2,0,0,2,0,0);
 c.imageSmoothingQuality='low';c.lineJoin='round';c.lineCap='round';
 c.fillStyle='#d7dfa3';c.fillRect(0,0,span,277);
 for(let i=0;i<30;i++){
   const x=(187*i)%(span+14),y=(101*i)%277;
   if(i%3)tuft(c,x,y,.64,'#7670437f');else oval(c,x,y,68,12,'#738a2c19');
 }
 c.save();c.globalAlpha=.31;c.globalCompositeOperation='multiply';c.drawImage(Art.sprites.pastel0.source,0,0,span,277);c.restore();
 for(let i=0;i<1+span/83;i++)Art.paint(c,i%3?'f3':'f20',15+83*i,-26,98,1,PI);
 Art.paint(c,'f1',94,101,62);
 if(t.k!==TYPES.bamboo)Art.paint(c,'f16',span-91,m.paths[0].end.y<150?211:96,65);
 c.translate(offset,0);
 pathRoad(c,m,'#80623e',68);pathRoad(c,m,'#dfb470',64);pathRoad(c,m,'#f6dca7',57);
 for(let i=0;i<m.paths[0].length;i+=37)onRoad(c,m.paths[0],i,()=>line(c,[[-4,19],[3,20]],'#b2894f66',1.65));
 for(let i of [73,655])onRoad(c,m.paths[0],i-m.paths[0].first.x,()=>routeArrow(c,0,0,0,'#986c35b7'));
 if(!d.star||d.skin===49)ring(c,t.x,t.y,g.radius(t),'#486a37a8','#ffffb534',2);
 if(t.k===TYPES.willow||t.k===TYPES.osmanthus||t.k===TYPES.aloe){
   const a=g.sites[1];ring(c,a.x,a.y,g.radius(a),'#45698995','#b4ffdf22',2);
 }
 for(const a of g.fields)drawField(c,a);
 underPaint(c,d.fx);
 for(const s of g.sites)if(s.object)Art.paint(c,'f'+s.feature,s.x,s.y,78);else drawSite(c,s,g,t.id);
 const labels=[];for(const e of g.foes)drawFoe(c,e,g,labels);
 fitVitals(labels);
 for(const a of g.fields)fieldOver(c,a);
 for(const p of g.missiles)drawShot(c,p);
 drawFx(c,d.fx);for(const a of labels)foeLabel(c,a);
 if(!d.star&&g.players[0].gold&&t.k===TYPES.sun)inkText(c,'+'+t.earned+' 金',506,61,22,'#ffd95b',INK,4);
 if(t.k===TYPES.peach)inkText(c,'♥ '+g.hp+' / 12',572,77,22,'#ce4735','#fff7c8',5);
}

// The little practice lane has its own Battle and event queue. Only the
// initial conditions and the timing of a test hit are scripted. Visitors
// use exactly the same timers, control logic and targets as live matches.
const PARADE_ORDER=CAST_PAGES.flatMap(k=>CAST.slice(k,k+9)).map(q=>q.type);
function visitorTrial(skin,listen=null){
 const q=CAST[skin],fx=[],g=new Battle(0,1,0,e=>{
   listen?.(e);
   if(['fire','boss','end','round','leak','gold'].includes(e.kind))return;
   if(['talent','aura','rally'].includes(e.kind)&&e.skin===skin)g.usedMove=true;
   fx.push({...e,age:0,duration:e.kind==='talent'?.88:PAINT_TIMES[e.kind]||.6});
 });
 // Only put towers in a visitor's lane if they're part of the move.
 // Place the target by the casting position so a short slam really hits,
 // and give the ice dragon two visible targets for its two-wing sweep.
 const needsTower=[9,10,11,13,17,19,22,23,31,33,48,49].includes(skin);
 const y=needsTower?231:202;
 const path=makeRoute(skin===37?[[-268,202],[440,202],[440,124],[1080,124]]:[[-268,y],[360,y],[572,y],[1056,y]],39);
 g.sites=[];g.visitorDemo=true;g.hero=-1;g.m={...STAGES[0],paths:[path]};
 g.goal=path.end;g.heroCool=100;g.wave=6;g.play='wave';
 g.plan={time:20,events:[]};g.pointer=0;
 const tx=skin===11?270:skin===13?215:skin===23?388:skin===48?293:338;
 const ty=[9,17,22,31,49].includes(skin)?85:skin===23?128:100;
 const t=newSite(++g.serial,tx,ty,skin===19?TYPES.sun:skin===23?TYPES.rocket:TYPES.pea,0);
 t.cool=t.timer=30;
 if(needsTower)g.sites.push(t);
 if(skin===48){
   const partner=newSite(++g.serial,387,ty,TYPES.mint,0);
   partner.cool=partner.timer=30;g.sites.push(partner);
 }
 const spawn=(i,d)=>g.spawn(CAST[i].role,0,d+230,2,false,g.wave,i);
 const star=spawn(skin,skin===37?135:q.role===8?374:228);star.pulse=skin===37?0:1.18;
 if(skin===0||skin===1){
   spawn(0,139);spawn(0,48);spawn(0,328);
 }
 if([4,6,7,12,16,20,21,24,26,27,29,30,34,36,40,42,43,45,46,53].includes(skin)){
   const friend=spawn(skin===16?16:skin===26?18:0,skin===27||skin===12?122:327);
   friend.pace=star.pace;friend.hp*=.46;friend.pulse=30;
   if(skin===30){friend.slow=.5;friend.cold=5}
   if(skin===40||skin===20)friend.expose=friend.sauce=5;
   if([6,7,42,43].includes(skin)){
     const buddy=spawn(4,115);buddy.pace=star.pace;buddy.pulse=2.27;
   }
 }
 if(skin===50)star.mark=3;
 if(skin===51)g.sites.push({object:true,feature:16,x:339,y:102,hp:115,max:220,hit:0,flash:0});
 if(skin===35)g.field('mine',430,202,9,59,31,t);
 if([19,46,53].includes(skin))star.hp*=.64;
 return {g,t,skin,star,fx,clock:0,dt:0,prepared:false,canvas:$('trialBoard')};
}
function visitorStep(d){
 const {g,t,star:e,skin:k}=d;
 // Time a real incoming pea before the jump and a rocket wind-up before the splash.
 if(k===13&&!d.fired&&e.pulse<=.13){
   d.fired=true;t.aim=throwAngle(t,e);t.jump=.2;g.launch(t,e,18,t);
 }
 if(k===23&&!d.fired&&e.hop>0&&e.hop<=.1){
   d.fired=true;t.cool=Math.min(.16,TECHNIQUE[t.k].load);
 }
 // A hit, a chill or an ally already in need of help sets up passive moves.
 if(!d.prepared&&g.time>=1.19){
   d.prepared=true;
   if([18,45].includes(k)){e.cold=2;e.slow=.6}
   if([17,47].includes(k))e.pulse=0;
   if([14,17,24,28,29,32,47,52].includes(k))g.hit(e,e.max*.58,t,true);
   if(k===34)g.hit(e,e.max*2,t);
   if(k===0||k===1)g.usedMove=true;
   if(k===2){g.hit(e,e.max*.86,t);g.usedMove=true}
   if([3,36,39].includes(k))g.hit(e,e.max*2,t,true);
   if([8,38,44].includes(k))g.hit(e,e.max*.57,t,true);
   if(k===31)for(let j=0;j<3;j++)g.launch(t,e,17,t,j*.17);
 }
 g.step();
 // The book shows all three reinforcements in formation. In a real
 // match the fast courier immediately runs ahead of the other two.
 if(e.boss&&e.summon&&!d.formed){
   d.formed=true;
   g.foes.filter(n=>n!==e).forEach((ally,i)=>{
     g.moveTo(ally,e.d-126-i*104);ally.pace=e.pace;
   });
 }
}
function startVisitorTrial(k){
 const q=CAST[k],keep=modal==='trial',index=PARADE_ORDER.indexOf(k);
 if(index<0)return;
 bookTab=1;bookItem=k;bookPage=CAST_PAGES.findIndex(s=>k>=s&&k<s+9);
 const keeper=HERO.find(h=>h.skin===k);
 const counters=(COSTUME_COUNTER[k]||ENEMY_COUNTER[q.role]).map(i=>TOWERS[i].name);
 const pos='<span class="badge">'+(index+1)+' / '+PARADE_ORDER.length+'</span>';
 dialog('trial',q.family?'宝宝招式':'菜猪招式','bell',`<div class="trial-body visitor-demo">
 <aside class="trial-card">
   <canvas data-cast="${k}" class="live-art" width="420" height="374" aria-label="${q.name}"></canvas>
   <h3>${q.name} <span class="tag">${q.tag}</span></h3><p>${q.tip}</p>
 </aside>
 <div class="trial-info">
   <div class="trial-row"><b>${ico('target',25)}　抢蛋时 · ${q.tag}</b><i class="grow"></i>
   ${btn('visitorTrial:'+k,ico('refresh',22)+'重播','btn xs')}</div>
   <canvas id="trialBoard" width="1488" height="554" aria-label="${q.name}招式演示"></canvas>
   <div class="row watch-line"><b id="moveStatus">即将出招</b><i class="grow"></i>推荐搭配　${counters.join('、')}</div>
   <div class="keeper-note"><strong>${keeper?'守蛋时 · '+keeper.pass:'防守建议 · '+counters[0]}</strong><p>${keeper?keeper.desc:TOWERS[(COSTUME_COUNTER[k]||ENEMY_COUNTER[q.role])[0]].tactic}</p></div>
 </div></div>
 <div class="row menu-foot">${circle('trialNext:-1','prev','上一个角色',23)}<b>切换角色</b>${circle('trialNext:1','next','下一个角色',23)}
 <i class="grow"></i><span class="note">${game?.duo?'联机战斗仍在继续':'演示使用预设场景，不消耗金币'}</span>
 ${btn('back',ico('book',23)+'返回图鉴','btn')}</div>`,'trial',pos);
 if(keep)$('veil').querySelector('.panel').style.animation='none';
 trial=visitorTrial(k,demoCue);runTrial(0);
}
