// Branching room map: 8 rows of nodes ending in the boss. Each node links
// forward to 1-2 nodes in the next row, so every run is a real route choice.
export const NODE_META={
  battle:{icon:'⚔',label:'Battle',color:'#e4572e'},
  elite:{icon:'♛',label:'Elite',color:'#c9184a'},
  rest:{icon:'🔥',label:'Campfire',color:'#f2a541'},
  shop:{icon:'●',label:'Merchant',color:'#ffd166'},
  event:{icon:'?',label:'Mystery',color:'#9b5de5'},
  treasure:{icon:'◆',label:'Relic',color:'#00c2a8'},
  boss:{icon:'♜',label:'HEARTWOOD',color:'#ff2e63'},
  start:{icon:'🌱',label:'Trailhead',color:'#7bc950'},
};
function pickType(row,rng){
  if(row===3)return rng()<0.5?'treasure':'event';
  if(row===5&&rng()<0.35)return'elite'; // a late elite guards the approach
  if(row===6)return rng()<0.6?'rest':'shop'; // last breather before the boss
  const r=rng();
  if(row>=2&&r<0.14)return'elite';
  if(r<0.24)return'event';
  if(r<0.34)return'shop';
  if(r<0.44)return'rest';
  return'battle';
}
export function generateMap(rng){
  const rows=[];let id=0;
  rows.push([{id:id++,row:0,col:1,type:'start',next:[],done:true}]);
  for(let row=1;row<=7;row++){
    const count=row===7?1:(2+Math.floor(rng()*2)); // 2-3 wide, boss alone
    const nodes=[];
    for(let c=0;c<count;c++)nodes.push({id:id++,row,col:c,type:row===7?'boss':pickType(row,rng),next:[],done:false});
    rows.push(nodes);
  }
  // Link each node to nearest next-row nodes (plus an occasional branch).
  for(let r=0;r<rows.length-1;r++){
    const cur=rows[r],nxt=rows[r+1];
    cur.forEach((node,i)=>{
      const frac=cur.length===1?0.5:i/(cur.length-1);
      const target=Math.round(frac*(nxt.length-1));
      node.next=[nxt[target].id];
      if(nxt.length>1&&rng()<0.45){
        const alt=target+(rng()<0.5?-1:1);
        if(alt>=0&&alt<nxt.length&&!node.next.includes(nxt[alt].id))node.next.push(nxt[alt].id);
      }
    });
    // Guarantee every next node is reachable from somewhere.
    nxt.forEach((node,j)=>{
      if(!cur.some(n=>n.next.includes(node.id))){
        const src=cur[Math.min(cur.length-1,Math.round(j/Math.max(1,nxt.length-1)*(cur.length-1)))];
        src.next.push(node.id);
      }
    });
  }
  return{rows,nodes:rows.flat()};
}
export function nodeById(map,id){return map.nodes.find(n=>n.id===id);}
export function reachable(map,currentId){
  const cur=nodeById(map,currentId);
  return cur?cur.next:[];
}
