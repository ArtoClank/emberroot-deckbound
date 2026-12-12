// DOM rendering for every screen. DOM cards keep names, costs and rules text
// crisp at screenshot size; creatures are inline SVG drawn from shape recipes.
import {CARDS,RELICS,POTIONS} from './cards.js';
import {intentText,intentClass} from './enemies.js';
import {currentMove} from './combat.js';
import {NODE_META,nodeById} from './map.js';

export const $=s=>document.querySelector(s);
export function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

export function creatureSVG(e,size=170){
  const h=e.hue,c1=`hsl(${h} 75% 55%)`,c2=`hsl(${h} 80% 32%)`,glow=`hsl(${h} 95% 68%)`;
  const eyes=`<circle cx="42" cy="46" r="5" fill="#fff7d6"/><circle cx="62" cy="46" r="5" fill="#fff7d6"/><circle cx="42" cy="47" r="2.4" fill="#1a0f0a"/><circle cx="62" cy="47" r="2.4" fill="#1a0f0a"/>`;
  const mouth=`<path d="M42 62 Q52 70 62 62" stroke="#1a0f0a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  let body='';
  if(e.shape==='shroom')body=`<path d="M8 44 Q52 -6 96 44 Q52 58 8 44Z" fill="${c1}"/><circle cx="30" cy="30" r="6" fill="#fff3"/><circle cx="66" cy="22" r="8" fill="#fff3"/><rect x="34" y="44" width="36" height="42" rx="14" fill="hsl(38 55% 82%)"/>${eyes}${mouth}`;
  else if(e.shape==='wolf')body=`<path d="M14 78 Q10 40 38 30 L30 10 L50 24 Q76 16 90 34 L98 58 L82 62 Q84 82 66 88 L60 72 L44 88 L38 70 Q18 88 14 78Z" fill="${c2}"/><path d="M30 34 Q52 22 76 36" stroke="${glow}" stroke-width="4" fill="none"/>${eyes}<path d="M46 64 L52 72 L58 64" fill="#fff"/>`;
  else if(e.shape==='moth')body=`<ellipse cx="22" cy="42" rx="22" ry="32" fill="${c1}" transform="rotate(-24 22 42)"/><ellipse cx="82" cy="42" rx="22" ry="32" fill="${c1}" transform="rotate(24 82 42)"/><ellipse cx="52" cy="54" rx="15" ry="30" fill="${c2}"/><path d="M44 28 Q32 8 20 6M60 28 Q72 8 84 6" stroke="${glow}" stroke-width="3" fill="none"/>${eyes}`;
  else if(e.shape==='golem'||e.shape==='knight')body=`<path d="M26 88 L30 38 L52 22 L74 38 L78 88 L62 88 L58 66 L46 66 L42 88Z" fill="${c2}"/><rect x="30" y="34" width="44" height="30" rx="8" fill="${c1}"/><path d="M52 8 L60 26 L44 26Z" fill="${glow}"/>${eyes}<rect x="40" y="60" width="24" height="5" rx="2" fill="#1a0f0a"/>`;
  else if(e.shape==='witch')body=`<path d="M52 4 L76 44 L28 44Z" fill="${c2}"/><ellipse cx="52" cy="46" rx="30" ry="7" fill="${c1}"/><circle cx="52" cy="60" r="17" fill="hsl(35 60% 80%)"/><path d="M34 90 Q52 70 70 90Z" fill="${c2}"/>${eyes}${mouth}`;
  else if(e.shape==='hydra')body=`<path d="M20 90 Q16 50 30 34M52 92 Q52 44 52 26M84 90 Q88 50 74 34" stroke="${c2}" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="30" cy="30" r="15" fill="${c1}"/><circle cx="52" cy="22" r="17" fill="${c1}"/><circle cx="74" cy="30" r="15" fill="${c1}"/><circle cx="46" cy="20" r="3" fill="#fff7d6"/><circle cx="58" cy="20" r="3" fill="#fff7d6"/><path d="M44 30 Q52 36 60 30" stroke="#10240f" stroke-width="3" fill="none"/>`;
  else if(e.shape==='boss')body=`<path d="M40 96 Q44 66 40 50 Q18 44 8 20 Q30 24 42 38 Q42 14 52 2 Q62 14 62 38 Q74 24 96 20 Q86 44 64 50 Q60 66 64 96 Q52 88 40 96Z" fill="${c2}"/><path d="M40 50 Q52 40 64 50 L60 78 Q52 84 44 78Z" fill="${c1}"/><circle cx="52" cy="64" r="9" fill="${glow}"/><circle cx="52" cy="64" r="15" fill="${glow}33"/><circle cx="45" cy="50" r="3.4" fill="#fff3b0"/><circle cx="59" cy="50" r="3.4" fill="#fff3b0"/><path d="M24 34 Q14 30 8 20M80 34 Q90 30 96 20" stroke="${glow}" stroke-width="3" fill="none"/><path d="M34 92 Q24 96 16 94M70 92 Q80 96 88 94" stroke="${c2}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  else body=`<path d="M22 86 Q12 44 34 30 Q40 12 52 22 Q64 10 70 30 Q92 44 82 86 Q52 96 22 86Z" fill="${c1}"/><path d="M34 28 L26 10 L44 20M70 28 L78 10 L60 20" fill="${c2}"/>${eyes}<path d="M42 62 L47 70 L52 62 L57 70 L62 62" fill="#fff"/>`;
  return `<svg viewBox="0 0 104 100" width="${size}" height="${size*0.96}" aria-hidden="true"><ellipse cx="52" cy="93" rx="34" ry="6" fill="#0007"/>${body}</svg>`;
}

export function heroSVG(size=150){
  return `<svg viewBox="0 0 104 100" width="${size}" height="${size*0.96}" aria-hidden="true"><ellipse cx="52" cy="93" rx="30" ry="6" fill="#0007"/><path d="M30 90 Q34 52 52 46 Q70 52 74 90Z" fill="#1f6f4a"/><path d="M52 46 L40 90 L64 90Z" fill="#2e9e66"/><circle cx="52" cy="34" r="17" fill="#f2c99a"/><path d="M34 32 Q38 12 52 14 Q68 12 70 32 Q60 22 52 24 Q42 22 34 32Z" fill="#173d2a"/><circle cx="46" cy="34" r="2.6" fill="#14231a"/><circle cx="58" cy="34" r="2.6" fill="#14231a"/><path d="M46 42 Q52 46 58 42" stroke="#14231a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M72 78 L88 34" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><circle cx="89" cy="30" r="8" fill="#ffb703"/><circle cx="89" cy="30" r="13" fill="#ffb70344"/><path d="M28 62 Q16 54 14 42" stroke="#f2c99a" stroke-width="7" fill="none" stroke-linecap="round"/></svg>`;
}

export function cardHTML(id,opts={}){
  const c=CARDS[id];
  const cls=['card',c.type.toLowerCase(),c.rarity,opts.disabled?'disabled':'',opts.selected?'selected':'',opts.big?'big':''].join(' ');
  return `<button class="${cls}" data-card="${id}" ${opts.index!==undefined?`data-index="${opts.index}"`:''} style="--hue:${c.hue}" aria-label="${esc(c.name)}, cost ${c.cost}. ${esc(c.text)}">
    <span class="cost">${c.cost}</span>
    <span class="card-name">${esc(c.name)}</span>
    <span class="card-art"><span class="card-icon">${c.icon}</span></span>
    <span class="card-type">${c.type} · ${c.rarity}</span>
    <span class="card-text">${esc(c.text)}</span>
    ${opts.key?`<span class="card-key">${opts.key}</span>`:''}
  </button>`;
}

export function topBar(state){
  const relics=state.relics.map(id=>{const r=RELICS.find(x=>x.id===id);return r?`<span class="relic" title="${esc(r.name)}: ${esc(r.text)}">${r.icon} ${esc(r.name)}</span>`:'';}).join('');
  const potions=state.potions.map((id,i)=>{const p=POTIONS.find(x=>x.id===id);return p?`<button class="potion" data-potion="${i}" title="${esc(p.name)}: ${esc(p.text)}">${p.icon}</button>`:'';}).join('');
  return `<header id="topbar">
    <div class="brand">🌿 EMBERROOT <span>DECKBOUND</span></div>
    <div class="stat hp">♥ ${state.hp}/${state.maxHp}</div>
    <div class="hpbar"><i style="width:${Math.max(0,state.hp/state.maxHp*100)}%"></i></div>
    <div class="stat gold">● ${state.gold} gold</div>
    <div class="stat">🂠 Deck ${state.deck.length}</div>
    <div class="stat">Floor ${Math.min(state.row,7)}/7</div>
    <div class="relics">${relics}</div><div class="potions">${potions}</div>
  </header>`;
}

export function statusChips(e){
  const chips=[];
  if(e.block)chips.push(`<span class="chip block">🛡 ${e.block}</span>`);
  if(e.strength)chips.push(`<span class="chip str">▲ Str ${e.strength}</span>`);
  if(e.poison)chips.push(`<span class="chip poison">☠ Poison ${e.poison}</span>`);
  if(e.weak)chips.push(`<span class="chip weak">▼ Weak ${e.weak}</span>`);
  if(e.vuln)chips.push(`<span class="chip vuln">◎ Vuln ${e.vuln}</span>`);
  return chips.join('');
}
export {NODE_META,nodeById,intentText,intentClass,currentMove};
