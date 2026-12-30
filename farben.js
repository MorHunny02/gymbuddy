// Farbauswahl. Gespeichert im Browser unter "farben" und über farben-neu/farben-laden im Konto: {modus:dark|light|auto, wahl:{element:farbe}}
{
const root=document.documentElement,W='#fff',D='#15171c';
const FARBEN={hell:['Hell','#f6f6f4',D],dunkel:['Dunkel','#2b2e36',W],rot:['Rot','#d3202f',W],orange:['Orange','#f07a13',D],gelb:['Gelb','#ffc933',D],gruen:['Grün','#1b7f45',W],tuerkis:['Türkis','#0b7d80',W],blau:['Blau','#1c45bf',W],violett:['Violett','#7a3fd0',W],pink:['Pink','#cf2579',W]};
// Schlüssel: Name, Standard im dunklen, Standard im hellen Design
const TEILE={bg:['Hintergrund','dunkel','hell'],kal:['Kalender','blau','blau'],tr:['Heutiges Training','dunkel','hell'],karten:['Karten',null,null],plus:['Plus-Knopf','rot','rot'],knopf:['Knöpfe','rot','rot'],nav:['Untere Leiste','blau','blau'],wahl:['Auswahl und Häkchen','blau','blau'],p:['Eiweiß','rot','rot'],k:['Kohlenhydrate','blau','blau'],f:['Fett','gelb','gelb'],ch:['Challenges','blau','blau'],du:['Du im Vergleich','rot','rot'],fr:['Freunde','blau','blau']};
// Antippen eines Elements in der App wählt es aus (erster Treffer gilt)
const TIPP=[['.today button,.cta','knopf'],['.today','tr'],['.cal','kal'],['#plus','plus'],['nav','nav'],['.mac>div:nth-child(1)','p'],['.mac>div:nth-child(2)','k'],['.mac>div:nth-child(3)','f'],['.dots,.chbar','ch'],['.rank .me','du'],['.rank li','fr'],['.chips [aria-pressed=true]','wahl'],['.card','karten'],['main','bg']];
/* auto: wie das Handy. Eine früher gespeicherte Wahl bleibt, wie sie ist */
const hellQ=matchMedia('(prefers-color-scheme:light)'),modus=()=>F.modus!=='auto'?F.modus:/^(light|dark)$/.test(root.dataset.theme)?root.dataset.theme:hellQ.matches?'light':'dark';
let F={modus:'auto',wahl:{}},teil='kal';
const lade=t=>{const j=JSON.parse(t);if(j){F={modus:/^(light|auto)$/.test(j.modus)?j.modus:'dark',wahl:{}};for(const k in j.wahl)if(TEILE[k]&&FARBEN[j.wahl[k]])F.wahl[k]=j.wahl[k]}};
try{lade(localStorage.getItem('farben'))}catch{}
const farbe=k=>F.wahl[k]||TEILE[k][modus()==='dark'?1:2];
const set=(k,v)=>v?root.style.setProperty(k,v):root.style.removeProperty(k);
const balken=c=>modus()==='dark'?`color-mix(in srgb,${c} 82%,#fff)`:c;
function apply(){
 root.dataset.modus=modus();root.dataset.modusw=F.modus;
 for(const k in TEILE){
  if(k==='bg'||k==='karten'){const w=F.wahl[k],basis=modus()==='dark'?(k==='bg'?'#121316':'#1f2126'):(k==='bg'?'#fff':'#f1f1f3');
   set(k==='bg'?'--bg':'--card',w&&`color-mix(in oklab,${basis},${FARBEN[w][1]} ${w==='hell'||w==='dunkel'?12:18}%)`);continue}
  const [,c,i]=FARBEN[farbe(k)];set('--c-'+k,c);set('--i-'+k,i);set('--b-'+k,balken(c));
 }
 for(const k of 'pkf')set('--'+k,`var(--b-${k})`);
 set('--red','var(--c-knopf)');set('--blue','var(--c-wahl)');
}
const save=()=>{apply();document.dispatchEvent(new CustomEvent('farben-neu',{detail:JSON.stringify(F)}));try{localStorage.setItem('farben',JSON.stringify(F))}catch{}};
apply();
const folgen=()=>{if(F.modus==='auto')apply()};hellQ.addEventListener('change',folgen);new MutationObserver(folgen).observe(root,{attributes:true,attributeFilter:['data-theme']});
document.addEventListener('farben-modus',e=>{F.modus=e.detail;save()});
document.addEventListener('farben-laden',e=>{try{lade(e.detail);apply();localStorage.setItem('farben',e.detail)}catch{}});
document.addEventListener('DOMContentLoaded',()=>{
 const start=document.querySelector('main>section[aria-label=Start]'),nav=document.querySelector('nav'),app=document.querySelector('.app');
 if(!start||!nav||!app)return;
 const box=document.createElement('section');box.id='farben';box.hidden=true;box.setAttribute('aria-label','Farben anpassen');
 box.innerHTML='<div class="top"><div><h3 id="fname"></h3><p>Tippe oben etwas an oder wähle hier.</p></div><button class="ghost" id="fzu">Fertig</button></div><div id="fel"></div><div id="fsw"></div><div id="fmod"><button data-modus="auto">Wie Handy</button><button data-modus="dark">Dunkel</button><button data-modus="light">Hell</button><button id="freset">Zurücksetzen</button></div>';
 nav.before(box);
 const $=i=>document.getElementById(i),zahnrad=$('gear');
 $('fel').innerHTML=Object.entries(TEILE).map(([k,t])=>`<button data-teil="${k}">${t[0]}</button>`).join('');
 $('fsw').innerHTML=Object.entries(FARBEN).map(([k,f])=>`<button data-farbe="${k}" aria-label="${f[0]}"><i style="background:${f[1]}"></i></button>`).join('');
 const zeig=()=>{const f=farbe(teil);$('fname').textContent=TEILE[teil][0]+(f?': '+FARBEN[f][0]:'');
  for(const b of box.querySelectorAll('[data-teil],[data-farbe],[data-modus]'))b.setAttribute('aria-pressed',b.dataset.teil===teil||(!!f&&b.dataset.farbe===f)||b.dataset.modus===F.modus)};
 const waehle=k=>{teil=k;zeig();const l=$('fel'),b=l.querySelector(`[data-teil=${k}]`);l.scrollLeft=b.offsetLeft-l.offsetLeft-(l.clientWidth-b.offsetWidth)/2};
 const offen=v=>{box.hidden=!v;if(v){waehle(teil);$('fzu').focus({preventScroll:true})}else zahnrad?.focus({preventScroll:true})};
 document.addEventListener('farben-auf',()=>offen(true));
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='fzu')return offen(false);
  if(d.teil)return waehle(d.teil);
  if(d.modus)F.modus=d.modus;
  else if(b.id==='freset')F={modus:'auto',wahl:{}};
  else if(d.farbe){
   if(teil==='bg'&&(d.farbe==='hell'||d.farbe==='dunkel')){F.modus=d.farbe==='hell'?'light':'dark';delete F.wahl.bg}
   else F.wahl[teil]=d.farbe}
  save();zeig()});
 app.addEventListener('click',e=>{
  if(box.hidden||box.contains(e.target)||e.target.closest('.layer'))return;
  const t=TIPP.find(([s])=>e.target.closest(s));if(!t)return;
  // Bereichswechsel bleibt möglich, alles andere wählt nur das Element aus
  if(!e.target.closest('nav [data-go],.home[data-go]')){e.preventDefault();e.stopPropagation()}
  if(!e.target.closest('.home'))waehle(t[1]);
 },true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)offen(false)});
});
}
