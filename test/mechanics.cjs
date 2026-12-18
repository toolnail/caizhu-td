'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {
 purchase,Battle,gridCenter,gridAt,gridKey,COLS,ROWS,TILE,onVerge,CAST,newSite,deckFor,FEATURES,CAMP,isCamp,isObstacle,TOWERS,TYPES,PIGS,STAGES,MODES,HERO,STEP,PREP,MAXHP,TEAM_BOOST,
 buildWave,near,dist2,rngSeed,plots,groundError,pickMap,DUO_MAPS,Room,viewFrame,unpackFrame
}=require('./common.cjs');
const ticks=(g,n)=>{while(n-->0&&!g.finished)g.step()};
const clone=x=>JSON.parse(JSON.stringify(x));
const find=(g,id)=>g.sites.find(s=>s.feature===id);
const ordinary=g=>g.sites.filter(isObstacle);
const duel=(stage=4,seed=36)=>new Battle(stage,1,0,()=>{},true,seed);
const place=(g,k,p=0,spot=g.land.pads[2])=>g.act(p,{op:'plant',k,x:spot.x,y:spot.y});

test('24 routes, 23 co-op choices, weighted difficulty, continuous arrivals',()=>{
 assert.equal(STAGES.length,24);assert.equal(DUO_MAPS.length,23);
 const bag=new Set(),rng=rngSeed(414);let last=-1,hard=0;
 for(let i=0;i<2400;i++){
   const stage=pickMap(rng,last);bag.add(stage);assert.notEqual(stage,last);
   last=stage;assert.ok(STAGES[stage].paths.length>1);
   hard+=Number(STAGES[stage].grade>=2);
 }
 assert.equal(bag.size,23);assert.ok(hard>2050&&hard<2320);
 const animals=new Set();
 for(const m of STAGES){
   for(const path of m.paths){
     assert.ok(path.length>1500);assert.deepEqual(path.end,m.goal);
     for(let i=1;i<path.pts.length;i++)assert.ok(path.pts[i-1].d<path.pts[i].d);
     for(let d=0;d<path.length;d+=2){
       const a=path.at(d),b=path.at(d+2);
       assert.ok(Math.sqrt(dist2(a,b))<2.00001);
       assert.ok(path.distance2(a.x,a.y)<1e-7);
       assert.ok(groundError(m,a.x,a.y));
     }
   }
   for(const duo of [true,false])for(let w=1;w<=m.waves+(duo?0:10);w++){
     const plan=buildWave(m.stage,w,w>m.waves,duo,539);
     const used=new Set();let last=-1;
     for(const e of plan.events){
       assert.ok(e.time>last&&e.time-last<=1.32);last=e.time;
       assert.ok(PIGS[e.type]);assert.ok(m.paths[e.route]);animals.add(e.type);used.add(e.route);
     }
     assert.equal(used.size,m.paths.length);
     assert.ok(plan.time>last&&plan.time-last<1.32);
     if(w===m.waves)assert.ok(plan.boss);
   }
 }
 assert.equal(animals.size,27);
});

test('clear verges, consistent openings, land clearance and valid tunnel geometry',()=>{
 const seen=new Set();
 for(const m of STAGES)for(const duo of [false,true])for(const seed of [0,6,10463,19030755]){
   const g=new Battle(m.stage,1,0,()=>{},duo,seed);
   const pads=g.land.pads.slice(2);
   const verge=plots(m).filter(p=>onVerge(p)||near(p,m.goal,TILE)||m.paths.some(r=>near(p,r.first,TILE)));
   assert.ok(pads.length-verge.length>=4&&pads.length-verge.length<=7);
   for(const v of verge)assert.equal(g.placeError(v.x,v.y),'');
   assert.ok(g.land.parcels.length>=17,g.m.name+' needs more obstacles');
   assert.ok(g.land.parcels.flatMap(z=>z.cells).length/(plots(m).length-verge.length)>=.75,g.m.name+' must start compact');
   assert.ok(g.land.pads.every(p=>!g.placeError(p.x,p.y)));
   for(const owner of g.players.keys()){
     const k=g.duo?g.hands[owner][0]:TYPES.pea;
     assert.ok(g.land.pads.some(p=>ordinary(g).some(s=>near(s,p,g.rangeAt(k,p)))),'can open with a reachable object');
   }
   const reachable=g.land.pads.slice(),left=g.land.parcels.slice();
   while(left.length){
     const index=left.findIndex(p=>reachable.some(q=>near(q,p,g.baseRange(TYPES.tea))));
     assert.notEqual(index,-1,g.m.name+' isolated '+left.length+' seed beds');
     reachable.push(...left.splice(index,1));
   }
   const start=g.sites.filter(s=>!s.object);assert.equal(start.length,0);
   for(const s of g.sites){assert.equal(groundError(m,s.x,s.y),'');assert.ok(g.placeError(s.x,s.y))}
   for(const p of pads)assert.equal(g.placeError(p.x,p.y),'');
   for(const s of g.sites)if(s.object){
     seen.add(s.feature);assert.equal(g.section(s.x,s.y),s);
     const z=g.land.parcels[s.zone];
     assert.ok([1,2].includes(z.cols)&&[1,2].includes(z.rows));
     assert.equal(z.cells.length,z.cols*z.rows);
     for(const i of z.cells){
       const {x,y}=gridCenter(i%COLS,Math.floor(i/COLS));
       assert.equal(g.section(x,y),s);assert.equal(g.placeError(x,y).length>0,true);
     }
     if(s.feature===CAMP)assert.ok(z.exit>z.d+200&&z.exit<m.paths[z.route].length);
   }
   const occupied=g.land.parcels.flatMap(z=>z.cells).concat(g.land.pads.map(p=>gridKey(p.x,p.y)));
   assert.equal(occupied.length,new Set(occupied).size,g.m.name);
   assert.deepEqual(new Set(occupied),new Set(plots(m).map(p=>p.index)));
   const before=plots(m).filter(p=>!g.placeError(p.x,p.y));
   for(const pt of before)assert.ok(g.land.pads.some(p=>near(pt,p,31)));
   g.sites=start;
   assert.equal(plots(m).filter(p=>!g.placeError(p.x,p.y)).length,plots(m).length-start.length);
 }
 assert.equal(seen.size,FEATURES.length);
});

test('72 towers, cost, cap, upgrades, refunds, ownership and duplicate placement',()=>{
 assert.equal(TOWERS.length,72);assert.equal(new Set(TOWERS.map(t=>t.id)).size,72);
 assert.equal(new Set(TOWERS.map(t=>t.tag)).size,72);
 for(const t of TOWERS){
   let seed=0;while(!deckFor(4,seed,0).includes(t.k)){seed++;assert.ok(seed<5000)}
   const g=duel(4,seed);const p=g.players[0];p.gold=4096;
   const price=t.cost.reduce((a,b)=>a+b,0);assert.equal(place(g,t.k),'');
   const s=g.sites.at(-1),id=s.id;assert.equal(s.k,t.k);
   assert.ok(place(g,g.hands[1][0],1));assert.equal(g.built,1);
   for(const op of ['sell','upgrade'])assert.ok(g.act(1,{op,id}));
   if(t.limit===1)assert.ok(place(g,t.k,0,g.land.pads[3]));
   for(let l=1;l<=2;l++){assert.equal(g.act(0,{op:'upgrade',id}),'');assert.equal(s.l,l)}
   assert.ok(g.act(0,{op:'upgrade',id}));assert.equal(p.gold,4096-price);
   assert.ok(!('mode' in s));
   assert.equal(g.act(0,{op:'sell',id}),'');assert.ok(g.act(0,{op:'sell',id}));
   assert.equal(p.gold,4096-price+Math.floor(price*.75));assert.equal(place(g,t.k),'');
 }
 let seed=0;while(!deckFor(4,seed,0).includes(TYPES.sun)||!deckFor(4,seed,1).includes(TYPES.sun)){seed++;assert.ok(seed<10000)}
 const g=duel(4,seed);g.players[0].gold=1000;
 assert.equal(place(g,TYPES.sun),'');assert.equal(place(g,TYPES.sun,0,g.land.pads[3]),'');
 assert.ok(place(g,TYPES.sun,0,g.land.pads[4]));assert.equal(place(g,TYPES.sun,1,g.land.pads[4]),'');
 for(const a of [NaN,null,undefined,Infinity,-1,99,'0',{}])assert.ok(place(g,a));
});

test('only towers can break objects, distinct targets per seat, no currency shortcuts',()=>{
 const g=duel(1);
 const source=purchase(g),partner=purchase(g,1);
 const [a,b]=[0,1].map(i=>ordinary(g).filter(s=>g.shooters(i,s).length).sort((x,y)=>x.hp-y.hp)[0]);
 assert.notEqual(a.id,b.id);
 const gold=g.players.map(p=>p.gold);
 assert.ok(g.act(0,{op:'work',id:a.id}));
 assert.ok(g.act(0,{op:'reclaim',id:a.id}));
 g.hit(a,99999,null);assert.equal(a.hp,a.max);
 for(let i=0;i<700;i++)g.tickLand(STEP);
 assert.deepEqual(g.players.map(p=>p.gold),gold);assert.equal(a.hp,a.max);
 const far=ordinary(g).find(s=>!g.shooters(0,s).length);
 assert.ok(g.act(0,{op:'focus',id:far.id}));
 assert.equal(g.act(0,{op:'focus',id:a.id}),'');
 assert.equal(g.act(1,{op:'focus',id:b.id}),'');
 const sync=unpackFrame(clone(viewFrame(g)));
 assert.equal(sync.focusFor(0).id,a.id);assert.equal(sync.focusFor(1).id,b.id);
 assert.equal(g.act(0,{op:'focus',id:a.id}),'');
 assert.ok(!g.focusFor(0));assert.equal(g.focusFor(1),b);
 ticks(g,20);assert.equal(a.hp,a.max);assert.ok(b.hp<b.max&&b.hp>0);
 assert.equal(g.act(0,{op:'focus',id:a.id}),'');
 ticks(g,478);assert.equal(g.wave,0);
 for(const s of [a,b]){
   assert.equal(g.placeError(s.x,s.y),'');assert.ok(!g.getSite(s.id));
   assert.ok(g.act(0,{op:'focus',id:s.id}));
 }
 const reward=[a,b].reduce((n,s)=>n+Math.ceil(FEATURES[s.feature].bounty*.55),0);
 assert.deepEqual(g.players.map(p=>p.gold),gold.map(n=>n+reward));
 assert.ok(!g.focusFor(0)&&!g.focusFor(1));
 assert.equal(place(g,g.hands[0][0],0,a),'');
 const chest=find(g,0),before=g.players.map(p=>p.gold);
 g.hit(chest,20000,source);g.hit(chest,20000,partner);
 assert.deepEqual(g.players.map(p=>p.gold),before.map(v=>v+61));
 const solo=new Battle();purchase(solo);const s=ordinary(solo).find(s=>solo.shooters(0,s).length);
 assert.equal(solo.act(0,{op:'focus',id:s.id}),'');
 const old=s.hp;ticks(solo,17);assert.ok(s.hp<old);
 const state=solo.snapshot(),copy=Battle.resume(state);
 assert.equal(copy.focusFor(0).hp,s.hp);assert.ok(copy.start());assert.equal(copy.focusFor(0).id,s.id);
});
test('all 72 towers can open a patch, camps fall only to plant damage and shared focus pays once',()=>{
 for(const q of TOWERS){
   const g=new Battle(),s=ordinary(g)[0],t=purchase(g);
   Object.assign(t,{x:s.x+80,y:s.y,k:q.k,stock:2});
   g.sites=[t,s];g.updateAura();assert.equal(g.act(0,{op:'focus',id:s.id}),'');
   ticks(g,1500);assert.ok(!g.getSite(s.id),q.name);assert.ok(t.shots);
 }
 const g=duel(),camp=g.sites.find(isCamp);
 for(const [i,p] of g.players.entries()){
   const t=newSite(++g.serial,camp.x+(i?90:-90),camp.y,TYPES.tea,i);t.l=2;g.sites.push(t);
   assert.equal(g.act(i,{op:'focus',id:camp.id}),'');
 }
 const money=g.players[0].gold;
 ticks(g,240);assert.equal(g.getSite(camp.id),undefined);
 assert.ok(g.players.every(p=>!p.focusId&&p.gold===money+Math.ceil(FEATURES[camp.feature].bounty*.55)));
});
test('36 outfits, wave-start checkpoints, loss retry, victory, endless and cooldowns',()=>{
 assert.equal(HERO.length,36);
 for(let i=0;i<HERO.length;i++){
   const g=new Battle(0,1,i);purchase(g);const s=ordinary(g).find(s=>g.shooters(0,s).length);
   assert.equal(g.act(0,{op:'focus',id:s.id}),'');
   const ready=g.snapshot(),h=Battle.resume(clone(ready));assert.deepEqual(h.snapshot(),ready);
   assert.ok(h.start());assert.ok(!h.start());assert.deepEqual(h.startSnap,ready);
   ticks(h,4);assert.equal(h.foes.length,1);
   assert.equal(h.act(0,{op:'cast',k:0}),'');assert.ok(h.act(0,{op:'cast',k:0}));
   assert.equal(h.foes[0].freeze,h.perkId===4?4:3);assert.equal(h.players[0].cd[0],34*(h.perkId===4?.8:1));
   assert.equal(h.act(0,{op:'cast',k:1,x:245,y:325}),'');assert.equal(h.fields.length,5);
   assert.ok(h.act(0,{op:'cast',k:1,x:245,y:325}));
   assert.deepEqual(Battle.resume(clone(h.startSnap)).snapshot(),ready);
 }
 const g=new Battle();g.hp=1;g.start();g.spawn(1,0,g.m.paths[0].length-.01);
 g.step();assert.equal(g.play,'loss');assert.equal(Battle.resume(g.startSnap).hp,1);
 const final=new Battle(1);final.wave=final.m.waves-1;final.start();final.finishWave();
 assert.equal(final.play,'win');const h=Battle.resume(clone(final.snapshot()));
 assert.equal(h.play,'win');assert.ok(h.toEndless());assert.ok(h.start());assert.equal(h.wave,15);
 assert.throws(()=>Battle.resume({rev:4}));assert.throws(()=>duel().snapshot());
});

test('two independent wallets, gifting, cooperation and recorded cosmetic choices',()=>{
 const g=duel();const a=purchase(g),b=purchase(g,1,g.hands[1].find(k=>k!==a.k)),p=g.players;const sum=p[0].gold+p[1].gold;
 assert.equal(g.act(0,{op:'gift'}),'');assert.ok(g.act(0,{op:'gift'}));assert.equal(p[0].gold+p[1].gold,sum);
 assert.equal(g.act(1,{op:'look',k:12}),'');assert.equal(g.hero,0);assert.equal(p[1].look,12);
 assert.equal(p[0].gold+p[1].gold,sum);assert.ok(g.act(0,{op:'look',k:40}));
 assert.equal(g.act(1,{op:'ping',x:500,y:410}),'');assert.ok(g.act(1,{op:'ping',x:500,y:410}));
 b.x=a.x+85;b.y=a.y;g.updateAura();assert.ok(a.paired&&b.paired);
 assert.equal(g.attackPower(a),TOWERS[a.k].dmg[0]*(1+TEAM_BOOST));
 b.k=a.k;g.updateAura();assert.ok(!a.paired&&!b.paired);
 b.k=1;b.owner=0;g.updateAura();assert.ok(!a.paired&&!b.paired);
});

test('co-op is continuous, rejects manual controls and replays, survives disconnect and rematch',()=>{
 const r=new Room(rngSeed(15));r.enter(0);r.advance(999);assert.equal(r.game,null);
 r.enter(1);const g=r.game;assert.equal(g.prep,PREP);assert.equal(g.play,'ready');
 let seq=0;const command=(who,c)=>r.command(who,{...c,seq:++seq,round:r.round});
 assert.ok(!g.start());
 for(const op of ['start','go','pause','speed','tick','again','cheat'])assert.ok(command(0,{op,id:g.sites[0].id}));
 const before=g.players[0].gold;assert.equal(command(0,{op:'gift'}),'');
 assert.ok(r.command(0,{seq,round:r.round,op:'gift'}));assert.equal(g.players[0].gold,before-50);
 r.advance(PREP-.1);assert.equal(g.wave,0);r.advance(.2);assert.equal(g.wave,1);
 r.advance(g.plan.time-g.time-.1);
 const old=g.foes.findLast(e=>!e.dry&&e.hp>0&&e.left>230);
 assert.ok(old);assert.equal(command(1,{op:'cast',k:0}),'');
 const pastCd=g.players[1].cd[0];r.leave(1);r.advance(.25);
 assert.equal(g.wave,2);assert.equal(g.play,'wave');assert.ok(g.foes.includes(old)&&old.freeze>0);
 assert.ok(g.players[1].cd[0]>0&&g.players[1].cd[0]<pastCd);
 assert.ok(command(1,{op:'gift'}));r.enter(1);
 const c=unpackFrame(clone(viewFrame(g)));assert.equal(c.stage,g.stage);assert.deepEqual(c.land,g.land);
 assert.equal(c.foes.length,g.foes.length);assert.equal(c.sites.length,g.sites.length);assert.equal(c.hp,g.hp);
 const previous=g.stage;r.advance(450);assert.equal(g.play,'loss');
 assert.equal(command(0,{op:'again'}),'');assert.equal(r.game,g);
 assert.equal(command(1,{op:'again'}),'');assert.notEqual(r.game.stage,previous);
 assert.equal(r.round,2);assert.equal(r.game.hp,MAXHP);assert.equal(r.game.wave,0);
 assert.ok(r.command(0,{seq:999,round:1,op:'gift'}));
});

test('a final wave still needs the last survivor to be defeated',()=>{
 const g=duel(3);g.wave=g.m.waves-1;g.nextWave();
 g.time=g.plan.time+2;g.pointer=g.plan.events.length;
 const e=g.spawn(8,0,0);ticks(g,5);assert.equal(g.play,'wave');
 g.hit(e,1e7);ticks(g,5);assert.equal(g.play,'win');assert.ok(!g.toEndless());
});

test('seeded independent hands, off-hand rejection, snap and reconnect',()=>{
 const all=new Set();
 for(const m of DUO_MAPS)for(let seed=0;seed<80;seed++)for(const seat of [0,1]){
   const hand=deckFor(m.stage,seed,seat);
   assert.equal(hand.length,5);assert.equal(new Set(hand).size,5);
   assert.deepEqual(hand,deckFor(m.stage,seed,seat));
   assert.ok(hand.filter(k=>k>=36).length>=3);assert.ok(hand.filter(k=>k>=48).length>=2);assert.ok(hand.some(k=>k<36));
   for(const k of hand)all.add(k);
 }
 assert.equal(all.size,72);
 const g=duel(7,57);assert.notDeepEqual(g.hands[0],g.hands[1]);
 const bad=TOWERS.find(t=>!g.hands[0].includes(t.k)),before=g.players[0].gold;
 assert.ok(place(g,bad.k));assert.equal(g.players[0].gold,before);
 const pad=g.land.pads[2];
 assert.equal(place(g,g.hands[0][2],0,{x:pad.x+29,y:pad.y-28}),'');
 const placed=g.sites.at(-1);
 assert.equal(placed.x,pad.x);assert.equal(placed.y,pad.y);
 assert.ok(place(g,g.hands[1][0],1,pad));
 const data=viewFrame(g);
 assert.deepEqual(unpackFrame(data).hands,g.hands);
 data.sites.at(-1)[3]=bad.k;assert.throws(()=>unpackFrame(data));
});
test('four cells unlocked together, adjacent placements never overlap',()=>{
 const g=new Battle(10),z=g.land.parcels.find(z=>z.cells.length===4);
 const block=g.section(z.x,z.y);
 g.players[0].gold=3000;
 g.hit(block,10000,purchase(g));purchase(g);
 for(const n of z.cells){
   const pt=gridCenter(n%COLS,Math.floor(n/COLS));
   assert.equal(g.placeError(pt.x,pt.y),'');assert.equal(place(g,TYPES.pea,0,pt),'');
   assert.ok(place(g,TYPES.pea,0,pt));
 }
 const copy=Battle.resume(clone(g.snapshot()));
 assert.deepEqual(copy.snapshot(),g.snapshot());
 const old=g.snapshot();old.rev=5;old.sites.filter(s=>!s.object).forEach(t=>{t.x+=40;t.y-=21});
 const migrated=Battle.resume(old),kept=migrated.sites.filter(s=>!s.object);
 assert.equal(kept.length,6);
 assert.equal(new Set(kept.map(t=>gridKey(t.x,t.y))).size,6);
 for(const t of kept){
   assert.equal(gridAt(t.x,t.y).x,t.x);assert.ok(!migrated.section(t.x,t.y));
 }
});


test('every garden uses right-angle roads, distinct entries and one reachable egg',()=>{
 for(const m of STAGES){
   const gates=new Set();
   for(const [i,row] of m.routes.entries()){
     assert.ok(row.length>2);
     const p=m.paths[i],gate=JSON.stringify(row[0]);assert.ok(!gates.has(gate));gates.add(gate);
     assert.equal(p.end.x,m.goal.x);assert.equal(p.end.y,m.goal.y);
     for(const [j,[x,y]] of row.entries()){
       const cell=gridAt(x,y);
       assert.ok(cell&&cell.x===x&&cell.y===y,m.name+' corners');
       if(j)assert.notEqual(x===row[j-1][0],y===row[j-1][1],m.name+' axis');
     }
     for(let d=0;d<p.length-128;d+=11)assert.ok(!near(p.at(d),m.goal,72),m.name+' crosses goal prematurely');
   }
   const free=plots(m);
   for(const p of free)assert.ok(m.paths.every(r=>r.distance2(p.x,p.y)>=46**2),m.name+' overlaps road');
 }
});

test('phone layout and 54 costumes survive selection, continuous waves and frame decoding',()=>{
 assert.deepEqual([COLS,ROWS,TILE],[15,9,90]);
 assert.equal(CAST.length,54);
 assert.ok(CAST.every(s=>s.species==='pig'&&s.family===0&&s.name.includes('猪')));
 assert.equal(CAST.filter(s=>s.special===1).length,36);
 assert.equal(CAST.filter(s=>s.special===0).length,18);
 assert.equal(new Set(CAST.map(s=>s.name)).size,54);
 const seen=new Set();
 for(const m of DUO_MAPS)for(const seed of [1,23,172,49531]){
   for(let wave=1;wave<=m.waves;wave++){
     const plan=buildWave(m.stage,wave,false,true,seed);
     for(const event of plan.events){
       const skin=CAST[event.skin];
       assert.equal(skin.role,event.type);
       assert.ok(skin.special===1||event.type<9);
       seen.add(skin.type);
     }
     if(wave===1)assert.ok(plan.events.some(t=>CAST[t.skin].special));
   }
 }
 assert.equal(seen.size,CAST.length);
 const g=duel(6,283);
 g.players[0].look=35;g.players[1].look=25;
 for(const v of CAST)g.spawn(v.role,0,75,1,false,1,v.type);
 const packet=viewFrame(g),copy=unpackFrame(clone(packet));
 assert.deepEqual(copy.foes.map(e=>e.skin),CAST.map(s=>s.type));
 assert.deepEqual(copy.players.map(p=>p.look),[35,25]);
 const bad=packet.foes.at(-1);bad[bad.length-2]=0;
 assert.throws(()=>unpackFrame(packet));
});
test('migrate a full 21x9 save on every route and credit only towers that do not fit',()=>{
 for(const m of STAGES){
   const g=new Battle(m.stage,1,2,()=>{},false,4242);
   const old=g.snapshot();old.rev=6;old.sites=[];
   const budget=old.players[0].gold,count=plots(m).length;
   let paid=0;
   for(let i=0;i<count+6;i++){
     const t=newSite(++old.serial,80+64*(i%21),123+64*Math.floor(i/21),i%TOWERS.length,0);
     t.l=i%3;t.total=TOWERS[t.k].cost.slice(0,t.l+1).reduce((a,b)=>a+b,0);
     paid+=t.total;old.sites.push(t);
   }
   const restored=Battle.resume(clone(old)),towers=restored.sites.filter(s=>!s.object);
   const used=new Set(towers.map(t=>gridKey(t.x,t.y)));
   assert.equal(towers.length,count);assert.equal(used.size,count);
   assert.equal(towers.reduce((a,t)=>a+t.total,0)+restored.players[0].gold,paid+budget);
   assert.ok(towers.every(t=>!groundError(m,t.x,t.y)&&!restored.section(t.x,t.y)));
   assert.deepEqual(Battle.resume(clone(restored.snapshot())).snapshot(),restored.snapshot());
 }
});
