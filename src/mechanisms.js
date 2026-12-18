// All joints are in the planter's local space. A rear linkage can cross the
// stem, but only the moving lip, seed or spark is allowed in front of a face.
function workPose(s,aim,load,recoil,spin){
 const {grip,radius}=TECHNIQUE[s.k],u=cos(aim),v=sin(aim),arm=s.shots>0||load>0;
 const kick=Math.max(0,recoil),loop=spin*3+s.id,flap=sin(loop);
 let pull=3.6,pop=5.4,bow=.10,stretch=.037,raise=0;
 switch(grip){
   case 'sling':pull=6.5;pop=-4.4;bow=.26;raise=4.6;stretch=.083;break;
   case 'pod':pop=7.8;pull=3.4;stretch=.071;break;
   case 'flare':case 'snap':pull=5.2;pop=-7.3;bow=.17;stretch=.10;break;
   case 'cloud':case 'bud':raise=-4.1;pull=1.4;stretch=-.08;break;
   case 'spark':pull=1.1;pop=2.7;raise=4.8;bow=.055;stretch=.08;break;
   case 'frost':case 'sun':raise=-2.1;pop=3.7;bow=.08;break;
   case 'fan':pull=2;pop=1.3;stretch=.14;raise=1.7;break;
   case 'whip':case 'curve':pull=5;pop=-3;bow=.235;break;
   case 'shoot':pull=4;pop=-6;bow=.08;stretch=.077;break;
   case 'pour':raise=-1.4;bow=-.25;break;
   case 'pendulum':bow=.24;pull=5.2;break;
   case 'wheel':bow=0;pop=1.4;break;
   case 'paper':bow=.16;pull=5.3;raise=-1;break;
 }
 const effort=arm?u*2.45:1.43*flap,thrust=pull*load+pop*recoil;
 const dx=effort-u*thrust,dy=-9.7+flap*1.25+v*(1.8-thrust*.81)+load*raise;
 const flex=load*stretch-kick*.046;
 return {grip,radius,aim,u,v,load,recoil,spin,kick,dx,dy,bow,flex};
}
