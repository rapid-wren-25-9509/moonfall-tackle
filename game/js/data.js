// MOONFALL TACKLE — static data: moon phases, spots, species, gear, quests.
export const W = 1280, H = 720;
export const PHASES = [
  { name:'NEW MOON', short:'NEW', light:.12, value:1.0, fight:.85, note:'Shy fish rise in the dark' },
  { name:'WAXING CRESCENT', short:'CRESCENT', light:.3, value:1.1, fight:.95, note:'Silver fish start to stir' },
  { name:'FIRST QUARTER', short:'QUARTER', light:.5, value:1.2, fight:1.0, note:'Honest fish, honest fights' },
  { name:'WAXING GIBBOUS', short:'GIBBOUS', light:.72, value:1.35, fight:1.12, note:'Big mouths, bigger prices' },
  { name:'FULL MOON', short:'FULL', light:1, value:1.6, fight:1.3, note:'BOSS FISH hunt the bright water' },
  { name:'WANING GIBBOUS', short:'WANING', light:.72, value:1.35, fight:1.15, note:'Fat fish feed before the dark' },
  { name:'LAST QUARTER', short:'LAST QTR', light:.5, value:1.2, fight:1.05, note:'Old fish, wary and heavy' },
  { name:'WANING CRESCENT', short:'CRESCENT', light:.3, value:1.1, fight:.95, note:'Last light, last chances' },
];
export const SPOTS = [
  { name:'Lantern Dock', unlock:0, sky:['#ffd98a','#ff9a5c'], water:['#2fb3a3','#0e6b7a'], accent:'#ff7a45', depth:'SHALLOW', fish:[0,1,2,3,4,5] },
  { name:'Reed Hollow', unlock:3, sky:['#ffe9a3','#8fd98a'], water:['#35b58a','#0e6b5e'], accent:'#3fae5a', depth:'REEDS', fish:[6,7,8,9,10,11] },
  { name:'Ember Falls', unlock:7, sky:['#ffb36b','#e85d75'], water:['#2a9db8','#155e7a'], accent:'#ff5c39', depth:'RAPIDS', fish:[12,13,14,15,16,17] },
  { name:'Crystal Shoals', unlock:12, sky:['#b8f0e8','#ffd98a'], water:['#3ec6d8','#147a9e'], accent:'#0e9bb5', depth:'CLEAR', fish:[18,19,20,21,22,23] },
  { name:'Storm Reef', unlock:18, sky:['#c9b8ff','#ff9a8a'], water:['#3a8fb8','#1d4d7a'], accent:'#7d5dd5', depth:'DEEP', fish:[24,25,26,27,28,29] },
  { name:'Moonfall Deep', unlock:25, sky:['#ffc98a','#ff7a6b'], water:['#25a8a0','#0d5e73'], accent:'#ff8a3d', depth:'ABYSS', fish:[30,31,32,33,34,35] },
];
// 36 species: 6 per spot, rarity climbs inside each spot. kg = typical weight, coins = base value.
const RAW = [
  ['Minnow Sprite',.2,6,'#9fd8e8'],['Dock Perch',.6,12,'#7fc46b'],['Lantern Carp',1.4,24,'#ffb84d'],['Brass Bream',2.6,44,'#d9a441'],['Old Dock Catfish',5.5,90,'#8a7f9e'],['PALE LANTERN KING',12,260,'#ffe9b0'],
  ['Reed Darter',.3,9,'#a8e063'],['Moss Trout',.9,20,'#5da85d'],['Firefly Eel',1.8,38,'#c6e86b'],['Hollow Pike',3.4,68,'#4d8f6b'],['Rootback Sturgeon',7,130,'#6b7f5d'],['REED MOTHER',15,340,'#b8ffb0'],
  ['Ember Guppy',.25,12,'#ff9a5c'],['Cinder Trout',1.1,28,'#e86b4d'],['Magma Koi',2.4,55,'#ff6b4d'],['Ash Salmon',4.2,95,'#c65d6b'],['Obsidian Ray',8.5,180,'#5d4d6b'],['EMBER FALLS WYRM',18,460,'#ffb03a'],
  ['Glass Minnow',.2,14,'#c8f4ff'],['Crystal Tetra',.8,32,'#6fe3ff'],['Prism Bass',2.2,64,'#7fb8ff'],['Sapphire Marlin',5,130,'#3a7bd5'],['Diamond Turtlefish',9,240,'#a8ecff'],['SHOAL SOVEREIGN',20,580,'#ffffff'],
  ['Storm Sardine',.4,18,'#b8c6e8'],['Thunder Mackerel',1.6,44,'#8a9ed5'],['Gale Barracuda',3.8,92,'#6b7fb8'],['Tempest Tuna',7.5,180,'#4d5d9e'],['Lightning Shark',13,330,'#c9b8ff'],['STORM REEF LEVIATHAN',28,780,'#e8dcff'],
  ['Void Fry',.3,24,'#8a8ad5'],['Starlight Eel',2,60,'#b8a8ff'],['Nebula Angler',4.5,125,'#7d5dd5'],['Comet Swordfish',9,250,'#a8c6ff'],['Eclipse Whalefish',17,470,'#4d3a7d'],['THE MOONFALL ONE',40,1200,'#ffe28a'],
];
export const SPECIES = RAW.map((r,i)=>({ id:i, name:r[0], kg:r[1], coins:r[2], color:r[3],
  spot:Math.floor(i/6), tier:i%6, boss:i%6===5,
  rarity:['COMMON','COMMON','UNCOMMON','RARE','EPIC','BOSS'][i%6] }));
export const BAITS = [
  ['Bread Crumb',0,'+common bite'],['Worm',15,'+bite speed'],['Glow Grub',40,'+night fish'],['Shrimp',80,'+uncommon'],
  ['Moon Moth',140,'+phase value'],['Ember Leech',220,'+rare'],['Crystal Fly',340,'+clear-water fish'],['Storm Squid',500,'+big fish'],
  ['Star Anise Paste',720,'+epic chance'],['Golden Roe',1000,'+boss scent'],['Eclipse Bait',1500,'+boss + value'],['Moonfall Lure',2400,'everything rises'],
].map((b,i)=>({id:i,name:b[0],price:b[1],note:b[2],power:i}));
export const RODS = [
  ['Twig Rod',0,1,1],['Bamboo Rod',60,1.15,1.1],['Dockmaster Rod',160,1.3,1.25],['Reedwhisper Rod',320,1.45,1.4],
  ['Emberglass Rod',560,1.65,1.6],['Crystal Rod',900,1.9,1.85],['Stormcaller Rod',1400,2.2,2.15],['MOONFALL ROD',2200,2.7,2.6],
].map((r,i)=>({id:i,name:r[0],price:r[1],power:r[2],tension:r[3]}));
export const QUESTS = [
  ['First Light','Catch 3 fish',s=>s.caught>=3,40],['Moon Walker','Reach FULL MOON',s=>s.sawFull,80],
  ['Dock Regular','Catch 10 fish',s=>s.caught>=10,120],['Heavy Hands','Land a 5kg+ fish',s=>s.bestKg>=5,150],
  ['Species Hunter','Log 8 species',s=>s.speciesSeen.size>=8,200],['Boss Bait','Land any BOSS fish',s=>s.bosses>=1,350],
  ['Rich Tide','Earn 1,000 coins in a day',s=>s.dayCoins>=1000,300],['Combo Fisher','Reach combo x5',s=>s.bestCombo>=5,250],
  ['Deep Reader','Unlock 4 spots',s=>s.unlockedSpots>=4,400],['Moonfall Legend','Land THE MOONFALL ONE',s=>s.moonfallOne,1500],
].map((q,i)=>({id:i,name:q[0],desc:q[1],test:q[2],reward:q[3]}));
export const WEATHER = ['CLEAR','MIST','BREEZE','RAIN','AURORA'];
export const TIDES = ['LOW','RISING','HIGH','FALLING'];
export const fmt = n => Math.round(n).toLocaleString('en-US');
