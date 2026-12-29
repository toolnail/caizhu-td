// The branches are painted once, using the same coordinates as islandGoal.
// Build a slatted causeway on the river and small stepping stones inland.
function siegeRoads(c,g){
 const map=ISLANDS[g.theme],x=map.x,y=PULL.y;
 const night=g.theme===4,snow=g.theme===3;
 const walk=night?['#b6682b','#d08038','#df934f']:snow?['#c5997e','#bd866a','#eab287']:['#c08342','#e5a766','#dd9a4b'];
 const rim=night?'#673618':'#805030';
 function boardwalk(a,b,wide){
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
   const n=Math.ceil(len/18),unit=len/n;
   localDraw(c,...a,1,()=>{
     fordBox(c,-13,-wide+3,len+28,wide*2+7,18,'#23152651');
     fordBox(c,-13,-wide-2,len+25,wide*2+3,15,rim,'#462517',3);
     for(let j=0;j<n;j++){
       const d=wide-(j*31%5)*.61;
       fordBox(c,j*unit,-d,unit+.8,d*2,3,walk[j%3],rim,1.8);
       line(c,[[j*unit+3,-d+4],[j*unit+3,d-5]],'#fff0a56e',2.1);
       if(j%2)line(c,[[j*unit+12,4],[j*unit+11,13]],'#6735196e',1.8);
       for(const side of [-1,1]){
         oval(c,(j+.52)*unit,side*(d-5),1.9,2,rim);
         if(j%4===1)oval(c,(j+.38)*unit,side*(d-4),2.6,1.7,'#ffe1a0');
       }
     }
     for(const dir of [-1,1]){
       line(c,[[1,dir*wide],[len-1,dir*wide]],rim,6);
       line(c,[[1,dir*wide-1],[len-1,dir*wide-1]],snow?'#f4f9fc':'#ffda86',2.7);
     }
   },Math.atan2(dy,dx));
 }
 for(const [i,lane] of FORD.lanes.entries()){
   const sign=i?1:-1;
   for(const [p,dx] of [[map.west[i],-1],[map.east[i],1]]){
     const to=[x+dx*94,y+sign*12],from=[p,lane-sign*45];
     const via=[p+(x-p)*.25,y+sign*42];
     const road=[from,via,to];
     line(c,road,'#35261769',68);line(c,road,'#774720',61);
     line(c,road,snow?'#f8f8ff':'#ffe593',58);
     line(c,road,snow?'#e2eaf2':night?'#e5a563':'#efc786',51);
     for(let j=0;j<9;j++){
       const f=(j+.4)/10,px=lerp(from[0],via[0],f),py=lerp(from[1],via[1],f);
       oval(c,px+sin(j*29)*17,py+cos(j*18)*4,5+j%3,3,'#a76e3b4d','#fff3ba75',1.2,.26);
     }
     boardwalk(via,[x+dx*38,y+sign*5],26);
     const tilt=Math.atan2(via[1]-from[1],via[0]-from[0])+(dx===1?PI:0);
     routeArrow(c,(via[0]+from[0])*.5,(via[1]+from[1])*.5,tilt,dx===1?'#be4829ae':'#27857bc9',1.25);
   }
 }
 localDraw(c,x,y,1,()=>{
   oval(c,0,11,105,64,'#162d404d');
   oval(c,0,8,98,56,'#844322',PEN,3);
   oval(c,0,0,98,56,'#ecaa50','#77401f',3.3);
   oval(c,0,-3,94,52,snow?'#d8f7fc':'#ffdf92','#fff9c7',3.3);
   oval(c,0,-3,84,46,map.color,'#673a24',3);
   oval(c,0,-3,77,41,'','#fff0bc',2.5);
   for(let j=0;j<18;j++){
     const a=j*TAU/18;
     oval(c,cos(a)*89,-3+sin(a)*50,2.8,2.3,'#ffed8c','#935124',1.6);
   }
   for(const dx of [-1,1])for(const dy of [-1,1]){
     const u=dx*94,v=dy*27;
     fordBox(c,u-8,v-21,16,26,6,'#af642f',PEN,2.7);
     oval(c,u,v-21,9,5,'#f8d283',PEN,2.2);
     if(night){oval(c,u,v-25,6,10,'#ffd766','#ac5828',2);fairGlow(c,u,v-25,23,'#ffdd857c','#ffa23000')}
   }
 });
}
function islandEmblem(c,k,t,live){
 const b=new GardenInk(c);
 oval(c,0,18,36,9,'#53262050');
 fordBox(c,-28,5,56,14,6,'#a56833',PEN,2.8);
 fordBox(c,-31,1,62,10,5,'#ffdb81',PEN,2.8);
 if(k===0){
   pathInk(c,'M-18 2L-12 -34H12L18 2Z','#fff0c9',PEN,2.7);
   localDraw(c,0,-23,1,()=>{
     for(let i=0;i<4;i++)localDraw(c,0,0,1,()=>{
       pathInk(c,'M0 0L-6 -32Q-8 -41 11 -37L16 -35L10 -7Z',i%2?'#ffb435':'#ff6746',PEN,2.6);
       line(c,[[1,-9],[2,-32],[10,-31]],'#fff6cf',2.5);
     },i*PI/2);
     oval(c,0,0,9,9,'#ffef96',PEN,3);
   },t*(live?5:1.25));
 }else if(k===1){
   for(const side of [-1,1])pathInk(c,side>0?'M1 5Q15 -20 38 -13Q34 7 1 5':'M-1 5Q-15 -20 -38 -13Q-34 7 -1 5','#64b869',PEN,2.5);
   localDraw(c,0,-24,1,()=>{
     for(let i=0;i<5;i++)localDraw(c,0,0,1,()=>{
       pathInk(c,'M0 0C-29 -15 -11 -41 0 -29C11 -41 29 -15 0 0Z','#ffafc6',PEN,2.4);
       oval(c,0,-17,4.2,9,'#ffefdc');
     },i*TAU/5);
     oval(c,0,0,10,10,'#ffcf4b',PEN,2.5);
   },.12*sin(2*t));
 }else if(k===2){
   pathInk(c,'M-20 -38C-44 -24 -36 5 -15 7H15C36 5 44 -24 20 -38Z','#cc6b32',PEN,2.8);
   pathInk(c,'M-25 -32Q-32 -25 -27 -14Q-24 -9 -20 -18Q-12 -25 -10 -8Q-7 1 0 -7L4 -21Q12 -13 14 -23Q26 -28 27 -13Q35 -20 26 -33Z','#ffcd39',PEN,2.1);
   fordBox(c,-27,-43,54,11,5,'#ffd460',PEN,2.8);
   b.star(12,-12,1.25,'#ffe66b');
   localDraw(c,22+sin(t*2)*14,-49+5*cos(t*4),1,()=>{
     oval(c,-7,-5,8,5,'#e1fafd',PEN,2,-1.1);oval(c,0,0,11,8,'#ffd145',PEN,2);
     line(c,[[-2,-6],[-2,6]],PEN,4);oval(c,5,-2,1.7,1.7,PEN);
   });
 }else if(k===3){
   localDraw(c,0,-20,1,()=>{
     oval(c,0,-25,7,7,'#ffda5a',PEN,2.9);oval(c,0,21,7,7,'#ffcb43',PEN,2.6);
     pathInk(c,'M-27 14Q-19 6 -19 -6C-20 -35 20 -35 19 -6Q19 6 27 14Z','#7bddff',PEN,3);
     fordBox(c,-30,11,60,10,5,'#ccf8ff',PEN,2.6);
     for(let i=0;i<3;i++)localDraw(c,0,-4,1,()=>line(c,[[-11,0],[11,0]],'#fff',4),i*PI/3);
   },.13*sin(4*t));
 }else{
   for(let i=-1;i<=1;i++)localDraw(c,i*15,-13-Math.abs(i)*-5,1,()=>{
     fordBox(c,-10,-25,20,39,4,i?'#da3747':'#f97127',PEN,2.6);
     pathInk(c,'M-15 -22L-2 -43Q0 -45 2 -43L15 -22Z',i?'#ffb732':'#ffe362',PEN,2.6);
     line(c,[[-7,1],[7,-6]],'#fff4bc',4);b.star(0,-13,.72,'#fff498');
   },i*.53);
 }
}
function islandInk(c,g,t){
 const a=g.isle,map=ISLANDS[g.theme],x=map.x,y=PULL.y;
 const col=a.side===0?'#006e65':a.side===2?'#ad3b2c':'#4a362e';
 localDraw(c,x,y,1,()=>{
   if(a.active)fairGlow(c,0,-3,129,'#fff69fce','#ffb84800');
   if(a.side!==-1)oval(c,0,-3,81,45,'',a.side===0?'#93ffde':'#ff8561',5);
   localDraw(c,0,-5,1,()=>islandEmblem(c,g.theme,t,a.active));
   const busy=isleContested(g)||a.side===0&&(a.has&2);
   const name=busy?'争夺中':a.active?map.name+'！':a.cool?'恢复 '+Math.ceil(a.cool)+'秒':
      a.side===2?'夺回中岛':a.lead>=0?'拉环 '+Math.ceil(a.left)+'秒':a.side===0?'双人拉环':map.name;
   fordBox(c,-63,13,126,34,14,busy?'#a33717':col,'#ffe6a0',2.6);
   inkText(c,name,0,30,22,'#fff9da');
   if(a.side===-1||busy||Math.abs(a.meter)<.999){
     fordBox(c,-52,48,104,10,5,'#4a312a','#fff6d8',1.8);
     fordBox(c,-50,50,Math.abs(a.meter)*100,6,3,a.meter>=0?'#61f8cf':'#ff6541');
   }
 });
 if(!prefs.reduce&&!fordEconomy&&a.active){
   for(let i=0;i<13;i++){
     const angle=i*TAU/13+2*t;
     fairSpark(c,x+cos(angle)*103,y+sin(angle)*53,5+4*sin(t*6+i));
   }
 }
}
function siegeChains(c,g,t){
 for(const post of g.towers.slice(3)){
   if(!post.hp)continue;
   const dx=g.keep.x-58-post.x,dy=g.keep.y-post.y;
   for(let i=0;i<11;i++){
     const f=i*.095,x=post.x+dx*f-12*sin(f*PI),y=post.y+dy*f;
     const r=Math.atan2(dy,dx)+(i%2?.18:-.08);
     oval(c,x,y,11,i%2?3.2:6.6,'#5730399e','#552f24',5,r);
     oval(c,x,y,10,i%2?3.2:6,'',i%2?'#ffbf46':'#ffde84',2.7,r);
     if(!prefs.reduce&&!fordEconomy&&((i+Math.floor(t*7))%13===0))fairSpark(c,x,y,11);
   }
 }
}
function siegeSpire(c,hue,broken,time){
 const edge='#49272b';
 pathInk(c,'M-18 -38H18L21 44Q0 53 -21 44Z','#e58a54',edge,3.6);
 pathInk(c,'M-14 -35H4L7 44L-14 42Z','#ffd290');
 for(const h of [-7,10,28]){
   line(c,[[-17,h],[0,h+2],[16,h]],'#b76a41',2);
   line(c,[[h%4*4,h],[h%4*4,h+9]],'#b76a41',2);
 }
 fordBox(c,-23,35,46,13,5,hue,edge,3.1);
 fordBox(c,-12,-20,24,28,10,'#743533',edge,2.6);
 fordBox(c,-7,-16,14,20,6,'#ffd877');line(c,[[0,-15],[0,3]],edge,3);
 if(!broken){
   pathInk(c,'M-25 -30L-17 -49L-9 -57L-2 -77Q0 -82 2 -77L10 -58L18 -49L26 -30Q0 -21 -25 -30Z',hue,edge,3.2);
   pathInk(c,'M-15 -38L-8 -51L-1 -68L-3 -34Z','#ffb34a');
   pathInk(c,'M-15 -51Q0 -45 15 -51 M-23 -37Q0 -32 23 -37',null,'#ffcc6b',2.8);
   oval(c,0,-77,5,5,'#ffe589',edge,2.3);
 }else{
   pathInk(c,'M-18 -27V-55L-8 -44L-4 -49L4 -45L18 -52V-27Z','#d8975b',edge,3);
   pathInk(c,'M-7 -42L-12 -31L-4 -25L-8 -14',null,edge,3);
   if(!prefs.reduce)for(let i=0;i<3;i++){
     const f=(time*.77+i/3)%1;
     oval(c,sin(8*f)*9,-51-f*46,5+f*10,5+f*8,'rgba(75,49,42,'+(.57-.57*f)+')');
   }
 }
 fordBox(c,-24,-32,48,12,5,'#ffe09a',edge,3);
}
// Copper roofs, snout-shaped gate and two guard chains. At half health
// one spire falls. Its flag and tiles leave the stage with the last hit.
function siegeKeep(c,g,time){
 const k=g.keep,x=k.x,y=k.y,ratio=k.hp/k.max,count=siegeArmor(g);
 const fall=fordBursts.find(e=>e.k===FORD_FX.fall);
 const f=fall&&!prefs.reduce?cap((fall.age-.15)/.65,0,1):ratio?0:1;
 const edge='#47252a',hue=g.frost?'#349eca':'#bc3637';
 const shake=prefs.reduce?0:(k.hit*22+(fall?7:0))*sin(time*58);
 localDraw(c,x+shake,y,1,()=>{
   oval(c,0,48,98,25,'#2c16284d');
   if(f>.1){
     for(const [u,v,h] of [[-65,21,.22],[57,28,-.32],[20,30,.06],[-30,35,-.09],[48,48,.06],[-59,46,-.22],[-7,51,.16]])
       localDraw(c,u,v,1,()=>{
         fordBox(c,-23,-10,46,19,5,'#db8855',edge,3);
         fordBox(c,-22,-10,44,8,4,'#ffe2a0');
       },h);
     if(f>.6)fordBanner(c,4,38,false,time);
   }
   if(f===1)return;
   c.translate(0,55);c.scale(1,1-f);c.translate(0,-55);
   if(g.volley)fairGlow(c,0,-19,140+9*sin(13*time),'#ffdb44','#ff300000');
   if(g.frost)fairGlow(c,0,-8,120,'#d2f7ff','#2beeff00');
   fordBanner(c,12,-68,true,time);
   for(const dir of [-1,1])localDraw(c,dir*65,-3,1,()=>{
     siegeSpire(c,hue,ratio<(dir===1?.52:.24),time);
   },dir*.057);
   // The dark arch is behind the two doors. Open them a little with damage.
   pathInk(c,'M-60 46L-50 -41L-32 -60H32L50 -41L60 46Z','#d67a47',edge,3.8);
   pathInk(c,'M-54 13H54L57 46H-57Z','#f6b467');
   fordBox(c,-63,39,126,16,7,'#a85633',edge,3);
   line(c,[[-58,42],[58,42]],'#ffd68b',3.4);
   pathInk(c,'M-39 49V13C-39 -34 39 -34 39 13V49Z','#44252a',edge,3);
   const gap=3+10*(1-ratio);
   for(const d of [-1,1]){
     c.save();c.scale(d,1);
     fordBox(c,gap,1,34-gap,47,4,'#a8462b',edge,2.8);
     line(c,[[gap+7,8],[gap+7,44]],'#ff9762',2.3);
     line(c,[[gap+1,36],[32,36]],'#79362e',6);
     oval(c,gap+6,25,4,4,'#ffd859',edge,2.1);
     pathInk(c,'M32 -44Q38 -71 53 -67Q63 -57 47 -30Z','#f8ad86',edge,3.8);
     pathInk(c,'M40 -41Q50 -61 53 -58L48 -40Z','#e96264');
     c.restore();
   }
   // Pig mask with a crooked brass crown.
   pathInk(c,'M-55 -13Q-49 -58 -4 -58Q43 -59 53 -19Q64 1 37 11Q0 21 -39 11Q-61 6 -55 -13Z','#f68e6c',edge,3.6);
   pathInk(c,'M-49 -9Q-35 -57 4 -52Q42 -50 48 -15Q35 3 -1 2Q-36 1 -49 -9Z','#ffc1a2');
   for(const d of [-1,1]){
     oval(c,d*20,-24,4.8,g.volley||k.hit>0?2.2:6.4,edge);
     line(c,[[d*29,-37],[d*16,-32]],edge,3.5);
     oval(c,d*36,-11,8,4,'#ec7258');
   }
   oval(c,0,-4,23,15,'#f46766',edge,3.6);
   oval(c,-10,-12,5,1.9,'#ffa592','',1,-.2);
   for(const dx of [-9,9])oval(c,dx,-4,3.4,5,edge);
   localDraw(c,-1,-58,1,()=>{
     pathInk(c,'M-21 5L-28 -19L-11 -10L0 -29L12 -10L30 -19L22 5Z','#ffba31',edge,3.2);
     fordBox(c,-25,1,50,9,4,'#ffdf64',edge,3);
     oval(c,0,-7,5,7,hue,edge,2.1);
     for(const q of [[-28,-19],[0,-29],[30,-19]])oval(c,...q,4,4,'#fff28e',edge,2.5);
   },ratio>.5?-.075:.22);
   if(ratio<.78)pathInk(c,'M-51 3L-42 15L-49 27L-44 36 M47 -30L33 -23L40 -18L32 -13',null,edge,2.6);
   if(ratio<.35)pathInk(c,'M48 7L42 18L49 23L40 33 M-49 -12L-37 -18L-42 -25L-33 -32',null,edge,3);
   if(count){
     for(let i=0;i<count;i++)localDraw(c,0,29,1,()=>{
       fordBox(c,-51,-5,102,10,4,'#ffb832',edge,2.4);
       line(c,[[-46,-1],[46,-1]],'#fff29f',2.3);
     },i?.285:-.285);
     fordBox(c,-14,18,28,25,6,'#ffdb54',edge,3.4);
     oval(c,0,28,3.9,3.9,edge);line(c,[[0,28],[0,35]],edge,3.5);
   }
   if(g.frost){
     oval(c,0,-12,94,72,'#a7f6ff4a','#c7fcff',3);
     Art.paint(c,'ice',45,18,60);
   }
   if(g.volley){
     const p=1-g.volley.left/SIEGE.charge;
     oval(c,0,4,43,43,'#a6130d77','#ffdd74',3);
     c.beginPath();c.arc(0,4,43,-PI/2,TAU*p-PI/2);c.strokeStyle='#fd5d2d';c.lineWidth=9;c.stroke();
     inkText(c,Math.max(1,Math.ceil(g.volley.left)),0,5,42,'white','#682617',6);
   }
   if(!count)fordHealth(c,0,63,128,ratio,'#ff6c4c',true);
 });
}
function siegeCart(c,u,time){
 const mask=ramEscort(game,u),x=u.x,y=u.y,active=!!mask;
 const z=u.walk&&!prefs.reduce?sin(u.march*.12)*2:0;
 shadow(c,x,y+28,59);
 localDraw(c,x,y+z,1,()=>{
   if(u.shield>0)oval(c,0,-14,67,58,'#a4f3ff4d','#ccfaff',3);
   localDraw(c,-42,-1,.55,()=>fordBanner(c,0,0,false,time));
   fordBox(c,-47,-14,92,31,9,'#a46230',PEN,3.4);
   fordBox(c,-46,-17,91,13,6,'#ffc670',PEN,2.4);
   for(const a of [-27,27])localDraw(c,a,15,1,()=>{
     oval(c,0,0,15,15,'#a0612e',PEN,3.5);
     oval(c,0,0,10,10,'#ffc866',PEN,2);
     line(c,[[-8,0],[8,0]],'#7e4731',3.3);line(c,[[0,-8],[0,8]],'#7e4731',3.3);
     oval(c,0,0,4.8,4.8,'#edaa37',PEN,2);
   },prefs.reduce?0:u.march/15);
   Art.paint(c,'p'+TYPES.forge,-18,-32,70,-1);
   fordBox(c,-16,-24,66,24,10,'#286c7b',PEN,2.6);
   fordBox(c,-9,-20,57,5,2,'#83d1de');
   pathInk(c,'M31 -26L53 -28L64 -13L53 4L31 2Z','#ffc636',PEN,3);
   new GardenInk(c).star(45,-12,1.2,'#fff1b2');
   if(!active||mask===3){
     fordBox(c,-51,26,102,32,13,active?'#016350':'#9a4318','#fff0b3',2.6);
     inkText(c,active?'齐推！':'等护送',0,42,22,'#fffce0');
   }
   fordHealth(c,0,-73,82,u.hp/u.max,'#ffcf50');
 });
}
