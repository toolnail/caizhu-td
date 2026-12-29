// The launcher and the flying egg are built from inked shapes at canvas
// resolution. The character riding it uses the existing costume renderer.
const SLING_TONE=['#ffbb2b','#4ceac4','#ff5943'];
function slingYolk(c,mode,s,flap=0){
 const ink='#492826',gold='#ffb216',aid=mode===1,pig=mode===2;
 const trim=aid?'#128970':pig?'#b42d25':'#d14320';
 localDraw(c,0,0,s,()=>{
   for(const d of [-1,1]){
     c.save();c.scale(d,1);c.rotate(flap);
     line(c,[[30,-9],[70,-22],[66,-9],[53,1],[62,1],[52,12],[33,16]],ink,7);
     c.beginPath();c.moveTo(30,-9);c.lineTo(70,-22);c.quadraticCurveTo(67,-9,53,1);
     c.lineTo(62,1);c.quadraticCurveTo(53,15,32,16);c.fillStyle=pig?'#ef7771':'#fffceb';c.fill();
     line(c,[[37,1],[50,-5]],pig?'#ae2f2c':'#e6ae5d',3.5);
     c.restore();
   }
   oval(c,0,-3,40,39,pig?'#573952':'#fffce4',ink,4.5);
   oval(c,0,-2,30,29,pig?'#ea6455':aid?'#18c38f':gold,ink,3.4);
   oval(c,-10,-17,9,5,'#fff8c4bf','',0,-.6);
   if(pig){
     oval(c,0,-2,19,12,'#ff9581',ink,3);
     for(const d of [-1,1])oval(c,d*7,-2,3.6,5,ink);
   }else if(aid){
     line(c,[[0,-17],[0,11]],'#fffbed',11);line(c,[[-14,-3],[14,-3]],'#fffbed',11);
   }else{
     c.beginPath();
     for(let i=0;i<10;i++){
       const r=i%2?9:20,phi=TAU*i/10-PI/2;
       c.lineTo(cos(phi)*r,-3+sin(phi)*r);
     }
     c.closePath();c.fillStyle='#fff5a2';c.fill();c.strokeStyle='#994414';c.lineWidth=2.7;c.stroke();
   }
   fordBox(c,-31,20,62,15,7,trim,ink,3.7);
   for(const d of [-1,0,1])oval(c,d*20,27,3,3,'#ffdf71');
 });
}
function slingFrame(c,g,t){
 const a=g.isle,foe=a.side===2,ready=a.side===0&&!a.cool,hold=a.lead!==-1;
 const ink='#502822',tone=foe?'#ffa198':ready?'#7bffde':'#ffe584';
 const lean=hold?(a.aim?1:-1)*8:0;
 if(ready&&!fordEconomy)fairGlow(c,0,-23,98,'#ffef87b8','#ffbe1000');
 oval(c,0,5,63,21,'#67442caa');
 fordBox(c,-44,-7,88,23,9,'#974e28',ink,4);
 fordBox(c,-47,-12,94,15,7,'#ffc45a',ink,3);
 for(const d of [-1,1]){
   const arm=[[d*17,0],[d*47,-27],[d*52,-58]];
   line(c,arm,ink,26);line(c,arm,'#d78031',18);line(c,arm,'#ffba4b',9);
   for(let j=0;j<3;j++)line(c,[[d*41,-54+j*6],[d*61,-52+j*6]],'#8d391f',4);
   oval(c,d*52,-58,13,12,tone,ink,3.4);
   oval(c,d*52-3,-62,5,3,'#fffbe3');
 }
 const pull=hold?24:0;
 const band=[[-50,-49],[-pull,-19+lean],[50,-49]];
 line(c,band,ink,9);line(c,band,foe?'#bb4242':'#f6a934',4);
 if(!a.flight){
   if(a.cool&&a.side===0)localDraw(c,0,-15,.77,()=>islandEmblem(c,g.theme,t,a.active));
   else localDraw(c,-pull,-36+lean+(hold?0:sin(t*3)*2),1,()=>slingYolk(c,foe?2:0,.73,sin(t*6)*.08));
 }
}
function slingTitle(c,g){
 const a=g.isle;
 if(fordPick>=0&&fordPick<FORD.hand&&FORD_CARDS[g.players[me].deck[fordPick]].speed)return;
 const busy=isleContested(g)||a.side===0&&(a.has&2);
 const hostile=a.side===2,our=a.side===0;
 const name=busy?'争夺中':a.flight?'发射！':hostile?(a.has&1?'夺回中':'炸'+slingRoad(a.raid)+' '+Math.ceil(a.warn)+'秒'):
   a.lead>=0?slingRoad(a.aim)+' '+Math.ceil(a.left)+'秒':
   our?a.cool?'装填 '+Math.ceil(a.cool)+'秒':'点两侧选路':a.has&1?'占领中':'拖行军牌夺岛';
 const fill=busy||hostile?'#a93825':our?'#006c61':'#6a381e';
 const wide=Math.max(124,name.length*23+21),x=ISLANDS[g.theme].x,y=PULL.y+31;
 fordBox(c,x-wide/2,y-18,wide,36,14,fill,'#ffe6a0',2.7);
 inkText(c,name,x,y,22,'#fff9da');
 const capture=a.side===-1||busy||Math.abs(a.meter)<.999;
 const frac=a.flight?0:capture?Math.abs(a.meter):a.lead>=0?a.left/PULL.window:hostile?Math.min(1,a.warn/SLING.warning):a.cool?1-a.cool/PULL.cool:0;
 if(frac||capture){
   fordBox(c,x-58,y+19,116,10,5,'#4a312a','#fff6d8',1.8);
   if(frac)fordBox(c,x-56,y+21,frac*112,6,3,a.meter<0?'#ff6541':capture?'#61f8cf':'#ffc939');
 }
}
function slingGround(c,g,t){
 const a=g.isle;
 if(a.openLeft>0){
   const lane=a.openLane,y=FORD.lanes[lane],x=(824+SLING.front)*.5;
   const [l,b,w,h]=fordZones(g,0,lane)[1];
   c.save();
   fordBox(c,l,b+4,w,h-8,25,'#ffdf442d','#a95814',7);
   c.setLineDash([18,9]);c.lineDashOffset=-t*42;
   fordBox(c,l,b+4,w,h-8,25,'','#fff4a9',5);c.setLineDash([]);
   for(const d of [-1,1])routeArrow(c,x+69*d,y,0,'#fff9a4',1.55);
   c.restore();
 }
 if(a.lead>=0||a.flight||a.raid>=0&&a.warn<=SLING.warning){
   const lane=a.flight?.lane??(a.lead>=0?a.aim:a.raid),f=a.flight||{lane,payload:a.lead<0?2:0};
   const to=slingTarget(g,lane,f.payload),hue=SLING_TONE[f.payload];
   c.save();
   const route=[0,1,2,3].map(i=>{const q=slingPoint(g,f,i);return [q.x,q.y]});
   c.setLineDash([12,16]);c.lineDashOffset=-t*54;
   line(c,route,'#492826a1',8);line(c,route,hue,4);c.setLineDash([]);
   const size=62+sin(t*7)*5;
   oval(c,to.x,to.y,size,size*.50,hue+'25',hue,4);
   c.restore();
 }
}
function slingAir(c,g,t,alpha){
 const a=g.isle,f=a.flight;
 if(a.openLeft>0){
   const y=a.openLane?579:157,x=(824+SLING.front)*.5;
   const tag='空降 '+Math.ceil(a.openLeft)+' 秒';
   fordBox(c,x-86,y-20,172,40,16,'#91420f','#fff7a0',3);
   inkText(c,tag,x,y,25,'#fffbc7');
 }
 if(!f)return;
 const age=prefs.reduce?f.age:lerp(fordPrevEgg,f.age,alpha);
 const q=slingPose(g,f,age),color=SLING_TONE[f.payload],dir=f.payload?-1:1;
 const lift=v=>prefs.reduce?v.y-41:Math.max(198,v.y-30-v.h*(v.y<281?.54:1));
 const height=lift(q);
 oval(c,q.x,q.y,39-q.h*.15,10-q.h*.04,'#49202261');
 if(!prefs.reduce&&!fordEconomy){
   for(let j=7;j>0;j--){
     const p=slingPose(g,f,Math.max(0,age-j*.04)),r=14-1.5*j;
     oval(c,p.x,lift(p),r,r,color+'ab');
     if(j%2)fairSpark(c,p.x,lift(p)+21*sin(12*t+j*2),r*.84);
   }
   fairGlow(c,q.x,height,89,color+'a3',color+'00');
 }
 localDraw(c,q.x,height,1,()=>{
   c.scale(dir,1);
   const squash=prefs.reduce?0:Math.max(0,1-Math.min(q.t,1-q.t)*9);
   c.scale(1+squash*.18,1-squash*.22);
   if(f.payload===2)Art.paint(c,'e0_0',0,-64,88);
   else{
     localDraw(c,0,-70,1,()=>{
       c.scale(-1,1);
       dressedBaby(c,f.payload===1?TYPES.aloe:TYPES.plane,
         {small:true,clock:t,phase:2,kick:0,still:prefs.reduce,load:0,stride:null,jam:false});
     });
   }
   slingYolk(c,f.payload,1.02,sin(t*15)*.21);
 },prefs.reduce?0:dir*(q.t-.5)*.5);
}
function slingBurst(c,e,t,fade){
 const f=FORD_FX,x=e.x,y=e.y;
 if(e.k===f.spark){
   if(!prefs.reduce){
     siegePulse(c,x,y,'#fff689',t,false);
     for(let i=0;i<6;i++)fairSpark(c,x+sin(i*4.2)*(30+t*24),y+cos(i*4.2)*24-83*t,10*(1-t));
   }
   inkText(c,'★'+e.style,x,y-54-36*t,26,'#fff988','#7d3814',5);
 }else if(e.k===f.bounce){
   const col=SLING_TONE[e.style];
   siegePulse(c,x,y,col,t,e.value===3);
   if(e.value===3){
     const label=['破城 · 前线空降！','救援 · 全路反攻！','菜猪投弹！'][e.style];
     siegeLabel(c,x,y+71,label,['#a24417','#057160','#a42d24'][e.style],fade);
   }
 }
}
// The first third of a second is the ordinary deployment windup. Floating
// the figure down during that interval does not change combat timing.
function slingChute(c,x,y,fraction){
 localDraw(c,x,y+12,Math.min(1,fraction*3),()=>{
   for(const d of [-1,1]){
     line(c,[[d*39,-23],[d*16,23]],'#854025',3);
     line(c,[[d*39,-23],[d*16,23]],'#fff5cc',1.4);
   }
   c.beginPath();c.moveTo(-44,-22);
   c.bezierCurveTo(-38,-68,38,-68,44,-22);
   c.quadraticCurveTo(31,-31,18,-22);c.quadraticCurveTo(0,-32,-18,-22);
   c.quadraticCurveTo(-31,-31,-44,-22);
   c.fillStyle='#ffbd3a';c.fill();c.strokeStyle='#63301a';c.lineWidth=3;c.stroke();
   c.beginPath();c.moveTo(-17,-25);c.quadraticCurveTo(-14,-51,0,-55);
   c.quadraticCurveTo(14,-51,17,-25);c.quadraticCurveTo(0,-34,-17,-25);
   c.fillStyle='#fff9dd';c.fill();
 },.12*sin(fraction*7));
}
