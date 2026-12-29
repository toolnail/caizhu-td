function timeForSiege(){return prefs.reduce?0:visual}
function islandZone(c,g){
 const [x,y,w,h]=islandBounds(g);
 c.save();
 fordBox(c,x,y,w,h,18,'#006a5cab','#fff695',3);
 c.setLineDash([10,9]);line(c,[[x,PULL.y],[x+w,PULL.y]],'#fff9c2',3);c.setLineDash([]);
 for(const [side,dy] of [[0,-30],[1,30]]){
   const cy=PULL.y+dy;
   fordBox(c,x+32,cy-21,191,42,18,'#115851ee','#fdf9d1',2);
   inkText(c,'夺岛 → '+(side?'下路':'上路'),x+127,cy,25,'#fff7ce');
   routeArrow(c,x+w-26,cy,side?.7:-.7,'#fff08a',1.6);
 }
 c.restore();
}
function islandPreview(c,g,pt,lane,tone,t){
 const m=ISLANDS[g.theme],y=FORD.lanes[lane];
 const plan=midPlan(g,g.players[me].deck[fordPick],pt);
 const start=[plan.x,plan.y];
 const route=[start,[m.x,PULL.y],[m.east[lane],y],[1194,y]];
 c.save();
 line(c,route,'#fff3b484',17);
 c.setLineDash([14,11]);c.lineDashOffset=-t*76;line(c,route,tone,8);
 c.setLineDash([]);routeArrow(c,1170,y,0,tone,1.7);
 oval(c,...start,22,16,'#fffbd9',tone,5);
 c.restore();
}
function siegeFlight(target,t){
 const a=140,b=330;
 return [lerp(a,target.x,t),lerp(b,target.y,t)-Math.min(128,Math.abs(target.x-a)*.19)*4*t*(1-t)];
}
function siegeSight(c,q,r,col,t){
 const {x,y}=q;
 c.save();
 oval(c,x,y,r,r,col+'22','#573124b0',6);
 oval(c,x,y,r,r,'',col,4);
 c.setLineDash([12,15]);c.lineDashOffset=t*39;
 oval(c,x,y,r-10,r-10,'','#fffbd7',3.5);
 c.setLineDash([]);
 for(let j=0;j<4;j++)localDraw(c,x,y,1,()=>{
   line(c,[[0,r+9],[0,r-18]],'#422533',7);
   line(c,[[0,r+9],[0,r-18]],col,4);
 },j*PI/2);
 oval(c,x,y,16,16,'#fff9c8ba','#482528',5);
 oval(c,x,y,13,13,'',col,4.4);
 oval(c,x,y,4,4,col);
 c.restore();
}
function siegeScope(c,g,t){
 const pt=fordGuide;
 if(g.mark?.owner===1-me)siegeSight(c,g.mark,93,'#ffda4e',t);
 if(!pt||pt.y<97||pt.y>620){
   const candidates=siegeArmor(g)?g.towers.slice(3):[g.keep];
   for(const v of candidates)if(v.hp)siegeSight(c,v,72,'#ffe572',t);
   return;
 }
 const q=siegeAim(g,me,pt),col=q.error?'#ff5c45':q.pair?'#ffd338':'#8ffdea';
 const points=Array.from({length:30},(_,i)=>siegeFlight(q,i/29));
 c.save();
 line(c,points,'#482024a1',7);c.setLineDash([11,12]);c.lineDashOffset=-t*60;line(c,points,col,5);c.setLineDash([]);
 siegeSight(c,q,q.r||SIEGE.blast,col,t);
 for(const v of q.targets)oval(c,v.x,v.y+24,g.radius(v)+9,11,'',col,3);
 const px=cap(q.x,119,1321),py=q.y>240?q.y-117:q.y+118;
 fordBox(c,px-86,py-21,172,42,21,q.error?'#9c3215':q.pair?'#a96115':'#136b67','#fff7cc',2.5);
 inkText(c,q.error?'重新瞄准':q.pair?'双人连炮！':'松手发射',px,py,25,'#fff6cf');
 c.restore();
}
function siegeWarning(c,g,t){
 if(!g.volley||g.finished)return;
 const q=g.volley,f=1-q.left/SIEGE.charge;
 c.save();
 const points=[[g.keep.x,g.keep.y],[q.x,q.y]];
 c.setLineDash([19,13]);c.lineDashOffset=-t*45;
 line(c,points,'#81271d91',7);
 line(c,points,'#ffa374',4);c.setLineDash([]);
 oval(c,q.x,q.y,SIEGE.burst,SIEGE.burst,'#ff3e2742','#ff5e33',5);
 oval(c,q.x,q.y,SIEGE.burst-3,SIEGE.burst-3,'','#ffe59b',2);
 oval(c,q.x,q.y,6+110*(1-f),6+110*(1-f),'#ff1b1924','#ff814b',4);
 c.restore();
}
function siegeAir(c,g,t,alpha){
 if(g.finished)return;
 if(g.mark&&g.mark.owner!==me&&g.players[me].load<=g.mark.left&&fordPick!==SIEGE_SLOT){
   const q=g.mark;
   siegeSight(c,q,86+6*sin(t*4),'#ffda4e',t);
   const x=cap(q.x,94,1346),y=cap(q.y-97,128,570);
   fordBox(c,x-72,y-17,144,34,14,'#923d17','#ffe797',2.7);
   inkText(c,'接炮 '+siegeSeconds(q.left)+' 秒',x,y,22,'#fff4bd');
 }
 for(const s of g.shells){
   const p=cap(1-(s.left+(prefs.reduce?0:.083*(1-alpha)))/SIEGE.flight,0,1);
   const [x,y]=siegeFlight(s,p);
   const size=s.pair?57:44,tail=Array.from({length:10},(_,i)=>siegeFlight(s,Math.max(0,p-.18+i*.02)));
   if(!prefs.reduce){
     line(c,tail,s.pair?'#f4612d9c':'#feaf406d',size*.55);
     line(c,tail.slice(3),'#ffde50b5',size*.36);
     line(c,tail.slice(5),'#fffbbe',size*.17);
   }
   fairGlow(c,x,y,size*1.2,'#fff697','#ffee5800');
   localDraw(c,x,y,1,()=>Art.paint(c,'egg0',0,0,size*1.4),prefs.reduce?0:p*9);
 }
 if(g.volley){
   const q=g.volley,f=1-q.left/SIEGE.charge;
   const [x,y]=[cap(q.x,78,1362),cap(q.y+79,148,588)];
   fordBox(c,x-68,y-18,136,36,16,'#a52a17','#ffe78d',2.7);
   inkText(c,'反击 '+Math.ceil(q.left)+' 秒',x,y,22,'#fff');
   if(f>.76){
     const r=(f-.76)/.24;
     const px=lerp(g.keep.x,q.x,r),py=lerp(g.keep.y-40,q.y,r)-114*4*r*(1-r);
     oval(c,px,py,26,26,'#662939',PEN,3.4);
     oval(c,px,py,15,11,'#ff7167','#321d29',3);
     for(const d of [-5,5])oval(c,px+d,py,2.8,5,PEN);
     fairSpark(c,px+17,py-21,11,'#ffbf4c');
   }
 }
}
// Impact language is shared by both screens. Timed visual effects are
// cosmetic; the room already applied the outcome by the time one arrives.
function siegeEvent(e){
 const f=FORD_FX;
 switch(e.k){
 case f.rank:{
   const c=FORD_CARDS[e.kid],mine=e.owner===me;
   if(mine){
     message(c.name+' ★'+e.style+(e.style===3?' · 解锁「'+TALENTS[e.kid][0]+'」':' · 已强化'),1.36);
     sound(e.style===3?'bell':'get');
   }
   return .12;
 }
 case f.spark:return .8;
 case f.finish:message('决战！双方建筑受到的伤害 +45%',2.4);sound('wave');return .12;
 case f.raid:sound('boss');return .12;
 case f.bounce:sound(e.style===2?'ouch':e.style===1?'get':e.value===3?'meteor':'pop');return e.value===3?1.3:.55;
 case f.call:sound(e.ack?'get':'friend');return .18;
 case f.launch:
   note(118,.32,.23,0,'triangle',38);note(316,.39,.105,.055,'sine',762);
   if(e.style)sound('combine');return .38;
 case f.blast:
 case f.shell:
 case f.ram:
   note(163,.45,.31,0,'triangle',47);note(92,.29,.27,.025,'sine',33);
   if(e.k===f.ram){note(238,.14,.13,.12,'triangle',60);sound('bell')}
   return e.k===f.ram?1.26:.89;
 case f.island:sound(e.owner===2?'ouch':'build');return 1.25;
 case f.pull:sound('friend');note(281,.15,.11,0,'triangle',147);return .42;
 case f.device:
   sound(['select','get','bell','ice','meteor'][e.style]);
   note(435,.32,.12,.035,'triangle',1048);return 1.44;
 case f.charge:
   note(207,.49,.13,0,'triangle',143);note(207,.41,.12,.33,'triangle',143);return .69;
 case f.cancel:sound('get');return 1.12;
 case f.freed:message('猪王败退 · 两门蛋黄炮已装满！',1.85);sound('bell');return .96;
 case f.fall:
   for(let i=0;i<5;i++)note(230-i*14,.41,.26,i*.12,'triangle',49);
   return 1.85;
 }
 return .48;
}
function siegeLabel(c,x,y,text,fill,fade=1,wide=false){
 c.save();c.globalAlpha*=fade;
 const size=wide?32:25,w=text.length*size+29;
 x=cap(x,-outer+w*.5+9,W+outer-w*.5-9);y=cap(y,103,590);
 fordBox(c,x-w/2,y-size*.85,w,size*1.7,17,fill,'#fff1b5',2.6);
 inkText(c,text,x,y,size,'#fffbe7');
 c.restore();
}
function siegePulse(c,x,y,col,t,big){
 const reach=big?158:97;
 c.save();
 c.globalAlpha*=1-t*t;
 if(!prefs.reduce){
   const r=reach*Math.sqrt(t);
   oval(c,x,y,r,r*.75,col+'39',col,7-6*t);
   oval(c,x,y,r*.91,r*.68,'','#fff5b6',3.3);
   for(let j=0;j<(big?19:11);j++){
     const angle=j*2.399,dist=r*(.77+.28*sin(j*3.1)),px=x+dist*cos(angle),py=y+dist*.72*sin(angle);
     fairSpark(c,px,py,(big?23:14)*(1-t),j%2?'#ffdf6e':'#fff6ca');
   }
 }
 c.restore();
}
function siegeDeviceSpark(c,e,t){
 const col=ISLANDS[e.style].color;
 if(t<.66)siegePulse(c,e.x,e.y,col,t*1.5,true);
 if(prefs.reduce)return;
 for(let i=0;i<2;i++)for(const d of [-1,1]){
   const p=Math.min(1,t*1.38);
   const x=e.x+d*580*p,y=lerp(e.y,FORD.lanes[i],Math.min(1,2.8*t));
   c.save();
   c.globalAlpha=Math.min(1,(1-t)*3);
   for(let j=0;j<6;j++){
     const px=x-d*j*25,py=y+sin(t*9+j*8)*31;
     if(e.style===1)oval(c,px,py,12,6,'#ffc1ca','#fff0dd',2.5,t*8+j);
     else if(e.style===3)Art.paint(c,'ice',px,py,35-j*2);
     else if(e.style===2)oval(c,px,py,10,13,'#ffcd2b','#fff3b1',3);
     else if(e.style===0)line(c,[[px,py],[px-42*d,py-4],[px-78*d,py+2]],'#ddffd6d9',4);
     else fairSpark(c,px,py,15-j,'#ffed72');
   }
   c.restore();
 }
}
function siegeExplosion(c,e,t){
 const f=FORD_FX,k=e.k,x=e.x,y=e.y,fade=cap(3*(1-t),0,1);
 c.save();
 if(k>=f.rank)slingBurst(c,e,t,fade);
 else if(k===f.device){
   siegeDeviceSpark(c,e,t);
   if(t>.15)siegeLabel(c,x,171,(e.value?'救援蛋':'破城蛋')+' · '+ISLANDS[e.style].name+' +1★','#166057',fade);
 }else if(k===f.island){
   const pig=e.owner===2;
   siegeLabel(c,x,y-90-22*t,pig?'菜猪占岛':'弹弓就绪',pig?'#ae302a':'#04786a',fade);
 }else if(k===f.launch){
   siegePulse(c,145,337,'#ffd739',t,false);
 }else if([f.blast,f.shell,f.ram].includes(k)){
   const ram=k===f.ram,pair=k===f.blast&&e.style,big=pair||ram,shell=k===f.shell;
   siegePulse(c,x,y,shell?'#ff4b28':big?'#ffc223':'#ff9d3e',t,big);
   if(!shell){
     const yy=y-48-53*t;
     if(big)siegeLabel(c,x,yy-32,pair?'双人连炮！':'破城一击！','#b64a14',fade);
     c.globalAlpha=fade;
     inkText(c,e.value?'−'+e.value:'擦过',x,yy+(big?10:0),big?36:29,'#fff5a7','#70221f',6.2);
   }
 }else if(k===f.cancel){
   siegeLabel(c,x,y+94,'反击打断','#016665',fade);
 }else if(k===f.charge||k===f.pull||k===f.freed){
   siegePulse(c,x,y,k===f.charge?'#ff7042':'#bbfda9',t,false);
 }else if(k===f.fall){
   if(!prefs.reduce){
     if(t<.62)siegePulse(c,x,y,'#ffcd4e',t/.62,true);
     for(let j=0;j<27;j++){
       const v=cap((t-j%6*.035)*1.75,0,1);if(v<=0||v>=1)continue;
       const px=x+sin(j*23)*(27+v*208),py=y-32-198*v*(1-v)*4*(.24+.89*Math.abs(cos(j*14)))+v*138;
       c.globalAlpha=1-v*v;
       localDraw(c,px,py,1,()=>fordBox(c,-11,-8,22,16,4,j%2?'#ffca69':'#d76541',PEN,2.6),v*13+j);
     }
     c.globalAlpha=1;
     for(const [a,b,i] of [[405,218,0],[822,178,1],[1004,319,2],[610,390,3]]){
       const p=(t-.21-i*.065)*1.92;
       if(p>0&&p<1)siegePulse(c,a,b,['#76ecdf','#ffcf48','#ff8b9a','#f6ce5e'][i],p,true);
     }
   }
   if(t>.33)siegeLabel(c,720,327,'菜猪堡垒攻破啦！','#9b3f13',fade,true);
 }
 c.restore();
}
function siegeFlag(c,g,t){
 const pin=g.pin;if(!pin||g.finished||fordPick>=0)return;
 const v=siegeTarget(g,pin.k);if(!v)return;
 const {x,y}=siegePinAnchor(v,pin.k);
 const col=pin.ack?'#16684c':pin.owner?'#b14b19':'#006781';
 const txt=pin.ack?'收到！':(pin.owner+1)+'P · '+SIEGE_CALLS[pin.k];
 const dy=prefs.reduce?0:3*sin(t*6);
 c.save();
 c.globalAlpha=cap(pin.left*2,0,1);
 if(!prefs.reduce){
   const f=t*1.15%1;
   oval(c,v.x,v.y+26,65+f*24,18+f*9,'',pin.ack?'#86ffe6':'#ffca40',4);
 }
 oval(c,v.x,v.y+26,64,18,'','#fff8b8',3.4);
 localDraw(c,x,y+dy,1,()=>{
   fordBox(c,-88,-24,176,48,18,col,'#fff6c9',3.1);
   pathInk(c,'M-11 21L0 36L11 21',col,'#fff6c9',3);
   inkText(c,txt,0,0,25,'#fffdd7');
 });
 c.restore();
}
function siegeEscorts(c,g){
 for(const v of g.units)if(v.ram){
   const mask=ramEscort(g,v);
   if(fordPick<0&&mask)continue;
   const col=mask===3?'#ffdc38':mask?'#55e3c6':'#ffe076';
   c.save();c.setLineDash([18,15]);
   oval(c,v.x,v.y,SIEGE.reach,SIEGE.reach,'#fff9a709',col+'a0',3.4);c.restore();
 }
}
