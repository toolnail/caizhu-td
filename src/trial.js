// A self-contained demonstration runs the real combat rules. It owns its own
// clock, budget, status effects and projectiles. None of it goes to the room.
let trial=null;
const SHOWCASE=[
 [11,2,0],[1,1,0,0],[2,2,14],[0,0,1,0,0,0],[12,0,12,13],[0,0],
 [11,0,4,0],[0,0,0,0,0],[0,1,0,1],[0,2,0,0,2],[2,0,1,0],[2,2,2,7],
 [10,10,0],[15,5,6],[1,0,2,0],[0,0,0],[11,0],[2,2,0],
 [2,2,0],[0,0,2,0,0],[11,8],[11,2,4],[12,12,0],[2,0,4],
 [10,1,13,1],[0,0,0,0,0],[11,0,2],[2,0,2,0],[2,7,0],[2,0,0,0],
 [11,0,0],[9,9,2],[0,1,0,1],[2,0,1],[0,1,0,1],[11,2,0],
 [2,7,0,10],[15,24,3,16],[19,12,1,1],[0,0,2,0],[18,0,3,1,2],[2,11,12],
 [0,2,0,0],[2,1,3,1,6],[26,18,24,0,2],[2,1,0,1],[2,14,11,0],[0,2,0,0,0,0]
];
function trialBattle(k,level){
 const q=TOWERS[k],id=q.id,fx=[];
 const g=new Battle(0,1,0,e=>{
   if(!['fire','poof','boss','end','start','leak'].includes(e.kind))
     fx.push({...e,age:0,duration:PAINT_TIMES[e.kind]||(['gold','heart'].includes(e.kind)?1.4:.57)});
   else if(e.kind==='poof')fx.push({...e,age:0,duration:.43});
 });
 const path=makeRoute(id==='bamboo'?[[-40,190],[463,190],[494,285],[810,285]]:
   [[-50,195],[150,195],[270,202],[525,202],[653,165],[850,165]],47);
 g.hero=-1;g.m={...STAGES[0],paths:[path],hp:1};g.goal=path.end;g.heroCool=1000;
 g.hp=8;g.wave=5+level*2;g.play='wave';
 const types=SHOWCASE[k],first=gapForTrial(id);
 g.plan={events:[{route:0,type:types[0],time:4.67},{route:0,type:0,time:5.68},{type:0,route:0,time:1000}],time:1001};
 g.sites=[];g.players[0].gold=0;
 const add=(k,x,y,l=0)=>{
   const s=newSite(++g.serial,x,y,k,0);s.l=l;g.sites.push(s);return s;
 };
 const t=id==='bamboo'?add(k,563,190,level):add(k,375,102,level);
 if(id==='sun')t.timer=7.55;
 if(id==='tea')t.timer=6;
 if(id==='strawberry')t.timer=6.35;
 if(id==='potato')t.stock=4;
 if(id==='peach'){t.energy=27-5*level;add(TYPES.pea,464,96)}
 if(id==='clover')t.shots=3;
 if(id==='fan'||id==='clock')t.shots=2;
 if(id==='lantern')add(TYPES.aloe,254,91);
 if(id==='clock')add(TYPES.tomato,474,99);
 if(['osmanthus','aloe','berry','willow'].includes(id)){
   const friend=add(TYPES.pea,id==='willow'?486:467,101,1);
   if(id==='aloe'){friend.web=3.2;t.timer=2.1-level*.5}
 }
 if(id==='canola'){
   add(TYPES.cactus,251,109);add(TYPES.pea,486,101);add(TYPES.mint,447,60);
 }
 g.updateAura();
 const base=[340,325,300][level];
 for(const [i,type] of types.entries()){
   const target=g.spawn(type,0,Math.max(0,base+first.start-i*first.gap),1);
   if(type===12)target.pulse=.76;
   if(id==='lemon'||id==='pineapple'||id==='kettle')target.shield=.33*target.max;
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
   <canvas id="trialBoard" width="744" height="277" aria-label="${q.name}技能演示"></canvas>
   <div class="book-stats"><span>${level?'升级':'建造'}<b>${coin(q.cost[level])}</b></span><span>基础攻击<b>${q.dmg[level]}</b></span><span>射程<b>${q.range[level]}</b></span><span>攻击间隔<b>${q.rate[level].toFixed(2)} 秒</b></span></div>
   <p class="trial-tip">${ico('sprout',25)} <span>${q.tactic}</span></p>
 </div></div>
 <div class="row menu-foot">${circle('trialNext:-1','prev','上一座',23)}<b>${CATEGORIES[q.group]}</b>${circle('trialNext:1','next','下一座',23)}
 <span class="note">演示使用预设队伍和蓄力，不消耗金币。</span><i class="grow"></i>
 ${btn('back',ico('book',23)+'返回图鉴','btn')}${use}</div>`,'trial',pos+(game?.duo?'<span class="tag level3">联机战斗仍在继续</span>':''));
 if(keep)$('veil').querySelector('.panel').style.animation='none';
 trial=trialBattle(k,level);runTrial(0);
}
function runTrial(dt){
 if(!trial?.canvas?.isConnected){trial=null;return}
 if(!game||!game.duo)visual+=dt;
 if(trial.star&&trial.clock>4.65)trial=visitorTrial(trial.skin);
 if(!trial.star&&(trial.clock>8.4||trial.clock>5.85&&!trial.g.foes.length))trial=trialBattle(trial.k,trial.level);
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
 const span=d.star?Math.max(744,Math.round(277*canvas.clientWidth/Math.max(1,canvas.clientHeight))):744;
 const offset=(span-744)/2;
 if(d.star){
   if(canvas.width!==span*2)canvas.width=span*2;
   c.setTransform(2,0,0,2,0,0);
 }
 c.imageSmoothingQuality='low';c.lineJoin='round';c.lineCap='round';
 c.fillStyle='#d7dfa3';c.fillRect(0,0,span,277);
 for(let i=0;i<30;i++){
   const x=(187*i)%(span+14),y=(101*i)%277;
   if(i%3)tuft(c,x,y,.64,'#7670437f');else oval(c,x,y,68,12,'#738a2c19');
 }
 c.save();c.globalAlpha=.31;c.globalCompositeOperation='multiply';c.drawImage(Art.sprites.pastel0.source,0,0,span,277);c.restore();
 for(let i=0;i<1+span/83;i++)Art.paint(c,i%3?'f3':'f20',15+83*i,-26,98,1,PI);
 Art.paint(c,'f1',94,101,62);Art.paint(c,'f16',span-91,96,65);
 c.translate(offset,0);
 pathRoad(c,m,'#80623e',68);pathRoad(c,m,'#dfb470',64);pathRoad(c,m,'#f6dca7',57);
 for(let i=0;i<28;i++)onRoad(c,m.paths[0],i*37,()=>line(c,[[-4,19],[3,20]],'#b2894f66',1.65));
 for(let i of [114,681])onRoad(c,m.paths[0],i,()=>routeArrow(c,0,0,0,'#986c35b7'));
 ring(c,t.x,t.y,g.radius(t),'#486a37a8','#ffffb534',2);
 if(t.k===TYPES.willow||t.k===TYPES.osmanthus||t.k===TYPES.aloe){
   const a=g.sites[1];ring(c,a.x,a.y,g.radius(a),'#45698995','#b4ffdf22',2);
 }
 for(const a of g.fields)drawField(c,a);
 underPaint(c,d.fx);
 for(const s of g.sites)if(s.object)Art.paint(c,'f'+s.feature,s.x,s.y,78);else drawSite(c,s,g,t.id);
 const labels=[];for(const e of g.foes)drawFoe(c,e,g,labels);
 for(const a of g.fields)fieldOver(c,a);
 for(const p of g.missiles)drawShot(c,p);
 drawFx(c,d.fx);for(const a of labels)foeLabel(c,a);
 if(!d.star&&g.players[0].gold&&t.k===TYPES.sun)inkText(c,'+'+t.earned+' 金',506,61,22,'#ffd95b',INK,4);
 if(t.k===TYPES.peach)inkText(c,'♥ '+g.hp+' / 12',572,77,22,'#ce4735','#fff7c8',5);
}

// The little practice lane has its own Battle and event queue. Only the
// initial conditions and the timing of a test hit are scripted. Visitors
// use exactly the same timers, control logic and targets as live matches.
const PARADE_ORDER=CAST_PAGES.flatMap(k=>CAST.slice(k,k+9)).filter(q=>q.family).map(q=>q.type);
function visitorTrial(skin){
 const q=CAST[skin],fx=[],g=new Battle(0,1,0,e=>{
   if(['fire','boss','end','round','leak','gold'].includes(e.kind))return;
   if(e.kind==='talent'&&e.skin===skin)g.usedMove=true;
   fx.push({...e,age:0,duration:e.kind==='talent'?.88:PAINT_TIMES[e.kind]||.6});
 });
 const path=makeRoute([[-268,202],[360,202],[572,202],[1056,202]],39);
 g.sites=[];g.hero=-1;g.m={...STAGES[0],paths:[path]};
 g.goal=path.end;g.heroCool=100;g.wave=6;g.play='wave';
 g.plan={time:20,events:[]};g.pointer=0;
 const t=newSite(++g.serial,338,99,skin===19?TYPES.sun:TYPES.pea,0);
 t.cool=t.timer=30;g.sites=[t];
 const spawn=(i,d)=>g.spawn(CAST[i].role,0,d+230,2,false,g.wave,i);
 const star=spawn(skin,228);star.pulse=1.18;
 if([16,21,24,26,27,29,30,34,45,46,53].includes(skin)){
   const friend=spawn(skin===16?16:skin===26?18:0,skin===27?122:327);
   friend.pace=star.pace;friend.hp*=.46;friend.pulse=30;
   if(skin===30){friend.slow=.5;friend.cold=5}
 }
 if(skin===51)g.sites.push({object:true,feature:16,x:417,y:124,hit:0,flash:0});
 if(skin===35)g.field('mine',430,202,9,59,31,t);
 if([19,46,53].includes(skin))star.hp*=.64;
 return {g,t,skin,star,fx,clock:0,dt:0,prepared:false,canvas:$('trialBoard')};
}
function visitorStep(d){
 const {g,t,star:e,skin:k}=d;
 // A hit, a chill or an ally already in need of help sets up passive moves.
 if(!d.prepared&&g.time>=1.19){
   d.prepared=true;
   if([18,45].includes(k)){e.cold=2;e.slow=.6}
   if([17,47].includes(k))e.pulse=0;
   if([14,17,24,28,29,32,47,52].includes(k))g.hit(e,e.max*.58,t,true);
   if(k===34)g.hit(e,e.max*2,t);
   if(k===31)for(let j=0;j<3;j++)g.launch(t,e,17,t,j*.17);
 }
 g.step();
}
function startVisitorTrial(k){
 const q=CAST[k],keep=modal==='trial',index=PARADE_ORDER.indexOf(k);
 if(index<0)return;
 bookTab=1;bookItem=k;bookPage=CAST_PAGES.findIndex(s=>k>=s&&k<s+9);
 const keeper=HERO.find(h=>h.skin===k);
 const counters=(COSTUME_COUNTER[k]||ENEMY_COUNTER[q.role]).map(i=>TOWERS[i].name);
 const pos='<span class="badge">'+(index+1)+' / '+PARADE_ORDER.length+'</span>';
 dialog('trial','宝宝招式','bell',`<div class="trial-body visitor-demo">
 <aside class="trial-card">
   <canvas data-cast="${k}" class="live-art" width="420" height="374" aria-label="${q.name}"></canvas>
   <h3>${q.name} <span class="tag">${q.tag}</span></h3><p>${q.tip}</p>
 </aside>
 <div class="trial-info">
   <div class="trial-row"><b>${ico('target',25)}　抢蛋时 · ${q.tag}</b><i class="grow"></i>
   ${btn('visitorTrial:'+k,ico('refresh',22)+'重播','btn xs')}</div>
   <canvas id="trialBoard" width="1488" height="554" aria-label="${q.name}招式演示"></canvas>
   <div class="row watch-line"><b id="moveStatus">即将出招</b><i class="grow"></i>推荐搭配　${counters.join('、')}</div>
   <div class="keeper-note"><strong>守蛋时 · ${keeper.pass}</strong><p>${keeper.desc}</p></div>
 </div></div>
 <div class="row menu-foot">${circle('trialNext:-1','prev','上一个宝宝',23)}<b>切换宝宝</b>${circle('trialNext:1','next','下一个宝宝',23)}
 <i class="grow"></i><span class="note">${game?.duo?'联机战斗仍在继续':'演示使用预设场景，不消耗金币'}</span>
 ${btn('back',ico('book',23)+'返回图鉴','btn')}</div>`,'trial',pos);
 if(keep)$('veil').querySelector('.panel').style.animation='none';
 trial=visitorTrial(k);runTrial(0);
}
