// Reuse the exact costumes, joints, faces and walk cycles from the garden.
const FORD_TEAM=['#159bad','#ec8b2a','#e45541'];
let fordBursts=[],fordPrevious=null,fordTime=0,fordInterval=100,fordGuide=null;
function fordHealth(c,x,y,w,part,col,wide=false){
 const h=wide?14:8;
 fordBox(c,x-w/2,y-h/2,w,h,5,'#51392c',wide?'#fff5cf':'#fff8dcba',wide?2:1);
 if(part>0)fordBox(c,x-w/2+2,y-h/2+2,(w-4)*cap(part,0,1),h-4,3,col);
 if(wide)for(let i=-1;i<=1;i++)line(c,[[x+i*w/4,y-5],[x+i*w/4,y+5]],'#5a38196c',1.7);
}
function fordEvent(e){
 if(e.kind!=='ford')return;
 const F=FORD_FX,t=e.k;
 if(t===F.flag)message((e.owner===me?'已呼叫':'队友需要你支援')+(e.lane?'下桥':'上桥'),1.6);
 if(t===F.break){
   const lane=e.lane?'下路':'上路';
   message(e.owner===2?lane+'已打开，甘露 +2！护送车去撞城':lane+'失守，快保护蛋堡！',2.3,e.owner!==2);
 }
 if(t===F.crown)message('南瓜猪王从'+(e.lane?'下桥':'上桥')+'来了！',2);
 if(t===F.alarm)message('猪王发怒，注意护卫！',1.45,true);
 if(t===F.invite||t===F.react)sound('friend');
 else if(t===F.dragon)sound('link');
 else if(t===F.block)sound('get');
 else if(t===F.crash)sound('ouch');
 else if(t===F.shot&&e.owner!==2&&e.kid>=0)soundAttack(FORD_CARDS[e.kid]?.skin,'fire');
 else if(t===F.bond)sound('combine');else if(t===F.drop)sound('deploy');
 else if(t===F.shot||t===F.hit||t===F.arc)sound(t===F.arc?'arc':t===F.shot?'pop':'splat');
 else if(t===F.snow||t===F.fire||t===F.break)sound(t===F.snow?'ice':'meteor');
 else if(t===F.crown||t===F.alarm)sound('boss');else if(t===F.flag)sound('friend');
 if(t===F.photo)soundAttack(TYPES.camera);
 if(t===F.gift)sound('get');
 if(t===F.rush)sound('meteor');
 if(t===F.gust)soundAttack(TYPES.fan);
 if(prefs.reduce&&[F.hit,F.down,F.boom,F.heal,F.shield].includes(t))return;
 const durations=[.51,.21,.24,.79,.59,.57,.56,1.12,2.35,.73,.37,.24,1.1,1.17,.34,.4,.4,1.17,1.02,1.85,.53,.36,1.24,.37];
 fordBursts.push({...e,duration:t>=F.launch?siegeEvent(e):durations[t]||.4,age:0});
 if(fordBursts.length>150)fordBursts.splice(0,25);
}
function fordUnit(c,u,time){
 if(u.ram){siegeCart(c,u,time);return}
 const pig=u.owner===2,card=pig?null:FORD_CARDS[u.k],team=FORD_TEAM[u.owner];
 const x=u.x,y=u.y,base=y+26,quiet=prefs.reduce;
 const action=quiet?0:sin(PI*cap(1-u.wind/.36,0,1)),reel=quiet?0:sin(PI*cap(u.hit/.17,0,1));
 const moving=!quiet&&u.walk&&u.ice<=0;
 const z=(u.king?1.31:u.mini?.56:pig&&u.k===10?.74:pig?.84:card.count?.78:.94)*(1-(u.crowd||0));
 const glide=!quiet&&u.air&&u.age<.35?1-u.age/.35:0;
 const lift=quiet?0:glide?glide*glide*107:!u.air?9*sin(PI*cap(u.age/.32,0,1)):0;
 const tx=x+u.dir*(action*7-reel*4),foot=base-lift;
 const height=pig?(CROWN[u.k]+TOE[u.k])*z:95*z;
 const top=foot-height-6;
 shadow(c,x,base,u.king?45:29);
 if(glide)slingChute(c,x,top,glide);
 if(!pig){
   oval(c,x,base-1,30,8.3,team+'66','#ffffdeb8',3);
   oval(c,x,base-1,30,8.3,'',team,2.9);
   if(game.bonds[u.lane].rally>0)oval(c,x,base-3,34,11,'#ffdb7b40','#ffdf68',3);
 }
 if(u.slow>0||u.ice>0)oval(c,x,base,32,9,'#b2e9ffad','#5eb6e1',2.2);
 if(u.shield>0){
   oval(c,x,y-9,42,48,'#bdf7ff47','#f2ffff',2.6);
   oval(c,x-22,y-43,7,3.2,'#fff','',0,-.87);
 }
 if(pig){
   const e=modelRunner(u.k);
   Object.assign(e,{x,y,id:u.id,face:u.dir,angle:u.dir>0?0:PI,hp:u.hp,max:u.max,march:u.march*1.46,
     freeze:u.ice,hit:Math.min(.12,u.hit),pulse:1.2,bite:moving?0:.06,boost:u.boost,mini:u.mini,boss:u.king,
     cue:u.wind>0?.77+u.wind:0,charge:u.king&&game.anger?.2:0});
   const q=motionState(e,{galleryTime:time});
   localDraw(c,tx,foot,1,()=>drawRunner(c,0,0,z,q),u.dir*(action*.145-reel*.1));
   if(u.ice>0){
     oval(c,x,y-8,40,41,'#93e0ff4f','#d5ffff',2.3);Art.paint(c,'ice',x+19,y-40,34);
   }else if(u.boost>0)routeArrow(c,x+29,y+9,PI,'#d86124',.8);
 }else{
   if(u.post){
     fordBox(c,x-30,base-12,60,16,8,team,PEN,2);
     fordBox(c,x-31,base-16,62,11,6,'#ffdf98',PEN,2.2);
   }
   const step=moving?u.march*TAU/49:null;
   localDraw(c,tx,foot-z*48-(u.post?10:0),z,()=>{
     c.scale(-u.dir,1);
     dressedBaby(c,card.skin,{lead:card.lead,small:true,clock:time,phase:u.id*.43,kick:action,still:quiet,
       load:!quiet&&u.wind>.29?.8:0,stride:step,jam:reel>.61});
   },.07*u.dir*(action-reel));
 }
 if(pig)fairMarker(c,u,x,Math.max(107,top),time);
 const level=pig?0:game.players[u.owner].ranks[u.k];
 if(!pig&&card.rush&&u.runup>=(level===3?95:150)&&!quiet){
   for(const j of [0,1])routeArrow(c,x-u.dir*(43+j*11),y+14,u.dir>0?0:PI,'#ff7416',.82);
 }
 if(level>1||u.king||u.hp<u.max||u.shield>0||u.post){
   const hw=u.king?90:u.mini?31:50;
   fordHealth(c,x,Math.max(84,top),hw,u.hp/u.max,pig?'#ff7662':team);
   if(u.shield>0)fordHealth(c,x,Math.max(76,top-7),hw,u.shield/65,'#99f3ff');
   if(level>1)inkText(c,'★'+level,x-37,Math.max(87,top-4),18,level===3?'#fff295':'#fffcec',level===3?'#a43b14':'#224e68',4);
   if(!pig&&u.boost>0)routeArrow(c,x-32,y+9,0,'#4ffed3',.83);
 }
}
function fordExplosion(c,e){
 const t=cap(e.age/e.duration,0,1),a=1-t,k=e.k,F=FORD_FX;
 const who=e.owner,team=FORD_TEAM[who]||'#f9ca51',x=e.x,y=e.y-11,r=e.r||46;
 const b=new GardenInk(c);
 if(k>=F.launch){siegeExplosion(c,e,t);return}
 if(k>F.boom){fairFestivalBurst(c,e,t);return}
 c.save();
 if(k===F.shot||k===F.arc){
   const dx=e.tx-x,dy=e.ty-y-11,bump=Math.min(68,Math.abs(dx)*(who!==2&&e.kid===3?.33:.14));
   if(k===F.arc){
     const pts=Array.from({length:7},(_,i)=>[x+dx*i/6,y+dy*i/6+(i===0||i===6?0:i%2?-10:10)]);
     c.globalAlpha=a;line(c,pts,'#8561c8',8);line(c,pts,'#fdfdf7',3);
   }else{
     const color=e.style===2?'#69cf77':who===2?'#ff8754':'#ffe372';
     const pos=v=>[x+v*dx,y+v*dy-4*bump*v*(1-v)];
     const [xx,yy]=pos(t);
     line(c,[pos(Math.max(0,t-.22)),[xx,yy]],color+'bb',8);
     fairMissile(c,e,xx,yy,Math.atan2(dy-4*bump*(1-2*t),dx),t);
     if(t>.68)fairSpark(c,e.tx,e.ty-8,14*sin((t-.68)*PI/.32),'#fffaab');
   }
 }else if(k===F.flag||k===F.bond||k===F.alarm||k===F.crown){
   const col=k===F.flag?team:k===F.bond?'#158573':'#c64d32';
   oval(c,x,e.y,79+26*t,49+32*t,'',col,4.1);
   if(k===F.flag||k===F.bond){
     if(k===F.bond&&!prefs.reduce)fairChime(c,e,t);
     const text=k===F.bond?'同心加速！':(who+1)+'P 求援';
     fordBox(c,x-76,y-74,152,43,19,col,'#fff9dc',3);
     inkText(c,text,x,y-52,24,'#ffffda');
   }
 }else if(k===F.hit||k===F.down||k===F.break){
   c.globalAlpha=Math.min(1,1.71*a);
   const count=k===F.break?12:k===F.down?6:4;
   for(let j=0;j<count;j++){
     const angle=j*TAU/count+.31,dist=(k===F.break?117:49)*t;
     b.star(x+cos(angle)*dist,y+sin(angle)*dist-.6*dist,1.23*a+.12,j%2?'#fff5b4':team,angle+t);
   }
 }else if(k===F.heal){
   c.globalAlpha=Math.min(1,a*2);
   if(r>45)oval(c,x,y,r,r,'#b8fe9d47','#4fa85b',4.3);
   for(let j=0;j<(r>45?7:1);j++){
     const dx=x+.65*r*sin(j*TAU/7),dy=y-(r>45?.61*r*cos(j*TAU/7):15)-t*43;
     localDraw(c,dx,dy,1,()=>pathInk(c,'M-5 -14H5V-5H14V5H5V14H-5V5H-14V-5H-5Z','#78ed73','#217f4f',2));
   }
 }else{
   const ice=k===F.snow,fire=k===F.fire||k===F.boom,drop=k===F.drop;
   const col=ice?'#60cdfd':fire?'#ff9341':team;
   const radius=r*(.5+.5*Math.sqrt(t));
   c.globalAlpha=Math.min(1,a*1.5);
   oval(c,x,e.y,radius,radius*(drop?.41:1),col+'54',col,4);
   for(let j=0;j<7;j++){
     const dx=x+radius*sin(j*TAU/7),dy=y+radius*cos(j*TAU/7)*(drop?.41:1);
     if(ice)Art.paint(c,'ice',dx,dy,29);
     else b.star(dx,dy,1.22*a,fire?'#ffe073':'#ffffe3',j+t);
   }
 }
 c.restore();
}
function fordFocus(c,g){
 if(fordPick<0||g.finished)return;
 if(fordPick===SIEGE_SLOT){siegeScope(c,g,timeForSiege());return}
 const k=g.players[me].deck[fordPick],card=fordStats(g.players[me],k),pt=fordGuide;
 const hue=FORD_TEAM[me];
 if(!card.spell)for(let lane=0;lane<2;lane++){
   const zones=fordZones(g,k,lane),[,y,,h]=zones[0];
   c.save();c.beginPath();c.rect(-outer,y,W+outer*2,h);
   for(const rect of zones)c.rect(...rect);
   c.fillStyle='#25372b4a';c.fill('evenodd');
   c.setLineDash([15,9]);
   for(const [a,b,w,d] of zones)fordBox(c,a+1,b+2,w-3,d-4,16,hue+'16','#fffad6',4);
   c.restore();
 }
 if(card.speed)islandZone(c,g);
 if(!pt||pt.y<90||pt.y>620)return;
 const {x,y,error,link,lane,targets,via}=fordIntent(g,me,k,pt);
 const tone=error?'#f35449':link?'#ffbe28':card.spell?'#28a783':hue;
 const t=prefs.reduce?0:visual;
 c.save();
 oval(c,x,y,card.range,card.range,tone+'26',tone,6);
 c.setLineDash([22,10]);c.lineDashOffset=-t*34;
 oval(c,x,y,card.range,card.range,'','#fffbdc',2.7);
 c.setLineDash([]);
 if(!card.spell){
   if(!error&&via){islandPreview(c,g,{x,y},lane,tone,t)}
   else if(!error&&!card.post){
     const right=Math.max(720,Math.min(x+265,1160));
     c.save();c.setLineDash([9,13]);c.lineDashOffset=-t*71;
     line(c,[[x,y],[right,FORD.lanes[lane]]],tone,5);c.restore();
     routeArrow(c,right,FORD.lanes[lane],0,tone,1.6);
   }
   c.globalAlpha=.78;Art.paint(c,fordIconKey(card),via?.x??x,(via?.y??y)-51,104);c.globalAlpha=1;
 }else for(const a of targets){
   const rx=g.radius(a)+20;
   oval(c,a.x,a.y+25,rx,rx*.31,tone+'50','#fffce6',6);
   oval(c,a.x,a.y+25,rx,rx*.31,'',tone,3.7);
 }
 oval(c,x,y,15,15,'#fffadab3',tone,4);
 for(const s of [-1,1]){
   line(c,[[x+s*12,y],[x+s*26,y]],tone,4);
   line(c,[[x,y+s*12],[x,y+s*26]],tone,4);
 }
 c.restore();
}
function fordDraw(now=performance.now()){
 if(!game?.ford||game.play==='pick')return;
 const c=$('fordWorld').getContext('2d'),g=game,time=prefs.reduce?0:visual;
 c.clearRect(-outer,0,W+2*outer,H);
 const t=cap((now-fordTime)/fordInterval,0,1);
 if(!fordEconomy)fairBreeze(c,g,time);
 const roll=festivalPath(g);
 if(roll&&fordPrevRoll&&!prefs.reduce){
   roll.x=lerp(fordPrevRoll.x,roll.x,t);roll.y=lerp(fordPrevRoll.y,roll.y,t);
 }
 fairSweep(c,g,time,roll);
 slingGround(c,g,time);siegeEscorts(c,g);siegeWarning(c,g,time);siegeChains(c,g,time);islandInk(c,g,time);
 for(const t of g.towers)fordTowerInk(c,t,g,time);
 siegeKeep(c,g,time);
 for(const [i,bond] of g.bonds.entries()){
   const x=325,y=i?405:357;
   const link=bond.left>0&&bond.owner===1-me;
   if(!g.boss&&g.finalLane===i&&g.wave>=5&&(g.wave===6||g.left<9)){
     const st=1+.05*sin(time*7);
     fordBox(c,1234,FORD.lanes[i]-132,187,54,23,'#ad462c','#fff4d5',3);
     Art.paint(c,'e8_0',1264,FORD.lanes[i]-105,64*st);
     inkText(c,'猪王将至',1350,FORD.lanes[i]-105,25,'#fffbd6');
   }
   if(link||bond.rally>0){
     const color=link?'#76502a':'#126e65';
     fordBox(c,x-92,y-18,184,36,14,color,'#fff4c9',2);
     const span=link?bond.left/FORD.link:bond.rally/4.5;
     fordBox(c,x-79,y+13,158*span,4,2,'#ffe881');
     inkText(c,link?'接力 '+Math.ceil(bond.left)+' 秒':'同心 '+Math.ceil(bond.rally)+' 秒',x,y,23,'#fff5be');
   }
 }
 const actors=g.units.map(u=>{
   const v=fordPrevious?.get(u.id);if(!v||t>=1||prefs.reduce||!near(v,u,110))return u;
   return {...u,x:lerp(v.x,u.x,t),y:lerp(v.y,u.y,t),march:lerp(v.march,u.march,t)};
 });
 actors.sort((a,b)=>a.y-b.y||a.id-b.id);
 for(const u of actors){
   let crowd=0;
   for(const v of actors)if(u!==v&&Math.abs(u.x-v.x)<97&&Math.abs(u.y-v.y)<97)
     crowd+=Math.max(0,1-dist2(u,v)/9409);
   fordUnit(c,{...u,crowd:u.king?0:.14*softStep(clamp01((crowd-.48)/1.89))},time);
 }
 if(roll)fairPumpkin(c,roll,time);
 for(const e of fordBursts)fordExplosion(c,e);
 if(g.dragon)fairDragon(c,g.dragon,prefs.reduce?0:(fordPrevDragon-g.dragon.age)*(1-t));
 slingTitle(c,g);siegeAir(c,g,time,t);slingAir(c,g,time,t);siegeFlag(c,g,time);fordFocus(c,g);
}
