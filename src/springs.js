// Animated tower joints. The marker and the soil stay fixed to the cell.
// A leaf, arm, lens or thrower brings the actual shot to the release point.
// One coloured enamel band gives the owner at a glance. A single row
// of one to three lamps replaces the permanent owner tag on every tile.
const bases=new Map();
function pedestal(b,s,view,active,top){
 const key=2*s.l+s.owner+(top?6:0);
 let image=bases.get(key);
 if(!image){
   image=modelTile(208,2.6,p=>{
     const owner=s.owner?'orange':'sea',rim=s.owner?'#a44326':'#21567a';
     if(!top){
       p.oval(0,23,32,9,'#46351f3c',0);
       p.cut('M-30 14 Q-31 31 0 31 Q31 31 30 14Z',owner,13,31,2.45,rim);
       p.oval(0,14,30,11.5,s.l===2?'gold':'white',2.16,0,rim);
       p.oval(0,14,26.5,8.5,owner,1.42,0,rim);
       return;
     }
     p.cut('M-29 15 Q0 29 29 15 L27 22 Q0 38 -27 22Z',owner,15,27,1.95,rim);
     p.stroke('M-26 18 Q0 30 26 18',s.l===2?'#ffe660':'#fff9e3',2.18);
     for(let i=0;i<=s.l;i++){
       const x=(i-s.l*.5)*10;
       p.stud(x,25-x*x*.008,3.87,s.l===2?'gold':'white');
     }
   });
   bases.set(key,image);
 }
 if(active&&!top)b.ball(0,14,34,18,'#ffec77b3',2.2,0,'#fffce3');
 b.c.drawImage(image,-40,-40,80,80);
}
function drawSite(c,s,view=game,choice=selected){
 if(s.object){drawFeature(c,s);return}
 const {x,y,k}=s,b=new GardenInk(c),selectedPot=choice===s.id;
 const j=prefs.reduce?0:s.jump,aim=s.aim||0;
 const spin=(prefs.reduce||s.jam>0)?0:visual;
 const load=prefs.reduce?0:softStep(clamp01((s.wind||0)/.73));
 const u=clamp01(1-j/.2);
 const recoil=j>0&&j<=.20&&s.shots>0?(u<.55?sin(u*PI/.55):-.29*sin((u-.55)*PI/.45)):0;
 const motion=workPose(s,aim,load,recoil,spin);
 if(s.protect>0)ring(c,x,y,43,'#378a67','#a8f8c241',2.1,[6,5]);
 b.part(x,y,0,()=>{
   pedestal(b,s,view,selectedPot,false);
   drawDefender(c,s,motion);
   pedestal(b,s,view,selectedPot,true);
   chargeMark(c,s,motion.u,motion.v,load,j>.069&&j<=.20&&s.shots>0?(j-.069)/.131:0);
   if(s.web>0){
     for(let i=0;i<4;i++)b.line([[26*cos(i*PI/4),26*sin(i*PI/4)],[-26*cos(i*PI/4),-26*sin(i*PI/4)]],'#fffef2',1.75);
     for(let i of [11,21])ring(c,0,0,i,'#fffef2','#fff8e537',1.75,[]);
   }
   if(s.moon>0){
     b.part(-15,-18,.15,()=>{
       b.shape('M5 -10 A11 11 0 1 0 10 6 Q-4 6 5 -10Z','#ffde6c',2.4,'#4d405b');
       b.star(8,-5,.5,'#fff4da',spin*2);
     });
     oval(c,0,0,31,30,'#6859b026','#7053a9',1.6);
   }
   if(s.rime>0)for(let j=0;j<6;j++){
     const a=j*PI/3;
     b.part(cos(a)*25,sin(a)*24,a,()=>b.shape('M-7 0 L0 -4 L9 0 L0 4Z','#d2faff',1.45,'#3194b3'));
   }
   if(s.jam>0)b.star(sin(visual*7)*12,-27,1.04,'#fff756',visual*4);
   if(selectedPot){
     if(k===TYPES.genie||k===TYPES.forge)meter(c,0,29,42,4,k===TYPES.genie?s.energy/6:s.stock/6,'#ffd363');
     if(k===TYPES.peach)meter(c,0,29,42,4,s.energy/(28-s.l*5),'#ff9e8f');
     if(k===TYPES.potato||k===TYPES.tea)meter(c,0,29,42,4,s.stock/(k===TYPES.tea?3:4),'#f9e171');
   }
 },TOWER_Z);
}

// Read affordability on the final pass. Gold from a kill or a gift can
// light up the badge without waiting for the tower panel to refresh.
const badgeTiles=new Map();
function upgradeMarker(t){return {x:t.x+27,y:t.y-(t.y===Y0?23:29)}}
function drawUpgradeHints(c){
 if(game.finished)return;
 const scale=resolution>1.22?2:1.5;
 let tile=badgeTiles.get(scale);
 for(const site of game.sites){
   if(!game.canUpgrade(site,me))continue;
   if(!tile){
     tile=document.createElement('canvas');tile.width=tile.height=44*scale;
     const p=tile.getContext('2d'),b=new GardenInk(p);
     p.scale(scale,scale);p.translate(22,22);p.lineCap=p.lineJoin='round';
     b.ball(0,1.5,15,15,'#764425',2,0,'#532e18');
     b.ball(0,-.5,15,15,'#ffdb68',2.2,0,'#5e381e');
     b.ball(0,-1.6,12.6,12.4,'#fff7ce',1.23,0,'#fffbe8');
     b.shape('M-5 9 L-5 1 L-10 1 Q-11 0 -10 -1 L-1 -11 Q0 -12 1 -11 L10 -1 Q11 1 10 1 L5 1 L5 9 Q0 10 -5 9Z','#178750',2.12,'#124632');
     b.stroke('M-6 -1 L0 -7 L3 -4','#9ce575',2.3);b.stroke('M-2 1 V6','#57c46b',1.63);
     badgeTiles.set(scale,tile);
   }
   const rise=prefs.reduce?0:Math.pow(Math.max(0,sin(visual*3.4)),3)*2;
   const radius=handheld?24:22,{x,y}=upgradeMarker(site);
   c.drawImage(tile,x-radius,y-radius-rise,radius*2,radius*2);
 }
}
