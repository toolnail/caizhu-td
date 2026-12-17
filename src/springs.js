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
function workshopRig(c,s,m){
 const {u,v,aim,load,recoil,kick,spin}=m,id=TOWERS[s.k].id;
 const b=new ToyInk(c),axial=AXIAL_TOYS.has(id);
 const pull=axial?load*1.4+kick*4.6:load*3.2+kick*3.88;
 const bounce=s.jump>.20?Math.sin(Math.PI*(s.jump-.20)/.18)*4:0;
 const x=-u*pull,y=-7-v*pull-1.02*cos(spin*3+s.id)-bounce;
 b.rect(-10,-1,20,20,6,'navy',2.2);
 b.rect(-15,9,30,10,4,s.owner?'orange':'sea',2.07);
 if(!axial&&(load||kick)){
   b.at(0,-7,aim,()=>{
     const length=TECHNIQUE[s.k].radius;
     b.rect(0,-4,length,8,4,'gold',1.81);
     b.ball(length,0,4.03+load*1.86,'cream',1.68);
   });
 }
 const tilt=s.jam?.16:0;
 b.at(x,y,tilt,()=>{
   drawToyHead(b,s.k,{aim,load,recoil,spin,l:s.l,id:s.id,shots:s.shots,energy:s.energy,stock:s.stock});
 },1+s.l*.036);
 if(load>.4&&!prefs.reduce&&!axial){
   const r=TECHNIQUE[s.k].radius;
   gleam(c,u*r,v*r-7,7*load,'#fffcbb',spin);
 }
}
function drawSite(c,s,view=game,choice=selected){
 if(s.object){drawFeature(c,s);return}
 const {x,y,k}=s,q=TOWERS[k],b=new GardenInk(c),id=q.id,selectedPot=choice===s.id;
 const j=prefs.reduce?0:s.jump,aim=s.aim||0,dir=Math.cos(aim)<0?-1:1;
 const spin=(prefs.reduce||s.jam>0)?0:visual;
 const bob=sin(spin*3.17+s.id),sw=sin(spin*2.86+s.id*.4);
 const load=prefs.reduce?0:softStep(clamp01((s.wind||0)/.73));
 const u=clamp01(1-j/.2);
 const recoil=j>0&&j<=.20&&s.shots>0?(u<.55?sin(u*PI/.55):-.29*sin((u-.55)*PI/.45)):0;
 const motion=workPose(s,aim,load,recoil,spin),{u:ux,v:uy,flex}=motion;
 const tilt=Math.atan2(uy,Math.max(.04,Math.abs(ux)))*dir;
 const size=(72+s.l*1.8)*(handheld&&view===game?1.034:1);
 let {dx,dy}=motion;
 if(j>.2||!s.shots&&j>0)dy-=5*sin(j*10);
 let lean=tilt*.205+sw*.047-(load*motion.bow+recoil*.128)*dir;
 if(s.jam>0){dx=2.6;dy=-3;lean=.34}
 if(s.protect>0)ring(c,x,y,43,'#378a67','#a8f8c241',2.1,[6,5]);
 b.part(x,y,0,()=>{
   pedestal(b,s,view,selectedPot,false);
   c.save();c.translate(0,mountDrop(s));
   if(k>=INVENTION_START)workshopRig(c,s,motion);
   else{
   if(k<36){
     const vine=k===1?'#388863':k===31?'#438760':'#62983d';
     b.ribbon(0,16,-dx*.45,8,dx,dy+6,vine,5.9,1.78);
     for(const side of [-1,1]){
       const opening=side*dir>0?.23:.12;
       b.part(side*2,14,-.14*sw,()=>{
         b.leaf(0,0,.75+.12*bob+opening*load-.38*recoil,1.02+s.l*.07,side<0?vine:'#90c84a');
       },side,1);
     }
     if((id==='mint'||id==='aloe'||id==='lotus')&&load>.1){
       for(const d of [-1,1])b.leaf(d*12,8,d*(.23+.67*load+.14*sw)-.36,.73,id==='lotus'?'#93b753':'#44bf99');
     }
   }else{
     b.ribbon(0,13,-dx*.76,7,dx,dy+4,'#deaa51',7,2.33);
     for(const d of [-1,1])b.ball(d*12,11,4.5,4.3,'#e9b456',2.2);
   }
   rearRig(b,s,motion);
   // Each object has a physical action in addition to aiming and recoil.
   const key='p'+k;
   if(id==='fan'){
     b.ribbon(0,14,0,5,dx,dy,'#e39d51',4.5,2);
     // Only the vanes rotate. Mask the short mounting pin below the hub.
     b.part(dx,dy,spin*(2.65+.34*s.l)+s.shots*PI+.8*load,()=>{
       c.save();c.beginPath();c.arc(0,0,size*.443,0,TAU);c.clip();Art.paint(c,key,1,1,size);c.restore();
       b.ball(0,0,4,4,'#f6bb42',1.7);
     });
   }else{
     if(id==='kettle'||id==='honey')lean+=dir*(.48*recoil-.15*load);
     if(id==='top')lean+=j*23;
     if(id==='plane')lean=dir*(.34+tilt*dir*.51+.32*recoil);
     if(id==='clock')lean+=.12*sin(spin*39)*Math.max(load,j>.05?1:0);
     if(id==='chime'||id==='lantern')lean+=sw*.14+.19*recoil;
     if(id==='cotton'||id==='dandelion'||id==='berry')dy-=load*3.8;
     if(id==='banana'||id==='chili')lean+=dir*(.25*load-.29*recoil);
     if(id==='yarn')lean+=s.shots*PI+spin*.72;
     if(id==='canola'||id==='sun'||id==='osmanthus')lean+=.14*sw;
     b.part(dx,dy,lean,()=>{
       c.save();c.scale(1+flex,1-flex);Art.paint(c,key,0,0,size,dir);c.restore();
       if(id==='clock'){
         b.line([[0,7],[8*cos(2.6*spin),7+8*sin(2.6*spin)]],'#ce5535',1.2);
         b.ball(0,7,1.68,1.68,'#ebb843');
       }
       if(id==='camera'){
         b.ball(6.3*dir,8.2,6.4-load*2.72,6.4-load*2.72,'#283446',1.9);
         b.ball(4.2*dir,5.4,2.2,1.25,'#eefaff',0,-.66);
         if(load>.4)b.star(6*dir,-16,load*1.14,'#fffbd8',.4);
       }
       if(id==='book'){
         b.part(2,-9,-.26+2.05*load,()=>{
           b.shape('M-1 5 Q-7 -3 -17 -1 L-19 -9 Q-8 -14 0 -8Z','#fff1bc',1.2);
           b.stroke('M-15 -6 L-6 -6 M-11 -4 L-6 -4','#b99864',1.14);
         },dir,1);
       }
       if(id==='stamp'&&load>.16)b.part(dir*2,1,-load*.74*dir,()=>envelope(b),load*.88);
       if(id==='kettle')b.ball(-4*dir,-13-5*Math.max(0,recoil),3.6,2.4,'#f5c860',1.7);
       if(id==='chime'||id==='lantern'){
         const v=id==='chime'?16:20;
         b.ribbon(0,v,1,v+4,5*sw,v+7,'#c67531',1.8,1.06);
         b.ball(5*sw,v+7,3.2,2.9,'#ffcd3d',1.3);
       }
       if(id==='sun'&&s.timer>6.5)Art.paint(c,'coin',13,-15,15);
     });
   }
   }
   c.restore();
   pedestal(b,s,view,selectedPot,true);
   c.save();c.translate(0,mountDrop(s));
   chargeMark(c,s,ux,uy,load,j>.069&&j<=.20&&s.shots>0?(j-.069)/.131:0);
   if(k<INVENTION_START)forwardRig(b,s,motion);
   c.restore();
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
