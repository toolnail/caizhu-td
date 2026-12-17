// One shared game core. The build script concatenates the same sources for browsers.
const fs=require('node:fs'),path=require('node:path');
const order=['workshop','data','draw','maps','routes','waves','land','engine','territory','crossings','babies','pig-skills','escort','camps','plants','objects','inventions','protocol'];
const core=order.map(name=>fs.readFileSync(path.join(__dirname,'src',name+'.js'),'utf8')).join('\n');
module.exports={order,core,...new Function(core+
'\nreturn {Battle,INVENTIONS,INVENTION_START,CATEGORIES,TECHNIQUE,splitLand,regionName,crossingPlan,CROSSINGS,bridgeTowers,bridgeTier,bridgeRadius,deckFor,outlet,newSite,TILE,COLS,ROWS,onVerge,gridAt,gridCenter,gridKey,makeRoute,roadPose,roadDistance,TEAM_BOOST,TEAM_RANGE,GROUND_ONLY,FEATURES,featureHealth,CAMP,isCamp,isObstacle,makeLand,TOWERS,TYPES,PIGS,CAST,EXPRESS,routeMap,milestones,CHECKPOINTS,STAGES,MODES,HERO,SKILLS,STEP,PREP,MAXHP,buildWave,hpAt,dist2,near,rngSeed,plots,groundError,clearings,pickMap,DUO_MAPS,PROTOCOL,Room,viewFrame,validFrame,unpackFrame};')()};
