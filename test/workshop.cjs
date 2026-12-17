'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Battle,TOWERS,TYPES,INVENTION_START,newSite,makeRoute,STEP,viewFrame,unpackFrame,validFrame,
  deckFor,purchase,PROTOCOL}=require('./common.cjs');
const close=(a,b,why='')=>assert.ok(Math.abs(a-b)<.001,why+' '+a+' != '+b);

// A repeatable firing lane. Use the real firing, impact, upgrade and field code.
function lane(id,level=0){
 const log=[],g=new Battle(0,1,0,e=>log.push(e),true);
 g.nextWave();g.m={...g.m,paths:[makeRoute([[0,270],[1200,270]])]};
 g.goal=g.m.paths[0].end;g.sites=[];
 function add(name,x=375,y=355,owner=0,l=0){
   const s=newSite(++g.serial,x,y,TYPES[name],owner);s.l=l;g.sites.push(s);
   return s;
 }
 const t=add(id,375,355,0,level),power=g.attackPower(t);
 function spawn(d=375,type=0){
   const e=g.spawn(type,0,d);e.hp=e.max=5000;return e;
 }
 function land(){
   const shots=g.missiles.splice(0);for(const p of shots)g.impact(p);
   return shots;
 }
 function fire(...foes){g.attack(t,foes);return land()}
 function tick(seconds){for(let k=0;k<Math.ceil(seconds/STEP);k++)g.tickFields(STEP)}
 return {g,t,add,spawn,land,fire,log,power,tick};
}

test('water winds back the fourth cast, wet targets conduct extra damage and a relay hits the return line',()=>{
 const {g,t,spawn,add,fire,power}=lane('water');
 const a=spawn(),b=spawn(455);const pulse=a.pulse;
 for(let i=0;i<3;i++)fire(a);
 close(a.pulse,pulse);assert.ok(a.wet);
 assert.equal(fire(a)[0].value,1);close(a.pulse,pulse+.5);
 close(a.max-a.hp,power*4.64);
 const before=a.hp;t.x=523;t.y=272;
 const coil=add('coil',360,345,1);
 g.attack(coil,[a]);close(before-a.hp,g.attackPower(coil)*1.5);assert.ok(b.hp<b.max);
});
test('rocket is more powerful beyond two cells and the splash never strikes the centre twice',()=>{
 const {spawn,fire,power}=lane('rocket');
 const a=spawn(360),b=spawn(562),c=spawn(600);
 fire(a);close(a.max-a.hp,power);close(c.hp,c.max);
 assert.equal(fire(b)[0].value,1);close(b.max-b.hp,1.4*power);close(c.max-c.hp,1.4*.72*power);
});
test('an allied shot bursts a bubble once. A secondary hit cannot chain every bubble',()=>{
 const {g,spawn,fire,add}=lane('bubble'),a=spawn(),b=spawn(415),partner=add('water',390,338,1);
 fire(a);fire(b);assert.equal(g.walkingPace(a),0);
 const hp=b.hp;g.hit(a,10,partner);assert.equal(a.bubble,0);assert.ok(b.hp<hp&&b.bubble>0);
 const once=b.hp;g.hit(a,10,partner);close(b.hp,once);
 fire(a);assert.equal(a.bubble,0);
 for(let i=0;i<30;i++)g.walk(b,STEP);assert.equal(b.bubble,0);assert.ok(b.hp<once);
});
test('magnet needs another enemy on the same path. It cannot pull bosses or chain-pull a target',()=>{
 const {spawn,fire}=lane('magnet');
 const a=spawn(400),rear=spawn(300),boss=spawn(403,8);
 rear.r=1;fire(a);close(a.d,400);
 rear.r=0;fire(a);close(a.d,322);assert.ok(rear.hp<rear.max);
 fire(a);close(a.d,322);fire(boss);close(boss.d,403);
});
test('prism splits to one target per side, or concentrates on a lone enemy',()=>{
 const {spawn,fire,power}=lane('prism'),a=spawn();
 fire(a);close(a.max-a.hp,power*1.42);
 const l=spawn(331),r=spawn(422),far=spawn(468);fire(a);
 close(l.max-l.hp,power*.75);close(r.max-r.hp,power*.75);close(far.hp,far.max);
});
test('marble has a finite bounce budget and a single-target bonus',()=>{
 const {spawn,fire,land,power}=lane('marble',2),a=spawn();
 fire(a);close(a.max-a.hp,power*1.78);
 const b=spawn(461);const shots=fire(a);
 for(let k=0;k<5;k++)shots.push(...land());
 assert.deepEqual(shots.map(p=>p.value),[4,3,2,1,0]);assert.ok(b.hp<b.max);
});
test('third uppercut interrupts a mounted rush, horn dispels only inside its cone',()=>{
 const {g,spawn,fire,add}=lane('glove'),a=spawn(375,10),b=spawn(488);
 a.dash=2;fire(a);fire(a);close(a.dash,2);fire(a);assert.ok(!a.dash&&a.freeze>0);
 a.hide=a.boost=b.hide=b.boost=2;
 const h=add('horn');g.attack(h,[a]);assert.ok(!a.hide&&!a.boost);close(b.hide,2);close(b.boost,2);
});
test('dice phases repeat deterministically and each six throws contain every face, including the piercing six',()=>{
 function draw(){
   const {spawn,fire,power}=lane('dice'),party=Array.from({length:5},(_,i)=>spawn(272+i*38));
   const all=[];
   for(let i=0;i<18;i++){
     const a=party[0];a.armor=.9;
     const hp=a.hp,shots=fire(...party),face=shots[0].value;all.push(face);
     assert.equal(shots.length,face%2?face:1);
     if(face===6)close(hp-a.hp,power*2.2);
   }
   for(let j=0;j<18;j+=6)assert.deepEqual(all.slice(j,j+6).sort(),[1,2,3,4,5,6]);
   return all;
 }
 assert.deepEqual(draw(),draw());
});
test('a hoop only catches the first exit, not an airborne traveller',()=>{
 const {g,spawn,fire,tick}=lane('hoop'),a=spawn(),kite=spawn(388,12);
 fire(a);tick(.1);assert.equal(a.bind,0);
 g.moveTo(a,482);g.moveTo(kite,490);tick(.1);assert.ok(a.bind>0);assert.equal(kite.bind,0);
 const hp=a.hp;a.bind=0;g.moveTo(a,377);tick(.1);g.moveTo(a,552);tick(.1);close(a.hp,hp);
});
test('train cars round real corners, hit each traveller once, and ignore fliers',()=>{
 const {g,spawn,fire,power,tick}=lane('train',2);
 const path=makeRoute([[0,270],[433,270],[433,640]],23);g.m.paths=[path];
 const a=spawn(375),b=spawn(455),kite=spawn(452,12);fire(a);
 assert.equal(g.fields.length,4);
 for(let j=0;j<24;j++){
   tick(STEP);
   for(const c of g.fields){
     const point=path.at(c.d);close(c.x,point.x);close(c.y,point.y);close(c.angle,point.angle);
   }
 }
 tick(.5);close(b.max-b.hp,power*.66*4);close(kite.max,kite.hp);assert.equal(g.fields.length,0);
});
test('beam delivers five pulses, follows a moving target, stops on range loss, sale and cancelled clearing',()=>{
 const {g,t,spawn,fire,power,tick}=lane('beam'),a=spawn();
 fire(a);tick(.3);assert.ok(a.scorch>0);g.moveTo(a,456);tick(.26);
 close(g.fields[0].x,a.x);tick(.8);close(a.max-a.hp,5*power);assert.equal(g.fields.length,0);
 fire(a);g.moveTo(a,710);tick(.1);assert.equal(g.fields.length,0);
 const block={id:++g.serial,object:true,feature:1,x:375,y:270,hp:1000,max:1000};g.sites.push(block);g.focus=block;
 fire(block);tick(.2);assert.ok(block.hp<block.max);g.clearFocus();tick(.2);assert.equal(g.fields.length,0);
 const b=spawn();fire(b);g.sites=[];tick(.15);close(b.hp,b.max);
});
test('satellite impact is delayed and cross-shaped. The UFO converts shields to allied reload',()=>{
 const {g,add,spawn,fire,t,tick}=lane('dish'),a=spawn(),b=spawn(480),off=spawn(472);
 off.y=358;fire(a);tick(.4);close(a.hp,a.max);tick(.2);
 assert.ok(b.hp<b.max);close(off.hp,off.max);
 const u=add('ufo',357,339,1);t.cool=2;a.shield=300;g.attack(u,[a]);
 close(t.cool,1.50);assert.ok(a.shield<300);
 a.shield=0;const p=a.pulse;g.attack(u,[a]);close(a.pulse,p+.45);
});
test('hourglass rewinds only forward progress, never fast-forwards or teleports a boss',()=>{
 const {g,spawn,fire,tick}=lane('hourglass'),a=spawn(300),boss=spawn(360,8);
 fire(a);fire(boss);g.moveTo(a,526);g.moveTo(boss,480);tick(1);close(a.d,361);close(boss.d,480);
 fire(a);g.moveTo(a,411);tick(1);close(a.d,411);
 a.timeLock=0;fire(a);g.moveTo(a,352);tick(1);close(a.d,352);
});
test('orbits scale by level and sonar reaches distant hidden enemies later than close ones',()=>{
 const {g,spawn,fire,tick}=lane('orbit',2),a=spawn(),b=spawn(465);
 fire(a);assert.equal(g.fields.length,3);tick(1.5);assert.ok(b.hp<b.max);
 const l=lane('sonar');const c=l.spawn(),d=l.spawn(520,12);c.hide=d.hide=2;
 l.fire(c);l.tick(.36);assert.ok(!c.hide&&d.hide);l.tick(.4);
 assert.ok(!d.hide&&d.land>0&&!l.g.flying(d));
});
test('painted enemies extend splash one more tile when a teammate supplies the hit',()=>{
 const {g,add,spawn,fire,t}=lane('palette');
 const a=spawn(),b=spawn(495),ally=add('pea',408,355,1),solo=add('mint');
 fire(a);g.hit(a,4,solo);close(b.hp,b.max);
 fire(a);g.hit(a,4,ally);assert.ok(b.hp<b.max);assert.equal(a.ink,0);
 close(t.hits,g.players[0].damage-solo.hits);close(g.players[1].damage,4);
});
test('forge uses a partner’s clearing as fuel. Genie earns an off-screen shot after three defeats',()=>{
 const {g,add,spawn,fire,t}=lane('forge'),a=spawn(),b=spawn(420);
 const wall={id:++g.serial,object:true,feature:1,x:362,y:251,hp:1,max:1};g.sites.push(wall);
 const mate=add('pea',337,306,1),lamp=add('genie');g.hit(wall,50,mate);
 assert.equal(t.stock,2);assert.equal(fire(a)[0].value,1);assert.equal(t.stock,1);assert.ok(b.hp<b.max);
 const ahead=spawn(984);
 for(let i=0;i<3;i++)g.hit(spawn(),8000,mate);
 assert.equal(lamp.energy,3);g.attack(lamp,[a]);assert.equal(lamp.energy,0);
 assert.ok(g.missiles.some(p=>p.e===ahead&&p.value===1));
});
test('auger accelerates until retargeted, ice shards do not spawn more shards or shorten existing cold',()=>{
 const {spawn,fire,t,power}=lane('auger'),b={...spawn(),object:true,feature:1};
 fire(b);const interval=t.cool;close(b.max-b.hp,power*2);fire(b);assert.ok(t.cool<interval);
 fire(spawn());close(t.cool,interval);
 const s=lane('icebox'),a=s.spawn();for(let k=0;k<6;k++)s.spawn(375+10*k);
 a.cold=4;s.fire(a);assert.equal(s.g.missiles.length,3);close(a.cold,4);
 s.land();assert.equal(s.g.missiles.length,0);
});
test('a cat tag pays both players at most six times per wave, and cannot pay after sale',()=>{
 const {g,spawn,fire,add,t,log}=lane('lucky'),mate=add('water',369,300,1);
 function finish(){const a=spawn();fire(a);g.hit(a,9000,mate)}
 for(let i=0;i<9;i++)finish();
 assert.equal(t.earned,30);assert.equal(log.filter(e=>e.kind==='gold'&&e.amount===5).length,12);
 g.wave++;finish();assert.equal(t.earned,35);
 g.sites=g.sites.filter(s=>s!==t);finish();assert.equal(t.earned,35);
});
test('every workshop card survives host-to-guest transfer including special projectile values, levels, fields and effects',()=>{
 const missing=new Set(TOWERS.slice(INVENTION_START).map(t=>t.k));
 for(let seed=1;seed<750&&missing.size;seed++)for(let who=0;who<2;who++){
   for(const k of deckFor(0,seed,who)){
     if(!missing.delete(k))continue;
     const events=[],g=new Battle(0,1,0,e=>events.push(e),true,seed,true,{split:seed%2===0});
     const t=purchase(g,who,k);g.players[who].gold=2000;
     for(let i=0;i<2;i++)assert.equal(g.act(who,{op:'upgrade',id:t.id}),'');
     g.nextWave();
     const e=g.spawn(0,0,130);e.hp=e.max=2000;t.shots=3;g.attack(t,[e]);
     function mirror(){
       const f=JSON.parse(JSON.stringify(viewFrame(g))),v=unpackFrame(f);
       assert.ok(validFrame({...f,v:PROTOCOL,seq:1,round:1,votes:[false,false],online:[true,true],ack:[0,0],events}));
       assert.equal(v.getSite(t.id).l,2);
       assert.deepEqual(v.missiles.map(s=>[s.k,s.l,s.value]),g.missiles.map(s=>[s.k,s.l,s.value||0]));
       assert.deepEqual(v.fields.map(s=>s.kind),g.fields.map(s=>s.kind));
       for(const key of ['ink','scorch','coinTag','bubble','wet'])assert.equal(v.foes[0][key],Math.round(e[key]*100)/100);
     }
     mirror();for(const p of g.missiles.splice(0))g.impact(p);mirror();
   }
 }
 assert.deepEqual([...missing],[]);
});
