function FORK(w,cls=''){return `<svg class="fk draw ${cls}" viewBox="0 0 512 512" width="${w}" height="${w}"><g><path class="p1 arm l" pathLength="1" d="M186 96v150"/><path class="p2 u" pathLength="1" d="M186 246a70 70 0 0 0 140 0"/><path class="p3 arm r" pathLength="1" d="M326 246V96"/><path class="p4 stem" pathLength="1" d="M256 316v100"/><circle class="dot" cx="256" cy="438" r="20"/></g></svg>`}
function LOGO(){return `<svg viewBox="0 0 512 512"><g fill="none" stroke="var(--accent)" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"><path d="M186 96v150a70 70 0 0 0 140 0V96"/><path d="M256 316v100"/></g><circle cx="256" cy="438" r="22" fill="var(--accent)"/></svg>`}
function LETTERS(txt,start,step){return [...txt].map((c,i)=>`<span style="display:inline-block;opacity:0;transform:translateY(10px);filter:blur(4px);animation:lt .5s ${(start+i*step).toFixed(2)}s both cubic-bezier(.2,.7,.2,1)">${c}</span>`).join('')+`<style>@keyframes lt{to{opacity:1;transform:none;filter:none}}</style>`}
(function(){
const $=s=>document.querySelector(s);
const root=document.documentElement;
let theme=null,phone=true;
try{theme=localStorage.getItem('splash-theme')}catch(e){}
if(!theme)theme=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
root.dataset.theme=theme;
document.body.insertAdjacentHTML('afterbegin',`<div id="stage" class="phone"><div class="app">
<header><span id="hdrLogo" style="display:block;width:30px;height:30px">${LOGO()}</span><b class="rv" style="--i:0">Diapason</b></header>
<h2 class="rv" style="--i:1">Bonjour, prêt à jouer ?</h2>
<div class="cards"><div class="card rv" style="--i:2"><b>Accordeur</b>Au micro</div><div class="card rv" style="--i:3"><b>Métronome</b>Tap tempo</div><div class="card rv" style="--i:4"><b>Accords</b>Dictionnaire</div><div class="card rv" style="--i:5"><b>Reconnaître</b>Jeu d'oreille</div></div>
</div><div id="host"></div></div>
<div id="bar"><a href="index.html">← Les 5</a><button class="main" id="b-replay">↻ Rejouer</button><button id="b-view">Ordinateur</button><button id="b-theme">Sombre</button></div>`);
const stage=$('#stage'),host=$('#host');
let t1,t2,t3;
function labels(){$('#b-view').textContent=phone?'Ordinateur':'Mobile';$('#b-theme').textContent=root.dataset.theme==='dark'?'Clair':'Sombre'}
function finish(){clearTimeout(t1);clearTimeout(t2);clearTimeout(t3);host.innerHTML='';stage.classList.remove('playing','hold-logo')}
window.play=function(gesture){
 const S=window.SPLASH;clearTimeout(t1);clearTimeout(t2);clearTimeout(t3);
 stage.classList.remove('go');stage.classList.add('playing');
 host.innerHTML=S.html;const sp=host.firstElementChild;void sp.offsetWidth;sp.classList.add('run');
 if(S.onPlay)S.onPlay(sp,stage,!!gesture);
 t1=setTimeout(()=>stage.classList.add('go'),S.handoff*1000);
 t2=setTimeout(finish,S.end*1000);
 sp.addEventListener('click',()=>{stage.classList.add('go');setTimeout(finish,250)});
};
$('#b-replay').onclick=()=>play(true);
$('#b-view').onclick=()=>{phone=!phone;stage.classList.toggle('phone',phone);labels();play(false)};
$('#b-theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('splash-theme',root.dataset.theme)}catch(e){}labels();play(false)};
labels();
window.start=function(){const go=()=>setTimeout(()=>play(false),250);(document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(go)};
})();
