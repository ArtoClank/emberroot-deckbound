// Emberroot Deckbound — a complete roguelike deckbuilder run.
// Climb a branching map of rooms, fight turn-based card battles against
// telegraphed enemy intents, draft a stronger deck, and fell the Heartwood.
import {CARDS,STARTER_DECK,RELICS,POTIONS,rewardPool} from './cards.js';
import {encounterFor} from './enemies.js';
import {generateMap,nodeById,reachable,NODE_META} from './map.js';
import {startCombat,playCard,endTurn,canPlay,needsTarget,combatWon,combatLost,log} from './combat.js';
import {$,esc,creatureSVG,heroSVG,cardHTML,topBar,statusChips,intentText,intentClass,currentMove} from './render.js';
import {sfx,ensureAudio,startPad} from './audio.js';
import {bindKeyboard,CONTROLS_TEXT} from './input.js';

const params=new URLSearchParams(location.search);
let seed=Number(params.get('seed'))||20261212;
function rng(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}

const state={
  screen:'title',hp:72,maxHp:72,gold:60,deck:[...STARTER_DECK],relics:[],potions:['fire'],
  map:null,currentId:0,row:0,combat:null,selected:-1,target:0,reward:null,shop:null,
  message:'',kills:0,cardsPlayed:0,rng,nodeType:'battle',eventChoice:null,shake:0,
};
window.__emberroot=state; // handy for local verification

function newRun(){
  state.hp=72;state.maxHp=72;state.gold=60;state.deck=[...STARTER_DECK];
  state.relics=[];state.potions=['fire'];state.kills=0;state.cardsPlayed=0;
  state.map=generateMap(rng);state.currentId=0;state.row=0;state.combat=null;
  state.screen='map';state.message='Choose your next room. Every path ends at the Heartwood.';
  render();
}
function gainGold(n){state.gold+=Math.round(n*(state.relics.includes('gildedAcorn')?1.4:1));}
function gainRelic(){
  const pool=RELICS.filter(r=>!state.relics.includes(r.id));
  if(!pool.length)return null;
  const r=pool[Math.floor(rng()*pool.length)];state.relics.push(r.id);
  if(r.id==='dewVial'){state.maxHp+=10;state.hp=Math.min(state.maxHp,state.hp+10);}
  return r;
}
function enterNode(id){
  const node=nodeById(state.map,id);if(!node)return;
  state.currentId=id;state.row=node.row;node.done=true;state.nodeType=node.type;
  ensureAudio();startPad();
  if(['battle','elite','boss'].includes(node.type)){
    startCombat(state,encounterFor(node.type,node.row,rng));
    if(node.type==='boss')sfx.boss();
    state.screen='combat';state.selected=-1;state.target=0;
    state.message=node.type==='boss'?'The Heartwood wakes. End the run — or it ends you.':node.type==='elite'?'An elite guardian bars the path!':'Enemies show their intent above their heads.';
  }else if(node.type==='rest'){state.screen='rest';}
  else if(node.type==='shop'){
    state.shop={cards:rewardPool(rng,3).map(id=>({id,price:45+Math.floor(rng()*40),sold:false})),
      potion:{...POTIONS[Math.floor(rng()*POTIONS.length)],price:35,sold:false},
      remove:{price:60,sold:false}};
    state.screen='shop';
  }else if(node.type==='treasure'){
    const r=gainRelic();state.screen='treasure';state.reward=r;
  }else if(node.type==='event'){
    state.screen='event';state.eventChoice=null;
  }
  render();
}
function afterCombat(){
  const elite=state.nodeType==='elite',boss=state.nodeType==='boss';
  state.kills+=state.combat.enemies.length;
  if(state.relics.includes('barkHeart'))state.hp=Math.min(state.maxHp,state.hp+6);
  if(boss){state.screen='win';sfx.win();render();return;}
  const gold=elite?55+Math.floor(rng()*25):22+Math.floor(rng()*20);
  gainGold(gold);
  if(rng()<0.35&&state.potions.length<3)state.potions.push(POTIONS[Math.floor(rng()*POTIONS.length)].id);
  state.reward={cards:rewardPool(rng,3),gold,relic:elite?gainRelic():null};
  state.screen='reward';sfx.coin();render();
}
function checkCombatEnd(){
  if(combatLost(state)){state.screen='lose';sfx.lose();render();return true;}
  if(combatWon(state)){afterCombat();return true;}
  return false;
}
function tryPlay(index,targetIdx){
  if(state.screen!=='combat'||!canPlay(state,index))return;
  const id=state.combat.hand[index];
  if(needsTarget(id)&&targetIdx===undefined&&state.combat.enemies.filter(e=>e.hp>0).length>1){
    state.selected=state.selected===index?-1:index;render();return;
  }
  const t=targetIdx!==undefined?targetIdx:firstAlive();
  const card=playCard(state,index,t);
  if(card){state.cardsPlayed++;state.selected=-1;
    if(card.dmg)sfx.hit();else if(card.block)sfx.block();else sfx.card();
    if(card.heal)sfx.heal();
    if(!checkCombatEnd())render();}
}
function firstAlive(){const i=state.combat.enemies.findIndex(e=>e.hp>0);return i<0?0:i;}
function doEndTurn(){
  if(state.screen!=='combat')return;
  state.selected=-1;
  const events=endTurn(state);
  if(events.some(e=>e.k==='hurt'&&e.dealt>0)){sfx.hurt();state.shake=Date.now();}
  else sfx.turn();
  if(!checkCombatEnd())render();
}
function usePotion(i){
  const id=state.potions[i];if(!id||state.screen!=='combat')return;
  const c=state.combat;
  if(id==='fire'){const e=c.enemies[firstAlive()];if(e){e.hp-=12;log(state,`Ember Flask: ${e.name} −12`);}sfx.hit();}
  if(id==='block'){c.block+=12;sfx.block();}
  if(id==='heal'){state.hp=Math.min(state.maxHp,state.hp+10);sfx.heal();}
  if(id==='energy'){c.energy+=2;sfx.card();}
  state.potions.splice(i,1);
  if(!checkCombatEnd())render();
}

// ---------- screens ----------
function render(){
  const app=$('#app');
  document.body.dataset.screen=state.screen;
  if(state.screen==='title')app.innerHTML=titleHTML();
  else if(state.screen==='map')app.innerHTML=topBar(state)+mapHTML();
  else if(state.screen==='combat')app.innerHTML=topBar(state)+combatHTML();
  else if(state.screen==='reward')app.innerHTML=topBar(state)+rewardHTML();
  else if(state.screen==='rest')app.innerHTML=topBar(state)+restHTML();
  else if(state.screen==='shop')app.innerHTML=topBar(state)+shopHTML();
  else if(state.screen==='event')app.innerHTML=topBar(state)+eventHTML();
  else if(state.screen==='treasure')app.innerHTML=topBar(state)+treasureHTML();
  else if(state.screen==='win')app.innerHTML=endHTML(true);
  else if(state.screen==='lose')app.innerHTML=endHTML(false);
  bind();
  const st=$('#status');if(st)st.textContent=`${state.screen}. HP ${state.hp} of ${state.maxHp}. ${state.message}`;
}
function titleHTML(){
  return `<section class="screen title-screen">
    <div class="title-hero">${heroSVG(190)}</div>
    <h1>EMBERROOT<br><span>DECKBOUND</span></h1>
    <p class="tagline">A roguelike deckbuilder. Climb the burning forest room by room,<br>
    draft cards after every battle, and fell <b>THE HEARTWOOD</b> at the top.</p>
    <div class="title-cards">${['wildfire','thornLash','phoenixBloom'].map(id=>cardHTML(id)).join('')}</div>
    <button class="big-btn" id="start-btn">▶ &nbsp;BEGIN THE CLIMB</button>
    <p class="controls">${CONTROLS_TEXT}</p>
    <div class="howto"><span>🗺 Branching map</span><span>⚡ 3 Energy / turn</span><span>⚔ Enemy intents shown</span><span>🂠 Build your deck</span></div>
  </section>`;
}
function mapHTML(){
  const can=reachable(state.map,state.currentId);
  const W=760,H=500;
  const pos=n=>{
    const rowNodes=state.map.rows[n.row];
    const x=rowNodes.length===1?W/2:120+n.col*(W-240)/(rowNodes.length-1);
    const y=H-40-n.row*(H-90)/7;
    return{x,y};
  };
  let lines='',nodes='';
  for(const n of state.map.nodes)for(const nxt of n.next){
    const a=pos(n),b=pos(nodeById(state.map,nxt));
    const active=n.id===state.currentId;
    lines+=`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line${active?' active':''}"/>`;
  }
  for(const n of state.map.nodes){
    const p=pos(n),meta=NODE_META[n.type];
    const cls=['map-node',n.type,n.done?'done':'',can.includes(n.id)?'reachable':'',n.id===state.currentId?'current':''].join(' ');
    nodes+=`<g class="${cls}" data-node="${n.id}" transform="translate(${p.x},${p.y})">
      <circle r="${n.type==='boss'?30:22}" fill="${meta.color}"/>
      <text y="7" class="node-icon">${meta.icon}</text>
      <text y="${n.type==='boss'?46:36}" class="node-label">${meta.label}</text></g>`;
  }
  return `<section class="screen map-screen">
    <h2>🗺 The Emberroot Trail — choose your next room</h2>
    <p class="msg">${esc(state.message)}</p>
    <div class="map-wrap"><svg viewBox="0 0 ${W} ${H}" class="map-svg">${lines}${nodes}</svg>
    <aside class="map-side">
      <h3>Your deck (${state.deck.length})</h3>
      <div class="deck-list">${[...new Set(state.deck)].map(id=>`<div>${CARDS[id].icon} ${esc(CARDS[id].name)} <b>×${state.deck.filter(d=>d===id).length}</b> <span>${CARDS[id].cost}⚡</span></div>`).join('')}</div>
      <div class="legend">${Object.values(NODE_META).slice(0,7).map(m=>`<span>${m.icon} ${m.label}</span>`).join('')}</div>
    </aside></div>
  </section>`;
}
function combatHTML(){
  const c=state.combat;
  const enemies=c.enemies.map((e,i)=>{
    const move=currentMove(e);
    return `<div class="enemy ${e.hp<=0?'dead':''} ${state.selected>=0&&e.hp>0?'targetable':''} ${i===state.target?'cursor':''}" data-enemy="${i}">
      ${e.hp>0?`<div class="intent ${intentClass(move)}">${intentText(move,e.strength)}</div>`:'<div class="intent none">✦ felled</div>'}
      <div class="creature">${creatureSVG(e,Math.round(150*e.scale))}</div>
      <div class="enemy-name">${e.elite?'♛ ':''}${esc(e.name)}</div>
      <div class="ehp"><i style="width:${Math.max(0,e.hp/e.maxHp*100)}%"></i><span>${Math.max(0,e.hp)}/${e.maxHp} HP</span></div>
      <div class="chips">${statusChips(e)}</div>
    </div>`;
  }).join('');
  const hand=c.hand.map((id,i)=>cardHTML(id,{index:i,key:i+1,disabled:!canPlay(state,i),selected:state.selected===i})).join('');
  return `<section class="screen combat-screen ${Date.now()-state.shake<350?'shake':''}">
    <div class="combat-top"><span class="turn-badge">TURN ${c.turn}</span><span class="msg">${esc(state.message)}</span>
    <span class="pile-counts">🂠 Draw <b>${c.drawPile.length}</b> · Discard <b>${c.discard.length}</b> · Exhaust <b>${c.exhaust.length}</b></span></div>
    <div class="arena">
      <div class="hero-side">
        <div class="creature">${heroSVG(165)}</div>
        <div class="enemy-name">Rootkeeper (you)</div>
        <div class="ehp hero"><i style="width:${Math.max(0,state.hp/state.maxHp*100)}%"></i><span>${state.hp}/${state.maxHp} HP</span></div>
        <div class="chips">${c.block?`<span class="chip block">🛡 Block ${c.block}</span>`:''}${c.strength?`<span class="chip str">▲ Str ${c.strength}</span>`:''}${c.weak?`<span class="chip weak">▼ Weak ${c.weak}</span>`:''}${c.vuln?`<span class="chip vuln">◎ Vuln ${c.vuln}</span>`:''}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="combat-bottom">
      <div class="energy-orb" title="Energy"><b>${c.energy}</b><span>/ ${c.maxEnergy} ⚡<br>ENERGY</span></div>
      <div class="hand">${hand||'<p class="empty-hand">Hand empty — end your turn.</p>'}</div>
      <div class="combat-actions">
        <button class="end-turn" id="end-turn">END TURN ⏎</button>
        <div class="log">${c.log.slice(-4).map(l=>`<div>${esc(l)}</div>`).join('')}</div>
      </div>
    </div>
    ${state.selected>=0?'<p class="target-hint">🎯 Choose an enemy for '+esc(CARDS[c.hand[state.selected]].name)+' — click it, or ←/→ + Enter</p>':''}
  </section>`;
}
function rewardHTML(){
  const r=state.reward;
  return `<section class="screen center-screen">
    <h2>✦ Victory! +${r.gold} gold</h2>
    ${r.relic?`<p class="relic-gain">${r.relic.icon} Elite relic: <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)}</p>`:''}
    <p class="msg">Draft one card into your deck (${state.deck.length} cards) — or skip to stay lean.</p>
    <div class="reward-cards">${r.cards.map(id=>cardHTML(id,{big:true})).join('')}</div>
    <button class="big-btn ghost" id="skip-reward">Skip card → back to map</button>
  </section>`;
}
function restHTML(){
  return `<section class="screen center-screen"><div class="big-icon">🔥</div>
    <h2>Campfire</h2><p class="msg">Embers crackle. Rest, or hone your deck?</p>
    <div class="choice-row">
      <button class="choice" id="rest-heal">♥ Rest<br><span>Heal ${Math.floor(state.maxHp*0.3)} HP</span></button>
      <button class="choice" id="rest-upgrade">✦ Kindle<br><span>Gain a random rare card</span></button>
    </div></section>`;
}
function shopHTML(){
  const s=state.shop;
  return `<section class="screen center-screen"><h2>● The Acorn Merchant</h2>
    <p class="msg">You have <b>${state.gold} gold</b>. Cards join your deck at once.</p>
    <div class="reward-cards">${s.cards.map((it,i)=>`<div class="shop-item">${cardHTML(it.id,{big:true,disabled:it.sold||state.gold<it.price})}<button class="buy" data-buy="${i}" ${it.sold||state.gold<it.price?'disabled':''}>${it.sold?'SOLD':'Buy · '+it.price+' ●'}</button></div>`).join('')}</div>
    <div class="choice-row">
      <button class="choice" id="buy-potion" ${s.potion.sold||state.gold<s.potion.price?'disabled':''}>${s.potion.icon} ${esc(s.potion.name)}<br><span>${esc(s.potion.text)} · ${s.potion.price} ●</span></button>
      <button class="choice" id="buy-remove" ${s.remove.sold||state.gold<s.remove.price||state.deck.length<=6?'disabled':''}>✂ Prune deck<br><span>Remove a random starter · ${s.remove.price} ●</span></button>
      <button class="big-btn" id="leave-shop">Leave → map</button>
    </div></section>`;
}
function eventHTML(){
  if(state.eventChoice)return `<section class="screen center-screen"><div class="big-icon">?</div>
    <h2>The Hollow Stump</h2><p class="msg">${esc(state.eventChoice)}</p>
    <button class="big-btn" id="event-done">Onward → map</button></section>`;
  return `<section class="screen center-screen"><div class="big-icon">?</div>
    <h2>The Hollow Stump</h2>
    <p class="msg">Something glitters inside the old stump. A carved sign reads:<br><i>“Feed me gold, or feed me blood.”</i></p>
    <div class="choice-row">
      <button class="choice" id="event-gold">● Offer 40 gold<br><span>Gain a relic</span></button>
      <button class="choice" id="event-blood">♥ Offer 8 HP<br><span>Gain a rare card</span></button>
      <button class="choice" id="event-leave">➤ Walk away<br><span>Nothing happens</span></button>
    </div></section>`;
}
function treasureHTML(){
  const r=state.reward;
  return `<section class="screen center-screen"><div class="big-icon">◆</div>
    <h2>Relic Shrine</h2>
    ${r?`<p class="relic-gain">${r.icon} <b>${esc(r.name)}</b> — ${esc(r.text)}</p>`:'<p class="msg">The shrine is empty; you already carry every relic.</p>'}
    <button class="big-btn" id="treasure-done">Take it → map</button></section>`;
}
function endHTML(won){
  return `<section class="screen center-screen end-screen">
    <div class="big-icon">${won?'🌳':'🍂'}</div>
    <h2>${won?'THE HEARTWOOD FALLS':'THE FOREST CLAIMS YOU'}</h2>
    <p class="msg">${won?'Ember rain turns to gentle ash. The trail is yours, Rootkeeper.':'Your deck scatters like leaves. The Heartwood still burns…'}</p>
    <div class="end-stats">
      <span>♥ HP ${Math.max(0,state.hp)}/${state.maxHp}</span><span>🂠 Deck ${state.deck.length} cards</span>
      <span>⚔ Foes felled ${state.kills}</span><span>✦ Cards played ${state.cardsPlayed}</span><span>● ${state.gold} gold</span>
    </div>
    <button class="big-btn" id="again-btn">↻ &nbsp;NEW RUN</button>
  </section>`;
}
function toMap(msg){state.screen='map';state.message=msg||'Choose your next room.';render();}

// ---------- wiring ----------
function bind(){
  const on=(sel,fn)=>{const el=$(sel);if(el)el.addEventListener('click',fn);};
  on('#start-btn',()=>{ensureAudio();startPad();sfx.click();newRun();});
  on('#again-btn',()=>{sfx.click();newRun();});
  on('#end-turn',doEndTurn);
  on('#skip-reward',()=>toMap('Deck unchanged. Choose your next room.'));
  on('#rest-heal',()=>{state.hp=Math.min(state.maxHp,state.hp+Math.floor(state.maxHp*0.3));sfx.heal();toMap('Rested and warm. Choose your next room.');});
  on('#rest-upgrade',()=>{const rares=Object.keys(CARDS).filter(id=>CARDS[id].rarity==='rare');const id=rares[Math.floor(rng()*rares.length)];state.deck.push(id);sfx.win();toMap(`Kindled: ${CARDS[id].name} joined your deck!`);});
  on('#leave-shop',()=>toMap('The merchant waves a twig. Choose your next room.'));
  on('#treasure-done',()=>toMap('Relic in hand. Choose your next room.'));
  on('#event-done',()=>toMap('Choose your next room.'));
  on('#buy-potion',()=>{const p=state.shop.potion;if(state.gold<p.price)return;state.gold-=p.price;p.sold=true;if(state.potions.length<3)state.potions.push(p.id);sfx.coin();render();});
  on('#buy-remove',()=>{const r=state.shop.remove;if(state.gold<r.price)return;state.gold-=r.price;r.sold=true;
    const i=state.deck.findIndex(id=>CARDS[id].rarity==='starter');if(i>=0)state.deck.splice(i,1);sfx.card();render();});
  on('#event-gold',()=>{if(state.gold<40){state.eventChoice='You do not have 40 gold. The stump stays silent.';}
    else{state.gold-=40;const r=gainRelic();state.eventChoice=r?`The stump sighs and gives you ${r.name}: ${r.text}`:'The stump is empty.';sfx.coin();}render();});
  on('#event-blood',()=>{state.hp-=8;const rares=Object.keys(CARDS).filter(id=>CARDS[id].rarity==='rare');
    const id=rares[Math.floor(rng()*rares.length)];state.deck.push(id);
    state.eventChoice=`Thorns drink deep (−8 HP). ${CARDS[id].name} blooms in your deck.`;
    if(state.hp<=0){state.screen='lose';}sfx.hurt();render();});
  on('#event-leave',()=>toMap('You walk away. Choose your next room.'));
  document.querySelectorAll('.map-node.reachable').forEach(g=>g.addEventListener('click',()=>enterNode(Number(g.dataset.node))));
  document.querySelectorAll('.hand .card').forEach(el=>el.addEventListener('click',()=>tryPlay(Number(el.dataset.index))));
  document.querySelectorAll('.enemy').forEach(el=>el.addEventListener('click',()=>{
    const i=Number(el.dataset.enemy);state.target=i;
    if(state.selected>=0)tryPlay(state.selected,i);else render();
  }));
  document.querySelectorAll('.reward-cards .card').forEach(el=>el.addEventListener('click',()=>{
    if(state.screen==='reward'){state.deck.push(el.dataset.card);sfx.card();toMap(`${CARDS[el.dataset.card].name} added to your deck (${state.deck.length} cards).`);}
  }));
  document.querySelectorAll('[data-buy]').forEach(el=>el.addEventListener('click',()=>{
    const it=state.shop.cards[Number(el.dataset.buy)];
    if(it.sold||state.gold<it.price)return;
    state.gold-=it.price;it.sold=true;state.deck.push(it.id);sfx.coin();render();
  }));
  document.querySelectorAll('[data-potion]').forEach(el=>el.addEventListener('click',()=>usePotion(Number(el.dataset.potion))));
}
bindKeyboard({
  card:i=>{if(state.screen==='combat')tryPlay(i);},
  endTurn:()=>{if(state.screen==='combat'&&state.selected>=0)tryPlay(state.selected,state.target);else doEndTurn();},
  target:d=>{if(state.screen!=='combat')return;const n=state.combat.enemies.length;
    for(let s=0;s<n;s++){state.target=(state.target+d+n)%n;if(state.combat.enemies[state.target].hp>0)break;}render();},
  cancel:()=>{state.selected=-1;render();},
  map:()=>{},
});

// ---------- deterministic screenshot staging (?shot=...) ----------
function stageShot(name){
  newRun();
  if(name==='map'){
    state.deck.push('wildfire','sporeCloud','heartwoodSlam','ashVeil');
    state.relics=['emberCharm','thornCrown'];state.gold=118;state.hp=58;
    // Pick (deterministically) a map whose next choice is a real dilemma:
    // an elite for a relic versus a safer room, four rows already climbed.
    for(let tries=0;tries<120;tries++){
      const m=generateMap(rng);
      let cur=0;const path=[0];
      for(let step=0;step<4;step++){cur=reachable(m,cur)[0];path.push(cur);}
      const nextTypes=reachable(m,cur).map(id=>nodeById(m,id).type);
      if(nextTypes.includes('elite')&&nextTypes.length>1){state.map=m;state.currentId=cur;break;}
      if(tries===119){state.map=m;state.currentId=cur;}
    }
    state.map.nodes.forEach(n=>{if(n.row<=4)n.done=true;});
    state.row=4;
    state.message='Four rooms cleared. The glowing Elite ♛ rooms guard relics — pick your fight.';
    state.screen='map';render();return;
  }
  if(name==='reward'){
    state.deck.push('emberArc','rootSnare');state.gold=96;state.hp=51;state.relics=['barkHeart'];state.row=3;
    state.reward={cards:['wildfire','phoenixBloom','twinFangs'],gold:34,relic:null};
    state.screen='reward';render();return;
  }
  // combat / boss cover scenes: rich mid-fight state
  state.deck.push('wildfire','sporeCloud','ashVeil','twinFangs','heartwoodSlam','moltenCore');
  state.relics=['emberCharm','thornCrown'];state.gold=124;state.hp=name==='boss'?44:57;state.row=name==='boss'?7:4;
  startCombat(state,name==='boss'?['heartwood']:['brambleWolf','thornWitch','cinderMoth']);
  const c=state.combat;c.turn=name==='boss'?3:2;c.block=9;c.strength=2;
  c.hand=['wildfire','thornLash','ashVeil','twinFangs','barkGuard'];
  c.drawPile=state.deck.slice(0,7);c.discard=state.deck.slice(7,11);c.exhaust=['kindle'];
  c.energy=3;
  if(name==='boss'){c.enemies[0].hp=96;c.enemies[0].poison=4;c.enemies[0].vuln=1;c.enemies[0].moveIndex=0;
    state.message='Final room: THE HEARTWOOD telegraphs Attack 16. Block up, then burn it down.';}
  else{c.enemies[0].hp=27;c.enemies[0].poison=3;c.enemies[0].moveIndex=0; // multi 3x2
    c.enemies[1].hp=38;c.enemies[1].weak=1;c.enemies[1].moveIndex=0; // debuff Weak
    c.enemies[2].hp=21;c.enemies[2].moveIndex=0; // attack 7
    state.message='Intents shown: Wolf bites 3×2, Witch weakens, Moth stings for 7. Spend 3⚡ wisely!';}
  state.screen='combat';render();
}
const shot=params.get('shot');
if(shot)stageShot(shot);else render();
