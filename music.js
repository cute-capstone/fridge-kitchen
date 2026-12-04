/* 跟著做的背景音樂：沿用「起身小花園」的瀏覽器即時合成音樂（不用音樂檔），曲名改成廚房情境 */
let AC = null;
const MUSIC = (() => { try { return Object.assign({on: true, track: 'box', vol: .8}, JSON.parse(localStorage.getItem('fridge-music') || '{}')); } catch (e) { return {on: true, track: 'box', vol: .8}; } })();
function saveMusic() { try { localStorage.setItem('fridge-music', JSON.stringify(MUSIC)); } catch (e) {} }
function unlockAudio() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} }
function tone(freq, at, dur, vol) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + dur); o.connect(g).connect(AC.destination); o.start(at); o.stop(at + dur + .05); }
function chime(kind) { if (!AC) return; try { const t = AC.currentTime + .02;
  if (kind === 'done') [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * .12, .8, .15));
  else if (kind === 'step') { tone(784, t, .25, .1); tone(1046, t + .12, .35, .1); }
  else if (kind === 'alert') [659, 784, 988, 784, 988, 1319].forEach((f, i) => tone(f, t + i * .18, .6, .18));
  else tone(1200, t, .08, .05); } catch (e) {} }
const mtof=m=>440*Math.pow(2,(m-69)/12);
const TRACKS={
  box:{name:'早午餐音樂盒',desc:'輕快的音樂盒，適合煎蛋、備料',bpm:96,ch:[[60,64,67],[55,59,62],[57,60,64],[53,57,60]],padV:.035,lp:1100,bass:[0,4],
    arp:[[0,12],[2,12],[1,12],0,[0,24],[2,12],[1,12],0],arpV:.045,sparkle:1,shaker:1},
  rain:{name:'雨天燉一鍋',desc:'慢慢的鋼琴，適合燉滷、熬湯',bpm:70,ch:[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],padV:.022,lp:700,bass:[0],
    arp:[[0,12],0,[2,12],[3,12],0,[1,24],0,[3,12]],arpWave:'triangle',arpDur:1.6,arpV:.05,crackle:1},
  forest:{name:'慢火烘焙',desc:'風鈴叮噹，適合烤蛋糕、做點心',bpm:60,ch:[[50,57,62],[47,54,59],[43,50,55],[45,52,57]],padV:.03,lp:900,bass:[0],
    chimes:.32,pent:[74,76,78,81,83,86,88]},
  step:{name:'熱炒快手',desc:'有節奏的輕鼓點，適合大火快炒',bpm:112,ch:[[62,66,69],[57,61,64],[59,62,66],[55,59,62]],padV:.02,lp:1300,bass:[0,3,4,6],
    arp:[[0,12],0,[1,12],[2,12],0,[1,12],[0,24],0],arpWave:'triangle',arpDur:.3,arpV:.05,shaker:1,kick:1},
  sea:{name:'夏日涼拌',desc:'海浪聲加吉他感，適合涼拌、水果',bpm:84,ch:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],padV:.018,lp:800,bass:[0,5],
    arp:[[0,0],[1,0],[2,0],[1,12],[0,12],[2,0],[1,0],[2,0]],arpWave:'triangle',arpDur:.9,arpV:.04,waves:1},
  calm:{name:'靜心煮粥',desc:'很安靜的長音，適合煮粥、蒸菜',bpm:54,ch:[[48,55,64],[53,60,69],[45,52,60],[50,57,65]],padV:.04,lp:650,bass:[0],
    arp:[0,0,0,0,[2,12],0,0,0],arpDur:2.4,arpV:.03}
};
const TRACK_IDS = Object.keys(TRACKS);
const Music={g:null,timer:null,next:0,i:0,noise:null,duck:1,cur:'box',pv:null,
  vol(){return 0.55*MUSIC.vol*this.duck},
  st(){return TRACKS[this.cur]||TRACKS.box},
  start(force){
    if(!AC||this.timer||!MUSIC.on&&!force)return;
    this.cur=TRACKS[MUSIC.track]?MUSIC.track:'box';
    this.g=AC.createGain();this.g.gain.value=0;this.g.connect(AC.destination);
    this.g.gain.linearRampToValueAtTime(this.vol(),AC.currentTime+1.5);
    if(!this.noise){const b=AC.createBuffer(1,AC.sampleRate*.2,AC.sampleRate),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;this.noise=b}
    this.next=AC.currentTime+.15;this.i=0;this.timer=setInterval(()=>this.sched(),90);
  },
  stop(){clearTimeout(this.pv);if(!this.timer)return;clearInterval(this.timer);this.timer=null;const g=this.g;try{g.gain.cancelScheduledValues(AC.currentTime);g.gain.setValueAtTime(g.gain.value,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+.8)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},1200);this.g=null},
  restart(force){this.stop();setTimeout(()=>this.start(force),60)},
  setDuck(d){this.duck=d;if(this.g){this.g.gain.cancelScheduledValues(AC.currentTime);this.g.gain.setTargetAtTime(this.vol(),AC.currentTime,.25)}},
  sched(){const spe=60/this.st().bpm/2;while(this.next<AC.currentTime+.35){this.note(this.i,this.next);this.next+=spe;this.i++}},
  osc(type,f,t,dur,v,dest,a=.01){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(dest);o.start(t);o.stop(t+dur+.05)},
  hit(t,freq,v,dur,type='bandpass',loop){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=this.noise;n.loop=!!loop;f.type=type;f.frequency.value=freq;g.connect(this.g);n.connect(f).connect(g);return {n,g}},
  note(i,t){
    const st=this.st(),out=this.g;if(!out)return;const bar=Math.floor(i/8)%st.ch.length,e=i%8,c=st.ch[bar],B=60/st.bpm*4;
    if(e===0){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=st.lp;lp.connect(out);
      c.forEach(m=>{this.osc('triangle',mtof(m),t,B*1.25,st.padV,lp,.5);this.osc('sine',mtof(m+12)*1.003,t,B*1.15,st.padV*.55,lp,.6)})}
    if(st.bass.includes(e))this.osc('sine',mtof(c[0]-24),t,.6,.09,out,.02);
    const a=st.arp&&st.arp[e];
    if(a){const f=mtof(c[a[0]]+a[1]);this.osc(st.arpWave||'sine',f,t,st.arpDur||.7,st.arpV||.045,out,.006);if(st.sparkle)this.osc('triangle',f*2,t,.25,.01,out);if(st.arpWave==='triangle')this.osc('sine',f*2,t,(st.arpDur||.7)*.5,(st.arpV||.045)*.25,out,.004)}
    if(st.shaker&&e%2===1){const h=this.hit(t,7000);h.g.gain.setValueAtTime(.025,t);h.g.gain.exponentialRampToValueAtTime(.0001,t+.06);h.n.start(t);h.n.stop(t+.08)}
    if(st.kick&&(e===0||e===4)){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(45,t+.18);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g).connect(out);o.start(t);o.stop(t+.25)}
    if(st.chimes&&Math.random()<st.chimes){const p=st.pent[Math.floor(Math.random()*st.pent.length)];this.osc('sine',mtof(p),t,2.8,.03,out,.005);this.osc('sine',mtof(p)*2.76,t,.9,.006,out,.005)}
    if(st.crackle&&Math.random()<.35){const h=this.hit(t,2500);h.g.gain.setValueAtTime(.012,t);h.g.gain.exponentialRampToValueAtTime(.0001,t+.02);h.n.start(t);h.n.stop(t+.03)}
    if(st.waves&&e===0&&bar%2===0){const h=this.hit(t,500,0,0,'lowpass',1);h.g.gain.setValueAtTime(0,t);h.g.gain.linearRampToValueAtTime(.05,t+B*.9);h.g.gain.linearRampToValueAtTime(.0001,t+B*2);h.n.start(t);h.n.stop(t+B*2+.1)}
  }
};
