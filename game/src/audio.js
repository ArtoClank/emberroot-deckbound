// Synthesised WebAudio sounds: no audio files, no network. A soft ember-pad
// hum under card snaps, hits, blocks and victory chimes.
let ctx=null,master=null,padNodes=[];
export function ensureAudio(){
  if(ctx){if(ctx.state==='suspended')ctx.resume();return ctx;}
  try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    master=ctx.createGain();master.gain.value=0.5;master.connect(ctx.destination);
  }catch(e){ctx=null;}
  return ctx;
}
function tone(freq,dur,type='sine',vol=0.18,slideTo=null,delay=0){
  if(!ensureAudio())return;
  const t=ctx.currentTime+delay;
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,t);
  if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.02);
}
function noise(dur,vol=0.12,freq=900,delay=0){
  if(!ensureAudio())return;
  const t=ctx.currentTime+delay;
  const len=Math.floor(ctx.sampleRate*dur);
  const buf=ctx.createBuffer(1,len,ctx.sampleRate);
  const d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
  const src=ctx.createBufferSource();src.buffer=buf;
  const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;
  const g=ctx.createGain();g.gain.value=vol;
  src.connect(f);f.connect(g);g.connect(master);src.start(t);
}
export const sfx={
  card(){noise(0.12,0.10,1800);tone(520,0.10,'triangle',0.08,760);},
  hit(){noise(0.18,0.20,420);tone(140,0.22,'sawtooth',0.14,60);},
  block(){tone(320,0.16,'square',0.07,240);noise(0.08,0.06,900);},
  poison(){tone(700,0.3,'sine',0.10,300);},
  hurt(){tone(220,0.25,'sawtooth',0.16,90);noise(0.15,0.14,500);},
  coin(){tone(1180,0.12,'square',0.07);tone(1560,0.18,'square',0.07,null,0.08);},
  heal(){[523,659,784].forEach((f,i)=>tone(f,0.28,'sine',0.10,null,i*0.09));},
  win(){[523,659,784,1046].forEach((f,i)=>tone(f,0.45,'triangle',0.14,null,i*0.13));},
  lose(){[392,330,262,196].forEach((f,i)=>tone(f,0.5,'triangle',0.13,null,i*0.16));},
  click(){tone(660,0.06,'triangle',0.06);},
  turn(){tone(440,0.12,'triangle',0.08,660);},
  boss(){[98,98,147,98].forEach((f,i)=>tone(f,0.5,'sawtooth',0.13,f*0.94,i*0.22));noise(0.7,0.05,300,0.1);},
  draft(){tone(784,0.16,'triangle',0.09);tone(1046,0.24,'triangle',0.09,null,0.1);},
};
export function startPad(){
  if(!ensureAudio()||padNodes.length)return;
  [110,164.8,220].forEach((f,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain();
    o.type='triangle';o.frequency.value=f;g.gain.value=0.016;
    lfo.frequency.value=0.07+i*0.05;lg.gain.value=0.008;
    lfo.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(master);o.start();lfo.start();
    padNodes.push(o,lfo);
  });
}
