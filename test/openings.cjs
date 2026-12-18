'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Battle,STAGES,EXPRESS,TILE,STEP,dist2,FEATURES,featureHealth,deckFor,TYPES,CAST,buildWave,
  INVENTION_START,newSite,plots,TOWERS,viewFrame,unpackFrame,purchase}=require('./common.cjs');
const maps=[...STAGES,...EXPRESS];
test('a co-op match keeps three or four visitors, with a gradual ramp and one final boss',()=>{
 const sizes=new Set(),seen=new Set();
 for(const m of maps.filter(m=>m.stage))for(const seed of [0,1,17,224,441,4097,0xffffffff]){
   const trip=!!m.track,g=new Battle(m.stage,1,0,()=>{},true,seed,trip);
   const lineup=new Set(g.visitors),guests=new Set(),pigs=new Set();
   assert.ok([3,4].includes(lineup.size));sizes.add(lineup.size);
   assert.deepEqual(unpackFrame(viewFrame(g)).visitors,g.visitors);
   let previous=0;
   for(let w=1;w<=m.waves;w++){
     const plan=g.wavePlan(w),n=plan.events.length;
     if(previous)assert.ok(n>previous&&n<=previous+2,m.name+' wave '+w);
     if(w===m.waves){
       assert.ok(n<=(trip?32:39));
       assert.equal(plan.events.filter(a=>a.type===8).length,1);
     }
     previous=n;
     for(const e of plan.events){
       if(CAST[e.skin].special){guests.add(e.skin);seen.add(e.skin)}
       else pigs.add(e.skin);
     }
   }
   assert.deepEqual(guests,lineup);assert.ok(pigs.size>=12);
 }
 assert.equal(sizes.size,2);assert.equal(seen.size,36);
});
test('boss escorts, camps and parachutes respect the room lineup',()=>{
 let hatches=0;
 for(const m of maps.filter(m=>m.stage))for(const seed of [183,374,875]){
   const g=new Battle(m.stage,1,0,()=>{},true,seed,!!m.track);
   g.nextWave();g.wave=8;g.time=2;
   if(g.cart)for(let j=0;j<4;j++){
     g.cart.stop=j;g.cart.d=g.way.track.length*j/4;g.goal=g.way.track.at(g.cart.d);g.roadParty();
   }
   for(const t of g.sites)if(t.feature===10){t.pulse=0;t.opens=1}
   g.tickLand(STEP);
   hatches+=g.foes.filter(e=>e.mini).length;
   const queen=g.spawn(8,0,0,1,false,8,44);
   queen.hp=1;g.enemySkill(queen,STEP);
   assert.ok(queen.summon);
   for(const e of g.foes){
     assert.equal(e.type,CAST[e.skin].role);
     if(CAST[e.skin].special)assert.ok(g.visitors.includes(e.skin),CAST[e.skin].name);
   }
 }
 assert.ok(hatches>0);
});
test('defeats pay each player once, including a partner who did not fire, and upgrades improve all 72 towers',()=>{
 const g=new Battle(3,1,0,()=>{},true,707);g.nextWave();
 const t=purchase(g);g.sites=[t];
 for(const [skin,expected] of [[0,6],[2,12],[8,55],[28,7],[11,23]]){
   const old=g.players.map(p=>p.gold),e=g.spawn(CAST[skin].role,0,0,1,false,1,skin);
   g.hit(e,1e7,t);g.hit(e,1e7,t);
   assert.deepEqual(g.players.map((p,i)=>p.gold-old[i]),[expected,expected]);
 }
 const solo=new Battle(0,1,0);
 for(const q of TOWERS){
   solo.sites=[];solo.players[0].gold=q.cost.reduce((a,b)=>a+b);
   const s=purchase(solo,0,q.k);
   for(let l=1;l<=2;l++){
     const reach=solo.radius(s),power=solo.attackPower(s);
     assert.equal(solo.act(0,{op:'upgrade',id:s.id}),'');
     assert.ok(solo.radius(s)>reach&&solo.attackPower(s)>power&&q.rate[l]<q.rate[l-1],q.name);
   }
   assert.equal(solo.players[0].gold,0);
 }
});
function ahead(m,p,r){
 const a=[m.goal];if(m.track)a.push(m.track.first);
 for(const end of a)assert.ok(dist2(p,end)+.00001>=(TILE*r)**2,m.name+' near '+JSON.stringify(end));
}
test('all flag entrances have four cells of direct clearance to the egg endpoints and a long approach',()=>{
 for(const m of maps){
   for(const [i,path] of m.paths.entries()){
     ahead(m,path.first,4);
     const minimum=m.track?(i<2?6.75:5.75):16;
     assert.ok((path.join||path.length)>=TILE*minimum,m.name+' approach '+i);
     // A switchback can be long and still look like a spawn on the egg.
     if(m.track)for(let j=0;j<=100;j++){
       const egg=m.track.at(j*m.track.length/100);
       assert.ok(dist2(egg,path.first)+.0001>=(2*TILE)**2,m.name+' flag '+i);
     }
   }
 }
});
test('intercepts, helpers, revivals and tunnel exits have both geometric clearance and reaction time',()=>{
 for(const m of maps){
   const g=new Battle(m.stage,1,0,()=>{},true,453,!!m.track);
   g.nextWave();
   const count=m.track?48:1;
   for(let j=0;j<=count;j++){
     if(m.track){
       g.cart.d=m.track.length*j/count;g.cart.stop=Math.floor(j*4/count);
       g.goal=m.track.at(g.cart.d);
     }
     g.foes=[];
     if(m.track&&j%12===0&&j<count)g.roadParty();
     for(const [i,path] of m.paths.entries()){
       if(g.cart&&path.opens>g.cart.stop)continue;
       const limit=g.cart?path.stopAt(g.cart.d):path.length;
       for(const d of [1,limit-410,limit+60])g.reinforce(9,i,d,.85,true);
     }
     for(const e of g.foes){
       ahead(m,e,3.25);
       assert.ok(Math.sqrt(dist2(e,g.goal))>=3*TILE,m.name+' moving egg');
       assert.ok(e.left>=4.35*TILE,m.name+' walking distance');
       if(g.cart)assert.ok(m.paths[e.r].opens<=g.cart.stop);
     }
   }
   for(let s=0;s<8;s++){
     const land=new Battle(m.stage,1,0,()=>{},s%2===1,s*69241,!!m.track).land;
     for(const z of land.parcels.filter(b=>b.feature===6)){
       const p=m.paths[z.route];
       ahead(m,p.at(z.exit),3.25);
       assert.ok(z.d+2*TILE<=z.exit&&z.exit<=(p.join||p.length)-4*TILE);
     }
   }
 }
});
test('all new matches are empty of free towers, with access to every uncovered non-road square',()=>{
 for(const m of maps)for(const trial of ['solo','shared','split']){
   const g=new Battle(m.stage,1,0,()=>{},trial!=='solo',729,!!m.track,{split:trial==='split'});
   assert.equal(g.built,0);assert.ok(g.sites.every(s=>s.object));
   const open=[0,0];
   for(const p of plots(m)){
     const s=g.section(p.x,p.y),owner=g.zone?g.zone.cells[p.index]:0;
     assert.equal(!g.placeError(p.x,p.y,owner),!s,m.name);
     if(g.zone)assert.ok(g.placeError(p.x,p.y,1-owner));
     if(!s)open[owner]++;
   }
   assert.ok(open[0]&&(!g.zone||open[1]));
   if(g.duo)g.nextWave();else g.start();
   assert.equal(g.built,0);assert.ok(g.sites.every(s=>s.object));
   assert.ok(g.sites.every(s=>s.hp===featureHealth(s.feature,g.land.parcels[s.zone].cells.length,m.grade)));
 }
 for(const f of FEATURES)assert.ok(featureHealth(f.id)>f.hp,f.name+' base durability');
 assert.ok(featureHealth(1,2)>featureHealth(1));
});
test('the two players draw their own five cards with both plants and equipment, and keep them on reconnect',()=>{
 const inventory=new Set(),n=100;
 for(const m of STAGES)for(let s=0;s<n;s++){
   const hands=[0,1].map(who=>deckFor(m.stage,s,who));
   for(const [who,hand] of hands.entries()){
     assert.equal(new Set(hand).size,5);assert.equal(hand.length,5);
     assert.deepEqual(deckFor(m.stage,s,who),hand);
     assert.ok(hand.filter(k=>k>=36).length>=3);
     assert.ok(hand.filter(k=>k>=INVENTION_START).length>=2);
     assert.ok(hand.some(k=>k<36));
     hand.forEach(k=>inventory.add(k));
   }
 }
 for(const q of TOWERS.slice(INVENTION_START))assert.ok(inventory.has(q.k),q.name);
 assert.notDeepEqual(deckFor(7,572,0),deckFor(7,572,1));
});
test('quick children stay a minority, with a pace ceiling even after stacking movement bonuses',()=>{
 for(const m of maps)for(const duo of [false,true])for(let w=1;w<=m.waves;w++){
   for(const seed of [9,472,1087]){
     const {events}=buildWave(m.stage,w,false,duo,seed,!!m.track);
     assert.ok(events.filter(e=>CAST[e.skin].special&&e.type===1).length<=1);
     assert.ok(events.filter(e=>[10,13,23].includes(e.type)).length<=(w<6?1:2));
   }
 }
 const g=new Battle(0,2,0);g.start();
 for(const a of CAST.filter(a=>a.special)){
   const e=g.spawn(a.role,0,10,1,true,400,a.type);
   e.boost=4;assert.ok(g.walkingPace(e)<=136);
   e.dash=e.hop=e.glide=5;assert.ok(g.walkingPace(e)<=154);
   e.daze=1;assert.ok(Math.abs(g.walkingPace(e))<=136);
 }
});
test('glider escorts, jump deflection, hoof strike, lily splash and gardener use distinct live targets',()=>{
 const g=new Battle();g.start();g.sites=[];
 const at=(k,d)=>g.spawn(CAST[k].role,0,d,1,false,1,k);
 const cast=e=>{e.pulse=0;g.enemySkill(e,STEP)};
 const kite=at(12,353),rear=at(0,290),pilot=at(20,397),front=at(0,478);
 front.sauce=front.thorn=front.expose=front.photo=2;cast(kite);cast(pilot);
 assert.ok(rear.windwall>0&&!front.windwall);
 assert.equal(front.sauce+front.thorn+front.photo+front.expose,0);
 const jump=at(13,421),t=newSite(++g.serial,jump.x,jump.y+88,TYPES.rocket,0);
 g.sites.push(t);g.launch(t,jump,23,t);g.launch(t,rear,15,t);cast(jump);
 assert.equal(g.missiles.length,1);assert.equal(g.missiles[0].e,rear);
 const horse=at(10,415);cast(horse);assert.ok(horse.charge>0);
 for(let j=0;j<17;j++)g.enemySkill(horse,STEP);
 assert.ok(horse.dash>0&&t.cool>.3);
 const frog=at(23,418);t.wind=.44;g.frogLanding(frog);assert.equal(t.wind,0);
 const gardener=at(51,401),b={id:++g.serial,x:gardener.x,y:gardener.y+100,object:true,feature:16,max:200,hp:50};
 g.sites.push(b);cast(gardener);assert.equal(b.hp,70);cast(gardener);assert.equal(b.hp,70);
});
