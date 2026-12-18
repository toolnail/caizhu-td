// Hat pattern, fabric, trim, expression, clothing, hair and pose.
// The first word is the gameplay ID; changing the shop order cannot swap hats.
function dressBook(rows){
 const entries=new Map();
 for(const row of rows.trim().split('\n')){
   const [id,hat,cloth,edge,mood='smile',wear='plain',hair='',pose='hug']=row.trim().split(/\s+/);
   entries.set(id,{id,hat,col:'#'+cloth,trim:'#'+edge,mood,wear,hair,pose});
 }
 return entries;
}
const DRESS=dressBook(`
pea pod 91d54e f1ff96 smile bib - aim
mint mint 51d9c7 f2ffed nice scarf - toss
tomato tomato ff5441 ffbb81 brave bib - hug
corn corn ffc339 9ada55 joy coat - toss
cactus prickles 73bf65 ffd446 smug sling - aim
sun sunflower ffc922 ff8732 smile bow - hug
melon rind 7aca58 ff5964 snack plain - eat
chili pepper ff4942 ffff88 brave cape - toss
cherry pair ed4561 fff4ab wink bow ties hug
pumpkin gourd ff9537 a3dd4f smug bib - toss
grape grapes 9874dc a2dc75 round coat - hug
pineapple spikes feca37 57b750 smile scarf - toss
gourd vine 7ec952 fded6f smile sling middle aim
onion bulb e69cdd ffeafa tears bib - hug
banana peel ffdf49 ffa52f cool plain - toss
garlic clove ddc9ff aa88cf pout scarf - hug
cotton night a8a0ec ffe58b nap plain - hug
lotus lotus ff9eba 6bbe6b nice bow - toss
carrot rabbit ff9842 fff7dd smile bib - aim
bamboo samurai 4c9972 fde572 brave coat - aim
apple apple ff4f4f ffdfa1 smile sling - toss
tea leafhat 83c65a a1e8aa nap coat - eat
pine fir 368968 fbce4b nice scarf - aim
flytrap dino 77bc48 fbe978 tongue plain - aim
rose rose e74465 8cd166 kiss plain middle eat
dandelion fluff ffe874 fffbee smile scarf - toss
berry fruit 6577d7 a1db73 wink bib - aim
strawberry berry ff6778 f8d848 smile bib - hug
lemon slice ffe042 97cb5d pout sling - aim
potato miner b17c52 ffe197 smug bib - hug
osmanthus blossom ffb929 fff299 joy plain ties toss
aloe nurse 56cdb2 fffdfd smile coat - aim
clover luck 5fc879 ffec58 wink bow - toss
willow willow 92c55e fff093 nap plain middle aim
peach peach ff9091 84c76a nice bib - hug
canola hive ffd339 5c4230 smile sling - toss
kettle towel 58c9cc fdf9f2 nap plain - eat
camera beret 464059 ffdb68 cool sling - snap
fan vane 4ebdb7 fff9b4 joy scarf - aim
clock pillow e85650 ffe0a4 sweat plain tuft hug
honey bear f0a43b fff09c snack plain - eat
lantern festival ff4d44 ffd052 nice coat ties toss
plane aviator 5dafff ffd275 smile scarf - aim
top tape eb554b ffeaa9 brave bib - toss
chime goldfish 4fbad8 ffd043 smile plain - toss
stamp post ff514a fdd955 nice sling - hug
book wizard 926ee1 ffda67 round cape - eat
yarn knit e9779d ffecd3 smile scarf - hug
water sailor 32bbea fffbdb smile scarf - aim
rocket rocket ef5541 ffd33a brave bib - aim
bubble suds 83d5ff ff8ac4 pout plain - aim
magnet magnet 478fea ff574d smug sling - toss
prism tiara b075f1 79e1fc nice cape - hug
coil bolt 26b2e5 ffe24b joy coat - aim
marble cap 32c9a7 fbc746 round bib - toss
glove fighter f34442 ffe55c brave plain tuft punch
dice panda ff5f71 fffedb smug bow - toss
horn band ffbc30 e94a41 smile coat - aim
hoop chick ffd846 ff604f nice plain - toss
train driver 1c998b fff493 smile bib - hug
beam ranger e83554 ffd450 cool cape - aim
dish phones 669add ffef99 smile plain tuft aim
ufo alien 4cceab ffd84c wow plain - hug
hourglass moon 9170cd ffdb64 nap cape - toss
orbit planet 9862db f7d76f nice scarf - hug
sonar seal 39c8da fffcee smile plain - aim
palette painter ef7a97 ffe092 wink bib - aim
forge pot ef6045 ffc738 brave bib - hug
genie genie 9279e6 ffdd57 smug coat - eat
auger hardhat ffd042 488bca smile bib - aim
icebox snow 54cce4 fffefd tears scarf - hug
lucky kitty ff605a ffdb53 joy plain - toss
`);
// Keeper art is independent of every road costume, including the matching
// festival motifs. Numeric IDs must continue to match old wardrobe saves.
const LEADERS=[...dressBook(`
bell bare f05049 ffce21 smile plain - wave
duck chick ffe058 ff6143 nice plain - hug
jam berry ff6b88 f2da53 smile bow - hug
fox fox f69b42 ffeabd smug scarf - wave
dragon dino 62c7ef ffdc78 tongue plain - aim
magic wizard 8c7ce3 ffe265 round cape - wave
hare rabbit f8b6c8 a3d978 smile plain - wave
garden straw eeb64f f78665 smile bib - wave
bao panda 383640 7bc968 smile plain - hug
rain slicker ffda44 8ecdee nice coat - wave
bee hive ffca3a 3d3742 joy plain - wave
pilot aviator 93604a 73cfff smile scarf - wave
chef chef 72bb52 ff5555 snack bib - eat
storm cloud 87869d ffdd34 brave cape - wave
frog frog 95d251 ffec87 smile plain - wave
fae flowers b18af0 fed5dd nice bow middle wave
cap shroom ff5d54 fdf9df smile plain - hug
chief tomato ec514a ffe061 brave cape - wave
thread knit e97ea0 f9ede5 nice scarf - hug
pony jockey e05741 ffff98 smile bib - hug
lion lion f84f3f ffd744 joy coat - wave
kite vane 4ab6f4 ffd657 smile sling - wave
leap tape ed4757 fff1af brave coat tuft wave
wrap bamboo 65b780 ffdd5a smile plain - hug
mist ninja 595480 fbe174 smug scarf - wave
reader scholar 414657 96c9ee round coat - eat
bur nut a5633c f1bf6e smile plain - hug
pool swim 56d0ed ffdf53 cool plain - hug
pack post 4a9de9 ffd745 smile sling - hug
petal blossom f889ac fff4d4 nice plain ties wave
score bare ee4661 fff899 joy sling middle hug
milk bare af6b41 ffdc87 pout plain - eat
cloak bare 468ee4 ffe570 smile cape tuft wave
veg bare f9c546 68cd7c smile plain ties hug
mop bandana 6acadf fffde8 brave plain - aim
wealth fortune f34b45 ffcd35 joy coat - hug
`).values()];
const PIG_DRESS=new Map([18,19,20,21,22,23,24,25,26,9,10,11,12,13,14,15,16,17,0,27,28,29,30,31,32,33,34,1,2,3,4,5,6,7,8,35]
 .map((index,i)=>[i<27?9+i:18+i,LEADERS[index]]));
