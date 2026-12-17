'use strict';
// A real pair of event streams and POST commands on an ephemeral loopback
// socket. There is no fixed port, external signaling, or browser automation.
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {once}=require('node:events');
const {makeServer}=require('../server.cjs');
const {plots,PROTOCOL,PREP,pickMap,unpackFrame,validFrame,TOWERS}=require('../core.cjs');

test('two LAN seats, competing for one cell, joint clearing, drop-in and rematch',{timeout:24000},async t=>{
 let now=100;
 // Keep the bamboo map and the shared 2×2 tree on a fixed seed, even
 // when more maps change the width of the weighted draw.
 const roll=Array.from({length:1000},(_,i)=>(i+.5)/1000).find(v=>pickMap(()=>v)===7);
 let firstMap=true;
 const server=makeServer({random:()=>firstMap?(firstMap=false,roll):.292,clock:()=>now,page:'/*ROOM_SERVER*/null'});
 const active=new Set();
 t.after(async()=>{
   for(const session of active)session.stop();
   server.stopRooms();server.closeAllConnections?.();
   await new Promise(ok=>server.close(ok));
 });
 server.listen(0,'127.0.0.1');await once(server,'listening');
 const base='http://127.0.0.1:'+server.address().port;
 assert.match(await (await fetch(base)).text(),/"lan":true/);
 assert.deepEqual(await (await fetch(base+'/health')).json(),{v:PROTOCOL});
 const post=async(action,body={},status=200)=>{
   const res=await fetch(base+'/room/'+action,{method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({v:PROTOCOL,...body})});
   assert.equal(res.status,status,action);return res.json();
 };
 async function connect(seat){
   const {code,token}=seat;
   const controller=new AbortController();
   const res=await fetch(base+'/room/stream?'+new URLSearchParams({v:PROTOCOL,code,token}),{signal:controller.signal});
   assert.ok(res.ok);
   const stream=res.body.pipeThrough(new TextDecoderStream()).getReader();
   let buf='';
   async function next(){
     const end=Date.now()+3500;
     while(Date.now()<end){
       const i=buf.indexOf('\n\n');
       if(i<0){
         const read=await stream.read();
         assert.equal(read.done,false);buf+=read.value;continue;
       }
       const data=buf.slice(0,i);buf=buf.slice(i+2);
       if(!data.startsWith('data:'))continue;
       const pkt=JSON.parse(data.slice(5));assert.ok(validFrame(pkt));return pkt;
     }
     assert.fail('timed out waiting for room data');
   }
   const session={
     async until(check){
       for(let i=0;i<120;i++){
         const f=await next();if(check(f))return f;
       }
       assert.fail('expected update did not arrive');
     },
     stop(){active.delete(session);controller.abort()}
   };
   active.add(session);return session;
 }
 await post('create',{v:PROTOCOL-1},400);
 const one=await post('create'),code=one.code;
 assert.match(code,/^[0-9]{6}$/);
 for(const invalid of ['ABC234','01234','1234567','12 456',123456])await post('join',{code:invalid},400);
 const a=await connect(one);
 const first=await a.until(f=>f.online[0]);assert.equal(first.state,null);
 const two=await post('join',{code});assert.equal(one.p,0);assert.equal(two.p,1);
 const b=await connect(two);
 await post('join',{code},409);
 const frame=await a.until(f=>f.state);
 const initial=unpackFrame(frame.state);
 assert.deepEqual((await b.until(f=>f.state)).state,frame.state);
 assert.notDeepEqual(initial.hands[0],initial.hands[1]);assert.equal(initial.play,'ready');assert.ok(initial.sites.every(t=>t.object));
 const seq=[0,0];
 const send=async(p,c,round=1)=>post('act',{...([one,two][p]),cmd:{...c,round,seq:++seq[p]}});
 for(const op of ['pause','start'])assert.ok((await send(1,{op})).error);
 const pad=initial.land.pads[2];
 const other=TOWERS.find(q=>!initial.hands[0].includes(q.k));
 assert.ok((await send(0,{op:'plant',...pad,k:other.k})).error);
 const result=await Promise.all([0,1].map(p=>send(p,{op:'plant',x:pad.x+(p?26:-29),y:pad.y-5,k:initial.hands[p][0]})));
 assert.equal(result.filter(r=>!r.error).length,1);
 const built=await a.until(f=>f.ack.every((v,j)=>v>=seq[j]));
 const g=unpackFrame(built.state);
 assert.equal(g.built,1);
 const here=g.sites.filter(s=>!s.object&&s.x===pad.x&&s.y===pad.y);assert.equal(here.length,1);
 assert.ok((await send(1-here[0].owner,{op:'sell',id:here[0].id})).error);
 // Buy two adjacent real towers and order them onto a shared four-cell tree.
 const options=plots(g.m).filter(p=>!g.placeError(p.x,p.y));
 const shared=g.sites.find(s=>s.object&&g.land.parcels[s.zone].cells.length===4&&options.filter(q=>Math.hypot(q.x-s.x,q.y-s.y)<150).length>=2);
 assert.ok(shared);
 const near=options.filter(q=>Math.hypot(q.x-shared.x,q.y-shared.y)<150);
 for(const p of [0,1])assert.equal((await send(p,{op:'plant',x:near[p].x,y:near[p].y,k:g.hands[p][0]})).error,'');
 for(const p of [0,1])assert.equal((await send(p,{op:'focus',id:shared.id})).error,'');
 const together=await b.until(f=>f.state.players.every(p=>p.focusId===shared.id));
 const oldGold=together.state.players.map(p=>p.gold);
 now+=8500;
 const cleared=await a.until(f=>f.events.some(e=>e.kind==='clear'&&e.zone===shared.zone));
 assert.equal(cleared.state.prep,PREP-8.5);
 assert.equal(cleared.events.filter(e=>e.kind==='clear'&&e.zone===shared.zone).length,1);
 assert.ok(cleared.state.players.every((p,i)=>p.gold>oldGold[i]&&!p.focusId));
 const after=unpackFrame(cleared.state);
 assert.ok(!after.getSite(shared.id));
 assert.equal((await send(0,{op:'gift'})).error,'');
 await b.until(f=>f.state.players[0].gift>0);
 b.stop();await a.until(f=>!f.online[1]);
 now+=(PREP-8.5+initial.plan.time+1)*1000;
 const next=await a.until(f=>f.state?.wave===2);
 assert.equal(next.state.play,'wave');assert.ok(next.state.foes.length>0);
 const again=await connect(two);
 const returnFrame=await again.until(f=>f.online.every(Boolean));
 const rejoined=unpackFrame(returnFrame.state);
 assert.deepEqual(rejoined.hands,g.hands);assert.equal(rejoined.built,3);
 assert.ok(!rejoined.getSite(shared.id));assert.equal(rejoined.wave,2);
 now+=600000;await a.until(f=>f.state.play==='loss');
 assert.equal((await send(1,{op:'again'})).error,'');
 assert.equal((await send(0,{op:'again'})).error,'');
 const fresh=unpackFrame((await again.until(f=>f.round===2)).state);
 assert.notEqual(fresh.stage,g.stage);assert.notDeepEqual(fresh.hands,g.hands);
 assert.equal(fresh.prep,PREP);assert.equal(fresh.built,0);
 assert.ok((await send(0,{op:'gift'},1)).error);
 await post('leave',one);await post('leave',two);
});
