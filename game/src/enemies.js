// Enemy definitions: original ember-forest creatures with readable intent patterns.
// Intent kinds: attack, multi, block, buff, debuff, summon-lite (heal self).
export const ENEMIES={
  ashImp:{name:'Ash Imp',hp:28,shape:'imp',hue:16,scale:1,moves:[{k:'attack',v:6},{k:'attack',v:8},{k:'debuff',weak:1,label:'Weak'}]},
  sporecap:{name:'Sporecap',hp:34,shape:'shroom',hue:285,scale:1.05,moves:[{k:'attack',v:5},{k:'buff',str:2},{k:'attack',v:9}]},
  brambleWolf:{name:'Bramble Wolf',hp:40,shape:'wolf',hue:120,scale:1.1,moves:[{k:'multi',v:3,hits:2},{k:'attack',v:10},{k:'block',v:8}]},
  cinderMoth:{name:'Cinder Moth',hp:30,shape:'moth',hue:36,scale:1,moves:[{k:'attack',v:7},{k:'debuff',vuln:1,label:'Vulnerable'},{k:'multi',v:2,hits:3}]},
  stoneGolem:{name:'Stonebark Golem',hp:58,shape:'golem',hue:90,scale:1.25,moves:[{k:'block',v:12},{k:'attack',v:12},{k:'attack',v:8}]},
  thornWitch:{name:'Thorn Witch',hp:46,shape:'witch',hue:160,scale:1.1,moves:[{k:'debuff',weak:2,label:'Weak'},{k:'attack',v:9},{k:'buff',str:3}]},
  emberKnight:{name:'Ember Knight',hp:72,shape:'knight',hue:6,scale:1.2,elite:true,moves:[{k:'attack',v:13},{k:'block',v:14},{k:'multi',v:5,hits:2}]},
  rootHydra:{name:'Root Hydra',hp:84,shape:'hydra',hue:145,scale:1.3,elite:true,moves:[{k:'multi',v:4,hits:3},{k:'attack',v:15},{k:'buff',str:2}]},
  heartwood:{name:'THE HEARTWOOD',hp:150,shape:'boss',hue:24,scale:1.7,boss:true,moves:[{k:'attack',v:16},{k:'multi',v:6,hits:2},{k:'buff',str:3},{k:'debuff',vuln:1,label:'Vulnerable'},{k:'attack',v:20},{k:'block',v:18}]},
};
export function encounterFor(nodeType,row,rng){
  if(nodeType==='boss')return['heartwood'];
  if(nodeType==='elite')return[rng()<0.5?'emberKnight':'rootHydra'];
  const early=['ashImp','sporecap','cinderMoth'];
  const mid=['brambleWolf','sporecap','ashImp','thornWitch'];
  const late=['stoneGolem','thornWitch','brambleWolf','cinderMoth'];
  const pool=row<2?early:row<5?mid:late;
  const n=row===0?1:(rng()<0.55?2:1);
  const out=[];for(let i=0;i<n;i++)out.push(pool[Math.floor(rng()*pool.length)]);
  if(row>=4&&rng()<0.4)out.push(pool[Math.floor(rng()*pool.length)]);
  return out.slice(0,3);
}
export function intentText(move,str=0){
  if(!move)return'💤 Stunned';
  if(move.k==='attack')return`⚔ Attack ${move.v+str}`;
  if(move.k==='multi')return`⚔ ${move.v+str} × ${move.hits}`;
  if(move.k==='block')return`🛡 Block ${move.v}`;
  if(move.k==='buff')return`▲ Strength +${move.str}`;
  if(move.k==='debuff')return`▼ ${move.label}`;
  return'?';
}
export function intentClass(move){return move?(move.k==='attack'||move.k==='multi'?'atk':move.k):'none';}
