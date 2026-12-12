// Keyboard controls: 1-9 play/select a card, Enter/Space ends the turn,
// arrows or A/D move the target cursor, Esc cancels a pending target.
export function bindKeyboard(handlers){
  window.addEventListener('keydown',ev=>{
    const k=ev.key;
    if(k>='1'&&k<='9'){handlers.card(Number(k)-1);ev.preventDefault();}
    else if(k==='Enter'||k===' '||k==='e'||k==='E'){handlers.endTurn();ev.preventDefault();}
    else if(k==='ArrowLeft'||k==='a'||k==='A'){handlers.target(-1);ev.preventDefault();}
    else if(k==='ArrowRight'||k==='d'||k==='D'){handlers.target(1);ev.preventDefault();}
    else if(k==='Escape'){handlers.cancel();}
    else if(k==='m'||k==='M'){handlers.map();}
  });
}
export const CONTROLS_TEXT='Mouse: click a card, then click an enemy · Keys 1–9 play cards · ←/→ choose target · Enter ends turn';
