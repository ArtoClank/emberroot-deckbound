// Card, relic and potion definitions for Emberroot Deckbound.
// Every card is original: ember-forest names, plain data, effects read by combat.js.
export const CARDS = {
  sparkStrike:{name:'Spark Strike',cost:1,type:'Attack',rarity:'starter',icon:'⚔',hue:18,text:'Deal 6 damage.',dmg:6},
  barkGuard:{name:'Bark Guard',cost:1,type:'Skill',rarity:'starter',icon:'🛡',hue:95,text:'Gain 5 Block.',block:5},
  kindle:{name:'Kindle',cost:0,type:'Skill',rarity:'common',icon:'✦',hue:42,text:'Gain 1 Energy. Draw 1.',energy:1,draw:1,exhaust:true},
  emberArc:{name:'Ember Arc',cost:1,type:'Attack',rarity:'common',icon:'☄',hue:8,text:'Deal 4 damage to ALL enemies.',dmg:4,all:true},
  thornLash:{name:'Thorn Lash',cost:1,type:'Attack',rarity:'common',icon:'❧',hue:130,text:'Deal 5 damage. Apply 2 Poison.',dmg:5,poison:2},
  sapShield:{name:'Sap Shield',cost:1,type:'Skill',rarity:'common',icon:'◉',hue:55,text:'Gain 8 Block.',block:8},
  rootSnare:{name:'Root Snare',cost:1,type:'Skill',rarity:'common',icon:'♆',hue:110,text:'Apply 2 Weak and 1 Vulnerable.',weak:2,vuln:1},
  cinderBite:{name:'Cinder Bite',cost:2,type:'Attack',rarity:'common',icon:'♨',hue:0,text:'Deal 13 damage.',dmg:13},
  dewSip:{name:'Dew Sip',cost:1,type:'Skill',rarity:'common',icon:'💧',hue:195,text:'Heal 4 HP. Exhaust.',heal:4,exhaust:true},
  wildGrowth:{name:'Wild Growth',cost:1,type:'Power',rarity:'uncommon',icon:'🌱',hue:140,text:'Gain 2 Strength.',strength:2,exhaust:true},
  ashVeil:{name:'Ash Veil',cost:1,type:'Skill',rarity:'uncommon',icon:'☁',hue:260,text:'Gain 6 Block. Draw 1.',block:6,draw:1},
  flareStep:{name:'Flare Step',cost:0,type:'Skill',rarity:'uncommon',icon:'➤',hue:32,text:'Draw 2 cards. Exhaust.',draw:2,exhaust:true},
  moltenCore:{name:'Molten Core',cost:2,type:'Power',rarity:'uncommon',icon:'🔥',hue:14,text:'At turn start gain 1 Energy.',core:true,exhaust:true},
  sporeCloud:{name:'Spore Cloud',cost:1,type:'Skill',rarity:'uncommon',icon:'🍄',hue:285,text:'Apply 4 Poison to ALL.',poison:4,all:true},
  stoneBark:{name:'Stonebark',cost:2,type:'Skill',rarity:'uncommon',icon:'⬢',hue:80,text:'Gain 14 Block.',block:14},
  twinFangs:{name:'Twin Fangs',cost:1,type:'Attack',rarity:'uncommon',icon:'⚔⚔',hue:350,text:'Deal 4 damage twice.',dmg:4,hits:2},
  heartwoodSlam:{name:'Heartwood Slam',cost:2,type:'Attack',rarity:'rare',icon:'🪵',hue:28,text:'Deal 18 damage. Gain 6 Block.',dmg:18,block:6},
  phoenixBloom:{name:'Phoenix Bloom',cost:2,type:'Skill',rarity:'rare',icon:'🌺',hue:330,text:'Heal 8. Gain 8 Block. Exhaust.',heal:8,block:8,exhaust:true},
  wildfire:{name:'Wildfire',cost:3,type:'Attack',rarity:'rare',icon:'♜',hue:4,text:'Deal 11 damage to ALL. Apply 2 Vulnerable.',dmg:11,all:true,vuln:2},
  ancientSap:{name:'Ancient Sap',cost:1,type:'Power',rarity:'rare',icon:'◆',hue:48,text:'Gain 3 Strength. Exhaust.',strength:3,exhaust:true},
  moonMoth:{name:'Moon Moth Call',cost:1,type:'Skill',rarity:'uncommon',icon:'🦋',hue:220,text:'Gain 5 Block. Apply 2 Weak to ALL.',block:5,weak:2,all:true},
  emberRain:{name:'Ember Rain',cost:2,type:'Attack',rarity:'uncommon',icon:'☂',hue:22,text:'Deal 7 to ALL. Draw 1.',dmg:7,all:true,draw:1},
  emberWard:{name:'Ember Ward',cost:1,type:'Skill',rarity:'common',icon:'⬟',hue:38,text:'Gain 4 Block. Apply 1 Vulnerable.',block:4,vuln:1},
  rootquake:{name:'Rootquake',cost:2,type:'Attack',rarity:'rare',icon:'♆',hue:100,text:'Deal 10 to ALL. Apply 2 Weak to ALL.',dmg:10,all:true,weak:2},
};
export const STARTER_DECK=['sparkStrike','sparkStrike','sparkStrike','sparkStrike','barkGuard','barkGuard','barkGuard','barkGuard','thornLash','kindle'];
export const RELICS=[
 {id:'emberCharm',name:'Ember Charm',icon:'◆',text:'Start each combat with 1 extra Energy.'},
 {id:'barkHeart',name:'Bark Heart',icon:'♥',text:'Heal 6 HP after every battle.'},
 {id:'thornCrown',name:'Thorn Crown',icon:'♛',text:'Attacks deal +1 damage.'},
 {id:'dewVial',name:'Dew Vial',icon:'◉',text:'Max HP +10 and heal 10.'},
 {id:'ashBoots',name:'Ash Boots',icon:'➤',text:'Draw 1 extra card on turn 1.'},
 {id:'gildedAcorn',name:'Gilded Acorn',icon:'●',text:'Gain 40% more gold.'},
];
export const POTIONS=[
 {id:'fire',name:'Ember Flask',icon:'🔥',text:'Deal 12 damage to an enemy.'},
 {id:'block',name:'Sap Draught',icon:'🛡',text:'Gain 12 Block.'},
 {id:'heal',name:'Dew Tonic',icon:'💧',text:'Heal 10 HP.'},
 {id:'energy',name:'Kindle Tonic',icon:'✦',text:'Gain 2 Energy.'},
];
export function rewardPool(rng,n=3){
  const ids=Object.keys(CARDS).filter(id=>CARDS[id].rarity!=='starter');
  const out=[];const bag=[...ids];
  while(out.length<n&&bag.length){const i=Math.floor(rng()*bag.length);out.push(bag.splice(i,1)[0]);}
  return out;
}
export function cardLabel(id){const c=CARDS[id];return `${c.name} (${c.cost}⚡)`;}
