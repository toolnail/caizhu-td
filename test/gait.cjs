'use strict';
// Exercise the actual browser motion code with a stub for the two canvas
// handles. No simulated world writes or rasterization are needed here.
const fs=require('node:fs'),path=require('node:path'),{test}=require('node:test');
const assert=require('node:assert/strict');
const {core,CAST}=require('./common.cjs');
const rig=['scene','motion','gait','feet','parade','wardrobe','stride']
 .map(name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8')).join('\n');
const {modelRunner,motionState,groundFoot,groundStride,ponyBeat,toeBeat,strideLength,
       ENEMY_SCALE,ACTOR_HEIGHT,LOWER_INK,SEAMS,steadyRun,planStrides,strideId,strideDemand}=new Function('document','prefs','ANDROID',core+'\n'+rig+
 '\nreturn {modelRunner,motionState,groundFoot,groundStride,ponyBeat,toeBeat,strideLength,'+
 'ENEMY_SCALE,ACTOR_HEIGHT,LOWER_INK,SEAMS,steadyRun,planStrides,strideId,strideDemand}')({getElementById:()=>({getContext:()=>null})},{reduce:false},true);
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} ≠ ${b}`);
function poseAt(k,t,angle=0,status={}){
 const e=Object.assign(modelRunner(k),{angle,id:0,pulse:1.2,land:1},status);
 const size=ENEMY_SCALE[k]/ACTOR_HEIGHT[k]*(e.mini?.68:1);
 e.march=t*strideLength(e.type,!!CAST[k].special)*size;
 return motionState(e,{galleryTime:.5});
}
test('only repeated straight runs share poses, never the wings, turns or isolated walkers',()=>{
 const right=poseAt(0,.3).e,up=poseAt(0,.3,-Math.PI/2,{face:-1}).e;
 const turn=poseAt(1,.31,.47).e,frozen=poseAt(0,.24,0,{freeze:2}).e;
 const unique=poseAt(2,.4).e;
 planStrides([right,right,right,up,up,turn,turn,frozen,unique]);
 assert.equal(strideDemand[strideId(0,1,0,1)],3);
 assert.equal(strideDemand[strideId(0,0,-1,-1)],2);
 assert.equal(strideDemand[strideId(0,0,-1,1)],0);
 assert.equal(strideDemand[strideId(1,1,0,1)],0);
 assert.ok(strideDemand[strideId(2,1,0,1)]<2);
 planStrides([right]);assert.equal(Math.max(...strideDemand),0);
 for(const k of [12,19,24,48])assert.ok(!steadyRun(poseAt(k,.21)));
});
test('a planted sole stays put while the body moves in either direction',()=>{
 for(const k of [0,1,5,8,9,13,18,21,28,36,37,45,53]){
  for(const dir of [1,-1])for(const mini of [false,true]){
   const contacts=[];
   const scale=ENEMY_SCALE[k]/ACTOR_HEIGHT[k]*(mini?.68:1);
   for(let i=0;i<=32;i++){
     const q=poseAt(k,i/96,dir===1?0:Math.PI,{mini});
     const f=groundFoot(q,groundStride(q),-1);
     assert.ok(f.planted);close(f.sole,f.ground);
     contacts.push(dir*q.e.march+f.x*scale);
   }
   for(const x of contacts)close(x,contacts[0]);
  }
 }
});
test('both steps roll through push-off and wrap without a pop',()=>{
 for(const [length,sprint,heavy,kid] of [[60,true,false,false],[54,false,true,false],
  [49,false,false,false],[45,false,false,true],[49,true,false,true]]){
   const hold=sprint?.36:heavy?.47:.421;
   const beat=t=>toeBeat((t+1)%1,length,sprint,heavy,kid);
   for(const u of [0,.243,.845,1]){
     const t=hold+(1-hold)*u,a=beat(t-.000001),b=beat(t+.000001);
     for(const key of ['forward','up','pitch'])close(a[key],b[key],.001);
     if(u===0||u===1)close((b.forward-a.forward)/.000002,-length,.02);
   }
   const samples=Array.from({length:120},(_,i)=>beat(i/120));
   assert.ok(samples.some(f=>f.up>4&&f.pitch>.5));
   assert.ok(samples.some(f=>f.up>0&&f.forward>0&&f.pitch<0));
 }
});
test('every outfit has its own hem or a saddle, with finite poses through a whole turn',()=>{
 assert.equal(SEAMS.length,CAST.length);
 for(const k of CAST.keys()){
  if(k===10)continue;
  assert.match(LOWER_INK[k],/^M/);
  for(let j=0;j<96;j++){
   const q=poseAt(k,j/96,j*Math.PI/48);
   const p=groundStride(q);
   const feet=[-1,1].map(s=>groundFoot(q,p,s));
   for(const f of feet){
     for(const key of ['x','sole','rootX','rootY','pitch','ground'])assert.ok(Number.isFinite(f[key]));
     assert.ok(f.sole<=f.ground&&f.sole<4&&f.sole>-15);
     assert.ok(f.rootY<f.sole&&Math.abs(f.x)<25);
   }
   assert.notEqual(feet[0].front,feet[1].front);
   if(Math.abs(q.side)<.001)assert.ok(feet[1].x-feet[0].x>14);
  }
 }
});
test('freezing or catching the egg stops the stride, jumps and landings have no false support',()=>{
 for(const k of [0,1,8,18,21,27,37,51]){
   for(const key of ['bite','freeze','sleep','bind','charge']){
    const pose=t=>poseAt(k,t,0,{[key]:.31});
    const a=pose(.17),b=pose(.65);
    assert.equal(a.drive,0);assert.ok(!steadyRun(a));
    for(const s of [-1,1]){
     const leg=q=>groundFoot(q,groundStride(q),s);
     assert.ok(leg(a).planted);close(leg(a).x,leg(b).x);close(leg(a).sole,leg(b).sole);
    }
   }
 }
 for(const [k,status] of [[13,{hop:.26}],[23,{hop:.31}],[18,{drop:1}],[20,{glide:.72}],[19,{land:0}]]){
   const q=poseAt(k,.19,0,status);
   for(const s of [-1,1]){
     const f=groundFoot(q,groundStride(q),s);
     assert.ok(!f.planted&&f.sole<f.ground);
   }
 }
});
test('the mount trots in diagonal pairs and lifts only the forelegs while rearing',()=>{
 const a=poseAt(10,.17),b=poseAt(10,.17,0,{dash:.4});
 close(a.phase,b.phase);close(a.span,b.span);
 for(const near of [true,false])for(const front of [true,false]){
   const f=ponyBeat(a,front,near,0,1);
   const lift=(near?0:-2.67)-f.sole;
   if(near===front)close(lift,0);else assert.ok(lift>4);
   const r=ponyBeat(poseAt(10,.25,0,{charge:.2}),front,near,1,1);
   close((near?0:-2.67)-r.sole,front?18.8:0);
 }
});
