(function(){
const D=(window.__LAB&&window.__LAB.length)?window.__LAB:[
 {t:'Sample: Prompt-to-prototype',y:2026,k:'Prototype',tools:['Claude','Figma'],c:'c1',d:'Turning a one-line idea into a clickable flow.',w:'Fast first draft',b:'Spacing was off',l:'Be specific about layout'},
 {t:'Sample: Brand voice bot',y:2026,k:'Prompt',tools:['GPT'],c:'c2',d:'Tone-of-voice checker for UX copy.',w:'Caught jargon',b:'Too literal',l:'Give examples, not rules'},
 {t:'Sample: Design critique agent',y:2025,k:'Tool',tools:['Copilot'],c:'c3',d:'An agent that reviews screens against heuristics.',w:'Consistent notes',b:'Missed context',l:'Feed it the brief'},
 {t:'Sample: Icon set generator',y:2025,k:'Prototype',tools:['Midjourney'],c:'c4',d:'A cohesive doodle icon family.',w:'Great mood',b:'Uneven weights',l:'Lock a style reference'},
 {t:'Sample: Research synthesiser',y:2025,k:'Tool',tools:['Claude'],c:'c1',d:'Clustering interview notes into themes.',w:'Saved hours',b:'Invented quotes',l:'Always verify sources'},
 {t:'Sample: Motion moodboard',y:2024,k:'Prompt',tools:['Runway'],c:'c2',d:'Exploring motion directions from words.',w:'Surprising ideas',b:'Hard to control',l:'Iterate in small steps'},
 {t:'Sample: Voice wireframes',y:2026,k:'Prompt',tools:['GPT'],c:'c3',s:'idea',d:'Sketching screens by describing them out loud.',w:'Not tried yet',b:'Not tried yet',l:'Not tried yet'},
 {t:'Sample: Song moodboard',y:2026,k:'Prompt',tools:['Midjourney'],c:'c4',s:'idea',d:'Turning a playlist into a visual direction.',w:'Not tried yet',b:'Not tried yet',l:'Not tried yet'},
 {t:'Project 1',y:2026,k:'Prototype',tools:['Claude'],c:'c1',d:'Placeholder project.',w:'To be added',b:'To be added',l:'To be added'},
 {t:'Project 2',y:2026,k:'Prompt',tools:['GPT'],c:'c2',d:'Placeholder project.',w:'To be added',b:'To be added',l:'To be added'},
 {t:'Project 3',y:2026,k:'Tool',tools:['Copilot'],c:'c3',d:'Placeholder project.',w:'To be added',b:'To be added',l:'To be added'}
];
const V=[['mq',''],['sb','']];
const views=document.getElementById('views');
const nm=p=>p.t.replace('Sample: ','');
const shot=p=>p.img?`<div class="shot has-img ${p.c}"><img src="${p.img}" alt="${nm(p)} screenshot" loading="lazy"></div>`:`<div class="shot ${p.c}">${nm(p)}</div>`;
const SL={wip:[0,3,11],done:[1,2,4,5],idea:[6,7]},used={wip:0,done:0,idea:0};
const pin=new Set(D.map(p=>p.slot).filter(x=>x!=null));
const slot=D.map((p,i)=>{if(p.slot!=null)return p.slot;const k=p.s||'done',a=(SL[k]||SL.done).filter(x=>!pin.has(x));return a[used[k]++]??(12+i)});
const tg=p=>p.tools.map(x=>`<span class="tag">${x}</span>`).join('');
const wbl=p=>`<div class="wbl"><span class="w">✓ worked<br>${p.w}</span><span class="b">✗ broke<br>${p.b}</span><span class="l">★ learned<br>${p.l}</span></div>`;
const chips=()=>`<div class="chips">`+['All','Prototype','Prompt','Tool'].map((c,i)=>`<button class="${i?'':'on'}">${c}</button>`).join('')+'</div>';
const R=[-1.6,1.2,-.8,1.8,-1.2,.9];
const html={
 nb:()=>chips()+`<div class="nb"><div class="nb-grid">${D.map((p,i)=>`<article class="nb-card" data-i="${i}" data-k="${p.k}" style="--r:${R[i]}deg">${shot(p)}<h3>${nm(p)}</h3><p>${p.d}</p>${wbl(p)}<div class="tags"><span class="tag">${p.k}</span>${tg(p)}</div></article>`).join('')}</div></div>`,
 sb:()=>{
  const CP=[[3,48,-3],[27,78,2],[51,36,-2],[75,66,3],[14,372,2],[38,392,-2]];
  const TL={wip:'WIP',done:'DONE',idea:'IDEA'};
  const vis=D.filter(p=>p.s!=='idea');let vi=0;
  const cards=D.map((p,i)=>{const n=slot[i],st=p.s||'done',v=st==='idea'?n:vi++,c=(vis.length===5&&v===4)?[38,380,-2]:CP[v%6];return `<div class="stk pl" data-i="${n}" data-d="${i}" data-s="${st}" style="--x:${c[0]}%;--y:${c[1]}px;--r:${c[2]}deg" role="button" aria-label="Open ${nm(p)}">${shot(p)}<span class="tag t${n%3}">${TL[st]||'DONE'}</span><span class="open">open ↗</span><span class="stk-nm">${nm(p)}</span></div>`}).join('');
  const sw=['#6b4eff','#bfeed6','#ff9db8','#ffd23f','#16150f'].map(c=>`<i style="background:${c}"></i>`).join('');
  const cal=Array.from({length:28},(_,i)=>`<u class="${i===17?'ring':''}">${i+1}</u>`).join('');
  const S=[
   [0.5,10,-40,'sn-washi',''],[94,660,-38,'sn-washi w2',''],
   [85.6,430,-3,'sn-yellow','<span>Everything here was built by talking to AI, not by writing code.</span>'],
   [50,335,0,'sn-btn','v1.0'],
   [10.2,304,-3,'sn-badge2','now tinkering ✦'],
   [69.7,410,2,'sn-idx','<b>My toolkit</b><span>Claude Code · GitHub Copilot · ChatGPT · Figma · Firefly · Illustrator · Canva · Next.js · Vercel</span>'],
   [1.4,392,2,'sn-list2','<b>testing now</b><label><i></i>Unwind</label><label><i></i>Dreamboard</label><label><i></i>Shaktipeeth</label>'],
   [1.4,599,2,'sn-award','<div class="ros">★</div><b>GenAI Hackathon 2026</b><span>3rd prize</span>'],
   [69.7,560,-2,'sn-list2 sn-next','<b>next to try</b><label><i></i>My Pet</label><label><i></i>Migraine tracker app</label>'],
   [12.7,649,3,'sn-biz','<b>Arushi</b><span>product designer</span>'],
   [90,40,-6,'sn-doodle2','<svg viewBox="0 0 120 80" fill="none" stroke="#6b4eff" stroke-width="3" stroke-linecap="round"><path d="M8 60C30 10 70 10 104 44"/><path d="M88 36L106 46L92 60"/></svg>']
  ].map(x=>`<div class="sn pl ${x[3]}" style="--x:${x[0]}%;--y:${x[1]}px;--r:${x[2]}deg">${x[4]}</div>`).join('');
  const string=`<svg class="string" viewBox="0 0 1000 740" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#c8262b" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linecap="round"><path d="M135 56Q255 8 375 86"/><path d="M375 86Q495 14 615 44"/><path d="M615 44Q735 6 855 74"/><path d="M375 86Q250 220 245 380"/><path d="M245 380Q365 340 485 400"/></g></svg>`;
  return `<p class="note" style="margin-bottom:16px">click a pot or seed bag to open it</p><div class="cork">${S}${cards}${[1,2,4,5].filter(x=>!slot.includes(x)).map(x=>`<div class="stk deco" data-i="${x}" aria-hidden="true"></div>`).join('')}<span class="bush-tag bt-wip">WIP</span><span class="bush-tag bt-idea">ideas to explore</span><span class="crit bee b1"></span><span class="crit bee b2"></span><span class="crit bee b3"></span><span class="crit bfly"></span></div>`},
 tl:()=>`<div class="tl">${D.map(p=>`<div class="tl-i"><div><div class="tl-d">${p.y}</div>${shot(p)}</div><div><h3>${nm(p)}</h3><p>${p.d}</p><div class="tags">${tg(p)}</div><div class="tl-l">→ ${p.l}</div></div></div>`).join('')}</div>`,
 ix:()=>`<div class="ix">${D.map((p,i)=>`<div class="ix-r" data-i="${i}"><span>0${i+1}</span><h3>${nm(p)}</h3><span>${p.k}</span><span>${p.y}</span></div>`).join('')}</div><p class="note" style="margin-top:14px">hover a row for a peek</p>`,
 mq:()=>{const m=['ai tinkering','small experiments','what worked','what broke','what I learned'];const s=m.map(x=>`<span>${x}</span><b>✦</b>`).join('');return `<div class="mq"><div>${s}${s}${s}</div></div>`}
};
V.forEach(([id,h])=>{const v=document.createElement('section');v.className='lab-sec';v.id='v-'+id;v.innerHTML=(h?`<h2>${h}</h2>`:'')+html[id]();views.appendChild(v);});
document.querySelectorAll('.chips').forEach(c=>c.onclick=e=>{if(e.target.tagName!=='BUTTON')return;c.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.target));
 const k=e.target.textContent;document.querySelectorAll('#v-nb .nb-card').forEach(a=>a.style.display=(k==='All'||a.dataset.k===k)?'':'none')});
const pop=document.getElementById('pop'),popIn=document.getElementById('popIn');
const open=i=>{const p=D[i];popIn.innerHTML=(p.img?`<img src="${p.img}" alt="" style="border-radius:14px">`:shot(p))+`<div class="tags"><span class="tag">${p.k}</span><span class="tag">${p.y}</span>${tg(p)}</div><h3>${nm(p)}</h3><p>${p.d}</p>`+((p.url||p.repo)?`<p style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">${p.url?`<a class="li-back" href="${p.url}" target="_blank" rel="noopener">Try it live ↗</a>`:''}${p.repo?`<a class="li-back" href="${p.repo}" target="_blank" rel="noopener">View code ↗</a>`:''}</p>`:'');pop.classList.add('on')};
document.querySelectorAll('.stk:not(.deco),.nb-card,.cg-c').forEach(c=>{c.style.cursor='pointer';c.tabIndex=0;c.onclick=()=>open(c.dataset.d??c.dataset.i);c.onkeydown=e=>{if(e.key==='Enter')open(c.dataset.d??c.dataset.i)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')pop.classList.remove('on')});
pop.onclick=e=>{if(e.target===pop||e.target.tagName==='BUTTON')pop.classList.remove('on')};

const ck=document.querySelector('.cork');
if(ck)ck.dataset.board='shed';
const fit=()=>{if(ck)ck.style.zoom=Math.max(.2,ck.parentNode.clientWidth/1100)};fit();addEventListener('resize',fit);if(ck&&window.ResizeObserver)new ResizeObserver(fit).observe(ck.parentNode);
document.querySelectorAll('.sn').forEach(n=>{let x=0,y=0,sx,sy,d=false;n.style.touchAction='none';
 n.addEventListener('pointerdown',e=>{d=true;const z=+ck.style.zoom||1;sx=e.clientX-x*z;sy=e.clientY-y*z;n.setPointerCapture(e.pointerId);n.classList.add('drag')});
 n.addEventListener('pointermove',e=>{if(!d)return;const z=+ck.style.zoom||1;x=(e.clientX-sx)/z;y=(e.clientY-sy)/z;n.style.translate=x+'px '+y+'px'});
 n.addEventListener('pointerup',()=>{d=false;n.classList.remove('drag')})});
})();

;(function(){
  // butterfly wanders the whole garden and lands on things
  var spots=[[415, 207], [528, 207], [639, 213], [137, 361], [84, 187], [137, 321], [890, 220], [978, 308], [1037, 482], [815, 348], [535, 361], [306, 361], [763, 610], [287, 590], [642, 623], [411, 623], [52, 536], [137, 25], [822, 220], [1037, 415], [567, 86], [548, 640], [520, 668], [585, 668], [548, 640], [520, 668]];
  function go(b){
    if(!b.isConnected)return;
    var p=spots[Math.floor(Math.random()*spots.length)];
    var dur=3500+Math.random()*3500;
    b.classList.remove('land');
    b.style.transition='left '+dur+'ms ease-in-out,top '+dur+'ms ease-in-out';
    b.style.left=p[0]+'px';b.style.top=p[1]+'px';
    var dx=p[0]-(parseFloat(b.dataset.x)||p[0]);b.dataset.x=p[0];
    b.style.setProperty('--dir',dx<0?-1:1);
    setTimeout(function(){b.classList.add('land');setTimeout(function(){go(b)},2500+Math.random()*4000)},dur);
  }
  setInterval(function(){
    document.querySelectorAll('.cork .bfly:not([data-w])').forEach(function(b){b.dataset.w=1;setTimeout(function(){go(b)},300)});
  },700);
})();

;(function(){
  // picnic basket is an inline SVG so the cloths and handle can animate
  setInterval(function(){
    document.querySelectorAll('.cork[data-board="shed"]:not([data-bk])').forEach(function(c){
      c.dataset.bk=1;
      fetch('/assets/img/basket.svg').then(function(r){return r.text()}).then(function(t){
        var d=document.createElement('div');d.className='bsk';d.setAttribute('aria-hidden','true');d.innerHTML=t;c.appendChild(d);
      });
    });
  },700);
})();

;(function(){
  // wall tools (swing on hover), drifting dust motes, and a small snail
  var snail="<svg viewBox='0 0 46 32'><path d='M3 29Q2 22 9 22L40 22Q44 22 44 26Q44 29 40 29Z' fill='#e8c9a0' stroke='#9a7048' stroke-width='1.2'/><g class='sk'><path d='M38 23L40 11M43 24L47 13' stroke='#9a7048' stroke-width='1.3' stroke-linecap='round'/><circle cx='40' cy='10.5' r='1.6' fill='#2a1a0a'/><circle cx='47' cy='12.5' r='1.6' fill='#2a1a0a'/></g><circle cx='19' cy='15' r='11' fill='#c0453a' stroke='#7a2a22' stroke-width='1.3'/><path d='M19 15m-2 0a2 2 0 1 1 4 0a5 5 0 1 1-8 0a8 8 0 1 1 13 2' fill='none' stroke='#f2a58a' stroke-width='1.6' stroke-linecap='round'/><ellipse cx='14' cy='9' rx='3' ry='1.6' fill='rgba(255,255,255,.4)' transform='rotate(-30 14 9)'/></svg>";
  setInterval(function(){
    document.querySelectorAll('.cork[data-board="shed"]:not([data-tl])').forEach(function(c){
      c.dataset.tl=1;
      fetch('/assets/img/tools.svg').then(function(r){return r.text()}).then(function(t){
        var d=document.createElement('div');d.className='tls';d.setAttribute('aria-hidden','true');d.innerHTML=t;c.appendChild(d);
      });
      var m=document.createElement('div');m.className='motes';m.setAttribute('aria-hidden','true');
      for(var i=0;i<16;i++){var e=document.createElement('i'),z=2+Math.random()*2.5;
        e.style.cssText='left:'+(Math.random()*95)+'%;top:'+(Math.random()*90)+'%;width:'+z+'px;height:'+z+'px;--t:'+(7+Math.random()*7)+'s;--dl:-'+(Math.random()*12)+'s;--dx:'+(Math.random()*30-15)+'px;--dy:'+(Math.random()*-40-10)+'px';m.appendChild(e)}
      c.appendChild(m);
      var s=document.createElement('div');s.className='snl';s.setAttribute('aria-hidden','true');s.style.left='805px';s.style.top='715px';s.innerHTML=snail;c.appendChild(s);
    });
  },700);
})();

;(function(){
  // more small movers: falling petals, a ladybug, a dragonfly and a perched bird
  var lb="<svg viewBox='0 0 20 14'><g class='lg'><path d='M4 12L2 14M10 12L10 14M16 12L18 14' stroke='#2a1a1a' stroke-width='1.2'/></g><ellipse cx='10' cy='8' rx='8' ry='6' fill='#d8382e' stroke='#7a1a14'/><path d='M10 2V14' stroke='#2a1a1a'/><circle cx='6' cy='7' r='1.3' fill='#2a1a1a'/><circle cx='14' cy='7' r='1.3' fill='#2a1a1a'/><circle cx='10' cy='2.2' r='2.6' fill='#2a1a1a'/></svg>";
  var dr="<svg viewBox='0 0 44 24'><g class='dw'><ellipse cx='17' cy='7' rx='10' ry='3' fill='rgba(220,240,255,.7)' stroke='#7aa0b8' stroke-width='.7' transform='rotate(-12 17 7)'/><ellipse cx='25' cy='6' rx='10' ry='3' fill='rgba(220,240,255,.7)' stroke='#7aa0b8' stroke-width='.7' transform='rotate(12 25 6)'/></g><path d='M10 12L40 12' stroke='#2f8f9a' stroke-width='3' stroke-linecap='round'/><circle cx='9' cy='12' r='3.2' fill='#1f6f7a'/><circle cx='8' cy='11' r='1' fill='#fff'/></svg>";
  var bd="<svg viewBox='0 0 30 28'><g class='bt'><path d='M6 14L-3 9L-2 17Z' fill='#4a6a9a'/></g><ellipse cx='13' cy='15' rx='10' ry='8' fill='#6f94c8' stroke='#34507a' stroke-width='1.2'/><ellipse cx='14' cy='18' rx='6' ry='4.5' fill='#f6e2c0'/><g class='bh'><circle cx='21' cy='9' r='6' fill='#6f94c8' stroke='#34507a' stroke-width='1.2'/><path d='M26 9L31 10.5L26 12Z' fill='#f0a030'/><circle cx='22.5' cy='8' r='1.2' fill='#1a1a1a'/></g><path d='M10 22V26M15 22V26' stroke='#c0803a' stroke-width='1.4'/></svg>";
  setInterval(function(){
    document.querySelectorAll('.cork[data-board="shed"]:not([data-mv])').forEach(function(c){
      c.dataset.mv=1;
      var p=document.createElement('div');p.className='ptl';p.setAttribute('aria-hidden','true');
      var cols=['#f58aa5','#ffd0dc','#fff','#e46a8a'];
      for(var i=0;i<9;i++){var e=document.createElement('i');
        e.style.cssText='left:'+(5+Math.random()*90)+'%;--t:'+(14+Math.random()*10)+'s;--dl:-'+(Math.random()*20)+'s;--sw:'+(20+Math.random()*30)+'px;background:'+cols[i%4];p.appendChild(e)}
      c.appendChild(p);
      [['lbg',lb],['drg',dr],['brd',bd]].forEach(function(a){var d=document.createElement('div');d.className=a[0];d.setAttribute('aria-hidden','true');d.innerHTML=a[1];c.appendChild(d)});
    });
  },700);
})();
