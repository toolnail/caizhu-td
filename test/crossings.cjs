const test=require('node:test');
const assert=require('node:assert/strict');
const {Battle,STAGES,EXPRESS,CROSSINGS,STEP,TILE,plots,near,newSite,bridgeTier,bridgeRadius,
  crossingPlan,viewFrame,unpackFrame}=require('./common.cjs');

const byBank=(g,b)=>plots(g.m).filter(q=>near(q,b,1.45*TILE));
function tower(g,pt,owner=0,k=0){
 const t=newSite(++g.serial,pt.x,pt.y,g.duo?g.hands[owner][k]:k,owner);
 g.sites.push(t);g.updateAura();return t;
}

test('both bridge mechanisms stay on an approach road with usable banks and off both cart routes',()=>{
 const types=new Set();
 for(const m of [...STAGES,...EXPRESS]){
   const bs=crossingPlan(m);
   assert.equal(bs.length,2);
   assert.ok(!near(...bs,238));
   for(const b of bs){
     types.add(b.kind);
     assert.ok(CROSSINGS[b.kind]);
     assert.ok(near(b,m.paths[b.route].at(b.d),4));
     assert.ok(!plots(m).some(q=>q.index===b.index));
     assert.ok(byBank({m},b).length>=2);
     if(m.track)for(const w of m.ways)assert.ok(w.track.distance2(b.x,b.y)>=105**2,m.name);
   }
 }
 assert.equal(types.size,9);
});

test('nine working bridge effects, cooldown, stronger activation, and station recharge',()=>{
 for(let kind=0;kind<9;kind++){
   const m=EXPRESS.find(m=>crossingPlan(m).some(b=>b.kind===kind));
   const events=[],g=new Battle(m.stage,1,0,e=>events.push(e),false,36,true);
   const b=g.crossings.find(b=>b.kind===kind);
   const [one,two]=byBank(g,b);
   g.sites=[];g.updateAura();g.nextWave();
   const e=g.spawn(0,b.route,b.d,40),other=g.spawn(0,b.route,b.d+40,40);
   const start=e.d,hp=e.hp,cash=g.players[0].gold;
   g.tickBanks(STEP);
   assert.equal(e.hp,hp);
   tower(g,one);
   assert.equal(bridgeTier(b),1);assert.equal(bridgeRadius(b),120);
   if(kind===5)e.shield=e.boost=e.hide=3;
   g.tickBanks(STEP);
   assert.equal(b.cd,13);assert.ok(e.hp<hp&&other.hp<other.max);
   switch(kind){
     case 0:assert.ok(e.d<start);break;
     case 1:assert.ok(e.sauce>0&&e.expose>0);break;
     case 2:assert.ok(e.freeze>1);break;
     case 3:assert.ok(e.sleep>0);g.hit(e,5,null,true);assert.equal(e.sleep,0);break;
     case 4:assert.ok(g.players[0].gold>cash);break;
     case 5:assert.equal(e.shield+e.boost+e.hide,0);assert.ok(e.cold>0);break;
     case 6:assert.ok(hp-e.hp>48);break;
     case 7:assert.ok(e.bind>0&&e.mute>0);break;
     case 8:assert.equal(events.find(e=>e.kind==='fork').points.length,2);break;
   }
   const after=e.hp;g.tickBanks(STEP);assert.equal(e.hp,after);
   tower(g,two,0,1);assert.equal(bridgeTier(b),2);assert.equal(bridgeRadius(b),154);
   g.primeBanks();
   assert.ok(g.crossings.every(b=>b.spark===4&&!b.cd));
   g.spawn(0,b.route,b.d,40);g.tickBanks(STEP);
   assert.equal(b.cd,10);assert.equal(b.spark,0);
   assert.ok(events.some(t=>t.kind==='crossing'&&t.strong&&t.k===kind));
 }
});

test('two players can link one bridge per half and receive matching timers after reconnect',()=>{
 for(const m of [...STAGES,...EXPRESS]){
   // Single-lane tutorials are not served to co-op rooms.
   if(STAGES[m.stage].paths.length<2)continue;
   const g=new Battle(m.stage,1,0,()=>{},true,28,!!m.track,{split:true});
   g.sites=[];g.updateAura();
   const [a,b]=g.crossings,side=(b,owner)=>byBank(g,b).find(q=>g.zone.cells[q.index]===owner);
   const p=side(a,0)&&side(b,1)?0:1;
   assert.ok(side(a,p)&&side(b,1-p),m.name);
   tower(g,side(a,p),p);
   assert.equal(bridgeTier(a),1);assert.equal(bridgeTier(b),0);
   tower(g,side(b,1-p),1-p);
   assert.equal(bridgeTier(a),2);assert.equal(bridgeTier(b),2);
   a.cd=8.1;b.spark=3.5;
   const v=JSON.parse(JSON.stringify(viewFrame(g))),copy=unpackFrame(v);
   assert.equal(copy.crossings[0].tier,2);assert.equal(copy.crossings[0].cd,8.1);
   assert.equal(copy.crossings[1].tier,2);assert.equal(copy.crossings[1].spark,3.5);
   v.banks[0][1]=10;
   assert.throws(()=>unpackFrame(v));
 }
});

test('a tunnel has a visible delay, interruption window, single-use passage and destructible entrance',()=>{
 for(const action of ['freeze','bind','repel','remove','pass']){
   const g=new Battle(0,1,0,()=>{},false,71,true),s=g.sites.find(t=>t.feature===6),z=g.land.parcels[s.zone];
   g.nextWave();g.wave=s.opens;s.pulse=0;
   const e=g.spawn(0,z.route,z.d,10);
   g.tickLand(STEP);assert.equal(s.runner,e.id);assert.ok(e.digging>.9);
   g.tickLand(.41);assert.equal(e.d,z.d);
   if(action==='remove')g.freeLand(s,0);
   else if(action==='repel')g.repel(e,75);
   else if(action!=='pass')e[action]=1;
   g.tickLand(.57);
   if(action==='pass'){
     assert.equal(e.d,z.exit);assert.equal(e.usedTunnel,true);
     g.moveTo(e,z.d);s.pulse=0;g.tickLand(STEP);assert.ok(!e.digging);
   }else assert.ok(!e.usedTunnel);
   assert.ok(!e.digging);assert.ok(!s.runner);
 }
});
