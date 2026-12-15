// 关卡脚本里的每个数字都是一种菜猪，空格代表攻击小队之间的喘息时间。
const GROUPS=[
 '0000 00100',
 '01001 00011',
 '2000 01110 020',
 '3003 010130 221',
 '22040 13131 00401',
 '20340 11152 22310',
 '23060 24003 15151 20',
 '42102 36113 20157 241',
 '23064 22105 57301 21143',
 '20673 23514 66212 33115',
 '42261 33175 24025 11621 31',
 '20641 33712 54222 66053 511',
 '23055 64072 36225 11343 6121',
 '42602 77155 13362 52134 25610',
 '67123 51122 42655 37132 15610',
 '22377 46151 35226 54231 61352',
 '36274 51155 47232 56623 13241 2',
 '22674 45153 26137 61542 52357 12'
];
function buildWave(stage, wave, endless=false){
 const m=STAGES[stage], total=m.waves, extra=Math.max(0,wave-total);
 let plan=GROUPS[Math.min(wave-1,GROUPS.length-1)];
 if(stage>0 && wave<=5)plan+=['',' 01',' 010',' 210'][stage];
 if(extra>0) plan=GROUPS[14+extra%4]+' '+'15726'.repeat(Math.min(4,Math.ceil(extra/3)));
 const boss=wave===total||(!endless&&wave===Math.floor(total/2))||(extra>0 && extra%3===0);
 const chiefCount=wave===total&&stage>=2?2:extra>0&&boss?Math.min(4,1+Math.floor(extra/4)):boss?1:0;
 const gap=Math.max(.49,1.01-.028*(wave-1)-.032*stage);
 const events=[];
 let time=.08,group=0,groups=plan.split(' ');
 for(let squad of groups){
   let j=0;
   if((group===1 && chiefCount>0)||(group>1 && group<=chiefCount))squad='8'+squad;
   for(let k of squad){
     let type=Number(k);
     const route=m.paths.length===1?0:(wave-1+group+(j>=3&&wave>=4?1:0))%m.paths.length;
     events.push({time,type,route});
     time+=gap*(type===8?1.55:type===1?.84:1);j++;
   }
   group++;time+=gap*.87;
 }
 return {events,boss,types:[...new Set(events.map(p=>p.type))].sort((a,b)=>b-a),time};
}
function hpAt(m,w,diff){
 const w0=Math.min(m.waves,w)-1;
 return (85+15*w0+1.06*w0*w0)*m.hp*MODES[diff].health*Math.pow(1.118,Math.max(0,w-m.waves));
}
function tower(k,i,l=0,total=TOWERS[k].cost[0]){
 return {k,i,l,total,mode:0,cool:0,shots:0,combo:0,target:null,hits:0,bonus:0,face:-1,jump:0,perk:0,bank:0};
}
class Battle{
 constructor(stage=0,mode=1,hero=0,fx=()=>{}){
   this.stage=stage;this.m=STAGES[stage];this.mode=mode;this.hero=hero;this.fx=fx;
   this.hp=MAXHP;this.gold=this.m.gold+MODES[mode].cash;this.wave=0;this.play='ready';this.endless=false;
   this.time=0;this.tick=0;this.battleTime=0;this.kills=0;this.ducks=0;this.built=0;this.clears=0;this.damage=0;
   this.foes=[];this.missiles=[];this.rain=[];this.cd=[0,0];this.serial=0;this.heroCool=0;
   this.plan=buildWave(stage,1);this.pointer=0;this.focus=null;this.lifeHit=0;this.special=0;
   this.sites=this.m.sites.map(([x,y,id],i)=>{
     const s={x,y,i,t:null,o:null};
     if(id){
       const k=+id[1];if(id[0]==='t')s.t=tower(k,i);else s.o={x,y,i,k,object:true,hp:OBJS[k].hp,max:OBJS[k].hp,hit:0};
     }
     return s;
   });
   this.goal=this.m.paths[0].end;this.startSnap=null;this.updateAura();
 }
 get combat(){return this.play==='wave'}
 get finished(){return this.play==='loss'||this.play==='win'}
 get shownWave(){return this.play==='ready'?this.wave+1:this.wave}
 get stars(){return this.hp===MAXHP?3:this.hp>=7?2:1}
 get focusLive(){return this.focus&&this.focus.hp>0}
 range(k,l){return num(TOWERS[k].range[l]*(this.hero===0?1.08:1))}
 radius(s){return this.range(s.t.k,s.t.l)}
 count(k){return this.sites.filter(s=>s.t?.k===k).length}
 updateAura(){
   const pots=this.sites.filter(s=>s.t?.k===5);
   for(let s of this.sites)if(s.t){
     s.t.perk=0;
     for(let a of pots)if(a!==s&&dist2(s,a)<=this.radius(a)**2)s.t.perk=Math.max(s.t.perk,[.12,.21,.32][a.t.l]);
   }
 }
 setHero(k){
   if(this.play!=='ready'||!HERO[k])return false;
   this.hero=k;this.updateAura();return true;
 }
 canBuy(k){
   if(this.finished||!TOWERS[k])return false;
   return this.gold>=TOWERS[k].cost[0]&&(k!==5||this.count(5)<2);
 }
 buy(i,k){
   const s=this.sites[i];
   if(!s||s.o||s.t||!this.canBuy(k))return false;
   s.t=tower(k,i);s.t.jump=.34;this.gold-=s.t.total;this.built++;
   this.updateAura();this.fx('build',{s});return true;
 }
 upgrade(i){
   const s=this.sites[i],t=s?.t;
   if(this.finished||!t||t.l>=2)return false;
   let price=TOWERS[t.k].cost[t.l+1];
   if(this.gold<price)return false;
   t.l++;this.gold-=price;t.total+=price;t.jump=.4;
   this.updateAura();this.fx('upgrade',{s});return true;
 }
 refund(t){return Math.floor(t.total*.75)}
 sell(i){
   const s=this.sites[i];
   if(this.finished||!s?.t)return false;
   const gain=this.refund(s.t);this.gold+=gain;s.t=null;this.updateAura();this.fx('sell',{s,gain});return true;
 }
 canReach(obj){return this.sites.some(s=>s.t&&dist2(s,obj)<=this.radius(s)**2)}
 lock(unit){
   if(!unit||unit.hp<=0||unit===this.focus){this.focus=null;return false}
   if(unit.object&&!this.canReach(unit))return false;
   this.focus=unit;this.fx('focus',{unit});return true;
 }
 snapshot(){
   return {rev:2,stage:this.stage,mode:this.mode,hero:this.hero,hp:this.hp,gold:this.gold,wave:this.wave,endless:this.endless,won:this.play==='win',
    kills:this.kills,ducks:this.ducks,built:this.built,clears:this.clears,damage:this.damage,cd:this.cd.slice(),battleTime:this.battleTime,
    board:this.sites.map(s=>s.t?{t:s.t.k,l:s.t.l,m:s.t.mode,hits:s.t.hits}:s.o?{o:s.o.k,hp:s.o.hp}:null)};
 }
 static resume(a,fx=()=>{}){
   if(!a||a.rev!==2||!STAGES[a.stage]||!MODES[a.mode]||!HERO[a.hero]||a.board?.length!==STAGES[a.stage].sites.length||a.hp<=0||a.hp>MAXHP||a.wave<0||(!a.endless&&a.wave>=STAGES[a.stage].waves&&!(a.won&&a.wave===STAGES[a.stage].waves)))throw Error('旧版本进度');
   const g=new Battle(a.stage,a.mode,a.hero,fx);
   for(const k of ['hp','gold','wave','endless','kills','ducks','built','clears','damage','battleTime'])g[k]=a[k];
   g.cd=a.cd.slice();
   a.board.forEach((v,i)=>{
     const s=g.sites[i];s.t=null;
     if(v&&v.o!=null)s.o.hp=v.hp;
     else{
       s.o=null;
       if(v&&v.t!=null){
         const total=TOWERS[v.t].cost.slice(0,v.l+1).reduce((p,q)=>p+q,0);
         s.t=tower(v.t,i,v.l,total);s.t.mode=v.m;s.t.hits=v.hits||0;
       }
     }
   });
   if(a.won&&a.wave===g.m.waves&&!g.endless)g.play='win';
   g.plan=buildWave(g.stage,g.wave+(g.play==='win'?0:1),g.endless);g.updateAura();return g;
 }
 start(){
   if(this.play!=='ready')return false;
   this.startSnap=this.snapshot();
   this.wave++;this.play='wave';this.pointer=0;this.time=0;this.heroCool=0;this.focus=null;
   this.missiles.length=0;
   for(let s of this.sites)if(s.t){
     const t=s.t;t.cool=0;t.combo=0;t.shots=0;t.target=null;
     t.bank=t.k===5?[25,44,70][t.l]:0;
   }
   this.fx('start',{wave:this.wave,boss:this.plan.boss});return true;
 }
 toEndless(){
   if(this.play!=='win')return false;
   this.endless=true;this.play='ready';this.plan=buildWave(this.stage,this.wave+1,true);return true;
 }
 spawn(type,r,d=0,mult=1,mini=false){
   const q=PIGS[type],path=this.m.paths[r],pos=path.at(d);
   const boss=type===8;
   const hp=num(hpAt(this.m,this.wave,this.mode)*q.hp*mult*(boss?(this.wave<this.m.waves?.57:[.84,.77,.56,.55][this.stage]):1));
   const e={id:++this.serial,type,r,path,d,...pos,hp,max:hp,mini,boss,armor:q.armor||0,face:Math.cos(pos.angle)<-.1?-1:1,
     left:path.length-d,pace:q.speed*MODES[this.mode].pace*(mini?1.32:1)*(1+Math.min(.23,(this.wave-1)*.008)),
     slow:0,cold:0,freeze:0,daze:0,immune:0,dash:0,boost:0,shield:0,sauce:0,expose:0,hit:0,
     pulse:type===5?1.7:type===7?1.2:2.55,summon:false,march:0};
   this.foes.push(e);if(boss)this.fx('boss',{e});return e;
 }
 gain(n,at,bonus=false){
   this.gold+=n;this.fx('gold',{n,x:at.x,y:at.y,bonus});
 }
 hit(e,power,kind,l=0,t=null){
   if(e.hp<=0||this.finished)return;
   if(!e.object){
     const armor=e.sauce>0?0:e.armor;
     let ignore=kind===2||kind===6||kind===7?1:kind===3?l*.5:0;
     power*=1-armor*(1-ignore);
     if(kind===3&&(e.cold>0||e.freeze>0))power*=1.35;
     if(kind===4&&e.boss)power*=l===2?3:2;
     if(e.expose>0)power*=1.18;
     if(e.shield>0){
       const absorb=Math.min(e.shield,power);e.shield-=absorb;power-=absorb;
     }
     if(kind===2){e.sauce=3+Math.min(l,1);if(l===2)e.expose=4}
   }
   const dealt=Math.min(e.hp,power);
   e.hp=Math.max(0,e.hp-power);e.hit=.12;
   if(!e.object){this.damage+=dealt;if(t)t.hits+=dealt}
   if(e.hp>0)return;
   if(e===this.focus)this.focus=null;
   if(e.object){
     this.sites[e.i].o=null;this.clears++;this.gain(OBJS[e.k].gold,e,true);
     this.fx('clear',{e});return;
   }
   this.kills++;this.gain(e.mini?2:PIGS[e.type].gold,e);
   this.fx('poof',{e});
   if(this.hero===1&&++this.ducks>=12){this.ducks-=12;this.gain(35,this.goal,true)}
   if(e.type===3){
     for(const d of [-47,-7])this.spawn(0,e.r,Math.max(0,e.d+d),.285,true);
   }
 }
 choose(s){
   const t=s.t,r2=this.radius(s)**2;
   if(this.focusLive&&dist2(s,this.focus)<=r2)return this.focus;
   if(!this.combat)return null;
   let best=null,score=-Infinity;
   for(const e of this.foes){
     if(e.hp<=0||dist2(s,e)>r2)continue;
     let v=-e.left;
     if(t.mode===1)v+=e.hp*200;
     if(t.mode===2)v+=e.pace*500;
     if(t.mode===3&&[4,6,7].includes(e.type))v+=5000;
     if(t.k===4&&e.immune>0&&!e.boss)v-=3800;
     if(v>score){score=v;best=e}
   }
   if(best)return best;
   for(let a of this.sites)if(a.o&&dist2(s,a)<=r2)return a.o;
   return null;
 }
 attack(s,e){
   let t=s.t,k=t.k,l=t.l,q=TOWERS[k];
   t.cool=q.rate[l]/(1+t.perk);t.jump=.18;t.face=e.x<s.x?-1:1;
   t.combo=e===t.target?Math.min(t.combo+1,l===0?5:7):0;t.target=e;t.shots++;
   let power=q.dmg[l]*(this.hero===3?(this.hp<7?1.18:1.1):1);
   const src={x:s.x+t.face*10,y:s.y-31};
   if(k===3){
     const z=[e];
     while(z.length<l+3&&!e.object){
       let best=null,dmin=165**2;
       for(let p of this.foes)if(p.hp>0&&!z.includes(p)){
         const d=dist2(p,z[z.length-1]);if(d<dmin){dmin=d;best=p}
       }
       if(!best)break;
       z.push(best);
     }
     this.fx('arc',{src,points:z.map(a=>({x:a.x,y:a.y-17}))});
     for(let j=0;j<z.length;j++)this.hit(z[j],power*Math.pow(.85,j),k,l,t);
     return;
   }
   if(k===0)power*=1+.1*t.combo;
   this.launch(src,e,k,l,power,t,0,t.shots);
   if(k===0&&l===2&&t.shots%3===0)this.launch(src,e,k,l,power,t,.105,t.shots);
 }
 launch(src,e,k,l,power,t,delay=0,shots=0){
   const duration=cap(Math.sqrt(dist2(src,e))/[675,560,460,1000,500,550,660][k],.09,.54);
   this.missiles.push({src,e,k,l,power,t,age:-delay,duration,shots,x:src.x,y:src.y});
   this.fx('fire',{k,src});
 }
 impact(p){
   const {e,k,l,power,t}=p;
   const at={x:e.x,y:e.y};
   if(k===1||k===2){
     const r=k===1?64+l*10:86+l*14;
     this.fx(k===1?'frost':'splash',{at,r});
     const list=this.foes.filter(v=>v.hp>0&&dist2(v,e)<=r*r);
     for(let v of list){
       if(k===1){
         v.cold=1.8;v.slow=Math.max(v.slow,[.35,.43,.5][l]);
         if(l===2&&p.shots%3===0)v.freeze=Math.max(v.freeze,v.boss?.32:.65);
       }
       this.hit(v,v===e?power:power*(k===1?.78:.8),k,l,t);
     }
     if(e.object)this.hit(e,power,k,l,t);
     return;
   }
   if(k===4&&!e.object){
     const group=this.foes.filter(v=>v.hp>0&&v!==e&&dist2(v,e)<142**2).sort((a,b)=>a.left-b.left).slice(0,l);
     if(e.hp>0)group.unshift(e);
     for(let v of group){
       if(!v.boss&&v.immune<=0){v.daze=1.15+.2*l;v.immune=5;this.fx('daze',{e:v})}
       this.hit(v,power,k,l,t);
     }
     return;
   }
   if(e.hp>0){this.hit(e,power,k,l,t);this.fx('pop',{at,k})}
 }
 cast(k,x=0,y=0){
   if(!this.combat||!SKILLS[k]||this.cd[k]>0||!this.foes.some(e=>e.hp>0))return false;
   this.cd[k]=SKILLS[k].cd*(this.hero===4?.8:1);this.special=.6;
   if(k===0){
     for(let e of this.foes){e.freeze=Math.max(e.freeze,(this.hero===4?4:3)*(e.boss?.5:1))}
     this.fx('blizzard',{});
   }else{
     for(let i=0;i<5;i++)this.rain.push({x:x+[0,-56,45,21,-18][i],y:y+[-3,17,23,-48,20][i],elapsed:-i*.185});
     this.fx('shower',{x,y});
   }
   return true;
 }
 walk(e,dt){
   if(e.hp<=0)return;
   for(let k of ['freeze','cold','daze','immune','dash','boost','sauce','expose','hit'])if(e[k]>0)e[k]=Math.max(0,e[k]-dt);
   if(!e.cold)e.slow=0;
   if(e.freeze>0)return;
   if(e.boss&&!e.summon&&e.hp<e.max*.5){
     e.summon=true;
     this.spawn(1,e.r,Math.max(0,e.d-80),.8);
     this.spawn(2,e.r,Math.max(0,e.d-140),.65);
     this.spawn(1,e.r,Math.max(0,e.d-200),.8);
     this.fx('rally',{e});
   }
   if((e.type>=4&&e.type<=7)&&e.daze<=0&&(e.pulse-=dt)<=0){
     e.pulse=e.type===6?1.8:e.type===5?3.55:e.type===4?3:4.2;
     if(e.type===5)e.dash=.57;
     else{
       let done=false;
       for(const n of this.foes)if(n!==e&&n.hp>0&&dist2(n,e)<=165**2){
         if(e.type===4&&n.hp<n.max){
           n.hp=Math.min(n.max,n.hp+Math.min(n.max*.14,e.max*.21));done=true;
           this.fx('heal',{e:n});
         }
         if(e.type===6){n.boost=2.1;done=true}
         if(e.type===7){n.shield=Math.max(n.shield,Math.min(.20*n.max,.18*e.max));done=true}
       }
       if(done)this.fx('aura',{e});
     }
   }
   let v=e.pace*(1-e.slow*(e.boss||e.type===5?.5:1))*(e.boost>0?1.28:1)*(e.dash>0?2.28:1);
   if(e.daze>0)v=-e.pace*.85;
   e.march+=Math.abs(v)*dt;e.d=Math.max(0,e.d+v*dt);
   e.left=e.path.length-e.d;
   if(e.left<=0){
     e.hp=0;this.hp=Math.max(0,this.hp-PIGS[e.type].hurt);this.lifeHit=.64;
     if(e===this.focus)this.focus=null;
     this.fx('leak',{e,hurt:PIGS[e.type].hurt});
     if(!this.hp){this.play='loss';this.fx('end',{win:false})}
     return;
   }
   const pos=e.path.at(e.d);e.x=pos.x;e.y=pos.y;e.angle=pos.angle;
   const dir=Math.cos(e.angle)*(v<0?-1:1);
   if(Math.abs(dir)>.15)e.face=dir<0?-1:1;
 }
 step(dt=STEP){
   if(this.finished)return;
   this.tick+=dt;this.lifeHit=Math.max(0,this.lifeHit-dt);this.special=Math.max(0,this.special-dt);
   if(this.combat){
     this.time+=dt;this.battleTime+=dt;
     for(let i=0;i<2;i++)this.cd[i]=Math.max(0,this.cd[i]-dt);
     const events=this.plan.events;
     while(this.pointer<events.length&&this.time>=events[this.pointer].time){
       const p=events[this.pointer++];this.spawn(p.type,p.route);
     }
     for(let e of this.foes){this.walk(e,dt);if(this.finished)return}
     this.heroCool-=dt;
     if(this.heroCool<=0){
       let victim=null;
       for(let e of this.foes)if(e.hp>0&&dist2(e,this.goal)<(this.hero===5?340:170)**2&&(!victim||e.left<victim.left))victim=e;
       if(victim){
         this.heroCool=.82;
         this.launch({x:this.goal.x-12,y:this.goal.y-50},victim,6,0,(13+this.wave*2.1)*(this.hero===5?2:1),null);
         this.fx('hero',{});
       }
     }
   }
   for(let s of this.sites){
     if(s.o)s.o.hit=Math.max(0,s.o.hit-dt);
     if(!s.t)continue;
     s.t.jump=Math.max(0,s.t.jump-dt);
     s.t.cool=Math.max(0,s.t.cool-dt);
     if(!s.t.cool&&(this.combat||this.focusLive)){
       const target=this.choose(s);
       if(target)this.attack(s,target);
     }
   }
   for(let i=this.missiles.length-1;i>=0;i--){
     const p=this.missiles[i];p.age+=dt;
     if(p.age<0)continue;
     const u=Math.min(1,p.age/p.duration);
     p.x=lerp(p.src.x,p.e.x,u);p.y=lerp(p.src.y,p.e.y-18,u)-(p.k===2?78:p.k===4?24:10)*4*u*(1-u);
     if(u>=1){this.missiles.splice(i,1);this.impact(p)}
   }
   for(let i=this.rain.length-1;i>=0;i--){
     const a=this.rain[i];a.elapsed+=dt;
     if(a.elapsed<.45)continue;
     this.rain.splice(i,1);this.fx('meteor',{at:a,r:136});
     for(let n of this.foes.slice())if(n.hp>0&&dist2(n,a)<=136**2)this.hit(n,(30+this.wave*9)*(this.hero===5?1.3:1),7);
   }
   if(this.combat){
     this.foes=this.foes.filter(e=>e.hp>0);
     if(this.pointer===this.plan.events.length&&!this.foes.length)this.complete();
   }
 }
 complete(){
   this.missiles.length=0;this.rain.length=0;this.focus=null;
   const reward=38+this.stage*5;
   this.gold+=reward;
   for(let s of this.sites)if(s.t){
     if(s.t.bank>0){this.gain(s.t.bank,s,true);s.t.bank=0}
     s.t.target=null;
   }
   if(this.hero===2&&this.wave%2===0){
     if(this.hp<MAXHP){this.hp++;this.fx('heart',{})}
     else this.gain(20,this.goal,true);
   }
   if(!this.endless&&this.wave>=this.m.waves){this.play='win';this.fx('end',{win:true})}
   else {
     this.play='ready';this.plan=buildWave(this.stage,this.wave+1,this.endless);
     this.fx('round',{reward});
   }
 }
}
