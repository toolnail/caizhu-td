// All touch controls and Android lifecycle hooks now live in the common client.
const {build,write}=require('../rebuild.cjs');
write('android/app/release-assets/game/index.html',build(true));
console.log('Packaged Android garden, including all art and all three game modes.');
