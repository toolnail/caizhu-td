'use strict';
// Use the actual gameplay poses and frame interpolation. A renderer can move
// a perfectly valid simulation point off the path, notably on the top row.
const fs=require('node:fs'),path=require('node:path'),{test}=require('node:test');
const assert=require('node:assert/strict');
const {core,Battle,STAGES,EXPRESS,CAST,viewFrame,unpackFrame,roadPose,roadDistance,dist2,makeRoute}=require('./common.cjs');
const read=k=>fs.readFileSync(path.join(__dirname,'../src',k+'.js'),'utf8');
const rig=['scene','motion','gait','feet','parade','wardrobe','stride'].map(read).join('\n');
const app=read('main'),tween=app.slice(app.indexOf('function tweenFrames'),app.indexOf('async function action'));
const {setScene,boots,sample,guest,anchors,fitVitals}=new Function('document','prefs',core+'\n'+rig+'\n'+tween+`
 let game,accumulator,receiveAt=0,tweenDuration;
 function setScene(g,phone){game=g;handheld=phone}
 function anchors(e){
   const q=motionState(e,game),h=enemySize(e,game);
   return {...feetAt(e,h,q.lift,true),q,h};
 }
 function boots(e){
   const {foot,zoom,q}=anchors(e);
   if(q.skin===10){
     const breadth=.62+.38*Math.abs(q.side);
     return [true,false].flatMap(front=>[true,false].map(near=>{
       const a=ponyBeat(q,front,near,0,breadth);
       return [e.x+a.x*q.dir*zoom,foot+a.sole*zoom,a.sole>-3];
     }));
   }
   return [1,-1].map(s=>{
     const a=groundFoot(q,groundStride(q),s);return [e.x+a.x*zoom,foot+a.sole*zoom,a.planted];
   });
 }
 function sample(e,to,t){
   trackStart(e);accumulator=t*STEP;
   const save={...e};Object.assign(e,to);
   const a=sampleMotion(e,game),pos={x:a.x,y:a.y};
   Object.assign(e,save);return pos;
 }
 function guest(a,b,t){
   game=b;tweenFrames(a,b);interpolate(receiveAt+t*tweenDuration);return game.foes[0];
 }
 return {setScene,boots,sample,guest,anchors,fitVitals};`)({getElementById:()=>({getContext:()=>null})},{reduce:false});
const maps=[...STAGES,...EXPRESS.flatMap(m=>m.ways)];
const routes=maps.flatMap(m=>m.paths);
const R=39;
function checkRoad(path,x,y,what){
 const miss=path.distance2(x,y);
 if(miss>R*R+1e-7)assert.fail(what+' @ '+x.toFixed(1)+','+y.toFixed(1)+' is '+Math.sqrt(miss).toFixed(1)+' from the road centre');
}

test('all layouts keep shadows and ice on the painted road at maximum passing offsets',()=>{
 // Probe every lane including both incoming directions of each escort track.
 // A superellipse box would fail at a rounded cap, so sample the real ellipse.
 let cases=0;
 const ring=Array.from({length:16},(_,i)=>[30*Math.cos(i*Math.PI/8),11*Math.sin(i*Math.PI/8)]);
 const g={foes:[]};setScene(g,true);
 for(const lane of routes){
   for(let i=0,n=Math.ceil(lane.length/16);i<=n;i++){
     const d=lane.length*i/n,p=lane.at(d);
     for(const flank of [-29,29]){
       const e={...roadPose(lane,d,flank),type:8,skin:44,boss:true,freeze:1,cold:1,march:d,id:1,hit:0};
       const {contact,foot}=anchors(e);
       assert.ok(dist2(e,p)<=49.0001);
       assert.equal(contact,foot);
       for(const [dx,dy] of ring)checkRoad(lane,e.x+dx,contact-1+dy,'ice');
       cases++;
     }
   }
 }
 assert.ok(cases>20000);
});
test('every outfit keeps its planted soles on horizontal, vertical and curved lanes',()=>{
 const g=new Battle(0,1,0);
 const turns=[[[180,154],[360,154],[360,334]],[[540,334],[360,334],[360,154]],
              [[180,334],[360,334],[360,154]],[[540,154],[360,154],[360,334]]]
               .map(a=>makeRoute(a,43));
 let checked=0;
 for(const phone of [true,false]){
   setScene(g,phone);
   for(const [skin,a] of CAST.entries()){
     const e=g.spawn(a.role,0,0,1,false,3,skin);
     e.land=3;
     for(const path of turns)for(let i=0;i<=80;i++){
       const d=path.length*i/80;
       for(const flank of [-29,29]){
         Object.assign(e,roadPose(path,d,flank),{march:d,freeze:i%5===0?1:0});
         for(const [x,y,ground] of boots(e))if(ground){
           checkRoad(path,x,y,a.name+' d='+Math.round(d));
           checked++;
         }
       }
     }
     g.foes.length=0;
   }
 }
 assert.ok(checked>40000);
});
test('local and remote frames follow distance around a bend, even while being pushed back',()=>{
 const g=new Battle(0,1,0,()=>{},true,36,true,{split:true});
 const path=g.way.paths[0],e=g.spawn(20,0,0,1,false,2);
 const corner=roadDistance(path,180,154);
 setScene(g,true);e.glide=1.1;
 for(const dir of [-1,1]){
   g.moveTo(e,corner-dir*52);const start=viewFrame(g),from={...e};
   g.moveTo(e,corner+dir*52);const end=viewFrame(g),to={...e};
   Object.assign(e,from);
   for(const t of [0,.1,.25,.5,.8,1]){
     const p=path.at(from.d+(to.d-from.d)*t);
     setScene({way:g.way,foes:g.foes},true);
     assert.ok(dist2(sample(e,to,t),p)<1e-6);
     const q=guest(unpackFrame(start),unpackFrame(end),t);
     assert.ok(dist2(q,p)<.001);
   }
   // Optional travel coordinates remain compatible with older room frames.
   delete end.travel;
   const legacy=unpackFrame(end).foes[0];
   assert.ok(dist2(legacy,to)<.001);
   assert.throws(()=>unpackFrame({...end,travel:[]}));
   assert.throws(()=>unpackFrame({...end,travel:[[NaN,4]]}));
 }
});
test('a tunnel is a single jump, even if its exit is one cell from the entrance',()=>{
 const g=new Battle(0,1,0,()=>{},true,36);
 const e=g.spawn(1,0,5,1,false,2);
 const shortLoop=makeRoute([[180,244],[360,244],[360,334],[180,334]],43);
 const lane=g.way.paths[0];
 // Test a long-distance jump on the map, then a hairpin with a near exit.
 const from=viewFrame(g);g.moveTo(e,lane.length-8);
 const end=viewFrame(g);
 assert.ok(dist2(guest(unpackFrame(from),unpackFrame(end),.5),e)<.001);
 setScene({way:{paths:[shortLoop]}},true);
 const a={id:1,r:0,march:0,d:0,flank:0,...shortLoop.at(0)};
 const b={...a,d:shortLoop.length,...shortLoop.at(shortLoop.length)};
 assert.deepEqual(sample(a,b,.5),{x:b.x,y:b.y});
 const frame=foe=>({way:{paths:[shortLoop]},foes:[foe],missiles:[],sites:[],fields:[]});
 const live=guest(frame(a),frame(b),.5);
 assert.equal(live.x,b.x);assert.equal(live.y,b.y);assert.equal(live.tween,undefined);
});

test('stacked attackers keep separate health bars with priority for a focused target',()=>{
 const labels=Array.from({length:7},(_,i)=>({
   x:490+i%2*7,cy:214,head:146,h:120,small:false,picked:i===0,status:'冰',
   e:{id:i,boss:false,shield:0,hp:5,max:12}
 }));
 fitVitals(labels);
 const visible=labels.filter(l=>!l.hidden);
 assert.ok(visible.length>=3);assert.equal(labels[0].hidden,false);
 assert.equal(labels[0].head,146);
 assert.equal(labels.filter(l=>l.status).length,1);
 for(const a of visible)for(const b of visible)if(a!==b)assert.ok(Math.abs(a.head-b.head)>=12);
});
