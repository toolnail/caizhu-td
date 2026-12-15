const fs=require('fs'),src=['data','engine'].map(i=>fs.readFileSync('src/'+i+'.js','utf8')).join('\n');
module.exports=new Function(src+';return {Battle,TOWERS,PIGS,STAGES,STEP,MODES,SKILLS,dist2,buildWave,hpAt,OBJS,HERO}')()
