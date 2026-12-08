const $ = s => document.querySelector(s);
const CFG = JSON.parse($('#cfg').textContent);

/* ---------- pixel sprites ---------- */
const P = {r:'#ff3b4e',w:'#fff',y:'#ffb000',Y:'#ffe45c',l:'#e6c8ff',L:'#cba3ff',p:'#ffb3d1',d:'#d9c9e8',
           h:'#5a2d82',s:'#ffcfa0',e:'#1a0b4a',m:'#ff2fd1',g:'#4cd964'};
const SP = {
  heart:['.rr.rr.','rwrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],
  coin:['..yy..','.yYYy.','yYyyYy','yYyyYy','.yYYy.','..yy..'],
  cake:['....y...y...y...','....w...w...w...','....w...w...w...','..g.llllllll.g..','.llllllllllllll.',
        'lLlLlLlLlLlLlLlL','.pppppppppppppp.','pwwwwwwwwwwwwwwp','pppppppppppppppp','.pppppppppppppp.',
        'dddddddddddddddd'],
  hero:[['..hhhh..','.hhhhhh.','.hesseh.','.hssssh.','..mmmm..','.mmmmmm.','mmmmmmmm','.mmmmmm.','..s..s..','..s..s..'],
        ['..hhhh..','.hhhhhh.','.hesseh.','.hssssh.','..mmmm..','.mmmmmm.','mmmmmmmm','.mmmmmm.','...ss...','...ss...']]
};
function draw(c, rows, s){
  c.width = rows[0].length*s; c.height = rows.length*s;
  const x = c.getContext('2d');
  rows.forEach((r,j)=>[...r].forEach((k,i)=>{ if(P[k]){ x.fillStyle=P[k]; x.fillRect(i*s,j*s,s,s); } }));
}
document.querySelectorAll('canvas[data-sprite]').forEach(c=>{
  const f = SP[c.dataset.sprite];
  draw(c, typeof f[0]==='string' ? f : f[0], +c.dataset.s);
});

/* ---------- sound ---------- */
let snd = true, ac;
function beep(f=660, t=.08){
  if(!snd) return;
  ac = ac || new (window.AudioContext||window.webkitAudioContext)();
  const o = ac.createOscillator(), g = ac.createGain();
  o.type='square'; o.frequency.value=f; g.gain.value=.04;
  o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime+t);
}
$('#snd').onclick = e => { snd=!snd; e.target.textContent = 'Sound: ' + (snd?'on':'off'); };

/* ---------- confetti ---------- */
function confetti(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const colors=['#ff2fd1','#3de8ff','#ffe45c','#ffb3d1'];
  for(let i=0;i<70;i++){
    const e=document.createElement('i'); e.className='cf';
    e.style.cssText=`left:${Math.random()*100}vw;background:${colors[i%4]};animation-delay:${Math.random()*1.5}s`;
    document.body.append(e); setTimeout(()=>e.remove(),5000);
  }
}

/* ---------- countdown ---------- */
let isB = false;
function tick(){
  const n=new Date(), [m,d]=CFG.birthday.split('-').map(Number);
  const t=new Date(n.getFullYear(),m-1,d);
  isB = t.toDateString()===n.toDateString();
  if(isB){ $('#cd').innerHTML='<p class="big">HAPPY BIRTHDAY!</p>'; $('#score').textContent='00'; return; }
  if(t<n) t.setFullYear(n.getFullYear()+1);
  const s=Math.floor((t-n)/1e3);
  const v=[s/86400, s%86400/3600, s%3600/60, s%60].map(x=>String(Math.floor(x)).padStart(2,'0'));
  $('#cd').innerHTML=['DAYS','HRS','MIN','SEC'].map((l,i)=>`<div class="cell"><b>${v[i]}</b>${l}</div>`).join('');
  $('#score').textContent=v[0];
}
setInterval(tick,1000); tick();

/* ---------- windows ---------- */
function toggle(id, force){
  const w=$('#w-'+id), on = force ?? w.hidden;
  w.hidden=!on;
  document.querySelector(`.task[data-open="${id}"]`).classList.toggle('on',on);
  if(on){ beep(740); if(id==='let') typeLetter(); }
}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>toggle(b.dataset.open));
document.querySelectorAll('.x').forEach(b=>b.onclick=()=>toggle(b.closest('.win').id.slice(2),false));

/* ---------- letter typing ---------- */
let typed=false;
function typeLetter(){
  if(typed) return; typed=true;
  const o=$('#letter'), txt=CFG.letter; let i=0;
  const id=setInterval(()=>{
    o.textContent=txt.slice(0,++i);
    if(i%3===0 && txt[i-1]!==' ') beep(880,.02);
    if(i>=txt.length){ clearInterval(id); o.classList.add('done'); }
  },45);
  o.onclick=()=>{ clearInterval(id); o.textContent=txt; o.classList.add('done'); };
}

/* ---------- secret code ---------- */
$('#lock').onsubmit = async e => {
  e.preventDefault();
  const r = await fetch('/api/unlock',{method:'POST',headers:{'Content-Type':'application/json'},
                                       body:JSON.stringify({password:$('#pw').value})});
  if(r.ok){
    const j=await r.json();
    $('#lock').hidden=true; $('#prize').hidden=false; $('#msg').textContent=j.message;
    beep(988,.1); setTimeout(()=>beep(1318,.2),120); confetti();
  } else {
    $('#err').textContent='WRONG CODE. TRY AGAIN.';
    e.target.classList.remove('shake'); void e.target.offsetWidth; e.target.classList.add('shake');
    beep(180,.2);
  }
};

/* ---------- gallery lightbox ---------- */
document.querySelectorAll('.gal img').forEach(i=>i.onclick=()=>{ $('#lb img').src=i.src; $('#lb').hidden=false; });
$('#lb').onclick=()=>$('#lb').hidden=true;

/* ---------- walking character ---------- */
const hero=$('#hero'), walk=$('#walk'), keys={};
let hx=40, fr=0, dir=1, last=0;
draw(hero,SP.hero[0],6);
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT') return;
  if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){ keys[e.key]=1; e.preventDefault(); }
});
addEventListener('keyup',e=>delete keys[e.key]);
document.querySelectorAll('.pad').forEach(b=>{
  b.onpointerdown=()=>keys[b.dataset.k]=1;
  b.onpointerup=b.onpointerleave=()=>delete keys[b.dataset.k];
});
function loop(t){
  const L=keys.ArrowLeft||keys.a, R=keys.ArrowRight||keys.d;
  if(L||R){
    hx+=(R?1:-1)*4; dir=R?1:-1;
    if(t-last>140){ fr^=1; last=t; draw(hero,SP.hero[fr],6); }
  } else if(fr){ fr=0; draw(hero,SP.hero[0],6); }
  hx=Math.max(0,Math.min(hx,walk.clientWidth-48));
  hero.style.transform=`translateX(${hx}px) scaleX(${dir})`;
  requestAnimationFrame(loop);
}

/* ---------- start ---------- */
$('#go').onclick=()=>{
  beep(520,.1); setTimeout(()=>beep(780,.15),110);
  $('#start').classList.remove('on'); $('#home').classList.add('on');
  toggle('count',true); if(isB) confetti();
  requestAnimationFrame(loop);
};
