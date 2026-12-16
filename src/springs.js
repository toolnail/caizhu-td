// Animated tower joints. The marker and the soil stay fixed to the cell.
// A leaf, arm, lens or thrower brings the actual shot to the release point.
const GLAZE=[
 ['#135579','#229fc0','#91eee7','#184961'],
 ['#9d4121','#ed7734','#ffd485','#823515']
];
// Enamel and badges never sway with the stem. Only the lit selection
// changes, so keep their two layers in a small high-density tile cache.
const bases=new Map();
function pedestal(b,s,view,active,top){
 const scale=b.c===ctx?Math.max(1,Math.round(resolution*2)*.5):1;
 const key=[s.owner,top?+view.duo:0,top?s.l:-1,!top&&active?1:0,scale].join('/');
 let tile=bases.get(key);
 if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=80*scale;
   const c=tile.getContext('2d');c.lineCap='round';c.lineJoin='round';
   c.scale(scale,scale);c.translate(40,40);
   paintBase(new GardenInk(c),s,view,active,top);bases.set(key,tile);
 }
 b.c.drawImage(tile,-40,-40,80,80);
}
function paintBase(b,s,view,active,top){
 const c=b.c,[dark,blue,rim]=GLAZE[s.owner];
 if(!top){
   shadow(c,0,24,31);
   // Painted tile behind the crown. Only an occupied plot has the coloured
   // enamel, so the silhouette reads even over a busy cluster of trees.
   c.save();
   c.translate(0,-.6);
   c.beginPath();c.roundRect(-29.5,-29,59,58,16);
   c.fillStyle=pigment(c,s.owner?'#ffdb99':'#bfeeee');c.fill();
   c.lineWidth=4.9;c.strokeStyle=dark;c.stroke();
   c.lineWidth=2.45;c.strokeStyle=blue;c.stroke();
   c.beginPath();c.roundRect(-27,-26.5,54,52,13);
   c.strokeStyle='#fffae7';c.lineWidth=1.76;c.stroke();
   c.restore();
   if(active)b.ball(0,15,35,17,'#ffef8da1',2,0,'#fffbe3');
   b.shape('M-25 10 L-20 24 Q-17 30 0 30 Q17 30 20 24 L25 10Z',dark,3.1);
   b.ball(0,12,27,8.5,rim,2.8);
   b.ball(0,12,22.6,6.1,'#795336',1.9);
   return;
 }
 b.shape('M-27 11 C-18 18 17 18 27 11 L25 19 Q15 26 0 26 Q-16 26 -25 19Z',blue,2.35);
 b.stroke('M-23 15 Q-16 19 -5 19 M15 18 l6 -2',rim,2.2);
 if(view.duo){
   b.ball(-16,22,handheld?14.4:12.9,handheld?11.2:9.8,dark,2.48,0,'#fff4d6');
   inkText(c,(s.owner+1)+'P',-16,22.4,handheld?15:12.6,'#fff9e6');
 }
 for(let j=0;j<3;j++){
   const dx=j*8.7+(view.duo?1:-8.7);
   b.part(dx,22.6-.007*dx*dx,0,()=>{
     b.shape('M0 -4.5 L4.1 0 L0 4.5 L-4.1 0Z',j<=s.l?'#ffe462':dark,1.82);
     if(j<=s.l)b.line([[-1.31,-.53],[.18,-2.5]],'#fffed2',1.2);
   });
 }
}
function drawSite(c,s,view=game,choice=selected){
 if(s.object){drawFeature(c,s);return}
 const {x,y,k}=s,q=TOWERS[k],b=new GardenInk(c),id=q.id,selectedPot=choice===s.id;
 const j=prefs.reduce?0:s.jump,aim=s.aim||0,dir=Math.cos(aim)<0?-1:1;
 const spin=(prefs.reduce||s.jam>0)?0:visual;
 const bob=sin(spin*3.17+s.id),sw=sin(spin*2.86+s.id*.4);
 const load=prefs.reduce?0:clamp01(s.wind||0);
 const u=clamp01(1-j/.2);
 const recoil=j>0&&j<=.20?(u<.45?sin(u*PI/.45):-.36*sin((u-.45)*PI/.55)):0;
 const ux=cos(aim),uy=sin(aim),aimed=s.shots>0||load>0;
 const rest=aimed?0:sw*1.3,tilt=Math.atan2(uy,Math.max(.04,Math.abs(ux)))*dir;
 const size=((k<36?61:56)+s.l*(k<36?1.48:1.75))*(handheld&&view===game?1.115:1);
 let dx=rest+(aimed?ux*2.1:0)-ux*(4.3*load+5.1*recoil);
 let dy=-9.1+1.2*bob+uy*1.9-uy*(3.5*load+3.9*recoil)+load*1.5;
 if(j>.2||!s.shots&&j>0)dy-=5*sin(j*10);
 let lean=tilt*.18+sw*.047-(load*.13+recoil*.13)*dir;
 if(s.jam>0){dx=2.6;dy=-3;lean=.34}
 if(s.protect>0)ring(c,x,y,43,'#378a67','#a8f8c241',2.1,[6,5]);
 b.part(x,y,0,()=>{
   pedestal(b,s,view,selectedPot,false);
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
     if(id==='flytrap')dx+=ux*9*Math.max(recoil,0);
     if(id==='yarn')lean+=s.shots*PI+spin*.72;
     if(id==='canola'||id==='sun'||id==='osmanthus')lean+=.14*sw;
     b.part(dx,dy,lean,()=>{
       Art.paint(c,key,0,0,size,dir);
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
   // A projectile forms in the forward hand, exactly at its measured outlet.
   if(load>.05&&s.jam<=0){
     const p=outlet(s),x0=(p.x-x)/TOWER_Z,y0=(p.y-y)/TOWER_Z;
     const x1=lerp(dx+ux*10,x0,load),y1=lerp(dy+uy*10,y0,load);
     const grip=k<36?'#89c446':'#d69c51';
     b.ribbon(dx+ux*10,dy+uy*10,x1-uy*3,y1+ux*3,x1,y1,grip,3,1.28);
     if(id!=='camera'&&id!=='fan'&&id!=='bamboo'&&id!=='flytrap'){
       b.part(x1,y1,aim,()=>shotBody(b,k,s.shots+1,0),.43+.45*load);
     }else b.star(x1,y1,.54+load*.49,'#fff3bf',spin*6);
   }
   chargeMark(c,s,ux,uy,load,j>.069&&j<=.20&&s.shots>0?(j-.069)/.131:0);
   pedestal(b,s,view,selectedPot,true);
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
     if(k===TYPES.peach)meter(c,0,29,42,4,s.energy/(28-s.l*5),'#ff9e8f');
     if(k===TYPES.potato||k===TYPES.tea)meter(c,0,29,42,4,s.stock/(k===TYPES.tea?3:4),'#f9e171');
   }
 },TOWER_Z);
}

// Read affordability on the final pass. Gold from a kill or a gift can
// light up the badge without waiting for the tower panel to refresh.
const badgeTiles=new Map();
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
   const radius=handheld?25:22;
   c.drawImage(tile,site.x+30-radius,site.y-32-radius-rise,radius*2,radius*2);
 }
}
