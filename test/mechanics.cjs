const assert=require('node:assert/strict'),{Battle,TOWERS,PIGS,STAGES,MODES,dist2,STEP,buildWave}=require('./common.cjs');
let n=0;
function pass(name){console.log('OK',++n,name)}
for(let [i,s] of STAGES.entries()){
 for(const p of s.paths){
  assert(p.length>2000);assert.deepEqual(p.end,s.paths[0].end);
  for(let j=1;j<p.pts.length;j++)assert(p.pts[j-1].d<p.pts[j].d);
  let a=p.at(0);
  for(let d=1;d<p.length;d++){
    const b=p.at(d);assert(Math.sqrt(dist2(a,b))<1.000001);a=b
  }
  for(let [x,y] of s.sites)for(let d=0;d<p.length;d+=2)assert(Math.hypot(x-p.at(d).x,y-p.at(d).y)>73);
 }
 for(let w=1;w<=s.waves+12;w++){
  let plan=buildWave(i,w,w>s.waves),prev=-1;
  for(let item of plan.events){assert(item.time>prev);prev=item.time;assert(PIGS[item.type]);assert(s.paths[item.route])}
  if(w===s.waves)assert(plan.boss)
 }
}
pass('routes, clearance, entry waves');
const ticks=(g,count)=>{for(let n=0;n<count;n++)g.step()};
let g=new Battle();
g.gold=6000;
let total=0;
for(let k=0;k<TOWERS.length;k++){
 const i=g.sites.findIndex(s=>!s.o&&!s.t);
 const start=g.gold;
 assert(g.buy(i,k));assert(!g.buy(i,k));assert(g.upgrade(i));assert(g.upgrade(i));assert(!g.upgrade(i));
 let c=TOWERS[k].cost.reduce((a,b)=>a+b);
 assert.equal(start-g.gold,c);assert.equal(g.refund(g.sites[i].t),Math.floor(c*.75));
 total+=c;
}
assert(g.buy(11,5));assert(!g.buy(12,5));
assert(g.sell(11));assert.equal(g.count(5),1);assert(!g.sell(11));assert(!g.buy(8,0));
assert(g.sites.some(s=>s.t?.perk>0));assert(g.sites.every(s=>!s.t||s.t.perk<=.32));
pass('purchases, price limits, sale, upgrade cap and non-stacking honey aura');
for(let h=0;h<6;h++){
 assert(g.setHero(h));const snap=g.snapshot();
 const g2=Battle.resume(JSON.parse(JSON.stringify(snap)));assert.deepEqual(g2.snapshot(),snap);
 assert(g2.start());assert(!g2.start());assert(!g2.setHero(0));assert.deepEqual(snap,g2.startSnap);
 assert.equal(g2.plan.events.length,9);ticks(g2,7);assert.equal(g2.foes.length,1);
 assert(g2.cast(0));assert(!g2.cast(0));const boss=g2.spawn(8,0);
 assert(!g2.cast(0));
 assert(g2.cast(1,180,356));assert(!g2.cast(1,200,300));
 assert.equal(g2.cd[0],33*(h===4?.8:1));assert(g2.foes[0].freeze===(h===4?4:3));
 assert(boss.hp>0);
}
pass('all six outfits, snapshots, fixed skill cooldowns, start gate');
g=new Battle();g.start();let e=g.spawn(2,0);const h=e.hp;
g.hit(e,50,0);assert.equal(h-e.hp,26);g.hit(e,50,2);assert(e.sauce>0);g.hit(e,50,0);assert.equal(h-e.hp,126);
let n0=g.foes.length;let split=g.spawn(3,0,360);g.hit(split,1e4,2);assert.equal(g.foes.length,n0+3);
assert.equal(g.foes.filter(n=>n.mini).length,2);
let boss=g.spawn(8,0,260);let h0=boss.hp;g.hit(boss,10,4,2);assert(Math.abs(h0-boss.hp-24.6)<1e-6);
let nurse=g.spawn(4,0,200),drum=g.spawn(6,0,200),wiz=g.spawn(7,0,200),p=g.spawn(0,0,200);
p.hp=1;for(let n of [nurse,drum,wiz]){n.pulse=0;g.walk(n,STEP)}assert(p.hp>1&&p.boost>0&&p.shield>0);
pass('armor removal, splitting, mushroom, nurse, speed drum and wizard shield');
g=new Battle();g.start();e=g.spawn(0,0,150);let e2=g.spawn(4,0,140);let s=g.sites[0];assert.equal(g.choose(s),e);s.t.mode=3;assert.equal(g.choose(s),e2);assert(g.lock(e));assert.equal(g.choose(s),e);g.hit(e,1e4,0);assert(!g.focusLive);
pass('target priorities and focus release');
g=new Battle(0,1,1);let old=g.gold;
for(let i=0;i<12;i++){e=g.spawn(0,0);g.hit(e,1e5,0)}assert.equal(g.gold-old,12*7+35);
g=new Battle(0,1,2);g.wave=1;g.hp=9;g.start();g.complete();assert.equal(g.hp,10);
g=new Battle();g.buy(5,5);old=g.gold;g.start();g.upgrade(5);g.complete();assert.equal(g.gold,old+38+25-200);
pass('costume payouts, healing, start-of-wave honey payout');
g=new Battle();let ready=g.snapshot();g.start();g.hp=1;g.spawn(1,0,g.m.paths[0].length-.01);g.step();assert.equal(g.play,'loss');assert.deepEqual(ready,g.startSnap);assert.deepEqual(ready,Battle.resume(g.startSnap).snapshot());
g=new Battle(1);g.wave=g.m.waves-1;g.start();g.complete();assert.equal(g.play,'win');let gg=Battle.resume(g.snapshot());assert.equal(gg.play,'win');assert(gg.toEndless());gg.start();assert.equal(gg.wave,15);assert(gg.endless);
pass('loss, retry, persisted victory and endless continuation');
for(let stage=0;stage<4;stage++){
 for(let mode=0;mode<3;mode++){
  g=new Battle(stage,mode);g.start();
  for(let wave=1;wave<=8&&!g.finished;wave++){
    ticks(g,6000);if(!g.finished)g.start()
  }
  assert.equal(g.play,'loss');
 }
}
pass('all maps and modes punish idle play');
console.log('all tests passed');
