const {run}=require('./sim.cjs'),{STAGES}=require('./common.cjs');
const suite=process.argv[2]||'all',seeds=+(process.argv[3]||1);
const tests=suite==='all'?[[false,'mixed',1],[true,'mixed',1],[true,'basic',0],[true,'burst',2]]:[[suite!=='solo',process.argv[4]||'mixed',Number(process.argv[5]??1)]];
for(const [duo,build,skill] of tests){
 const rows=[];
 for(let i=0;i<seeds;i++){
   for(const {stage} of STAGES)if(!duo||stage>0)rows.push(run(stage,duo,build,skill,1,1572+i*319));
 }
 const survivors=rows.filter(r=>r.hp);
 const tags=rows.map(r=>r.hp?'+'+r.hp:'w'+r.w);
 console.log(duo?'双':'单',build,skill,'won',survivors.length+'/'+rows.length,'perfect',rows.filter(r=>r.hp===12).length,tags.join(' '));
}
