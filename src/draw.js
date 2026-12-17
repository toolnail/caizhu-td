// Each seat gets its own seeded draw. A reconnecting seat keeps the same hand.
// The hand guarantees a ranged opening, a group attack and control. Three
// slots are gadgets (at least two new ones). Either player can lead a combo.
const HAND_ROLES=[
 ['pea','corn','tea','potato','grape','pine','apple','rose','lemon','book','plane','lantern','water','beam','dice','marble','rocket','prism','forge','coil'],
 ['tomato','cherry','bamboo','melon','cactus','pumpkin','chili','pineapple','kettle','top','chime','rocket','prism','train','dish','orbit','sonar','horn'],
 ['mint','gourd','onion','banana','garlic','cotton','lotus','honey','clock','yarn','fan','camera','stamp','bubble','magnet','glove','hoop','hourglass','icebox'],
 ['sun','carrot','flytrap','dandelion','berry','strawberry','osmanthus','aloe','clover','willow','peach','canola','ufo','palette','genie','lucky','auger'],
 TOWERS.slice(36).map(q=>q.id)
].map(list=>list.map(id=>TYPES[id]));
function deckFor(stage,seed,owner=0){
 const rand=rngSeed(seed^Math.imul(stage+1,0x9e3779b1)^Math.imul(owner,0xa52d6623));
 // Mix the high bits of adjacent seeds before choosing the main card.
 rand();rand();
 const hand=[],groups=new Set();
 const rotation=[0,1,2,3];
 for(let i=3;i>0;i--){const j=Math.floor(rand()*(i+1));[rotation[i],rotation[j]]=[rotation[j],rotation[i]]}
 for(let i=0;i<5;i++){
   const floor=i===4||i===rotation[0]?INVENTION_START:i===rotation[1]?36:0;
   const pool=HAND_ROLES[i].filter(k=>!hand.includes(k)&&k>=floor&&(i!==rotation[2]||k<36));
   const varied=pool.filter(k=>!groups.has(TOWERS[k].group));
   const options=varied.length?varied:pool;
   const k=options[Math.floor(rand()*options.length)];
   hand.push(k);groups.add(TOWERS[k].group);
 }
 return Object.freeze(hand);
}
// Aim and drawing use the same pivot and exit point. A high throw first
// travels upwards. Its release still comes from the moving head.
const LOBBERS=new Set(['tomato','melon','apple','cherry','pumpkin','potato','pineapple','honey','top','yarn','dice','hoop','train','icebox','forge','palette']);
const TOWER_Z=1.365;
// Grip, time to load (seconds), exit radius (in tower art coordinates).
// The same grip drives the pose, the release and the projectile's motion.
const ACTIONS=Object.create(null);
for(const [grip,load,radius,ids] of [
 ['pod',.20,34,'pea tea pine clover'],
 ['frost',.28,35,'mint lotus aloe'],
 ['sling',.31,34,'tomato melon apple cherry pumpkin pineapple potato'],
 ['spark',.26,36,'corn'],
 ['fan',.24,32,'cactus grape berry'],
 ['sun',.29,34,'sun osmanthus canola'],
 ['flare',.22,36,'chili'],
 ['whip',.24,36,'gourd willow rose'],
 ['cloud',.29,34,'cotton onion garlic dandelion'],
 ['curve',.23,35,'banana carrot'],
 ['shoot',.265,38,'bamboo'],
 ['snap',.19,32,'flytrap'],
 ['bud',.27,34,'peach lemon strawberry'],
 ['pour',.27,33,'kettle honey'],
 ['focus',.22,32,'camera'],
 ['wheel',.20,34,'fan top yarn'],
 ['pendulum',.28,33,'clock chime lantern'],
 ['paper',.25,34,'plane stamp book']
])for(const name of ids.split(' '))ACTIONS[name]={grip,load,radius};
for(const [id,,,,,,,,grip,load,radius] of INVENTIONS)ACTIONS[id]={grip,load,radius};
const TECHNIQUE=TOWERS.map(q=>ACTIONS[q.id]);
function shotArc(t,e){
 const id=TOWERS[t.k].id;
 if(LOBBERS.has(id))return cap(Math.sqrt(dist2(t,e))*.31,29,75);
 return id==='plane'?32:id==='cotton'||id==='dandelion'?18:0;
}
// Low mounting point along the north verge. The large head clears the
// resource bar, and the projectile still emerges from the same pivot.
function mountDrop(t){return t.y===Y0?7:0}
function nozzleHeight(t){return t.y-(7-mountDrop(t))*TOWER_Z}
function throwAngle(t,e){
 const dx=e.x-t.x,dy=e.y-(e.object?4:19)-nozzleHeight(t);
 // Tangent of the actual parabolic flight at release.
 return Math.atan2(dy-4*shotArc(t,e),dx);
}
function outlet(t,angle=t.aim||0){
 const len=TECHNIQUE[t.k].radius*TOWER_Z;
 return {x:t.x+len*Math.cos(angle),y:nozzleHeight(t)+len*Math.sin(angle)};
}
// Cross-track motion starts and ends with zero offset and slope. A volley
// opens like a flower, then folds onto the *moving* target at the hit tick.
function advanceShot(p){
 const u=cap(p.age/p.duration,0,1),grip=TECHNIQUE[p.k]?.grip;
 const bend=grip==='curve'||grip==='whip'||grip==='fan'||grip==='paper'||grip==='cloud';
 const t=grip==='sling'?u*(1.21-.21*u):grip==='curve'||grip==='pod'?u*(.72+.28*u):u;
 const oldX=p.x,oldY=p.y,dx=p.e.x-p.sx,dy=p.e.y-(p.e.object?4:19)-p.sy;
 p.x=p.sx+dx*t;p.y=p.sy+dy*t-p.arc*4*t*(1-t);
 if(bend&&u<1){
   const sweep=grip==='fan'?((p.id%5)-2)*9:grip==='curve'?(p.k===TYPES.banana?36:0):
     grip==='whip'?18*Math.sin(u*6.283):grip==='paper'?23:14;
   const h=t*(1-t)*4,f=(p.id%2?1:-1)*h*h*sweep/Math.max(94,Math.hypot(dx,dy));
   p.x-=dy*f;p.y+=dx*f;
 }
 if(oldX!==p.x||oldY!==p.y)p.angle=Math.atan2(p.y-oldY,p.x-oldX);
 return u>=1;
}
