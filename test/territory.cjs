const test=require('node:test');
const assert=require('node:assert/strict');
const {Battle,Room,STAGES,EXPRESS,plots,gridKey,TOWERS,COLS,ROWS,isObstacle,
  viewFrame,validFrame,unpackFrame}=require('./common.cjs');

const copy=v=>JSON.parse(JSON.stringify(v));
const sample=(split,escort,stage=3,seed=36)=>new Battle(stage,1,0,()=>{},true,seed,escort,{split});
function rollRoom(rolls,escort=true){
 const r=new Room(()=>{assert.ok(rolls.length);return rolls.shift()},escort);
 r.enter(0);r.enter(1);return r;
}
test('one 50/50 draw per round, no redraw after rejoin, both modes reroll',()=>{
 for(const escort of [true,false]){
   const draws=[.17,.17,.4999999,.21,.21,.5,.19,.19,0];
   const r=rollRoom(draws,escort);
   for(let round=1;round<=3;round++){
     assert.equal(r.round,round);
     assert.equal(!!r.game.zone,round===2);
     const remaining=draws.length,ref=r.game;
     r.leave(1);r.enter(1);
     assert.equal(r.game,ref);
     const f=copy(r.frame());
     assert.ok(validFrame(f));assert.equal(f.state.split,round===2);
     assert.deepEqual(unpackFrame(f.state).zone,r.game.zone);
     assert.equal(draws.length,remaining);
     if(round===3)break;
     r.game.play='loss';
     for(const p of [0,1])assert.equal(r.command(p,{op:'again',round,seq:round}),'');
   }
   assert.equal(draws.length,0);
 }
 for(const escort of [false,true])assert.equal(new Battle(0,1,0,()=>{},false,8,escort,{split:true}).zone,null);
});
test('every split divides buildable land to within one cell and gives each starter a lane and a clearing',()=>{
 const directions=new Set();
 for(const m of [...STAGES,...EXPRESS])for(const seed of [0,1,36,911,1307141,2147483647]){
   const g=sample(true,!!m.track,m.stage,seed),zone=g.zone,grass=plots(g.m);
   const counts=[0,0],starts=g.sites.filter(t=>!t.object);
   directions.add(zone.vertical);
   assert.equal(starts.length,2);assert.equal(zone.cells.length,COLS*ROWS);
   for(const q of grass)counts[zone.cells[q.index]]++;
   assert.ok(Math.abs(counts[0]-counts[1])<=1,m.name);
   assert.deepEqual(zone,unpackFrame(copy(viewFrame(g))).zone);
   for(const s of starts){
     assert.equal(zone.cells[gridKey(s.x,s.y)],s.owner);
     assert.equal(g.section(s.x,s.y),null);
     assert.ok(m.paths.some(p=>p.distance2(s.x,s.y)<g.radius(s)**2),m.name);
     assert.ok(g.sites.some(t=>isObstacle(t)&&g.canReach(s,t)),m.name);
   }
   // Ownership covers the entire footprint, even after a shared tree falls.
   for(const s of [...g.sites])if(s.object)g.freeLand(s,0);
   for(const q of grass){
     const owner=zone.cells[q.index];
     if(starts.some(s=>s.x===q.x&&s.y===q.y))continue;
     assert.equal(g.placeError(q.x,q.y,owner),'');
     assert.match(g.placeError(q.x,q.y,1-owner),/队友/);
   }
 }
 assert.equal(directions.size,2);
});
test('room rejects cross-border planting and transfer even if client forges owner or split flag',()=>{
 for(const escort of [false,true])for(const split of [true,false])for(const owner of [0,1]){
   const r=rollRoom([.85,.85,split?.85:.17],escort),g=r.game;
   const order=cmd=>r.command(owner,{round:1,seq:r.lastCmd[owner]+1,owner:1-owner,split:false,...cmd});
   const grass=plots(g.m).filter(q=>!g.placeError(q.x,q.y));
   const other=grass.find(q=>!g.zone||g.zone.cells[q.index]!==owner);
   const mine=grass.filter(q=>q!==other&&(!g.zone||g.zone.cells[q.index]===owner));
   const p=g.players[owner],before=p.gold,k=g.hands[owner][2],price=TOWERS[k].cost[0];
   const plant=q=>order({op:'plant',k,x:q.x,y:q.y});
   if(split){
     const state=copy(viewFrame(g));
     assert.match(plant(other),/队友/);
     assert.deepEqual(copy(viewFrame(g)),state);
   }
   assert.equal(plant(split?mine[0]:other),'');
   const t=g.sites.at(-1);
   assert.equal(t.owner,owner);assert.equal(p.gold,before-price);
   assert.equal(t.x,(split?mine[0]:other).x);
   if(!escort)continue;
   const move=q=>order({op:'move',id:t.id,x:q.x,y:q.y});
   if(split){
     const state=copy(viewFrame(g));
     assert.match(move(other),/队友/);assert.deepEqual(copy(viewFrame(g)),state);
   }
   assert.equal(move(mine[1]),'');assert.equal(p.moves,0);
   assert.equal(t.x,mine[1].x);assert.equal(t.y,mine[1].y);assert.equal(p.gold,before-price);
   assert.deepEqual(unpackFrame(copy(r.frame().state)).zone,g.zone);
 }
});
test('malformed region frames rejected, join view matches host in both rounds',()=>{
 const g=sample(true,true),v=copy(viewFrame(g)),prev=unpackFrame(v);
 for(const split of [undefined,null,0,1,'false',[]])assert.throws(()=>unpackFrame({...v,split},prev));
 const other=plots(g.m).find(q=>g.zone.cells[q.index]===1);
 const broken=copy(v);broken.sites[0][1]=other.x;broken.sites[0][2]=other.y;
 assert.throws(()=>unpackFrame(broken));
 const full=sample(false,true);
 assert.equal(unpackFrame(viewFrame(full),prev).zone,null);
 assert.deepEqual(unpackFrame(viewFrame(g),unpackFrame(viewFrame(full))).zone,g.zone);
});
