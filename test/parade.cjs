'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {Battle,CAST,STEP,STAGES,EXPRESS,TOWERS,TYPES,Room,rngSeed,validFrame,unpackFrame,viewFrame,
       newSite,buildWave,core,outlet}=require('./common.cjs');
const {TECHNIQUE,throwAngle,advanceShot,STAR_RADIUS}=new Function(core+';return {TECHNIQUE,throwAngle,advanceShot,STAR_RADIUS}')();
const close=(x,y,epsilon=1e-7)=>assert.ok(Math.abs(x-y)<epsilon,x+' vs '+y);
// Exercise the actual demonstration battles without a browser or a room.
const {visitorTrial,visitorStep,trialBattle}=new Function(core+
 '\nconst CAST_PAGES=[],PAINT_TIMES={},$=()=>null;\n'+readFileSync(join(__dirname,'../src/trial.js'),'utf8')+
 '\nreturn {visitorTrial,visitorStep,trialBattle}')();
test('every visitor demonstrates its ability, with visible targets for moves that need them',()=>{
 for(let k=0;k<CAST.length;k++){
   const d=visitorTrial(k),{g}=d;
   const marks=new Set();
   if(k===10)assert.equal(g.sites.length,1,'show the tower delayed by the hoof strike');
   for(let tick=0;tick<135;tick++){
     visitorStep(d);
     for(const t of g.sites)if(t.web||t.jam||t.rime||t.moon)marks.add(t.id);
   }
   assert.ok(g.usedMove,CAST[k].name);
   if([9,11,17,22,48,49].includes(k))assert.equal(marks.size,k===48?2:1,CAST[k].name);
 }
});
test('each tower and level takes a real shot before its showcase resets',()=>{
 for(const [k,q] of TOWERS.entries())for(let level=0;level<3;level++){
   const {g,t}=trialBattle(k,level);
   for(let tick=0;!t.shots&&tick<168;tick++)g.step();
   assert.ok(t.shots>0,q.id+' / '+level);
 }
});
test('skill cues respect mute, the live room, and simultaneous attack limits',()=>{
 const audioSource=readFileSync(join(__dirname,'../src/audio.js'),'utf8');
 const tracks=JSON.parse(readFileSync(join(__dirname,'../assets/music/tracks.json'),'utf8'));
 const api=new Function('TRACKS',core+'\n'+audioSource+`
   const prefs={audio:true},document={hidden:false},notes=[];
   let game=null;
   audio={currentTime:0};note=(...a)=>notes.push(a);
   return {demoCue,combatCue,prefs,document,notes,room:g=>{game=g},advance:()=>audio.currentTime++}
 `)(tracks);
 const fire={kind:'fire',k:TYPES.mint},hoof={kind:'talent',skin:10};
 api.prefs.audio=false;api.demoCue(fire);
 api.prefs.audio=true;api.document.hidden=true;api.combatCue(hoof);
 api.document.hidden=false;api.room({duo:true});api.demoCue(fire);api.demoCue(hoof);
 assert.equal(api.notes.length,0);
 api.combatCue(hoof);assert.equal(api.notes.length,3);
 api.combatCue(hoof);assert.equal(api.notes.length,3);
 api.room(null);api.demoCue(fire);
 const n=api.notes.length;assert.ok(n>3);
 api.demoCue(fire);assert.equal(api.notes.length,n);
 for(let k=0;k<TOWERS.length;k++){
   api.advance();
   const before=api.notes.length;
   api.demoCue({kind:'fire',k});
   assert.ok(api.notes.length>before,TOWERS[k].name);
 }
});
function field(duo=false){
 const signs=[],g=new Battle(1,1,0,e=>signs.push(e),duo,74,false);
 g.sites=[];g.nextWave();g.heroCool=900;g.plan={events:[{time:999}],time:1000};
 const spawn=(skin,d=288,r=0)=>g.spawn(CAST[skin].role,r,d,4,false,4,skin);
 return {g,signs,spawn};
}

test('front and flank follow the same deterministic score in every room and lane',()=>{
 const beats=new Set();
 for(const trip of [false,true])for(const m of trip?EXPRESS:STAGES){
   for(const w of [1,2,5,m.waves])for(const seed of [0,237,391,2147483647]){
     const args=[m.stage,w,false,true,seed,trip],a=buildWave(...args),b=buildWave(...args);
     assert.deepEqual(a,b);
     assert.equal(a.events[0].time,0);
     if(w===1){assert.equal(a.events[0].skin,0);assert.ok(a.events.some(e=>CAST[e.skin].special))}
     if(m.paths.length>1){
       const [first,next]=a.events;
       assert.ok(next.time>=.2&&next.time<.68);
       assert.notEqual(first.route,next.route);
       if(trip)assert.notEqual(first.route%2,next.route%2);
       beats.add(a.events.slice(0,6).map(e=>Number(e.route===first.route)).join(''));
     }
     assert.equal(new Set(a.events.map(e=>e.route)).size,m.paths.length);
     for(const e of a.events)assert.equal(CAST[e.skin].role,e.type);
     assert.ok(a.time-a.events.at(-1).time<1.32);
   }
 }
 assert.equal(beats.size,4);
});
test('close walkers separate smoothly, dashes can pass, a pilot banks and comes down',()=>{
 const {g,spawn}=field(),leader=spawn(0,275),back=spawn(0,252);
 for(let i=0;i<46;i++){g.walk(leader,STEP);g.walk(back,STEP)}
 assert.ok(leader.d-back.d>61&&leader.d-back.d<80);
 back.dash=.95;
 for(let i=0;i<29;i++){g.walk(leader,STEP);g.walk(back,STEP)}
 assert.ok(back.d>leader.d);
 const pilot=spawn(20,320,1);pilot.pulse=0;
 const recorded=[];
 for(let i=0;i<63;i++){g.walk(pilot,STEP);recorded.push(pilot.glide)}
 assert.ok(recorded[0]>1.3&&recorded.at(-1)===0);
 assert.ok(recorded.filter(a=>a>0&&a<1.44).length>28);
 assert.ok(recorded.slice(1).every((a,i)=>a<=recorded[i]));
});
test('a short glide still takes off at road level and lands before reaching the egg',()=>{
 const {g,spawn}=field(),pilot=spawn(20,0);
 const end=pilot.left;
 g.moveTo(pilot,end-123);pilot.pulse=0;
 g.walk(pilot,STEP);
 assert.ok(pilot.glide>1.25&&pilot.glide<1.44);
 const span=pilot.flightSpan;
 for(let i=0;i<6;i++){pilot.slow=.3;pilot.cold=2;g.walk(pilot,STEP)}
 close(pilot.glide,1.44*(pilot.flight-pilot.d)/span);
 pilot.pulse=0;g.walk(pilot,STEP);
 close(pilot.flightSpan,span);
 g.moveTo(pilot,end-40);pilot.glide=pilot.pulse=0;
 g.walk(pilot,STEP);assert.equal(pilot.glide,0);
});
test('combination preview accounts for the actual arrival tick of each of the five stars',()=>{
 const {g,spawn}=field(true),t=spawn(0);
 g.act(0,{op:'cast',k:0});g.act(1,{op:'cast',k:1,x:t.x,y:t.y});
 assert.equal(g.fields.length,5);
 for(const [i,a] of g.fields.entries()){
   t.freeze=Math.ceil(a.life/STEP)*STEP-.001;
   assert.ok(g.canCombo(t,1));assert.ok(!g.willCombo(t,1,i));
   t.freeze+=.002;
   assert.ok(g.willCombo(t,1,i));assert.ok(!g.willCombo(t,0,i));
 }
 assert.equal(g.skillCooldown(0),g.players[0].cd[0]);
 assert.equal(g.skillCooldown(1),g.players[1].cd[1]);
});
test('flower gift, corner acceleration and bronze armour depend on the worn costume',()=>{
 const {g,spawn,signs}=field();
 const a=spawn(36),b=spawn(0,369),c=spawn(0,198);
 c.hp*=.25;b.hp*=.82;const low=c.hp,high=b.hp;
 g.hit(a,a.max*2);assert.ok(c.hp>low);close(b.hp,high);
 assert.equal(signs.find(e=>e.kind==='aura').skin,36);
 const arm=spawn(38);g.hit(arm,100);close(arm.max-arm.hp,42);
 g.hit(arm,arm.max*.5,null,true);close(arm.armor,.23);assert.ok(arm.boost);
 const runner=spawn(37,0,1);
 for(let i=0;i<220&&!runner.boost;i++)g.walk(runner,STEP);
 assert.ok(runner.boost>.5&&runner.pulse>=2.6);
});
test('mini buns take off, the nurse dresses one wound and the moon dash is counterable',()=>{
 const {g,spawn,signs}=field(),bun=spawn(39);
 g.hit(bun,bun.max*2);
 const minis=g.foes.filter(a=>a.mini);
 assert.equal(minis.length,2);assert.ok(minis.every(a=>g.flying(a)&&a.skin===36));
 const nurse=spawn(40),low=spawn(0),other=spawn(0);
 low.hp*=.22;other.hp*=.8;low.expose=low.sauce=2;
 nurse.pulse=0;g.enemySkill(nurse,STEP);
 close(other.hp/other.max,.8);assert.ok(low.hp>low.max*.4);assert.equal(low.expose+low.sauce,0);
 assert.equal(signs.find(e=>e.skin===40).points.length,1);
 const thief=spawn(41);thief.pulse=0;g.enemySkill(thief,STEP);
 assert.ok(thief.hide>0&&thief.dash>thief.hide);
});
test('drummer advances two casts, a star guard picks two weakest, queen calls a mixed retinue once',()=>{
 const {g,spawn,signs}=field(),drum=spawn(42),team=[spawn(4),spawn(22),spawn(20)];
 for(const [i,a] of team.entries()){a.hp*=.4+.16*i;a.pulse=1}
 drum.pulse=0;g.enemySkill(drum,STEP);
 assert.deepEqual(team.map(e=>e.pulse),[.5,.5,1]);
 assert.ok(team.every(e=>e.boost>1));
 const wizard=spawn(43);wizard.pulse=0;g.enemySkill(wizard,STEP);
 assert.deepEqual(team.map(e=>e.shield>0),[true,true,false]);
 const queen=spawn(44);queen.hp*=.4;
 const n=g.foes.length;
 g.enemySkill(queen,STEP);g.enemySkill(queen,STEP);
 assert.deepEqual(g.foes.slice(n).map(a=>a.skin),[29,38,13]);
 assert.ok(signs.some(e=>e.kind==='rally'&&e.skin===44));
});
test('72 wind-ups have real outlets and every flight ends at the current moving target',()=>{
 const {g,spawn}=field(),e=spawn(0);
 assert.equal(new Set(TECHNIQUE.map(a=>a.grip)).size,42);
 for(const q of TOWERS)for(const l of [0,1,2]){
   const t=newSite(1,e.x-135,e.y-57,q.k,0);t.l=l;
   t.aim=throwAngle(t,e);
   const begin=outlet(t);g.launch(t,e,1,t);
   const p=g.missiles.pop();
   close(p.x,begin.x);close(p.y,begin.y);close(p.angle,t.aim);
   let last=0;
   for(let i=1;i<=30;i++){
     p.age=p.duration*(i/30);e.x+=.25;e.y-=.15;
     const end=advanceShot(p);
     assert.ok(Number.isFinite(p.x+p.y+p.angle));
     assert.equal(end,i===30);
     if(i<30)assert.ok(Math.hypot(p.x-begin.x,p.y-begin.y)<265);
     last=p.age;
   }
   assert.equal(last,p.duration);close(p.x,e.x);close(p.y,e.y-19);
 }
});
test('single-player and team frost chains award a bonus once, never to late or dry visitors',()=>{
 for(const duo of [false,true]){
   const {g,spawn,signs}=field(duo),p=duo?1:0;
   const frozen=spawn(0),dry=spawn(18);frozen.max=frozen.hp=dry.hp=dry.max=1e4;
   assert.equal(g.act(0,{op:'cast',k:0}),'');
   const late=spawn(0);late.max=late.hp=1e4;
   assert.ok(g.canCombo(frozen,p));assert.ok(!g.canCombo(late,p)&&!g.canCombo(dry,p));
   if(duo)assert.ok(!g.canCombo(frozen,0));
   assert.equal(g.act(p,{op:'cast',k:1,x:frozen.x,y:frozen.y}),'');
   const power=g.fields[0].power;
   assert.ok(g.fields.length===5&&g.fields.every(a=>a.radius===STAR_RADIUS));
   for(let i=0;i<43;i++)g.tickFields(STEP);
   close(1e4-frozen.hp,power*5.5);close(1e4-dry.hp,power*5);close(1e4-late.hp,power*5);
   close(g.players[p].damage,power*15.5);
   assert.ok(!g.canCombo(frozen,p));assert.equal(signs.filter(e=>e.kind==='meteor'&&e.points.length).length,1);
 }
});
test('casting first, then teammate frost before impact works on both screens and reconnects',()=>{
 const room=new Room(rngSeed(37),true);room.enter(0);room.enter(1);
 const g=room.game;g.nextWave();const e=g.spawn(0,0,120,10);
 assert.equal(g.act(1,{op:'cast',k:1,x:e.x,y:e.y}),'');
 g.tickFields(.2);assert.equal(g.act(0,{op:'cast',k:0}),'');
 const f=room.frame();assert.ok(validFrame(f));
 const v=unpackFrame(f.state);
 assert.ok(v.canCombo(v.foes[0],1));assert.ok(!v.canCombo(v.foes[0],0));
 g.tickFields(.29);const end=room.frame();assert.ok(validFrame(end));
 assert.equal(end.events.filter(e=>e.kind==='meteor'&&e.points.length===1).length,1);
 const after=unpackFrame(end.state,v);
 assert.ok(!after.canCombo(after.foes[0],1));
 const old=viewFrame(g);delete old.frost;assert.doesNotThrow(()=>unpackFrame(old));
 for(const bad of ['','x','4',1,{},'010'])assert.throws(()=>unpackFrame({...old,frost:bad}));
});
test('a tower freeze, a spent freeze and the same co-op seat cannot create a second bonus',()=>{
 const {g,spawn}=field(true),e=spawn(1);e.freeze=1;
 assert.ok(!g.canCombo(e,1));g.act(0,{op:'cast',k:0});
 g.act(0,{op:'cast',k:1,x:e.x,y:e.y});
 const power=g.fields[0].power,h=e.hp;g.tickFields(.51);
 close(h-e.hp,power);assert.ok(g.canCombo(e,1));
 e.freeze=.005;g.walk(e,STEP);assert.equal(e.frostMask,0);
 e.freeze=2;assert.ok(!g.canCombo(e,1));
});
