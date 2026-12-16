'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {Battle,COLS,ROWS,TILE,onVerge,STAGES,EXPRESS,gridCenter,gridKey,plots,groundError,
  TYPES,viewFrame,unpackFrame,TOWERS}=require('./common.cjs');

const board=Array.from({length:COLS*ROWS},(_,i)=>gridCenter(i%COLS,Math.floor(i/COLS)));
const coord=p=>String.fromCharCode(65+p.col)+(p.row+1);
const gameFor=(m,duo,seed=36)=>new Battle(m.stage,1,0,()=>{},duo,seed,!!m.track);
const available=g=>board.filter(p=>!g.placeError(p.x,p.y));
const json=x=>JSON.parse(JSON.stringify(x));
const use=(g,w,p,k=TYPES.pea)=>g.act(w,{op:'plant',x:p.x,y:p.y,k});
const on=(g,p)=>g.sites.find(t=>!t.object&&t.x===p.x&&t.y===p.y);
// Independent oracle: trace the actual walking positions, including every
// future entry, the first/last point and the entire moving goal's journey.
function walked(m){
 const path=new Set();
 for(const route of m.track?m.ways.flatMap(w=>[...w.paths,w.track]):m.paths){
   const count=Math.ceil(route.length/2);
   for(let i=0;i<=count;i++){
     const p=route.at(route.length*i/count);
     const cell=gridKey(p.x,p.y);
     assert.ok(cell>=0,m.name);path.add(cell);
   }
 }
 return path;
}
function clearAll(g){
 const t=g.sites.find(s=>!s.object);
 for(const s of g.sites.slice())if(s.object){
   const z=g.land.parcels[s.zone];
   for(const i of z.cells)assert.ok(g.placeError(board[i].x,board[i].y));
   g.hit(s,s.hp*10,t);
   for(const i of z.cells)assert.equal(g.placeError(board[i].x,board[i].y),'');
 }
}
test('every cell outside the walking paths is eligible, all the way to the edges and flags',()=>{
 for(const m of [...STAGES,...EXPRESS]){
   const paths=walked(m),grass=board.filter(p=>!paths.has(p.index));
   assert.deepEqual(plots(m),grass,m.name);
   for(const p of board)for(const dx of [-44.9,0,44.9])for(const dy of [-44.9,0,44.9]){
     assert.equal(!!groundError(m,p.x+dx,p.y+dy),paths.has(p.index),m.name+' '+coord(p));
   }
   for(const p of [board[0],board.at(-1)]){
     const edge=(p.index?1:-1)*TILE*.51;
     assert.ok(groundError(m,p.x+edge,p.y));assert.ok(groundError(m,p.x,p.y+edge));
   }
   for(const duo of [false,true])for(const seed of [0,1,36,23749,1204534]){
     const g=gameFor(m,duo,seed);
     const occupied=new Set(g.sites.flatMap(s=>s.object?g.land.parcels[s.zone].cells:[gridKey(s.x,s.y)]));
     assert.deepEqual(available(g),grass.filter(p=>!occupied.has(p.index)),m.name);
     if(duo)assert.deepEqual(available(unpackFrame(json(viewFrame(g)))),available(g));
   }
 }
});
test('Windmill Path opens 60 clear cells including the outer garden, 8 verges and all future decks',()=>{
 const g=gameFor(EXPRESS[0],false);
 assert.equal(g.m.name,'风车小路');
 assert.equal(plots(g.m).length,96);
 assert.equal(available(g).length,60);
 assert.equal(available(g).filter(onVerge).length,44);
 assert.deepEqual(available(g).filter(p=>!onVerge(p)).map(coord),'I2 H3 D4 G5 H5 K5 L5 B6 D6 E6 E7 F7 G7 L7 M7 E8'.split(' '));
 g.players[0].gold=6000;
 for(const p of available(g))assert.equal(use(g,0,p),'',coord(p));
 assert.equal(available(g).length,0);
 const oldTowers=g.sites.filter(s=>!s.object).map(t=>t.id);
 const saved=json(g.snapshot()),copy=Battle.resume(saved);
 assert.deepEqual(json(copy.snapshot()),saved);
 for(const b of copy.land.bridges){
   const id=on(copy,b).id;
   copy.cart.stop=b.stop-1;
   copy.park();
   assert.equal(on(copy,b).id,id);
   assert.ok(copy.placeError(b.x,b.y));
 }
 assert.deepEqual(copy.sites.filter(s=>!s.object).map(t=>t.id),oldTowers);
});
test('clear every footprint, fill all grass simultaneously and reject every road in solo and co-op',()=>{
 for(const m of [...STAGES,...EXPRESS])for(const duo of [false,true]){
   const g=gameFor(m,duo),road=walked(m);
   clearAll(g);
   for(const t of g.sites.slice())assert.equal(g.act(t.owner,{op:'sell',id:t.id}),'');
   assert.equal(available(g).length,COLS*ROWS-road.size);
   const cards=g.players.map((p,i)=>{
     p.gold=90000;
     return duo?g.hands[i].find(k=>TOWERS[k].limit===Infinity):TYPES.pea;
   });
   for(const p of board){
     const w=duo?p.index%2:0;
     const before=g.players[w].gold,err=use(g,w,p,cards[w]);
     if(road.has(p.index)){
       assert.ok(err);assert.equal(g.players[w].gold,before);
       continue;
     }
     assert.equal(err,'',m.name+' '+coord(p));
     assert.equal(on(g,p).owner,w);
     const other=duo?1-w:w,coins=g.players[other].gold;
     assert.ok(use(g,other,p,cards[other]));
     assert.equal(g.players[other].gold,coins);
   }
   assert.equal(available(g).length,0);assert.equal(g.sites.length,board.length-road.size);
   const copy=duo?unpackFrame(json(viewFrame(g))):Battle.resume(json(g.snapshot()));
   assert.equal(available(copy).length,0);
   for(const p of board)assert.equal(!!on(copy,p),!road.has(p.index));
   for(const s of g.sites.slice())assert.equal(g.act(s.owner,{op:'sell',id:s.id}),'');
   assert.deepEqual(available(g),plots(m));
 }
});
test('a move releases the previous square immediately for the other player on every escort map',()=>{
 for(const m of EXPRESS){
   const g=gameFor(m,true),t=g.sites.find(t=>!t.object&&t.owner===0);
   const home={x:t.x,y:t.y},b=g.land.bridges[2];
   const view=unpackFrame(json(viewFrame(g)));
   assert.equal(g.act(0,{op:'move',id:t.id,x:b.x,y:b.y}),'');
   assert.equal(g.placeError(home.x,home.y),'');assert.ok(g.placeError(b.x,b.y));
   const updated=unpackFrame(json(viewFrame(g)),view);
   assert.equal(updated.placeError(home.x,home.y),'');
   assert.deepEqual(available(updated),available(g));
   assert.equal(use(g,1,home,g.hands[1][0]),'');
   assert.equal(on(g,home).owner,1);
 }
});

test('all four sides of every map have a buildable outer strip, right up to the last pixel',()=>{
 const edge=board.filter(onVerge);
 assert.equal(edge.length,44);
 for(const m of [...STAGES,...EXPRESS]){
   const g=gameFor(m,false);g.players[0].gold=20000;
   for(const cell of edge){
     const x=cell.x+(cell.col?1:-1)*(TILE*.5-.01),y=cell.y+(cell.row?1:-1)*(TILE*.5-.01);
     assert.equal(use(g,0,{x,y}),'',m.name+' '+coord(cell));
     assert.ok(on(g,cell));
   }
   for(const t of g.sites.filter(t=>!t.object))assert.equal(g.act(0,{op:'sell',id:t.id}),'');
   for(const p of [board[0],board.at(-1)]){
     const offset=(p.index?1:-1)*(TILE*.5+.01);
     assert.ok(use(g,0,{x:p.x+offset,y:p.y}));
     assert.ok(use(g,0,{x:p.x,y:p.y+offset}));
     assert.equal(g.placeError(p.x,p.y),'');
   }
 }
});
