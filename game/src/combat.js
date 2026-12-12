// Turn-based card combat rules: energy, draw/discard/exhaust, block,
// poison / weak / vulnerable / strength, and telegraphed enemy intents.
import {CARDS} from './cards.js';
import {ENEMIES} from './enemies.js';

export function shuffle(arr,rng){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
export function makeEnemy(id,rng,row=0){
  const d=ENEMIES[id];
  const hp=d.hp+Math.floor(rng()*7)+row*2;
  return{id,name:d.name,shape:d.shape,hue:d.hue,scale:d.scale,elite:!!d.elite,boss:!!d.boss,
    hp,maxHp:hp,block:0,strength:0,poison:0,weak:0,vuln:0,moveIndex:Math.floor(rng()*d.moves.length),moves:d.moves,flash:0};
}
export function currentMove(e){return e.hp>0?e.moves[e.moveIndex%e.moves.length]:null;}
export function startCombat(state,enemyIds){
  const c={
    enemies:enemyIds.map(id=>makeEnemy(id,state.rng,state.row)),
    drawPile:shuffle(state.deck,state.rng),hand:[],discard:[],exhaust:[],
    energy:3,maxEnergy:3,block:0,strength:0,weak:0,vuln:0,core:false,turn:0,log:[],over:false,
  };
  if(state.relics.includes('emberCharm'))c.energy+=1;
  state.combat=c;
  beginPlayerTurn(state,true);
  return c;
}
export function drawCards(state,n){
  const c=state.combat;
  for(let i=0;i<n;i++){
    if(c.hand.length>=10)return;
    if(!c.drawPile.length){
      if(!c.discard.length)return;
      c.drawPile=shuffle(c.discard,state.rng);c.discard=[];
      log(state,'Discard shuffled into deck ↻');
    }
    c.hand.push(c.drawPile.pop());
  }
}
export function beginPlayerTurn(state,first=false){
  const c=state.combat;c.turn+=1;
  c.block=0;
  c.energy=c.maxEnergy+(c.core?1:0)+(first&&state.relics.includes('emberCharm')?1:0);
  if(c.weak>0)c.weak-=1;
  if(c.vuln>0)c.vuln-=1;
  drawCards(state,5+(first&&state.relics.includes('ashBoots')?1:0));
  log(state,`— Turn ${c.turn}: your move —`);
}
export function log(state,msg){
  state.combat.log.push(msg);
  if(state.combat.log.length>6)state.combat.log.shift();
}
function damageEnemy(state,e,raw){
  const c=state.combat;
  let dmg=raw+c.strength+(state.relics.includes('thornCrown')?1:0);
  if(c.weak>0)dmg=Math.floor(dmg*0.75);
  if(e.vuln>0)dmg=Math.floor(dmg*1.5);
  const blocked=Math.min(e.block,dmg);e.block-=blocked;dmg-=blocked;
  e.hp-=dmg;e.flash=Date.now();
  log(state,`${e.name} takes ${dmg}${blocked?` (${blocked} blocked)`:''}`);
  return dmg;
}
export function needsTarget(cardId){const c=CARDS[cardId];return !c.all&&(c.dmg||c.poison||c.weak||c.vuln);}
export function canPlay(state,handIndex){
  const c=state.combat;if(!c||c.over)return false;
  const card=CARDS[c.hand[handIndex]];
  return card&&card.cost<=c.energy;
}
// Play hand[handIndex] at enemy index target (ignored for all/self cards).
export function playCard(state,handIndex,target=0){
  const c=state.combat;const id=c.hand[handIndex];const card=CARDS[id];
  if(!card||card.cost>c.energy||c.over)return null;
  c.energy-=card.cost;c.hand.splice(handIndex,1);
  const alive=c.enemies.filter(e=>e.hp>0);
  const targets=card.all?alive:[c.enemies[target]&&c.enemies[target].hp>0?c.enemies[target]:alive[0]].filter(Boolean);
  const hits=card.hits||1;
  for(const e of targets){
    for(let h=0;h<hits;h++)if(card.dmg&&e.hp>0)damageEnemy(state,e,card.dmg);
    if(card.poison)e.poison+=card.poison;
    if(card.weak)e.weak+=card.weak;
    if(card.vuln)e.vuln+=card.vuln;
  }
  if(card.block)c.block+=card.block;
  if(card.strength)c.strength+=card.strength;
  if(card.core)c.core=true;
  if(card.energy)c.energy+=card.energy;
  if(card.heal)state.hp=Math.min(state.maxHp,state.hp+card.heal);
  if(card.draw)drawCards(state,card.draw);
  (card.exhaust?c.exhaust:c.discard).push(id);
  log(state,`Played ${card.name}`);
  return card;
}
export function damagePlayer(state,raw,source){
  const c=state.combat;
  let dmg=raw;
  if(state.combat.vuln>0)dmg=Math.floor(dmg*1.5);
  const blocked=Math.min(c.block,dmg);c.block-=blocked;dmg-=blocked;
  state.hp-=dmg;
  log(state,`${source} hits you for ${dmg}${blocked?` (${blocked} blocked)`:''}`);
  return dmg;
}
// End turn: discard hand, enemies act on their shown intents, poison ticks.
export function endTurn(state){
  const c=state.combat;
  c.discard.push(...c.hand);c.hand=[];
  const events=[];
  for(const e of c.enemies){
    if(e.hp<=0)continue;
    if(e.poison>0){e.hp-=e.poison;events.push({k:'poison',e});log(state,`☠ ${e.name} poison −${e.poison}`);e.poison-=1;if(e.hp<=0)continue;}
    e.block=0;
    const m=currentMove(e);e.moveIndex+=1;
    const weakened=e.weak>0; // Weak must blunt THIS attack, then tick down
    if(e.weak>0)e.weak-=1;
    if(e.vuln>0)e.vuln-=1;
    if(!m)continue;
    if(m.k==='attack'){const d=Math.max(0,(m.v+e.strength));const dealt=damagePlayer(state,weakened?Math.floor(d*0.75):d,e.name);events.push({k:'hurt',e,dealt});}
    else if(m.k==='multi'){let dealt=0;for(let i=0;i<m.hits;i++)dealt+=damagePlayer(state,weakened?Math.floor((m.v+e.strength)*0.75):m.v+e.strength,e.name);events.push({k:'hurt',e,dealt});}
    else if(m.k==='block'){e.block+=m.v;log(state,`${e.name} gains ${m.v} Block`);events.push({k:'block',e});}
    else if(m.k==='buff'){e.strength+=m.str;log(state,`${e.name} Strength +${m.str}`);events.push({k:'buff',e});}
    else if(m.k==='debuff'){if(m.weak)c.weak+=m.weak;if(m.vuln)c.vuln+=m.vuln;log(state,`${e.name} applies ${m.label}`);events.push({k:'debuff',e});}
    if(state.hp<=0)break;
  }
  if(state.hp>0&&c.enemies.some(e=>e.hp>0))beginPlayerTurn(state);
  return events;
}
export function combatWon(state){return state.combat&&state.combat.enemies.every(e=>e.hp<=0);}
export function combatLost(state){return state.hp<=0;}
