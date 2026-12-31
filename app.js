{
const $=i=>document.getElementById(i),main=$('main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* Formate, Namen und Auswertungen werden gemerkt, damit die App auch mit Monaten an Daten flott bleibt */
const merkF=f=>{const m=new Map;return x=>{let v=m.get(x);if(v===undefined){if(m.size>5000)m.clear();m.set(x,v=f(x))}return v}};
const zahlF=merkF(d=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:d})),de=(n,d=0)=>zahlF(d).format(n);
const num=v=>Math.max(0,parseFloat(String(v).replace(',','.'))||0);
const day0=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
let T=day0();const diff=d=>Math.round((d-T)/864e5);
const datF=merkF(o=>new Intl.DateTimeFormat('de-DE',JSON.parse(o))),fmt=(d,o)=>datF(JSON.stringify(o)).format(d);
const UE=window.UEBUNG,{MUS,TYP:UTYP}=UE;
const PLAN={
 'Brust und Schultern':[['Bankdrücken (Langhantel)',4,60,8],['Schulterdrücken (Langhantel)',3,35,10],['Trizeps-Pushdown (Kabelzug)',3,25,12]],
 'Rücken und Bizeps':[['Latzug (Kabelzug)',4,55,10],['Vorgebeugtes Rudern (Langhantel)',3,50,10],['Bizepscurl (Kurzhantel)',3,12,12]],
 'Beine':[['Squat (Langhantel)',4,80,8],['Beinpresse (Maschine)',3,140,10],['Wadenheben stehend (Maschine)',3,60,15]],
 'Ganzkörper':[['Kreuzheben (Langhantel)',3,90,6],['Bankdrücken (Langhantel)',3,55,10],['Vorgebeugtes Rudern (Langhantel)',3,45,10]]};
/* Fertige Pläne für den Kalender: Muskeln in Reihenfolge, die Übungen kommen je nach Ausrüstung aus tpWahl. Im Trainingsbereich stehen sie nur, wenn sie geplant oder schon trainiert sind */
const FERTIG={Push:['brm','bro','sv','ss','tri','tri'],Pull:['lat','or','lat','sh','bi','bi'],Beine:['qu','be','ge','qu','wa'],'Oberkörper':['brm','lat','sv','or','bi','tri'],'Unterkörper und Bauch':['qu','ge','be','wa','ba'],'Ganzkörper':['qu','brm','or','be','sv','ba'],'Brust und Trizeps':['brm','bro','brm','tri','tri'],'Rücken und Bizeps':['lat','or','lat','bi','bi'],'Schultern und Bauch':['sv','ss','sh','ba','ba']};
const fertigVon=n=>Object.hasOwn(FERTIG,n)?FERTIG[n]:null;
const names=Object.keys(PLAN),TPN='Tagesplan'; /* PLAN: frühere Vorlagen, nur noch für schon geplante Tage und die Rangliste */
const kc=m=>typeof m.e==='number'?m.e:4*m.p+4*m.k+9*m.f;
let S={ses:null,kat:'a',zeit:'w',ueb:'',wdh:1,rel:false,strecke:{}};
let page=2,view=new Date(T.getFullYear(),T.getMonth(),1),sel=T,tick;
const toastWeg=()=>{$('toast').hidden=true;toast.z=toast.tr=false};
/* zur: macht das Gelöschte rückgängig, solange die Meldung steht */
const toast=(t,zur)=>{const o=$('toast');clearTimeout(toast.t);toast.tr=false;toast.z=!!zur;o.textContent=t;o.classList.toggle('mitz',!!zur);
 if(zur){const b=document.createElement('button');b.id='toastzur';b.textContent='Rückgängig';b.addEventListener('click',e=>{e.stopPropagation();toastWeg();zur()});o.append(b)}
 o.hidden=false;toast.t=setTimeout(toastWeg,zur?7000:2200)};
const rueck=(kind,id)=>{const alt=real[kind][id];return alt&&!H.demo?()=>put(kind,id,alt).then(ok=>ok&&toast('Wieder da')):undefined};
const essWeg=(tag,id)=>{const m=real.food[tag]?.m?.[id];put('food',tag,{m:{[id]:null}});toast('Eintrag gelöscht',m&&(()=>put('food',tag,{m:{[id]:m}}).then(ok=>ok&&toast('Wieder da'))))};
/* Leere Seite: kurzer, freundlicher Hinweis mit dem Maskottchen */
const leerBild=(t,x)=>`<div class="leerk"><img src="icon.svg" alt=""><div><b>${t}</b><p class="soft">${x}</p></div></div>`;
const state=d=>trainedOn(d)?'done':diff(d)>=0&&planOf(d)?'plan':'';
const sum=k=>meals(k).reduce((a,m)=>({p:a.p+m.p,k:a.k+m.k,f:a.f+m.f,e:a.e+kc(m)}),{p:0,k:0,f:0,e:0});
const kcalHTML=k=>{const GOAL=tagesZiel(k),s=sum(k),e=Math.round(kc(s)),r=kc(GOAL)-e;return `<h2>Kalorien</h2><div class="big"><span class="num">${de(e)}</span><span>von ${de(kc(GOAL))} kcal, ${r>=0?'noch '+de(r):de(-r)+' drüber'}</span></div><div class="mac">${[['p','Eiweiß'],['k','Kohlenhydrate'],['f','Fett']].map(([c,t])=>`<div><small>${t}</small><b>${de(s[c])} / ${GOAL[c]} g</b><div class="bar"><i style="width:${Math.min(100,s[c]/GOAL[c]*100)}%;background:var(--${c})"></i></div></div>`).join('')}</div>${GOAL.v?`<p class="soft plust">Ziel um ${de(GOAL.v)} kcal erhöht, weil du trainiert hast.</p>`:''}`};

/* ---------- Trainings, Plan und Speichern ---------- */
/* Jede Eingabe geht sofort an das Konto. Ohne Verbindung bleibt sie nur bis zum Schließen. */
async function put(kind,id,data){
 try{await store(['echt',kind,id],data);return true}
 catch{if(!H.db){const r=real;if(kind==='prof')r.prof=mix(r.prof,data);else if(data===null){r[kind]={...r[kind]};delete r[kind][id]}else r[kind]={...r[kind],[id]:mix(r[kind][id],data)};refresh();if(!toast.z)toast('Nur bis zum Schließen gemerkt, Speichern geht gerade nicht')}
  else toast('Nicht gespeichert, versuch es bitte noch einmal')}
}
const mix=(a,b)=>{const o={...a};for(const k in b)o[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])?mix(o[k],b[k]):b[k];return o};
const neuId=()=>'t'+Date.now().toString(36);
const sessions=k=>Object.entries(real.train).filter(([,s])=>s.d===k).map(([id,s])=>({id,...s})).sort((a,b)=>a.id<b.id?-1:1);
const trainedOn=d=>sessions(key(d)).length>0;
/* Plan eines Tages: der einzelne Eintrag gilt vor der wöchentlichen Wiederholung */
const weekly=d=>{const w=real.prof.woche?.[d.getDay()];return w&&w.name&&w.ab<=key(d)?w:null};
const planOf=d=>{const e=real.plan[key(d)];if(e)return e.name?e:null;return weekly(d)};
const workout=d=>planOf(d)?.name||null;
const uhr=p=>p?.t?`, ${p.t} Uhr`:'';
const alle=()=>[...new Set([...plaene().map(p=>p.n),TPN,...Object.values(real.plan).map(x=>x.name),...Object.values(real.prof.woche||{}).map(x=>x?.name),...Object.values(real.train).map(x=>x.name)])].filter(x=>x&&x!=='Freies Training'&&!x.startsWith(TPN+':'));
/* Letztes Training gleichen Namens als Vorlage, sonst die Grundübungen */
function vorlage(name){
 if(name===TPN)return tagesplan().ex;
 const p=planMit(name);if(p)return(p.ex||[]).map(mitLetztem);
 const l=Object.entries(real.train).filter(([,s])=>s.name===name&&s.ex?.length).sort((a,b)=>a[1].d+a[0]<b[1].d+b[0]?1:-1)[0];
 if(l)return l[1].ex.map(e=>{const ss=e.ss?{ss:true}:{},c=ausVon(e)||(eintragVon(e.n)?'':ausVon(e.n));if(c)return{n:AUS[c].n,c,...ss,sets:e.c?e.sets.map(q=>({m:q.m,...(q.x?{x:q.x}:{}),min:'',s:'',ok:false})):[ausSatz(c)]};const t=typVon(e);return{n:e.n,t,...ss,...(e.g?{g:e.g}:{}),...(e.m?{m:e.m}:{}),sets:e.sets.map(q=>kopie(q,t))}});
 const fp=fertigVon(name);if(fp){const nr={};return fp.map(m=>{const i=nr[m]=(nr[m]??-1)+1,n=tpWahl(m,{})[i];return n&&tpUebung(n,m,3)}).filter(Boolean)}
 const a=ausVon(name);if(a&&!PLAN[name])return[{n:AUS[a].n,c:a,sets:[ausSatz(a)]}];if(!PLAN[name]&&eintragVon(name))return[neuUeb(name)];
 return(PLAN[name]||[]).map(([n,c,kg,wh])=>mitLetztem({n,t:'kgw',sets:Array.from({length:c},()=>({kg,wh,ok:false}))}));
}
/* Übungen aus der Liste und eigene, alte Kurznamen führen zum heutigen Namen */
const nkM=merkF(n=>n.trim().toLowerCase().replace(/[\s-]+/g,' ')),nk=n=>nkM(String(n)),ALIASK=Object.fromEntries(Object.entries(UE.ALIAS).map(([a,b])=>[nk(a),nk(b)])),uebKey=n=>{const k=nk(n);return ALIASK[k]||k};
const KATM=new Map(UE.KAT.map(k=>[nk(k.n),k]));
const eintragVon=n=>{const k=uebKey(n);return KATM.get(k)||Object.values(G.ueb).find(x=>nk(x.n)===k)};
const AUSK={lauf:{n:'Joggen',alt:'Laufen',p:'qu',s:['be','wa','ge'],h:'laufen',g:'',gr:'Cardio'},ruder:{n:'Rudermaschine',alt:'Ruderergometer',p:'or',s:['lat','qu','bi'],h:'kabr',g:'gr k:186,118',gr:'Cardio'},ski:{n:'Ski Erg',alt:'Ski-Ergometer',p:'lat',s:['tri','ba'],h:'gestr',g:'gr k:178,-10',gr:'Cardio'},rad:{n:'Radfahren',alt:'Fahrrad',p:'qu',s:['ge','wa'],h:'rad',g:'mx',gr:'Cardio'}};
/* Heutiger Name einer gespeicherten Übung */
const nameVon=e=>e.c&&AUS[e.c]?AUS[e.c].n:eintragVon(e.n)?.n||e.n;
const typVon=e=>UTYP[e.t]?e.t:eintragVon(e.n)?.t||'kgw';
/* Zählt für Bestwert, Fortschritt und Belastung: abgehakt und kein Aufwärmsatz */
const zaehlt=q=>q.ok&&q.a!=='w',satzDa=q=>num(q.wh)>0||sekunden(q)>0||kmVon(q)>0||num(q.et)>0||num(q.sf)>0,kmVon=q=>num(q.km)+num(q.mt)/1000;
/* Körpergewicht an einem Tag, sonst das erste bekannte */
let gewAlt,gewL=[],gewM=new Map;const gewAm=d=>{if(gewAlt!==real.days){gewAlt=real.days;gewM=new Map;gewL=Object.keys(real.days).filter(d=>isNum(real.days[d].w)).sort()}let v=gewM.get(d);if(v===undefined){const k=gewL.findLast(x=>x<=d)||gewL[0];gewM.set(d,v=k?real.days[k].w:0)}return v};
/* Trainings, neueste zuerst */
let trA,trL=[];const trSort=()=>{if(trA!==real.train){trA=real.train;trL=Object.entries(real.train).sort((a,b)=>a[1].d+a[0]<b[1].d+b[0]?1:-1)}return trL};
/* Bewegtes Gewicht: bei Band und Hilfe Körpergewicht minus Hilfe, bei Zusatzgewicht plus Gewicht */
const bewegt=(e,q,g)=>{const t=typVon(e);return Math.min(1000,t==='hilf'?g?Math.max(0,g-num(q.ab)):0:t==='zus'?g?g+num(q.kg):0:num(q.kg))};
const satzText=(e,q)=>{if(e.c)return`${strecke(meter(q))}${sekunden(q)?' in '+uhrzeit(sekunden(q)):''}`;const t=typVon(e),w=num(q.wh),z=uhrzeit(sekunden(q)),k=de(num(q.kg),2);
 return(q.a==='w'?'W ':q.a?'D ':'')+(t==='w'?`${w} Wdh.`:t==='zus'?`+${k} kg × ${w}`:t==='hilf'?`−${de(num(q.ab),2)} kg × ${w}`:t==='zeit'?z:t==='kgz'?`${k} kg, ${z}`:t==='dist'?`${de(num(q.km),2)} km`:['dz','mz','et','stf'].includes(t)?[t==='et'?num(q.et)&&anzahl('et',num(q.et)):t==='stf'?num(q.sf)&&anzahl('sf',num(q.sf)):kmVon(q)&&strecke(Math.round(kmVon(q)*1000)),sekunden(q)&&z].filter(Boolean).join(' in '):t==='kgm'?`${k} kg, ${strecke(num(q.mt))}`:`${k} kg × ${w}`)};
const anzahl=(f,v)=>`${de(v)} ${v===1?{et:'Etage',sf:'Stufe'}[f]:{et:'Etagen',sf:'Stufen'}[f]}`;
/* Muskeln einer Übung, der wichtigste zuerst */
const REGION={brust:['brm','bro'],schultern:['sv','ss'],arme:['bi','tri'],ruecken:['lat','or'],bauch:['ba'],beine:['qu','be','ge']};
function muskelnVon(e){
 if(e.m)return e.m;if(e.c&&AUSK[e.c])return[AUSK[e.c].p,...AUSK[e.c].s];const k=eintragVon(e.n);if(k)return[k.p,...k.s];const a=ausVon(e.n);if(a)return[AUSK[a].p,...AUSK[a].s];
 const w=trifft(e.n,e.g);return Object.keys(w).sort((x,y)=>w[y]-w[x]).flatMap(b=>REGION[b]);
}
/* Ausdauer: Name, Strecken in Metern. Ein Eintrag ist {m:Strecke oder 'x',x:eigene km,min,s,ok} */
const AUS={lauf:{n:'Joggen',m:[1000,5000,6000,8000,10000],std:5000},ruder:{n:'Rudermaschine',m:[500,1000,2000,5000,10000],std:2000},ski:{n:'Ski Erg',m:[500,1000,2000,5000,10000],std:1000},rad:{n:'Radfahren',m:[5000,10000,20000,40000,100000],std:20000}};
const ausVon=e=>{if(typeof e==='object')return AUS[e.c]?e.c:'';if(eintragVon(e))return'';const n=String(e).toLowerCase();return/ruder.?(erg|ger|masch)|row(ing)?.?(erg|masch)|concept ?2/.test(n)?'ruder':/^ski|ski.?erg/.test(n)?'ski':/^(\w+ )?(lauf|jogg|dauerlauf|run)/.test(n)?'lauf':/radfahr|fahrrad|^rad$|spinning/.test(n)?'rad':''};
const ausSatz=(c,m)=>({m:m||AUS[c].std,min:'',s:'',ok:false});
const strecke=m=>m<1000?`${m} m`:`${de(m/1000,2)} km`;
const sekunden=q=>Math.round(num(q.min)*60+num(q.s)),meter=q=>q.m==='x'?Math.round(num(q.x)*1000):+q.m||0;
const uhrzeit=s=>{const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${x} Std.`:`${m}:${x} Min.`};
const inhalt=x=>x===TPN&&!vorlage(x).length?'Heute ist Ruhetag':vorlage(x).map(e=>e.n).join(', ')||'Übungen selbst zusammenstellen';
/* Tage seit dem letzten Training vor heute, null wenn es noch keins gibt */
const pause=()=>{const l=Object.values(real.train).map(s=>s.d).filter(d=>d<key(T)).sort().pop();return l?-diff(unkey(l)):null};
/* Laufendes Training: nach kurzer Tipppause speichern, beim Verlassen sofort */
let sesT=0,sesBusy=0;
const sendSes=async()=>{clearTimeout(sesT);sesT=0;sesBusy++;await put('app','ses',{ses:S.ses?JSON.parse(JSON.stringify(S.ses)):null});sesBusy--};
const keepSes=()=>{clearTimeout(sesT);sesT=setTimeout(sendSes,700)};
function takeSes(){
 if(sesT||sesBusy)return;const r=real.app.ses?.ses||null;if(JSON.stringify(r)===JSON.stringify(S.ses))return;
 S.ses=r?JSON.parse(JSON.stringify(r)):null;if(!$('train').hidden&&!TV.v)train();ruheAn();
}
const meals=k=>Object.entries(real.food[k]?.m||{}).filter(([,m])=>m).sort((a,b)=>a[0]<b[0]?-1:1).map(([id,m])=>({id,...m}));
const goal=()=>({p:160,k:270,f:80,...real.prof.ziel});
let eat=0;
/* Mehrere Meldungen kurz nacheinander ergeben nur ein Zeichnen, beim Laden wird etwas länger gesammelt */
let refT=0;const refresh=()=>{const malen=()=>{refT=0;draw();if(!$('cal').hidden&&!document.activeElement?.matches('#day input,#term input'))month()};if(H.state==='ok'&&!draw.ok){clearTimeout(refT);draw.ok=true;malen()}else if(!refT)refT=setTimeout(malen,H.state==='load'?150:16)};
/* Nach Mitternacht auf den neuen Tag springen */
const newDay=()=>{if(key(day0())===key(T))return;const sel0=diff(sel)===0;T=day0();G.spaeter.delete('heute');if(sel0)sel=T;refresh()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(sesT)sendSes()}else newDay()});
setInterval(newDay,60000);
/* Farben: farben.js meldet Änderungen, das Konto liefert sie auf andere Geräte */
document.addEventListener('farben-neu',e=>put('prof',null,{farben:e.detail}));
let farbStand;
const syncFarben=()=>{const f=real.prof.farben;if(typeof f==='string'){if(f!==farbStand){farbStand=f;document.dispatchEvent(new CustomEvent('farben-laden',{detail:f}))}}
 else if(H.state==='ok'&&farbStand===undefined){farbStand=null;try{const l=localStorage.getItem('farben');if(l)put('prof',null,{farben:l})}catch{}}};

/* Auswahl im Kalender: fertige Pläne, eigene Pläne, Ausdauer und was schon einmal dran war */
let planAuf='';
function planWahl(o,cur){
 const eig=plaene().map(p=>p.n),zeileP=(x,i,t)=>`<button class="plz" id="${i}" data-pl="${esc(x)}" ${o>=0?`aria-pressed="${cur===x}"`:''}><b>${esc(x)}</b><small>${esc(t)}</small></button>`;
 const F=Object.keys(FERTIG).filter(x=>!eig.includes(x)),aus=Object.values(AUS).map(a=>a.n),rest=alle().filter(x=>x!==TPN&&!eig.includes(x)&&!F.includes(x)&&!aus.includes(x)),chipP=(x,i)=>`<button id="${i}" data-pl="${esc(x)}" ${o>=0?`aria-pressed="${cur===x}"`:''}>${esc(x)}</button>`;
 return `<div class="plwahl" id="plwahl"><h3>Fertige Pläne</h3>${F.map((x,i)=>zeileP(x,'plf'+i,inhalt(x))).join('')}
 <h3>Meine Pläne</h3>${o>=0?zeileP(TPN,'plt','Wird am Trainingstag neu zusammengestellt, je nachdem welche Muskeln erholt sind'):''}${eig.map((x,i)=>zeileP(x,'ple'+i,inhalt(x))).join('')||(o<0?'<p class="soft">Noch keine eigenen Pläne.</p>':'')}
 <h3>Ausdauer</h3><div class="chips">${aus.map((x,i)=>chipP(x,'pla'+i)).join('')}</div>
 ${rest.length?`<h3>Schon einmal eingetragen</h3><div class="chips">${rest.map((x,i)=>chipP(x,'plr'+i)).join('')}</div>`:''}
 <form id="ownform" class="own"><label>Anderer Name<input id="own" maxlength="40" autocomplete="off" placeholder="z. B. Fußball"></label><button class="ghost edit">Eintragen</button></form></div>`;
}
/* Tageskarte im Kalender */
function dayCard(){
 const k=key(sel),o=diff(sel),ss=sessions(k),p=planOf(sel),w=weekly(sel),wd=fmt(sel,{weekday:'long'}),cur=o>=0?p?.name||'':null;
 const f=document.activeElement?.id,title=ss.length?ss.map(s=>s.name).join(' und '):p?p.name:'Ruhetag';
 $('day').innerHTML=`<small>${fmt(sel,{weekday:'long',day:'numeric',month:'long'})}</small><h2>${esc(title)}</h2>
 <p id="pstand">${ss.length?'Trainiert':p?(o<0?'War geplant, aber kein Training eingetragen.':'Geplant'+uhr(p)):'Kein Training geplant.'}</p>
 ${ss.length?`<ul class="rows">${ss.map(s=>`<li><div class="g"><b>${esc(s.name)}</b><small>${esc((s.ex||[]).map(e=>{const d=e.sets.filter(q=>q.ok);return d.length?`${nameVon(e)}: ${d.map(q=>satzText(e,q)).join(', ')}`:''}).filter(Boolean).join('; ')||'Ohne Einzelheiten')}${s.min?`, ${de(s.min)} Min.`:''}</small></div><button class="ghost edit" id="sd-${esc(s.id)}" data-sesdel="${esc(s.id)}">Löschen</button></li>`).join('')}</ul>`:''}
 ${o<0&&ss.length?'':`<h3>${o<0?'Doch trainiert? Trag es nach':ss.length?'Plan für diesen Tag':'Training planen'}</h3>
 ${o>=0&&p?`<label class="time">Wann willst du trainieren?<input type="time" id="ptime" value="${esc(p.t||'')}"></label>`:''}
 <button class="${p&&o>=0?'ghost edit wide':'cta plauf'}" id="plauf" aria-expanded="${planAuf===k}">${planAuf===k?'Auswahl schließen':p&&o>=0?'Anderes Training wählen':'Training auswählen'}</button>
 ${planAuf===k?planWahl(o,cur):''}
 ${o>=0&&p?'<button class="ghost edit wide" id="plruhe" data-pl="">Training streichen</button>':''}
 ${o>=0&&w?`<p class="soft">Jeden ${wd}: ${esc(w.name)}${esc(uhr(w))}</p><button class="ghost edit wide" id="wend">Wiederholung beenden</button>`:''}
 ${o>=0&&p&&!(w&&w.name===p.name&&(w.t||'')===(p.t||''))?`<button class="ghost edit wide" id="wset">Jeden ${wd} wiederholen</button>`:''}`}`+essenTag(k);
 if(f&&$('day').querySelector('#'+CSS.escape(f)))$(f).focus({preventScroll:true});
}
function choose(name){
 const k=key(sel);
 if(diff(sel)<0){put('train',neuId(),{d:k,name,ex:[]});toast('Training nachgetragen')}
 else{put('plan',k,{d:k,name,t:name?planOf(sel)?.t||'':''});toast(name?'Training geplant':'Training gestrichen')}
}
let sicher=null;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('pl' in d){planAuf='';choose(d.pl);dayCard();$('day').scrollIntoView({block:'nearest'})}
 else if(b.id==='plauf'){const k=key(sel);planAuf=planAuf===k?'':k;dayCard()}
 else if(b.id==='wset'){const p=planOf(sel),alt=real.prof.woche?.[sel.getDay()];put('prof',null,{woche:{[sel.getDay()]:{name:p.name,t:p.t||'',ab:alt?key(T):key(sel)}}});if(real.plan[key(sel)])put('plan',key(sel),null);toast(`Ab jetzt jeden ${fmt(sel,{weekday:'long'})}`)}
 else if(b.id==='wend'){const p=planOf(sel);if(p&&!real.plan[key(sel)])put('plan',key(sel),{d:key(sel),name:p.name,t:p.t||''});put('prof',null,{woche:{[sel.getDay()]:null}});toast('Wiederholung beendet')}
 else if(d.sesdel){if(sicher===d.sesdel){sicher=null;const z=rueck('train',d.sesdel);put('train',d.sesdel,null);toast('Training gelöscht',z)}else{sicher=d.sesdel;b.textContent='Wirklich löschen?'}}
 else if(b.id==='planen')openCal(0);
 else if(b.id==='eprev'||b.id==='enext')setTag(eat+(b.id==='enext'?1:-1))
 if(!d.sesdel)sicher=null;
});
document.addEventListener('change',e=>{if(e.target.id==='ptime'){const p=planOf(sel),t=e.target.value;if(p){if(!sessions(key(sel)).length)$('pstand').textContent='Geplant'+uhr({t});put('plan',key(sel),{d:key(sel),name:p.name,t})}}});
document.addEventListener('submit',e=>{if(e.target.id==='ownform'){const v=$('own').value.trim().replace(/\s+/g,' ');if(v){$('own').value='';$('own').blur();planAuf='';choose(v);dayCard()}}});
/* ---------- Ende Trainings, Plan und Speichern ---------- */
/* ---------- Challenges und Freunde ---------- */
/* Eigener Stand, privat: ch/<id> {def bei eigenen,raus,tage:{Tag:Menge}}, Liegestütze des Monats weiter in app/push.
   Gemeinsam: challenges/<id> mit den Regeln, mitglieder/<Person> mit dem Stand. Nach außen geht nur, was oeffentlich() und geheim() zusammenstellen, siehe Freunde verwalten. */
const G={state:'load',defs:{},ueb:{},leute:{},frisch:false,link:'',besitzer:false,pflege:new Set,neu:new Set,demo:false,fehler:false,spaeter:new Set};
const ARTEN=['plus','summe','training'],TYP=[['gleich','Jeden Tag gleich viel'],['mehr','Jeden Tag mehr'],['summe','Gesamtziel']],KAT=[['a','Alle'],['w','Woche'],['m','Monat'],['j','Jahr']];
/* Übung: Name, Einheit, Start am Tag, Steigerung, Gesamtziel im Monat, Einzahl */
const UEB=[['Liegestütze','',10,1,1000,'Liegestütz'],['Klimmzüge','',5,1,150,'Klimmzug'],['Kniebeugen','',20,1,2000,'Kniebeuge'],['Sit-ups','',20,1,2000,'Sit-up'],['Plank','Sekunden',30,5,3600],['Laufen','km',2,.5,50],['Radfahren','km',5,1,200],['Schritte','',8000,100,250000,'Schritt'],['Gym-Training','',1,0,12]],GYM=UEB.length-1;
const ALLE=[[1,'Jeden Tag'],[7,'Jede Woche'],[30,'Alle 30 Tage']];
const SICHT='Deine Freunde sehen deinen Spitznamen, dein Profilbild, dein Gym, deine Challenges mit ihnen und an welchen Tagen du trainiert hast. Trainingspläne sehen sie nur, wenn du sie teilst. Gesundheitswerte, Essen und Termine sehen sie nicht.';
/* Was Freunde sehen: Auswahl, Titel, Erklärung. Steht im Fenster beim ersten Öffnen und in den Einstellungen */
const TEILEN=[['alles','Training und Bestwerte','Spitzname, Profilbild, Challenges mit ihnen, Siege, Trainingstage und dein Gym, dazu Abzeichen und Bestwerte: Zeiten, Gewichte und das Gewicht im Verhältnis zu deinem Körpergewicht. Daraus kann man dein Körpergewicht ausrechnen.'],['ohne','Nur Training','Spitzname, Profilbild, Challenges mit ihnen, Siege, Trainingstage und dein Gym. Bei den Bestwerten steht bei dir ein Strich.'],['nichts','Nichts','Freunde finden dich nicht und können dich nicht herausfordern. Auch geteilte Trainingspläne sehen sie nicht.']];
/* Leer, solange noch nichts gewählt ist */
const teilStand=()=>real.prof.teilen===undefined?'':!real.prof.teilen?'nichts':real.prof.werte===true?'alles':'ohne';
const teilWahl=ist=>`<div class="sicht" role="group" aria-label="Was Freunde sehen">${TEILEN.map(([k,t,x])=>`<button type="button" id="tw-${k}" data-teilen="${k}" aria-pressed="${ist===k}"><b>${t}</b><small>${x}</small></button>`).join('')}</div>`;
async function teilenSetzen(w){
 if(w==='nichts'&&real.prof.teilen){await nichtTeilen();return}
 if(await put('prof',null,{teilen:w!=='nichts',werte:w==='alles'}))toast(w==='nichts'?'Freunde sehen nichts von dir':w==='alles'?'Freunde sehen dein Training und deine Bestwerte':'Freunde sehen dein Training, aber keine Bestwerte');
}
const TAGF=/^\d{4}-\d\d-\d\d$/,zw=(a,b)=>Math.round((unkey(b)-unkey(a))/864e5),kurzD=k=>fmt(unkey(k),{day:'numeric',month:'long'});
const ende=(y,m)=>key(new Date(y,m+1,0));
/* Diese beiden laufen immer: Liegestütze im Monat und Trainings im Jahr */
const lmC=(y,m)=>({id:`lm-${key(new Date(y,m,1)).slice(0,7)}`,n:'Liegestütze',e:'',art:'plus',start:1,plus:1,alle:1,von:key(new Date(y,m,1)),bis:ende(y,m),fest:true});
const tjC=y=>({id:'tj-'+y,n:'Trainings',e:'',art:'training',ziel:250,von:y+'-01-01',bis:y+'-12-31',fest:true});
/* Regeln von anderen prüfen, bevor sie benutzt werden */
function defOk(id,x){
 const z=(v,a,b)=>isNum(v)&&v>=a&&v<=b;
 if(!x||typeof x.n!=='string'||!x.n.trim()||!TAGF.test(x.von)||!TAGF.test(x.bis)||x.bis<x.von||zw(x.von,x.bis)>800||!ARTEN.includes(x.art))return null;
 if(x.art==='plus'?!(z(x.start,.1,1e6)&&z(x.plus,0,1e5)&&z(x.alle,1,400)):!z(x.ziel,.1,1e9))return null;
 return{id,n:x.n.slice(0,40),e:typeof x.e==='string'?x.e.slice(0,20):'',art:x.art,start:x.start,plus:x.plus,alle:x.alle,ziel:x.ziel,von:x.von,bis:x.bis,...(/^[wmj]$/.test(x.t)?{t:x.t}:{}),uid:typeof x.uid==='string'?x.uid:'',an:Array.isArray(x.an)?x.an.filter(i=>typeof i==='string').slice(0,60):[],...(teOk(x.te)?{te:teOk(x.te)}:{})};
}
const chVon=()=>{const y=T.getFullYear(),m=T.getMonth(),o=[lmC(y,m),tjC(y)],mon=new Set(Object.entries(real.app.push?.tage||{}).filter(([k,v])=>v===true&&k<key(new Date(y,m,1))).map(([k])=>k.slice(0,7)));
 for(const x of [...mon].sort().reverse().slice(0,12))o.push(lmC(+x.slice(0,4),+x.slice(5)-1));
 if(Object.values(real.train).some(s=>s.d.startsWith(y-1+'-')))o.push(tjC(y-1));
 for(const c of Object.values(G.defs))if(c.uid===H.uid||c.an.includes(H.uid)||real.ch[c.id])o.push(c);
 for(const [id,x] of Object.entries(real.ch))if(x.def&&!G.defs[id]){const c=defOk(id,x.def);if(c)o.push({...c,solo:true})}
 if(G.demo)o.push(PROBET());return o};
const chMit=id=>chVon().find(c=>c.id===id);
const PROBET=()=>{const y=T.getFullYear(),m=T.getMonth(),t={};for(let i=0;i<T.getDate();i++)if(i%6!==4)t[key(new Date(y,m,i+1))]=1;return{id:'probe-team',n:'Kniebeugen',e:'',art:'plus',start:20,plus:1,alle:1,von:key(new Date(y,m,1)),bis:ende(y,m),t:'m',uid:'b0',an:[],te:{r:[H.uid||'ich','b1'],b:['b0','b2']},probe:t}};
const dabei=c=>!!c.probe||!real.ch[c.id]?.raus&&!!(c.fest||real.ch[c.id]);
/* t: beim Anlegen gewählte Dauer. Ältere Challenges haben sie nicht, dann zählt die Länge */
const kat=c=>{if(c.t)return c.t;const t=zw(c.von,c.bis)+1;return t<=7?'w':t<=31?'m':'j'};
/* Herausforderungen, die noch auf eine Antwort warten */
const offene=()=>Object.values(G.defs).filter(c=>c.an.includes(H.uid)&&istFreund(c.uid)&&!real.ch[c.id]&&c.bis>=heuteK());
const heuteK=()=>key(T),laeuft=c=>c.von<=heuteK()&&c.bis>=heuteK(),vorbei=c=>c.bis<heuteK();
/* Bis zwei Tage nach dem Ende darf man noch nachtragen */
const zu=c=>zw(c.bis,heuteK())>2;
const zielAm=(c,k)=>c.start+c.plus*Math.floor(zw(c.von,k)/c.alle);
const einz=(c,x)=>x===1&&UEB.find(u=>u[0]===c.n)?.[5]||c.n;
const menge=(c,x)=>c.art==='training'?`${de(x)} ${x===1?'Training':'Trainings'}`:c.e?`${de(x,1)} ${c.e} ${c.n}`:`${de(x,1)} ${einz(c,x)}`;
const kurz=(c,x)=>c.art==='training'?menge(c,x):c.e?`${de(x,1)} ${c.e}`:`${de(x,1)} ${einz(c,x)}`;
function wannText(c){const a=unkey(c.von);if(c.von.endsWith('-01')){if(c.von.endsWith('-01-01')&&c.bis===c.von.slice(0,4)+'-12-31')return'im Jahr '+c.von.slice(0,4);if(c.bis===ende(a.getFullYear(),a.getMonth()))return'im '+fmt(a,{month:'long'})}if(a.getDay()===1&&zw(c.von,c.bis)===6)return`vom ${kurzD(c.von)} bis ${kurzD(c.bis)}`;return'bis '+kurzD(c.bis)}
const titel=c=>`${c.art==='plus'?c.n:menge(c,c.ziel)} ${wannText(c)}`;
const regel=c=>c.art==='plus'?(c.plus?`Start mit ${kurz(c,c.start)}, ${c.alle===1?'jeden Tag':c.alle===7?'jede Woche':`alle ${c.alle} Tage`} ${de(c.plus,1)} mehr`:`Jeden Tag ${kurz(c,c.start)}`):c.art==='summe'?`Zusammen ${kurz(c,c.ziel)}, wann du willst`:'Zählt von allein, wenn du ein Training beendest';
const trTage=()=>[...new Set(Object.values(real.train).map(s=>s.d))].filter(d=>d>=key(add(T,-400))&&d<=heuteK()).sort();
const meinTage=c=>{if(c.probe)return c.probe;const o={},q=c.id.startsWith('lm-')&&c.fest?real.app.push?.tage:real.ch[c.id]?.tage;for(const [k,v] of Object.entries(q||{}))if(v&&k>=c.von&&k<=c.bis)o[k]=v===true?1:v;return o};
/* Stand einer Person. Bei "Jeden Tag" zählt das Tagesziel, nicht die gemeldete Zahl */
function stand(c,tage,tr){
 const bis=c.bis<heuteK()?c.bis:heuteK(),ok=k=>TAGF.test(k)&&k>=c.von&&k<=bis,d=new Map;
 if(c.art==='training'){for(const k of tr||[])if(ok(k))d.set(k,1)}
 else for(const [k,v] of Object.entries(tage||{}))if(ok(k)&&isNum(v)&&v>0)d.set(k,c.art==='plus'?zielAm(c,k):Math.min(v,1e7));
 let sum=0,serie=0;for(const v of d.values())sum+=v;
 for(let x=unkey(bis),e=d.has(bis)?0:1;d.has(key(add(x,-e)));e++)serie++;
 return{sum:Math.round(sum*10)/10,tage:d.size,serie,heute:d.has(heuteK()),d};
}
/* Übungen, bei denen nur die Anzahl zählt, auch wenn jemand Zusatzgewicht einträgt */
const nurAnzahl=n=>eintragVon(n)?eintragVon(n).t==='w':!/\((unterstützt|gewichtet)\)$/i.test(n)&&/liegest|push.?up|klimmz|pull.?up|chin.?up|(^|\W)dips?(\W|$)|sit.?up|crunch|burpee|muscle.?up|(bein|knie)heben/i.test(n)&&!/masch|kabel|gerät/i.test(n);
/* Bestwerte: b = Kraft je Übung {n, a1 = schwerster Satz mit genau 1 Wiederholung, ohne so einen Satz das höchste Gewicht überhaupt und n1 = dessen Wiederholungen, a10 = schwerster Satz mit genau 10 Wiederholungen, r1/r10 = dasselbe geteilt durch das Körpergewicht an dem Tag, w = meiste Wiederholungen, wenn die Anzahl zählt oder ohne Gewicht}, c = Ausdauer {Übung:{Meter:Sekunden}}. z = längste Zeit in Sekunden bei Übungen auf Zeit}. Es zählt nur, was abgehakt ist, ohne Aufwärmsätze */
let mwAlt=[],mwE;
function meineWerte(){
 const neu=[real.train,real.days,heuteK(),G.ueb];if(mwAlt.length&&neu.every((x,i)=>x===mwAlt[i]))return mwE;
 const b={},c={};
 for(const s of Object.values(real.train)){if(s.d>heuteK())continue;const g=gewAm(s.d);
  for(const e of s.ex||[]){
   if(AUS[e.c]){for(const q of e.sets){const m=meter(q),x=sekunden(q);if(q.ok&&AUS[e.c].m.includes(m)&&x>=10&&x<=2e5){const o=c[e.c]??={};o[m]=Math.min(o[m]||1/0,x)}}continue}
   const t=typVon(e),basis=eintragVon(e.n)?.n||e.n.trim(),da=new Set;if(['dist','dz','mz','kgm','et','stf'].includes(t)||eintragVon(e.n)?.gr==='Cardio'||!eintragVon(e.n)&&ausVon(e.n))continue;
   for(const q of e.sets){if(!zaehlt(q))continue;const wh=Math.min(1000,num(q.wh)),z=sekunden(q);
    /* Mit Hilfe oder Zusatzgewicht ist es im Vergleich eine eigene Übung */
    const n=(t==='hilf'&&num(q.ab)&&!/unterstützt|band/i.test(basis)?basis+' (Unterstützt)':t==='zus'&&num(q.kg)&&!/gewicht/i.test(basis)?basis+' (Gewichtet)':basis).slice(0,60),neuO=()=>{const o=b[uebKey(n)]??={n,mal:0};if(!da.has(o)){da.add(o);o.mal++}return o};
    if(t==='zeit'||t==='kgz'){if(z&&z<=2e5){const o=neuO();o.z=Math.max(o.z||0,z)}continue}
    if(!wh)continue;const kg=bewegt(e,q,g);
    if(!kg&&(t==='hilf'||t==='zus'))continue;const o=neuO();
    if(!kg||nurAnzahl(n)){o.w=Math.max(o.w||0,wh);continue}
    const rel=k=>{if(g)o[k]=Math.max(o[k]||0,Math.round(kg/g*100)/100)};
    if(wh===1){if(!o.a1||o.n1){delete o.n1;delete o.r1;o.a1=0}o.a1=Math.max(o.a1,kg);rel('r1')}
    else if(!o.a1||o.n1){if(kg>(o.a1||0)||kg===o.a1&&wh<o.n1){o.a1=kg;o.n1=wh}rel('r1')}
    if(wh===10){o.a10=Math.max(o.a10||0,kg);rel('r10')}}}}
 mwAlt=neu;return mwE={b:Object.values(b).sort((x,y)=>y.mal-x.mal||x.n.localeCompare(y.n,'de')).slice(0,60).map(({mal,...x})=>x),c};
}
const teilWerte=()=>real.prof.werte===true?meineWerte():{};
/* Werte von anderen prüfen */
const werteOk=v=>{const z=(x,m)=>isNum(x)&&x>0&&x<=m,o={b:[],c:{}};
 if(Array.isArray(v.b))for(const x of v.b.slice(0,60))if(x&&typeof x.n==='string'&&x.n.trim()){const y={n:x.n.slice(0,60)};for(const [k,m] of [['a1',1000],['a10',1000],['r1',50],['r10',50],['w',1000],['n1',1000],['z',2e5]])if(z(x[k],m))y[k]=x[k];o.b.push(y)}
 for(const k in AUS)for(const m of AUS[k].m){const s=v.c?.[k]?.[m];if(z(s,2e5))(o.c[k]??={})[m]=Math.round(s)}
 return o};
const ich=()=>({id:'ich',ich:true,n:'Du',look:real.prof.look,fem:real.prof.sex==='w',...meineWerte()});
/* Freunde, deren Werte ich lesen kann. In einer Challenge zählen alle, die mitmachen, auch wenn sie nicht meine Freunde sind */
const andere=()=>G.demo?Object.values(beispiel()):freunde().filter(p=>p.auf===true);
const mitmacher=c=>G.demo?andere():c.fest?andere():Object.values(G.leute).filter(p=>p.id!==H.uid&&(c.uid===p.id||c.an.includes(p.id)));
function rang(c){
 const l=dabei(c)?[{...ich(),s:stand(c,meinTage(c),trTage())}]:[];
 if(!c.solo||G.demo)for(const p of mitmacher(c))if(p.ch[c.id])l.push({...p,s:stand(c,p.ch[c.id],c.fest||G.demo?p.tr:Object.keys(p.ch[c.id]))});
 l.sort((a,b)=>b.s.sum-a.s.sum||(b.ich?1:0)-(a.ich?1:0));for(const p of l)p.platz=1+l.filter(q=>q.s.sum>p.s.sum).length;return l;
}
const lookOk=l=>Object.fromEntries(Object.entries(l||{}).filter(([k,v])=>Object.hasOwn(EHREN,k)&&Number.isInteger(v)&&v>=0&&v<=EHREN[k]||Object.hasOwn(LOOK,k)&&Number.isInteger(v)&&v>=0&&v<LOOK[k][1].length));
const kopf=p=>`<svg class="kopf" viewBox="42 28 116 116" aria-hidden="true">${figure({...shape(null,null,null,null,p.fem?1:0),fem:p.fem?1:0},lookOk(p.look)).replace(/ data-part="\w+"/g,'')}</svg>`;
const zeile=(p,mx,text)=>`<li data-fr="${esc(p.id)}" class="${p.ich?'me':''}${p.wert===null?' aus':''}"><span class="num">${p.platz}</span><button type="button" class="kb" data-fr="${esc(p.id)}" aria-label="${p.ich?'Deine Erfolge':esc(p.n)+' ansehen'}">${kopf(p)}</button><div class="g"><b>${esc(p.n)}</b><small>${text}</small>${p.wert===null?'':`<div class="bar"><i style="width:${Math.min(100,p.wert/mx*100)}%"></i></div>`}</div></li>`;
const liste=(c,l,lang)=>{const mx=Math.max(1,...l.map(p=>p.s.sum));return `<ul class="rows rank">${l.map(p=>zeile({...p,wert:p.s.sum},mx,esc(kurz(c,p.s.sum))+(c.art==='plus'&&laeuft(c)?p.s.heute?', heute erledigt':', heute noch offen':'')+(lang&&c.art==='plus'?`<br>${p.s.tage} ${p.s.tage===1?'Tag':'Tage'} geschafft, ${p.s.serie} am Stück`:''))).join('')}</ul>`};

/* Eigenes Profilbild oben rechts. Das letzte Aussehen liegt im Browser, damit es beim Öffnen sofort stimmt */
let bildAlt='';
function profilbild(){
 /* Schritte von heute aus Apple Health. Ohne Wert für heute steht dort nichts */
 const t=real.days[key(day0())],n=t?.st??t?.ext?.apple?.st,z=$('schritte');z.hidden=!(isNum(n)&&n>0);if(!z.hidden)z.innerHTML=GBWEB.schritte(`<b>${de(Math.round(n))}</b>${Math.round(n)===1?'Schritt':'Schritte'}`);
 let p={look:real.prof.look,fem:real.prof.sex==='w'};
 if(H.state==='ok')try{localStorage.setItem('profilbild',JSON.stringify(p))}catch{}
 else try{p=JSON.parse(localStorage.getItem('profilbild'))||p}catch{}
 const h=kopf(p);if(h!==bildAlt){$('gear').innerHTML=bildAlt=h;const g=$('sheet').querySelector('.profil .kopf');if(g)g.outerHTML=h}
}
/* Stand für Freunde: wird nur geschrieben, wenn er sich geändert hat */
const sortiert=x=>x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sortiert(x[k])])):x;
/* Geteilte Pläne: Übungen, Sätze und Wiederholungen, nie die Gewichte */
const PLANFELD=['wh','min','s','km','mt','et','sf','m','x'],planNackt=e=>({n:String(e.n).slice(0,60),...(e.ss?{ss:true}:{}),...(e.c?{c:e.c}:{t:typVon(e)}),...(e.m?{m:e.m}:{}),...(e.g?{g:e.g}:{}),sets:e.sets.slice(0,20).map(q=>({...(q.a?{a:q.a}:{}),...Object.fromEntries(PLANFELD.filter(f=>q[f]!==undefined&&q[f]!==''&&!(e.c&&(f==='min'||f==='s'))).map(f=>[f,q[f]]))}))});
const geteiltePlaene=()=>plaene().filter(p=>p.frei===true).slice(0,15).map(p=>({id:p.id,n:p.n,pa:{an:!!p.pa?.an,s:+p.pa?.s||90},ex:(p.ex||[]).slice(0,30).map(planNackt)}));
/* Pläne von anderen prüfen, bevor sie angezeigt oder übernommen werden */
const plOk=l=>Array.isArray(l)?l.slice(0,15).filter(p=>p&&typeof p.n==='string'&&p.n.trim()&&Array.isArray(p.ex)).map(p=>({id:String(p.id).slice(0,40),n:p.n.trim().slice(0,40),pa:{an:p.pa?.an===true,s:Number.isInteger(p.pa?.s)&&p.pa.s>=5&&p.pa.s<=900?p.pa.s:90},ex:p.ex.slice(0,30).filter(e=>e&&typeof e.n==='string'&&e.n.trim()&&Array.isArray(e.sets)&&(e.c===undefined?UTYP[e.t]:Object.hasOwn(AUS,e.c))).map((e,_,gut)=>{
 const c=e.c!==undefined,z=v=>(typeof v==='number'||typeof v==='string')&&/^\d{1,6}([.,]\d{1,2})?$/.test(v),sets=e.sets.slice(0,20).filter(q=>q&&typeof q==='object').map(q=>c?{m:q.m==='x'?'x':AUS[e.c].m.includes(+q.m)?+q.m:AUS[e.c].std,...(q.m==='x'&&z(q.x)?{x:q.x}:{}),min:'',s:'',ok:false}:{...leer(e.t),...Object.fromEntries(UTYP[e.t][1].filter(f=>PLANFELD.includes(f)&&z(q[f])).map(f=>[f,String(q[f])])),...(['w','D','d'].includes(q.a)?{a:q.a}:{})});
 return{n:e.n.trim().slice(0,60),...(e.ss===true&&gut.includes(p.ex[p.ex.indexOf(e)-1])?{ss:true}:{}),...(c?{c:e.c}:{t:e.t}),...(Array.isArray(e.m)&&e.m.every(m=>typeof m==='string'&&Object.hasOwn(MUS,m))&&e.m.length?{m:e.m.slice(0,9)}:{}),...(typeof e.g==='string'&&Object.hasOwn(BEREICH,e.g)?{g:e.g}:{}),sets:sets.length?sets:[c?ausSatz(e.c):leer(e.t)]}})})).filter(p=>p.ex.length):[];
/* Für alle in der App lesbar: Name, Aussehen, wen ich als Freund eingetragen habe und mein Stand in gemeinsamen Challenges */
const chStaende=fest=>Object.fromEntries(chVon().filter(c=>!c.solo&&!c.probe&&!!c.fest===fest&&dabei(c)&&c.bis>=key(add(T,-400))).map(c=>[c.id,c.art==='training'&&!fest?Object.fromEntries(trTage().filter(d=>d>=c.von&&d<=c.bis).map(d=>[d,1])):meinTage(c)]));
const oeffentlich=()=>{const k=real.app.schluessel;return{n:ruf().slice(0,40)||'Ohne Namen',look:lookOeff(),fem:real.prof.sex==='w',ch:chStaende(false),nein:Object.values(G.defs).filter(c=>c.an.includes(H.uid)&&real.ch[c.id]?.raus).map(c=>c.id).sort(),fr:Object.keys(real.app.freunde?.l||{}).filter(ichWill).sort(),...(k?{pub:{x:k.x,y:k.y}}:{})}};
/* Nur für Freunde lesbar */
const geheim=()=>({ch:chStaende(true),tr:trTage(),gym:gymOeff(),...(trainiertHeute()?{da:heuteK()}:{}),...ehreOeff(),...(frei=>frei.length?{pl:frei}:{})(geteiltePlaene()),...teilWerte()});
const empfaenger=()=>[[H.uid,pubOk(real.app.schluessel)],...freunde().map(p=>[p.id,pubOk(p.pub)])].filter(x=>x[1]);
const frGleich=(o,g,s)=>JSON.stringify(sortiert({o,g,s}));
let abT=0,abBusy=false,abLetzt='';
function abgleich(){
 if(H.state!=='ok'||G.state!=='ok'||!G.frisch||!real.prof.teilen||abBusy||KR&&!real.app.schluessel)return;
 const ich=G.leute[H.uid];if(ich?.auf===false)return;
 const sollJ=()=>frGleich(oeffentlich(),KR?geheim():null,KR?empfaenger().map(([i,p])=>i+p.x.slice(0,12)).sort():[]),{d,s,...o}=G.roh||{},soll=sollJ();
 if(soll===frGleich(o,ich?.geheim||null,Object.entries(s||{}).map(([i,x])=>i+x?.p).sort())||soll===abLetzt)return;
 clearTimeout(abT);abT=setTimeout(async()=>{
  if(!real.prof.teilen||abBusy)return;abBusy=true;abLetzt=sollJ();
  try{await H.db.doc('mitglieder/'+H.uid).set({...oeffentlich(),...(KR?await packen(geheim(),empfaenger()):{})});G.fehler=false}catch{G.fehler=true}
  abBusy=false;draw()},800);
}
async function nichtTeilen(){clearTimeout(abT);if(!await put('prof',null,{teilen:false,werte:false}))return;try{while(abBusy)await new Promise(r=>setTimeout(r,100));await H.db.doc('mitglieder/'+H.uid).delete();abLetzt='';toast('Deine Freunde sehen dich nicht mehr')}catch{toast('Das hat nicht geklappt, versuch es bitte noch einmal')}draw()}
function verbindeFreunde(db){
 const da=(w,s)=>{if(!s.metadata.fromCache)G.neu.add(w);if(G.neu.size===2)G.state='ok';refresh()},aus=()=>{G.state='off';draw()};
 db.collection('challenges').limit(500).onSnapshot(s=>{G.defs={};for(const x of s.docs){const c=defOk(x.id,x.data());if(c)G.defs[x.id]=c}da('c',s)},aus);
 db.collection('uebungen').limit(500).onSnapshot(s=>{const o={};for(const x of s.docs){const k=uebOk(x.id,x.data());if(k)o[x.id]=k}G.ueb=o;refresh();if(TV.v==='wahl'&&!$('train').hidden)trefferUeb()},()=>{});
 db.collection('mitglieder').limit(500).onSnapshot(s=>{G.leute={};G.roh=null;for(const x of s.docs){const v=x.data();if(x.id===H.uid)G.roh=v;
  const p=G.leute[x.id]={id:x.id,n:typeof v.n==='string'&&v.n.trim()?v.n.slice(0,40):'Ohne Namen',look:v.look,fem:v.fem===true,ch:chOk(v.ch),nein:Array.isArray(v.nein)?v.nein:[],fr:Array.isArray(v.fr)?v.fr.filter(i=>typeof i==='string'):[],pub:v.pub,roh:v,tr:[],pl:[],...werteOk({}),...ehreOk({})};auspacken(p)}G.frisch=!s.metadata.fromCache;da('m',s)},aus);
}
/* Drei erfundene Freunde zum Ausprobieren, werden nie gespeichert */
function beispiel(){
 const o={};[['Jonas',1,{hair:5,color:2,beard:3,sieg:3},false],['Mira',4,{hair:8,color:3,eye:2,sieg:1,brust:62},true],['Cem',3,{hair:2,color:0,beard:1,skin:6,sieg:2,brust:13,gurt:33},false]].forEach(([n,luecke,look,fem],i)=>{
  const ch={},tr=[];for(let k=0;k<400;k+=2+i)tr.push(key(add(T,-k-i)));
  for(const c of chVon()){const t=ch[c.id]={};for(let d=unkey(c.von),z=0;key(d)<=c.bis&&d<=T;d=add(d,1),z++)if(luecke===1||z%luecke)t[key(d)]=c.art==='summe'?Math.round(c.ziel/(zw(c.von,c.bis)+1)*(1.1-.2*i)*10)/10:1}
  const f=[1.12,.7,.92][i],kg=x=>Math.round(x*f/2.5)*2.5,bw=[84,61,78][i],b=new Map([...Object.values(PLAN).flat().map(([n,,g])=>({n,a1:g*1.3,a10:g})),{n:'Liegestütz',w:30},{n:'Klimmzug',w:9},{n:'Trizeps-Dips',w:12},{n:'Sit-up',w:35},...meineWerte().b].map(x=>[uebKey(x.n),x.a1||x.a10?{n:x.n,a1:kg(x.a1||x.a10*1.3),...(i===2?{n1:3}:{}),a10:kg(x.a10||x.a1*.75)}:{n:x.n,w:Math.max(1,(x.w||8)+2-2*i)}])),c={};
  for(const x of b.values())for(const k of [1,10])if(x['a'+k])x['r'+k]=Math.round(x['a'+k]/bw*100)/100;
  for(const k in AUS){c[k]={};for(const m of AUS[k].m.slice(0,5-i))c[k][m]=Math.round(m*{lauf:.31,ruder:.23,ski:.25,rad:.125}[k]*[1,1.07,1.13][i]*Math.pow(m/5000,.06))}
  o['b'+i]={id:'b'+i,n,look,fem,siege:[{w:4,m:3,j:1},{w:2,m:0,j:0},{w:1,m:2,j:0}][i],abz:[{fleiss:2,k5:3},{klimm:2,bauch:1},{bank:3,heben:3,schraeg:2}][i],ch,nein:[],tr,gym:gymProbe(i),da:i===1?heuteK():'',b:[...b.values()],c}});return o;
}
/* Bereich Challenges */
const frist=c=>{const r=zw(heuteK(),c.bis);return`Tag ${zw(c.von,heuteK())+1} von ${zw(c.von,c.bis)+1}, ${r===0?'letzter Tag':r===1?'noch 1 Tag':`noch ${de(r)} Tage`}`};
const beginn=c=>{const r=zw(heuteK(),c.von);return r===1?'Startet morgen':`Startet in ${r} Tagen, am ${kurzD(c.von)}`};
const heuteTeil=(c,s)=>{
 if(c.art==='plus'){const z=zielAm(c,heuteK());return `<div class="ziel"><div><span class="num">${de(z,1)}</span><span>${esc(c.e?`${c.e} ${c.n}`:einz(c,z))} heute</span></div><button class="cta" id="tick-${c.id}" data-chtick="${c.id}" aria-pressed="${s.heute}">${s.heute?'Erledigt ✓':'Abhaken'}</button></div>`}
 return `<div class="big"><span class="num">${de(s.sum,1)}</span><span>von ${esc(kurz(c,c.ziel))}</span></div><div class="bar chbar"><i style="width:${Math.min(100,s.sum/c.ziel*100)}%"></i></div>`};
const lage=(c,l)=>{const tm=teamStand(c,l);if(tm)return teamLage(c,tm);const m=l.find(p=>p.ich),e=l[0];if(l.length<2)return c.art==='plus'?`Bisher ${kurz(c,m.s.sum)}, ${m.s.serie} ${m.s.serie===1?'Tag':'Tage'} am Stück`:'';
 const n=l.find(p=>!p.ich);return m.platz===1?`Platz 1 von ${l.length}, ${n.s.sum===m.s.sum?`gleichauf mit ${n.n}`:`${kurz(c,Math.round((m.s.sum-n.s.sum)*10)/10)} vor ${n.n}`}`:`Platz ${m.platz} von ${l.length}, ${e.n} führt mit ${kurz(c,e.s.sum)}`};
function karte(c){
 const l=rang(c),s=l.find(p=>p.ich).s,t=lage(c,l);
 return `<div class="card chk"><button class="head" id="auf-${c.id}" data-chauf="${c.id}"><span><h2>${esc(titel(c))}</h2><small>${frist(c)}</small></span><span aria-hidden="true">›</span></button>${heuteTeil(c,s)}${c.art==='summe'?`<button class="ghost edit wide" id="ein-${c.id}" data-chauf="${c.id}">Für heute eintragen</button>`:''}${t?`<div class="lage">${l.length>1?`<span class="koepfe">${l.slice(0,4).map(kopf).join('')}</span>`:''}<small>${esc(t)}</small></div>`:''}</div>`;
}
function chDraw(){
 const f=document.activeElement?.id,alleC=chVon(),A={plus:0,summe:1,training:2},im=c=>S.kat==='a'||kat(c)===S.kat,mein=alleC.filter(c=>dabei(c)&&im(c)),jetzt=mein.filter(laeuft).sort((a,b)=>A[a.art]-A[b.art]||(a.bis<b.bis?-1:1)),bald=mein.filter(c=>c.von>heuteK()).sort((a,b)=>a.von<b.von?-1:1),alt=mein.filter(vorbei).sort((a,b)=>a.bis<b.bis?1:-1),frei=alleC.filter(c=>!!real.ch[c.id]?.raus&&!vorbei(c)&&im(c)),neu=offene();
 const wer=c=>c.uid&&c.uid!==H.uid?`Von ${esc(vonWem(c))}. `:'',demoK=G.demo?`<div class="card demo"><p><b>Jonas, Mira und Cem sind Beispielfreunde.</b> Was sie geschafft haben, ist erfunden.</p><button class="ghost edit wide" data-frprobe>Beispiel-Herausforderung öffnen</button><button class="cta" data-frdemo>Beispielfreunde ausblenden</button></div>`:'';
 $('chl').innerHTML=demoK
 +`<div class="seg kat" role="group" aria-label="Zeitraum">${KAT.map(([k,t])=>`<button id="kat-${k}" data-kat="${k}" aria-pressed="${S.kat===k}">${t}</button>`).join('')}</div>`
 +(neu.length?`<div class="card"><h2>Du wurdest herausgefordert</h2><ul class="rows">${neu.map(c=>`<li><div class="g"><b>${esc(titel(c))}</b><small>${wer(c)}${esc(regel(c))}.</small></div><button class="ghost edit" id="ans-${c.id}" data-chans="${c.id}">Ansehen</button></li>`).join('')}</ul></div>`:'')
 +(jetzt.length?jetzt.map(karte).join(''):`<div class="card">${leerBild(`Gerade läuft ${ {a:'keine Challenge',w:'keine Wochen-Challenge',m:'keine Monats-Challenge',j:'keine Jahres-Challenge'}[S.kat]}`,'Mit dem Plus oben links startest du eine, allein oder mit Freunden.')}</div>`)
 +(bald.length?`<div class="card"><h2>Startet bald</h2><ul class="rows">${bald.map(c=>{const m=rang(c).filter(p=>!p.ich);return `<li><button class="g zl" id="auf-${c.id}" data-chauf="${c.id}"><b>${esc(titel(c))}</b><small>${beginn(c)}. ${m.length?'Mit '+esc(m.map(p=>p.n).join(', '))+'.':c.solo?'Nur für dich.':'Noch hat niemand angenommen.'}</small></button><span aria-hidden="true">›</span></li>`}).join('')}</ul></div>`:'')
 +erfolgKarte()
 +(frei.length?`<div class="card"><h2>Nicht dabei</h2><ul class="rows">${frei.map(c=>`<li><div class="g"><b>${esc(titel(c))}</b><small>${wer(c)}${esc(regel(c))}.</small></div><button class="ghost edit" id="mit-${c.id}" data-chmit="${c.id}">Mitmachen</button></li>`).join('')}</ul></div>`:'')
 +(alt.length?`<div class="card"><h2>Beendet</h2><ul class="rows">${alt.slice(0,20).map(c=>{const l=rang(c),m=l.find(p=>p.ich);return `<li><button class="g zl" id="auf-${c.id}" data-chauf="${c.id}"><b>${esc(titel(c))}</b><small>${esc(kurz(c,m.s.sum))}${l.length>1?c.te?(t=>{const i=t.findIndex(x=>x.ich);return i<0?'':t[i].wert>t[1-i].wert?ergebnis(c).g?', dein Team hat gewonnen!':', dein Team lag vorn':t[i].wert===t[1-i].wert?', Gleichstand':', das andere Team lag vorn'})(teamStand(c,l)):`, Platz ${m.platz} von ${l.length}${m.platz===1&&ergebnis(c).g?', gewonnen!':''}`:''}</small></button><span aria-hidden="true">›</span></li>`}).join('')}</ul></div>`:'')
 +(G.demo||andere().length?'':'<button class="ghost" data-frdemo>Mit Beispielfreunden ansehen</button>');
 freundeDraw();
 $('frteil').innerHTML=demoK+(G.demo||andere().length?'':`<div class="card">${leerBild('Zusammen macht es mehr Spaß','Sobald Freunde dabei sind, siehst du hier, wer öfter trainiert und wer mehr schafft.')}</div>`)+(!G.demo&&anfragen().length?`<div class="card"><h2>Neue Anfragen</h2><ul class="rows">${anfragen().map(p=>frZeile(p,jaNein(p))).join('')}</ul></div>`:'')+(G.fehler?'<p class="err">Dein neuester Stand ist noch nicht bei deinen Freunden angekommen.</p>':'')+(G.demo||andere().length&&real.prof.teilen?'':`<button class="ghost" id="einst" ${real.prof.teilen?'data-freunde>Freunde hinzufügen':'data-einst="sicht">Mit Freunden vergleichen'}</button>`)+(G.demo||andere().length?'':'<button class="ghost" data-frdemo>Mit Beispielfreunden ansehen</button>');
 if(f&&!$(f)?.contains(document.activeElement)&&/^(tick|auf|mit|einst|zt-|wd-|ab-|st-|kat|ans|ein)/.test(f)&&!main.inert)$(f)?.focus({preventScroll:true});
 if(H.sheet?.kind==='ch'&&!$('sheet').hidden&&H.sheet.wert===undefined&&!document.activeElement?.matches('#sheet input'))neuSheet(document.activeElement?.id);
 if(H.sheet?.kind==='einladung'&&!H.sheet.probe&&!G.defs[H.sheet.id]){H.sheet=null;setTimeout(close)}
 if(H.sheet?.kind==='erinnern'){if(offenHeute().some(c=>H.sheet.ids.includes(c.id)))neuSheet(document.activeElement?.id);else{H.sheet=null;setTimeout(close)}}
 if(H.sheet?.kind==='anfrage'&&!G.leute[H.sheet.id]){H.sheet=null;setTimeout(close)}
 frPflege();frNeu();pruefEhre();abgleich();fragen();
}
/* ---------- Freundesvergleich ---------- */
const ZEIT=[['w','Woche'],['m','Monat'],['j','Jahr']];
const abZ=z=>key(z==='w'?add(T,-((T.getDay()+6)%7)):z==='m'?new Date(T.getFullYear(),T.getMonth(),1):new Date(T.getFullYear(),0,1));
const leute=()=>[{...ich(),tr:trTage()},...andere()];
/* Sortiert nach wert, ohne Wert (null) ans Ende */
const reihe=l=>{l.sort((a,b)=>(b.wert??-1)-(a.wert??-1)||(b.ich?1:0)-(a.ich?1:0));for(const p of l)p.platz=p.wert===null?'':1+l.filter(q=>q.wert>p.wert).length;return l};
const wahlS=(name,l,ist)=>`<div class="seg" role="group" aria-label="${name}">${l.map(([id,t,v])=>`<button type="button" id="${id}" data-vgl="${id}" aria-pressed="${v===ist}">${t}</button>`).join('')}</div>`;
const tempo=(k,m,s)=>k==='rad'?`${de(m/s*3.6,1)} km/h`:k==='lauf'?(m===1000?'':`${uhrzeit(Math.round(s/m*1000))} pro km`):m===500?'':`${uhrzeit(Math.round(s/m*500))} pro 500 m`;
function freundeDraw(){
 const L=leute(),ab=abZ(S.zeit),l=reihe(L.map(p=>({...p,wert:new Set(p.tr.filter(d=>d>=ab&&d<=heuteK())).size}))),mx=Math.max(1,l[0].wert);
 $('zeit').innerHTML=ZEIT.map(([k,t])=>`<button type="button" id="zt-${k}" data-zeit="${k}" aria-pressed="${S.zeit===k}">${t}</button>`).join('');
 $('rank').innerHTML=l.map(p=>zeile(p,mx,`${de(p.wert)}-mal beim Training`)).join('');
 /* Alle Übungen: Ausdauer immer, Kraft aus den Grundübungen und allem, was jemand gemacht hat */
 const U=new Map;for(const n of [...Object.values(PLAN).flat().map(x=>x[0]),'Liegestütz','Klimmzug','Trizeps-Dips','Sit-up',...L.flatMap(p=>(p.b||[]).map(x=>x.n))])if(!ausVon(n)&&!U.has(uebKey(n)))U.set(uebKey(n),eintragVon(n)?.n||n);
 const ue=[...U].sort((a,b)=>a[1].localeCompare(b[1],'de')),mein=uebKey(L[0].b[0]?.n||''),w=AUS[S.ueb.slice(2)]||U.has(S.ueb)?S.ueb:U.has(mein)?mein:uebKey('Bankdrücken'),opt=(v,n)=>`<option value="${esc(v)}">${esc(n)}</option>`,h=`<optgroup label="Ausdauer">${Object.entries(AUS).map(([k,x])=>opt('c:'+k,x.n)).join('')}</optgroup><optgroup label="Kraft">${ue.map(([k,n])=>opt(k,n)).join('')}</optgroup>`,sel=$('uebung');
 /* Auswahlfeld nur bei Änderung neu füllen, sonst schließt sich die offene Liste */
 if(sel.alt!==h)sel.innerHTML=sel.alt=h;if(sel.value!==w)sel.value=w;
 let art='',r,text,info='';
 if(w.startsWith('c:')){const k=w.slice(2),a=AUS[k],m=a.m.includes(S.strecke[k])?S.strecke[k]:a.std;
  art=wahlS('Strecke',a.m.map(x=>['st-'+x,strecke(x),x]),m);r=reihe(L.map(p=>{const s=p.c?.[k]?.[m]||0;return{...p,s,wert:s?1/s:null}}));
  text=p=>`${uhrzeit(p.s)}${tempo(k,m,p.s)?`, ${tempo(k,m,p.s)}`:''}`;
 }else{const von=p=>(p.b||[]).find(x=>uebKey(x.n)===w)||{},alle=L.map(von),zahl=nurAnzahl(U.get(w)),ohne=zahl||!alle.some(x=>x.a1||x.a10)&&alle.some(x=>x.w),n=S.wdh===10?10:1;
  if(alle.some(x=>x.z)&&!alle.some(x=>x.a1||x.w)){r=reihe(L.map(p=>({...p,wert:von(p).z||null})));text=p=>uhrzeit(p.wert);info='Es zählt die längste Zeit in einem Satz.'}
  else if(ohne){r=reihe(L.map(p=>({...p,wert:von(p).w||null})));text=p=>`${de(p.wert)} ${p.wert===1?'Wiederholung':'Wiederholungen'}`;info=zahl?'Es zählen die meisten Wiederholungen in einem Satz.':'Diese Übung hat noch niemand mit Gewicht gemacht. Verglichen werden die meisten Wiederholungen in einem Satz.'}
  else{art=wahlS('Wiederholungen',[['wd-1','1 Wiederholung',1],['wd-10','10 Wiederholungen',10]],n)+wahlS('Gewicht',[['ab-abs','Absolut',false],['ab-rel','Relativ',true]],!!S.rel);
   r=reihe(L.map(p=>({...p,wert:von(p)[(S.rel?'r':'a')+n]||null})));text=p=>S.rel?`${de(p.wert,2)}-faches Körpergewicht`:`${de(p.wert,2)} kg${n===1&&von(p).n1?`, mit ${von(p).n1} Wiederholungen`:''}`;
   info=(/\((unterstützt|band|gewichtet)\)$/i.test(U.get(w))&&['hilf','zus',undefined].includes(eintragVon(U.get(w))?.t)?'Körpergewicht zählt mit, Hilfe durch Band oder Maschine ist abgezogen. ':'')+(S.rel?`Gewicht geteilt durch Körpergewicht.${alle[0]['a'+n]&&!alle[0]['r'+n]?' Trag unter Gesundheit dein Gewicht ein, dann erscheint dein Wert automatisch.':''}`:n===1?'Es zählt der schwerste abgehakte Satz mit genau 1 Wiederholung. Gibt es keinen, zählt das höchste Gewicht aus dem Training.':'Es zählt der schwerste abgehakte Satz mit genau 10 Wiederholungen.')}}
 const m=Math.max(...r.map(p=>p.wert||0))||1;
 if($('art').alt!==art)$('art').innerHTML=$('art').alt=art;
 $('best').innerHTML=r.map(p=>zeile(p,m,p.wert===null?'<span aria-label="kein Wert">–</span>':esc(text(p)))).join('');$('bestinfo').textContent=info;
}
/* ---------- Ende Freundesvergleich ---------- */
/* ---------- Freunde verwalten ---------- */
/* Privat in app/freunde {l:{Person:Stand}}: a = von mir angefragt, f = befreundet, x = von mir entfernt, n = Anfrage abgelehnt, v = nicht mehr befreundet.
   Öffentlich steht in mitglieder/<ich>.fr, wen ich angefragt oder angenommen habe. Befreundet ist man nur, wenn beide einander eintragen.
   Trainingsdaten stehen dort nur verschlüsselt (d). Den Schlüssel dazu (s) bekommt jeder Freund einzeln, und er ist nach jeder Änderung neu.
   Mein eigenes Schlüsselpaar liegt privat in app/schluessel. */
const APPLINK=location.origin+location.pathname;
const frStand=id=>{const v=real.app.freunde?.l?.[id];return typeof v==='string'?v:''};
const ichWill=id=>['a','f'].includes(frStand(id)),erWill=id=>!!G.leute[id]?.fr.includes(H.uid);
const istFreund=id=>id!==H.uid&&ichWill(id)&&erWill(id);
const nachName=(a,b)=>a.n.localeCompare(b.n,'de');
const freunde=()=>Object.values(G.leute).filter(p=>istFreund(p.id)).sort(nachName);
const anfragen=()=>Object.values(G.leute).filter(p=>p.id!==H.uid&&erWill(p.id)&&['','v'].includes(frStand(p.id))).sort(nachName);
const angefragt=()=>Object.values(G.leute).filter(p=>p.id!==H.uid&&frStand(p.id)==='a'&&!erWill(p.id)).sort(nachName);
const frueher=()=>Object.values(G.leute).filter(p=>['x','n','v'].includes(frStand(p.id))&&!anfragen().includes(p)).sort(nachName);
const setzFreund=(id,v)=>put('app','freunde',{l:{[id]:v}});
/* Kurzes Kennzeichen einer Person für den Link. Kein Geheimnis: Wer den Link öffnet, kann nur anfragen */
const linkId=id=>{let a=2166136261,b=5381;for(const c of id){a=Math.imul(a^c.charCodeAt(0),16777619)>>>0;b=(Math.imul(b,33)^c.charCodeAt(0))>>>0}return a.toString(36)+b.toString(36)};
const meinLink=()=>`${APPLINK}#freund-${linkId(H.uid)}${GBWEB.einladung()?'.'+GBWEB.einladung():''}`;
const linkLesen=()=>{const m=/^#freund-([a-z0-9]{4,20})$/.exec(location.hash);if(m){G.link=m[1];G.spaeter.delete('link')}};
linkLesen();addEventListener('hashchange',()=>{linkLesen();draw()});
const linkWeg=()=>{G.link='';try{history.replaceState(null,'',location.pathname+location.search)}catch{}};
/* Verschlüsseln */
const KR=globalThis.crypto?.subtle,b64=a=>{let s='';for(const x of new Uint8Array(a))s+=String.fromCharCode(x);return btoa(s)},unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const pubOk=p=>p&&typeof p.x==='string'&&typeof p.y==='string'&&p.x.length<60&&p.y.length<60?{kty:'EC',crv:'P-256',x:p.x,y:p.y}:null,EC={name:'ECDH',namedCurve:'P-256'};
const paarK=new Map;
/* Gemeinsamer Schlüssel zweier Personen: jede errechnet ihn aus ihrem privaten und dem öffentlichen Teil der anderen */
const frPaar=pub=>{const me=real.app.schluessel,k=me.x+pub.x;if(!paarK.has(k)){const p=(async()=>KR.deriveKey({name:'ECDH',public:await KR.importKey('jwk',pub,EC,false,[])},await KR.importKey('jwk',{kty:'EC',crv:'P-256',x:me.x,y:me.y,d:me.d},EC,false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']))();p.catch(()=>paarK.delete(k));paarK.set(k,p)}return paarK.get(k)};
const zuK=async(k,buf)=>{const i=crypto.getRandomValues(new Uint8Array(12));return{i:b64(i),c:b64(await KR.encrypt({name:'AES-GCM',iv:i},k,buf))}};
const aufK=(k,o)=>KR.decrypt({name:'AES-GCM',iv:unb64(o.i)},k,unb64(o.c));
let schlBusy=false;
async function schluesselNeu(){
 if(schlBusy||!KR)return;schlBusy=true;
 try{const p=await KR.generateKey(EC,true,['deriveKey']),j=await KR.exportKey('jwk',p.privateKey);await store(['echt','app','schluessel'],{x:j.x,y:j.y,d:j.d})}catch{G.fehler=true}
 schlBusy=false}
async function packen(priv,pubs){
 const roh=crypto.getRandomValues(new Uint8Array(32)),k=await KR.importKey('raw',roh,'AES-GCM',false,['encrypt']),d=await zuK(k,new TextEncoder().encode(JSON.stringify(priv))),s={};
 for(const [id,pub] of pubs)s[id]={...await zuK(await frPaar(pub),roh),p:pub.x.slice(0,12)};
 return{d,s}}
/* Lesen, was für mich verschlüsselt ist. Ergebnis je Person merken, bis sich ihr Eintrag ändert */
const aufCache=new Map;
function auspacken(p){
 const pub=pubOk(p.pub),s=p.roh.s?.[H.uid],d=p.roh.d;p.auf=false;
 if(!KR||!real.app.schluessel||!pub||typeof s?.c!=='string'||typeof s.i!=='string'||typeof d?.c!=='string'||typeof d.i!=='string'){p.auf=null;return}
 const k=d.i+s.i+real.app.schluessel.x,c=aufCache.get(p.id);
 if(c?.k===k){if(c.v)geheimRein(p,c.v);else if(c.v===null)p.auf=null;return}
 const n={k,v:undefined};aufCache.set(p.id,n);
 (async()=>{try{const raw=await aufK(await frPaar(pub),s),v=JSON.parse(new TextDecoder().decode(await aufK(await KR.importKey('raw',raw,'AES-GCM',false,['decrypt']),d)));n.v=v&&typeof v==='object'?v:null}catch{n.v=null}
  const q=G.leute[p.id];if(q&&aufCache.get(p.id)===n){if(n.v)geheimRein(q,n.v);else q.auf=null}refresh()})()}
const chOk=c=>c&&typeof c==='object'&&!Array.isArray(c)?c:{};
function geheimRein(p,v){Object.assign(p,{auf:true,geheim:v,ch:{...chOk(v.ch),...p.ch},tr:Array.isArray(v.tr)?v.tr.filter(d=>typeof d==='string'):[],gym:gymOk(v.gym),da:typeof v.da==='string'?v.da:'',pl:plOk(v.pl),...werteOk(v),...ehreOk(v)})}
let schlAlt;
/* Nach jeder Änderung: fehlenden Schlüssel anlegen, Freundschaften nachziehen */
function frPflege(){
 if(H.state!=='ok'||G.state!=='ok'||!G.frisch)return;
 const sx=real.app.schluessel?.x;if(!sx){if(real.prof.teilen)schluesselNeu()}else if(sx!==schlAlt){schlAlt=sx;for(const p of Object.values(G.leute))auspacken(p)}
 for(const p of Object.values(G.leute)){if(p.id===H.uid||G.pflege.has(p.id))continue;const st=frStand(p.id),er=erWill(p.id);
  /* Angenommen, vom anderen entfernt, oder der andere hat mein Entfernen mitbekommen */
  const neu=st==='a'&&er?'f':st==='f'&&!er?'v':(st==='x'||st==='n')&&!er?'v':'';
  if(neu){G.pflege.add(p.id);if(neu==='v')G.spaeter.delete('fr'+p.id);setzFreund(p.id,neu).then(()=>{G.pflege.delete(p.id);if(st==='a')toast(`${p.n} und du seid jetzt Freunde`)})}}
}
/* Fenster und Listen */
const frZeile=(p,kn,text='')=>`<li>${kopf(p)}<div class="g"><b>${esc(p.n)}</b>${text?`<small>${text}</small>`:''}</div><span class="fbtn">${kn}</span></li>`;
const frKn=(id,w,t,cl='')=>`<button type="button" class="ghost edit ${cl}" id="f${w}-${esc(id)}" data-fr${w}="${esc(id)}">${t}</button>`;
const jaNein=p=>frKn(p.id,'ja','Annehmen','voll')+frKn(p.id,'nein','Ablehnen');
function treffer(q){
 const s=q.trim().toLowerCase();if(s.length<2)return s?'<p class="soft">Gib mindestens zwei Buchstaben ein.</p>':'';
 const l=Object.values(G.leute).filter(p=>p.id!==H.uid&&p.n.toLowerCase().includes(s)).sort((a,b)=>(b.n.toLowerCase()===s)-(a.n.toLowerCase()===s)||nachName(a,b)).slice(0,10);
 return l.length?`<ul class="rows">${l.map(p=>istFreund(p.id)?frZeile(p,'','Ihr seid Freunde'):frStand(p.id)==='a'?frZeile(p,'','Anfrage ist geschickt'):erWill(p.id)?frZeile(p,frKn(p.id,'ja','Annehmen','voll'),'Will mit dir befreundet sein'):frZeile(p,frKn(p.id,'an','Anfragen','voll'))).join('')}</ul>`:'<p class="soft">Niemanden gefunden. Dein Freund muss schon ein Konto haben und das Teilen erlaubt haben.</p>'}
function freundeSheet(s){
 const an=anfragen(),fr=freunde(),wa=angefragt(),alt=frueher(),k=(t,l,z)=>l.length?`<div class="card"><h2>${t}</h2><ul class="rows">${l.map(z).join('')}</ul></div>`:'',zu=G.state!=='ok'||!G.frisch;
 const kopfz='<div class="top"><h1>Freunde</h1><button class="home" data-close>Schließen</button></div>';
 if(H.state==='off'||G.state==='off')return kopfz+'<p>Deine Freunde sind gerade nicht erreichbar. Prüf deine Internetverbindung.</p>';
 if(zu)return kopfz+'<p class="soft">Freunde werden geladen …</p>';
 if(!real.prof.teilen)return kopfz+`<div class="card"><h2>Du bist gerade unsichtbar</h2><p>Wähl zuerst aus, was Freunde von dir sehen dürfen. Danach kannst du Freunde suchen und einladen.</p>${teilWahl(teilStand())}</div>`;
 return kopfz+k('Neue Anfragen',an,p=>frZeile(p,jaNein(p)))
 +`<div class="card"><h2>Meine Freunde</h2>${fr.length?`<ul class="rows">${fr.map(p=>s.sicher===p.id?frZeile(p,frKn(p.id,'weg','Wirklich entfernen?','voll'),'Laufende gemeinsame Challenges gehen weiter.'):frZeile(p,frKn(p.id,'weg','Entfernen'),p.auf===null?'Trainings erscheinen, sobald dein Freund die App öffnet.':'')).join('')}</ul>`:leerBild('Hier ist noch niemand','Such nach einem Spitznamen oder verschick deinen Link.')}</div>`
 +`<div class="card"><h2>Spitznamen suchen</h2><form id="fsform" class="frs" novalidate><label>Spitzname<input id="fsq" type="search" maxlength="40" autocomplete="off" autocapitalize="off" value="${esc(s.q||'')}"></label><button class="cta">Suchen</button></form><div id="fsuche">${treffer(s.q||'')}</div><p class="soft">Andere finden dich als „${esc(G.leute[H.uid]?.n||ruf()||'Ohne Namen')}“.</p></div>`
 +`<div class="card"><h2>Mit Link einladen</h2><p class="soft">Wer deinen Link öffnet, kann dir eine Anfrage schicken. Du nimmst sie danach an.</p><input class="linkfeld" id="flink" readonly aria-label="Dein Einladungslink" value="${esc(meinLink())}"><button type="button" class="cta" id="flkopie">Einladung kopieren</button><p class="soft">Der Link geht auch für Freunde, die Gymbuddy noch nicht haben: Sie legen damit gleich ihr Konto an. Gib ihn nur Leuten, die du kennst.</p></div>`
 +k('Warten auf Antwort',wa,p=>frZeile(p,frKn(p.id,'zur','Zurückziehen')))
 +k('Nicht mehr befreundet',alt,p=>frZeile(p,frKn(p.id,'an',erWill(p.id)?'Hinzufügen':'Wieder anfragen'),frStand(p.id)==='n'?'Anfrage abgelehnt':''));
}
const frSig=()=>JSON.stringify([G.state,G.frisch,real.prof.teilen,G.besitzer,...Object.values(G.leute).map(p=>[p.id,p.n,p.look,p.auf,erWill(p.id),frStand(p.id)])]);
function frNeu(){if(H.sheet?.kind!=='freunde'||$('sheet').hidden)return;const g=frSig();if(H.sheet.sig===g)return;H.sheet.sig=g;const a=document.activeElement,i=a?.id,p=i==='fsq'?a.selectionStart:0;neuSheet(i);if(i==='fsq')try{$('fsq').setSelectionRange(p,p)}catch{}}
/* Fenster beim Öffnen: jemand fragt an, oder ich habe einen Einladungslink geöffnet */
function anfrageSheet(s){
 const p=G.leute[s.id];if(!p)return'';
 return `<div class="blatt"><div class="top wer1">${kopf(p)}<h1>${s.link?`Mit ${esc(p.n)} befreunden?`:`${esc(p.n)} will mit dir befreundet sein`}</h1></div><p>Als Freunde könnt ihr euch vergleichen und zu Challenges herausfordern.</p><p class="soft">${teilStand()==='alles'?SICHT.replace('trainiert hast.','trainiert hast, dazu deine Bestwerte.'):SICHT}</p>${s.link?`<button class="cta" id="falink" data-fran="${esc(p.id)}">Anfrage schicken</button><button class="ghost" id="fanein">Nein danke</button>`:`<button class="cta" id="faja" data-frja="${esc(p.id)}">Annehmen</button><button class="ghost" id="fanein2" data-frnein="${esc(p.id)}">Ablehnen</button>`}<button class="ghost" data-close>Später entscheiden</button></div>`}
/* Gibt das Fenster zurück, das als Nächstes aufgehen soll */
function frFenster(){
 if(!G.frisch)return null;
 if(G.link&&!G.spaeter.has('link')){const p=Object.values(G.leute).find(x=>linkId(x.id)===G.link);
  if(!p){G.spaeter.add('link');toast('Diese Person ist gerade nicht zu finden')}
  else if(p.id===H.uid||ichWill(p.id)){linkWeg()}
  else return{kind:'anfrage',id:p.id,link:!erWill(p.id)}}
 const a=anfragen().find(p=>!G.spaeter.has('fr'+p.id));return a?{kind:'anfrage',id:a.id}:null}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset,s=H.sheet,fenster=s?.kind==='anfrage',p=id=>G.leute[id]?.n||'Dein Freund';
 const id=d.frja||d.frnein||d.fran||d.frweg||d.frzur;
 if('freunde' in d){H.sheet=null;openSheet({kind:'freunde',q:''});return}
 if(b.id==='fanein'){linkWeg();H.sheet=null;close();return}
 if(b.id==='flkopie'){const t=`Lass uns zusammen trainieren! Öffne meine Einladung zu Gymbuddy: ${meinLink()}\nFalls keine Frage erscheint, such in der App unter Einstellungen, Freunde nach „${G.leute[H.uid]?.n||ruf()}“.`;
  try{await navigator.clipboard.writeText(t);toast('Kopiert, jetzt in eine Nachricht einfügen')}catch{$('flink').focus();$('flink').select();toast('Kopier den markierten Link')}return}
 if(!id)return;
 if(d.frweg&&s?.sicher!==id){s.sicher=id;neuSheet(b.id);return}
 if(b.disabled)return;b.disabled=true;
 const schon=erWill(id),w=d.frja||d.fran?(schon?'f':'a'):d.frnein?'n':d.frzur?'v':'x';
 if((w==='f'||w==='a')&&!real.prof.teilen)await teilenAn();
 const ok=await setzFreund(id,w);
 if(!ok){b.disabled=false;return}
 if(fenster&&H.sheet===s){if(s.link)linkWeg();G.spaeter.add('fr'+id);H.sheet=null;close()}
 else if(H.sheet===s&&s){delete s.sicher;if(s.kind==='freund'){H.sheet=null;close()}else{s.sig='';frNeu()}}
 toast(w==='f'?`${p(id)} und du seid jetzt Freunde`:w==='a'?'Anfrage geschickt':w==='n'?'Abgelehnt':w==='x'?`${p(id)} ist entfernt`:'Zurückgezogen');draw();
});
document.addEventListener('input',e=>{if(e.target.id==='fsq'&&H.sheet){H.sheet.q=e.target.value;$('fsuche').innerHTML=treffer(e.target.value)}});
document.addEventListener('submit',e=>{if(e.target.id==='fsform'){$('fsuche').innerHTML=treffer($('fsq').value);$('fsq').blur()}});
/* ---------- Ende Freunde verwalten ---------- */
/* Fenster beim Öffnen: einmal die Frage nach Freunden, danach jede neue Herausforderung */
const vonWem=c=>c.uid==='b0'?'Jonas':G.leute[c.uid]?.n||'einem Freund';
let frT=0;
/* Was heute noch zu tun ist: offene Tagesziele und Gesamtziele ohne Eintrag für heute */
const offenHeute=()=>chVon().filter(c=>{if(c.art==='training'||!laeuft(c)||!dabei(c))return false;const x=stand(c,meinTage(c));return!x.heute&&(c.art==='plus'||x.sum<c.ziel)});
function fragen(){clearTimeout(frT);if(H.state==='ok'&&G.state!=='load'&&real.prof.sex)frT=setTimeout(()=>{
 if(main.inert||H.sheet||H.demo||G.demo||$('farben')?.hidden===false||document.activeElement?.matches('input,select'))return;
 if(G.state==='ok'){if((real.prof.teilen===undefined||real.prof.teilen&&real.prof.werte===undefined)&&!G.spaeter.has('frage'))return openSheet({kind:'frage',wahl:teilStand()});
  const f=frFenster();if(f)return openSheet(f);
  const c=offene().find(x=>!G.spaeter.has(x.id));if(c)return openSheet({kind:'einladung',id:c.id})}
 const ne=neueEhren();if(ne.length)return openSheet({kind:'feier',liste:ne});
 /* Einmal je Öffnen, auch wenn gerade nichts offen ist */
 if(G.spaeter.has('heute'))return;G.spaeter.add('heute');const l=offenHeute();if(l.length)openSheet({kind:'erinnern',ids:l.map(c=>c.id)})},400)}
/* Nach längerer Pause im Hintergrund zählt die Rückkehr als neues Öffnen */
let wegSeit=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden)wegSeit=Date.now();else if(wegSeit&&Date.now()-wegSeit>18e5){G.spaeter.clear();draw()}});
function erinnerSheet(s){
 const l=s.ids.map(chMit).filter(c=>c&&dabei(c)),name=ruf(),n=l.filter(c=>!stand(c,meinTage(c)).heute).length;
 return `<div class="blatt"><h1>${name?esc(name)+', heute':'Heute'} noch offen</h1><p class="soft">${n===1?'Eine Challenge wartet':`${n} Challenges warten`} auf dich.</p><ul class="rows">${l.map(c=>{const x=stand(c,meinTage(c)),r=zw(heuteK(),c.bis);return `<li><div class="g"><b>${esc(c.art==='plus'?menge(c,zielAm(c,heuteK())):titel(c))}</b><small>${esc(c.art==='plus'?titel(c):`Noch ${kurz(c,Math.round((c.ziel-x.sum)*10)/10)} bis zum Ziel`)}, ${r===0?'letzter Tag':r===1?'noch 1 Tag':`noch ${r} Tage`}</small></div>${c.art==='plus'?`<button class="ok" id="er-${c.id}" data-chtick="${c.id}" aria-pressed="${x.heute}" aria-label="${esc(titel(c))} für heute abhaken">✓</button>`:`<button class="ghost edit" id="er-${c.id}" data-chauf="${c.id}">Eintragen</button>`}</li>`}).join('')}</ul><button class="cta" data-close>Mach ich später</button></div>`;
}
const PROBEC=()=>{const d=zeiten('m').at(-1);return{id:'probe',n:'Klimmzüge',e:'',art:'plus',start:1,plus:1,alle:1,von:d[2],bis:d[3],uid:'b0',an:[]}};
function einladSheet(s){
 const c=s.probe?PROBEC():G.defs[s.id];if(!c)return'';const p=s.probe?beispiel().b0:G.leute[c.uid],mit=c.an.filter(i=>i!==H.uid&&G.leute[i]).map(i=>G.leute[i].n),z=(a,b)=>`<li><div class="g"><small>${a}</small><b>${esc(b)}</b></div></li>`,t=zw(c.von,c.bis)+1;
 return `<div class="blatt"><div class="top wer1">${p?kopf(p):''}<h1>${esc(vonWem(c))} fordert dich heraus!</h1></div><h2>${esc(titel(c))}</h2><ul class="rows">${z('So geht’s',regel(c))}${z('Zeitraum',`${kurzD(c.von)} bis ${fmt(unkey(c.bis),{day:'numeric',month:'long',year:'numeric'})}, ${t} Tage`)}${c.art==='plus'?z('Am letzten Tag',kurz(c,zielAm(c,c.bis)))+z('Zusammen',kurz(c,gesamt(c))):''}${c.te?(k=>z('Dein Team',c.te[k].map(wieHeisst).join(', '))+z('Gegen',c.te[k==='r'?'b':'r'].map(wieHeisst).join(', ')))(c.te.b.includes(H.uid)?'b':'r'):mit.length?z('Auch gefragt',mit.join(', ')):''}${z('Zu gewinnen',preisText(c))}</ul>${c.von<heuteK()?'<p class="soft">Die Challenge läuft schon. Verpasste Tage kannst du nachtragen.</p>':''}${real.prof.teilen||s.probe?'':`<p class="soft">${SICHT}</p>`}
 <button class="cta" id="eja">Annehmen</button><button class="ghost" id="enein">Ablehnen</button><button class="ghost" data-close>Später entscheiden</button></div>`;
}
const frageSheet=s=>`<div class="blatt"><h1>Was dürfen Freunde sehen?</h1><p>Hier könnt ihr euch herausfordern und vergleichen. Wähl aus, was deine Freunde von dir sehen. Gesundheitswerte, Essen und Termine zeigt die App ihnen nie.</p>${teilWahl(s.wahl)}<p class="soft">Du kannst das jederzeit ändern: Tipp dafür oben rechts auf dein Profilbild. Dort verwaltest du auch deine Freunde. Spitzname und Profilbild sehen alle, die diese App nutzen, damit man dich findet.</p><p class="err" id="perr" role="alert"></p><button class="cta" id="fok">Bestätigen</button></div>`;
const wieHeisst=i=>i===H.uid?'Du':G.leute[i]?.n||andere().find(p=>p.id===i)?.n||'Jemand',teamPlan=c=>TEAMS.map(([k,n])=>`<p class="soft">Team ${n}: ${esc(c.te[k].map(wieHeisst).join(', '))}</p>`).join('');
/* Einzelne Challenge */
const warten=c=>{const a=c.solo||c.fest||c.probe?[]:c.an.filter(i=>i!==H.uid&&G.leute[i]&&!G.leute[i].ch[c.id]),t=(l,x)=>l.length?`<p class="soft">${x}: ${esc(l.map(i=>G.leute[i].n).join(', '))}</p>`:'',nein=i=>G.leute[i].nein.includes(c.id);return t(a.filter(i=>!nein(i)),'Noch keine Antwort')+t(a.filter(nein),'Nicht dabei')};
function chSheet(s){
 const c=chMit(s.id);if(!c)return '<div class="top"><h1>Challenge</h1><button class="home" data-close>Schließen</button></div><p>Diese Challenge gibt es nicht mehr.</p>';
 const l=rang(c),m=l.find(p=>p.ich)||{s:stand(c,{},[])},erst=c.von.slice(0,7),letz=c.bis.slice(0,7),hier=heuteK().slice(0,7);s.mon??=hier<erst?erst:hier>letz?letz:hier;
 const [y,mo]=s.mon.split('-').map(Number),a=new Date(y,mo-1,1),off=(a.getDay()+6)%7,tage=new Date(y,mo,0).getDate(),darf=dabei(c)&&!zu(c)&&c.art!=='training';
 const tag=s.tag||(c.bis<heuteK()?c.bis:heuteK()),grid=Array.from({length:tage},(_,i)=>{const k=key(new Date(y,mo-1,i+1)),on=m.s.d.has(k),cl=`${on?'on':''} ${k===heuteK()?'td':''}`;
  if(k<c.von||k>c.bis)return `<i class="weg">${i+1}</i>`;
  return darf&&k<=heuteK()?`<button id="ct${i+1}" class="${cl} ${c.art==='summe'&&k===tag?'sel':''}" data-chtag="${k}" aria-pressed="${on}" aria-label="${kurzD(k)}${c.art==='plus'?', '+esc(kurz(c,zielAm(c,k))):on?', '+esc(kurz(c,m.s.d.get(k))):''}">${i+1}</button>`:`<i class="${cl}">${i+1}</i>`}).join('');
 return `<div class="top"><h1>${esc(titel(c))}</h1><button class="home" data-close>Schließen</button></div><p class="soft">${esc(regel(c))}. ${laeuft(c)?frist(c)+'.':vorbei(c)?`Beendet am ${kurzD(c.bis)}.${zu(c)?'':' Du kannst noch bis '+kurzD(key(add(unkey(c.bis),2)))+' nachtragen.'}`:beginn(c)+'.'}</p>
 ${laeuft(c)&&dabei(c)?`<div class="card chk">${heuteTeil(c,m.s)}</div>`:''}
 ${c.art==='summe'&&darf&&c.von<=heuteK()?`<form class="card" id="chwert" novalidate><label for="chw">${tag===heuteK()?'Heute':esc(kurzD(tag))} geschafft (${esc(c.e||c.n)})<input id="chw" inputmode="decimal" autocomplete="off" value="${esc(s.wert??(m.s.d.has(tag)?str(m.s.d.get(tag)):''))}"></label><p class="err" id="perr" role="alert"></p><button class="cta">Speichern</button></form>`:''}
 <div class="card"><h2>${vorbei(c)?'Ergebnis':'Rangliste'}</h2>${c.von>heuteK()?`<p class="soft">Dabei: ${esc(l.map(p=>p.n).join(', ')||'noch niemand')}</p>${c.te?teamPlan(c):''}`:(c.te?teamBlock(c,teamStand(c,l)):'')+liste(c,l,true)}${vorbei(c)&&chStufe(c)&&!c.probe&&l.length?`<p class="soft">${zu(c)?'':`Preise gibt es ab ${kurzD(key(add(unkey(c.bis),3)))}, wenn niemand mehr nachtragen kann.`}</p>`:`<p class="soft">Zu gewinnen: ${preisText(c)}.</p>`}${warten(c)}${!c.fest&&!vorbei(c)&&(c.solo||c.uid===H.uid)?`<button class="ghost edit wide" id="chlad" data-chlad="${c.id}">Freunde herausfordern</button>`:''}</div>
 ${c.von>heuteK()?'':`<div class="card"><div class="top">${erst===letz?`<h2>${fmt(a,{month:'long',year:'numeric'})}</h2>`:`<button class="x" id="cmz" data-chmon="-1" aria-label="Monat davor" ${s.mon<=erst?'disabled':''}>‹</button><h2>${fmt(a,{month:'long',year:'numeric'})}</h2><button class="x" id="cmv" data-chmon="1" aria-label="Monat danach" ${s.mon>=letz?'disabled':''}>›</button>`}</div>
 <div class="dots wo">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<small>${x}</small>`).join('')}${'<span></span>'.repeat(off)}${grid}</div>${darf?`<p class="soft">${c.art==='plus'?'Vergessen abzuhaken? Tipp auf den Tag, um ihn nachzutragen.':'Tipp auf einen Tag, um ihn zu ändern.'}</p>`:''}</div>`}
 ${c.probe?'':dabei(c)?`<button class="ghost" id="chraus" data-chraus="${c.id}">${s.sicher==='raus'?'Wirklich aussteigen?':c.solo?'Challenge löschen':'Aussteigen'}</button>`:`<button class="cta" data-chmit="${c.id}">Mitmachen</button>`}${!c.fest&&!c.solo&&c.uid===H.uid?`<button class="ghost" id="chweg" data-chweg="${c.id}">${s.sicher==='weg'?'Wirklich für alle löschen?':'Für alle löschen'}</button>`:''}`;
}
/* Neue Challenge */
/* Zeitraum: ab heute bis zum Ende oder der nächste ganze */
const zeiten=t=>{const y=T.getFullYear(),m=T.getMonth(),h=heuteK(),w=(T.getDay()+6)%7,o=[];
 const rein=(id,erst,a,b,hier,neu)=>{o.push([id+'r',erst?hier:`Ab heute bis ${kurzD(b)}`,h,b]);const [x,z]=neu;o.push([id+'n',x,z[0],z[1]])};
 if(t==='w')rein('w',w===0,0,key(add(T,6-w)),'Diese Woche',[`Nächste Woche, ab ${kurzD(key(add(T,7-w)))}`,[key(add(T,7-w)),key(add(T,13-w))]]);
 else if(t==='m'){const nm=new Date(y,m+1,1);rein('m',T.getDate()===1,0,ende(y,m),fmt(T,{month:'long'}),[fmt(nm,{month:'long',year:'numeric'}),[key(nm),ende(nm.getFullYear(),nm.getMonth())]])}
 else rein('j',m===0&&T.getDate()===1,0,y+'-12-31','Ganzes Jahr '+y,['Ganzes Jahr '+(y+1),[y+1+'-01-01',y+1+'-12-31']]);
 return o};
const wahlZeit=t=>{const z=zeiten(t);return(z[0][1].startsWith('Ab heute')?z[1]:z[0])[0]};
const neuF=()=>{const t=S.kat==='a'?'m':S.kat;return{u:0,typ:'mehr',n:'',e:'',start:'1',plus:'1',alle:1,ziel:'1000',t,dauer:wahlZeit(t),mit:[]}};
const defAus=f=>{const u=UEB[f.u],l=zeiten(f.t),d=l.find(x=>x[0]===f.dauer)||l[1],z=v=>/^\d+([.,]\d+)?$/.test(String(v).trim())?+String(v).trim().replace(',','.'):NaN,gym=f.u===GYM,b={n:gym?'Trainings':u?u[0]:f.n.trim().replace(/\s+/g,' '),e:gym?'':u&&!u[1]?'':f.e.trim(),art:gym?'training':f.typ==='summe'?'summe':'plus',von:d[2],bis:d[3],t:f.t};
 return b.art==='plus'?{...b,start:z(f.start),plus:f.typ==='gleich'?0:z(f.plus),alle:f.alle}:{...b,ziel:z(f.ziel)}};
const gesamt=c=>{let s=0;for(let i=0,t=zw(c.von,c.bis);i<=t;i++)s+=c.start+c.plus*Math.floor(i/c.alle);return Math.round(s)};
function vorschau(f){const t=vorschau0(f),c=t&&defOk('x',defAus(f));return t&&c?`${t} Zu gewinnen: ${preisText(c)}.`:t}
function vorschau0(f){
 const c=defOk('x',defAus(f));if(!c)return'';const t=zw(c.von,c.bis)+1,tt=t===1?'1 Tag':t+' Tage';
 if(c.art==='plus')return c.plus?`${tt}: am ersten Tag ${kurz(c,c.start)}, am letzten ${kurz(c,zielAm(c,c.bis))}. Zusammen ${kurz(c,gesamt(c))}.`:`${tt} lang jeden Tag ${kurz(c,c.start)}. Zusammen ${kurz(c,gesamt(c))}.`;
 return c.art==='training'?`${tt}, das sind etwa ${de(c.ziel/t*7,1)} Trainings pro Woche. Beendete Trainings zählen von allein.`:`${tt}, im Schnitt ${kurz(c,Math.round(c.ziel/t*10)/10)} am Tag.`;
}
function chNeu(s){
 const f=s.f,ch=(k,l,v)=>l.map(([x,t])=>`<button type="button" id="cn-${k}-${x}" data-cn="${k},${x}" aria-pressed="${String(v)===String(x)}">${esc(t)}</button>`).join(''),feld=(k,t,m='decimal')=>`<label for="f-c${k}">${t}<input id="f-c${k}" data-cf="${k}" ${m?`inputmode="${m}"`:''} maxlength="${m?9:30}" autocomplete="off" value="${esc(f[k])}"></label>`,u=UEB[f.u],gym=f.u===GYM,ein=f.e||u?.[0]||f.n||'Menge';
 if(s.schritt)return freundeWahl(s,titel(defOk('x',defAus(f))),'Challenge starten');
 return `<div class="top"><h1>Neue Challenge</h1><button class="home" data-close>Schließen</button></div><form id="chform" novalidate>
 <div><h3>Was willst du machen?</h3><div class="chips">${ch('u',[...UEB.map((x,i)=>[i,x[0]]),[UEB.length,'Eigene Übung']],f.u)}</div></div>${u?'':`<div class="two">${feld('n','Name der Übung','')}${feld('e','Einheit, freiwillig','')}</div>`}${/^(Laufen|Radfahren)$/.test(u?.[0])?`<div class="chips" style="margin:0" role="group" aria-label="Einheit">${ch('e',[['km','Kilometer'],['Minuten','Minuten']],f.e)}</div>`:''}
 ${gym?feld('ziel','Wie viele Trainings?','numeric'):`<div><h3>Wie viel?</h3><div class="chips">${ch('typ',TYP,f.typ)}</div></div>${f.typ==='summe'?feld('ziel',`Ziel (${esc(ein)})`):f.typ==='gleich'?feld('start',`Pro Tag (${esc(ein)})`):`<div class="two">${feld('start',`Erster Tag (${esc(ein)})`)}${feld('plus','Dann mehr um')}</div><div class="chips" style="margin:0" role="group" aria-label="Wie oft steigern">${ch('alle',ALLE,f.alle)}</div>`}`}
 <div><h3>Wie lange?</h3><div class="seg leer" role="group" aria-label="Zeitraum">${ch('t',KAT.slice(1),f.t)}</div><div class="chips">${ch('dauer',zeiten(f.t),f.dauer)}</div></div>
 <p class="vor" id="chvor" aria-live="polite">${esc(vorschau(f))}</p><p class="err" id="perr" role="alert"></p><button class="cta">Weiter zu den Freunden</button></form>`;
}
/* Auswahl beim Anlegen. Neue Übung, Einheit oder Dauer bringt passende Startwerte mit, Selbstgetipptes beim Gesamtziel bleibt */
const zielStd=f=>{const u=UEB[f.u];if(!u)return'100';const n=(f.e==='Minuten'?600:u[4])*(f.t==='w'?.25:f.t==='j'?12:1);return str(Math.max(1,Math.round(n)))};
function chWahl(f,was,id){
 const [k,x]=was.split(','),alt=zielStd(f),std=f.ziel.trim()===alt||!f.ziel.trim();
 if(k==='u'){if(+x===f.u)return;f.u=+x;const u=UEB[f.u];f.n='';f.e=u?.[1]||'';f.start=str(u?.[2]??10);f.plus=str(u?.[3]??1);f.ziel=zielStd(f)}
 else if(k==='e'){if(x===f.e)return;f.e=x;const u=UEB[f.u],min=x==='Minuten';f.start=str(min?20:u[2]);f.plus=str(min?1:u[3]);f.ziel=zielStd(f)}
 else if(k==='t'){f.t=x;f.dauer=wahlZeit(x);if(std)f.ziel=zielStd(f)}
 else f[k]=k==='alle'?+x:x;
 neuSheet(id);
}
/* Freunde auswählen: für eine neue Challenge oder später für eine eigene */
function freundeWahl(s,t,knopf){
 const da=s.id?chMit(s.id)?.an||[]:[],l=freunde().filter(p=>!da.includes(p.id)),tm=teamVon(s),ta=tm.an,w=ta?l.filter(p=>tm.m[p.id]).map(p=>p.id):s.mit||s.f.mit,alt=s.id&&chMit(s.id),teams=alt?!!alt.te:l.length>1;
 return `<div class="top"><h1>Wen forderst du heraus?</h1><button class="home" data-close>Schließen</button></div><p class="soft">${esc(t)}</p><form id="frform" novalidate>${teams&&!alt?`<div class="seg" role="group" aria-label="Wertung" style="background:var(--card);margin:0"><button type="button" id="tan-0" data-tan="0" aria-pressed="${!ta}">Jeder für sich</button><button type="button" id="tan-1" data-tan="1" aria-pressed="${ta}">Team gegen Team</button></div>`:''}${l.length?`${ta?`<p class="soft">Gewertet wird der Durchschnitt im Team. So sind auch drei gegen zwei fair.</p>`:''}<ul class="rows card">${ta&&!alt?`<li>${kopf(ich())}<div class="g"><b>Du</b></div>${teamKn(tm,H.uid)}</li>`:''}${l.map(p=>`<li data-person="${esc(p.id)}">${kopf(p)}<div class="g"><b>${esc(p.n)}</b></div>${ta?teamKn(tm,p.id):`<button type="button" class="ok" id="fw-${esc(p.id)}" data-fw="${esc(p.id)}" aria-pressed="${w.includes(p.id)}" aria-label="${esc(p.n)} auswählen">✓</button>`}</li>`).join('')}</ul>${ta?'<button type="button" class="ghost" id="tlos">Teams auslosen</button>':''}<p class="soft">Sie sehen die Herausforderung, wenn sie die App das nächste Mal öffnen, und nehmen an oder lehnen ab.</p>`:`<div class="card"><b>${da.length?'Alle deine Freunde sind schon gefragt.':'Noch keine Freunde hinzugefügt'}</b><p class="soft">${da.length?'':'Du fügst sie in den Einstellungen hinter deinem Profilbild hinzu. '}${s.id||da.length?'':'Du kannst schon allein anfangen und sie später herausfordern.'}</p></div>`}${w.length&&!real.prof.teilen?`<p class="soft">${SICHT}</p>`:''}
 <p class="err" id="perr" role="alert"></p>${s.id&&!l.length?'':`<button class="cta">${s.id?'Herausfordern':w.length||ta?knopf:'Allein starten'}</button>`}${s.id?'':'<button type="button" class="ghost" id="chzur">Zurück</button>'}</form>`;
}
const teilenAn=async()=>{if(!real.prof.teilen)await put('prof',null,{teilen:true})};
function chWeiter(){
 const s=H.sheet,d=defAus(s.f),bad=(t,i)=>{$('perr').textContent=t;$(i)?.focus()};
 if(!d.n)return bad('Gib der Übung bitte einen Namen.','f-cn');
 if(d.art==='plus'){if(!(d.start>=.1&&d.start<=1e6))return bad('Bitte eine Zahl größer als 0 eintragen.','f-cstart');if(!(d.plus>=0&&d.plus<=1e5))return bad('Bitte eintragen, um wie viel es mehr wird.','f-cplus')}
 else if(!(d.ziel>=1&&d.ziel<=1e9))return bad('Ziel: Bitte eine Zahl ab 1 eintragen.','f-cziel');
 s.schritt=1;neuSheet();$('sheet').scrollTop=0;
}
async function chAnlegen(){
 const s=H.sheet,tm=teamVon(s),ta=tm.an,schon=s.id&&chMit(s.id)?.an||[],w=ta?Object.keys(tm.m).filter(i=>i!==H.uid&&!tm.fest.includes(i)&&!schon.includes(i)&&G.leute[i]):s.mit||s.f.mit,b=$('sheet').querySelector('.cta');if(busy)return;
 const te={r:[],b:[]};if(ta){for(const [i,k] of Object.entries(tm.m))te[k].push(i);if(!te.r.length||!te.b.length||te.r.length+te.b.length<3){$('perr').textContent=te.r.length&&te.b.length?'Für Teams braucht ihr mindestens drei Leute.':'In jedem Team muss mindestens einer sein.';return}}
 if(s.id&&!w.length){$('perr').textContent='Wähl bitte mindestens einen Freund aus.';return}
 busy=true;b.disabled=true;
 try{
  const alt=s.id&&chMit(s.id),id=s.id||'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),d=alt?Object.fromEntries(['n','e','art','start','plus','alle','ziel','von','bis','t'].filter(k=>alt[k]!==undefined).map(k=>[k,alt[k]])):defAus(s.f);
  if(w.length){if(!H.db||G.state!=='ok')throw 0;await H.db.doc('challenges/'+id).set({...d,uid:H.uid,an:[...(alt?.an||[]),...w],...(ta?{te}:{})})}
  if(!alt)await store(['echt','ch',id],{def:d,tage:{}});
  if(w.length)await teilenAn();
  if(H.sheet===s){H.sheet=null;close();toast(w.length?`Herausforderung an ${w.length===1?G.leute[w[0]]?.n||'deinen Freund':w.length+' Freunde'} geschickt`:d.von>heuteK()?`Angelegt, los geht's am ${kurzD(d.von)}`:'Challenge gestartet')}
 }catch{if(H.sheet===s){b.disabled=false;$('perr').textContent=!H.db?'Speichern geht hier gerade nicht. Prüf deine Internetverbindung.':w.length&&G.state!=='ok'?'Deine Freunde sind gerade nicht erreichbar. Starte erst einmal allein und fordere sie später heraus.':'Das hat nicht geklappt. Versuch es bitte noch einmal.'}}
 busy=false;
}
/* Tag abhaken oder zurücknehmen */
async function haken(c,k){
 if(c.probe)return toast('Das ist nur ein Beispiel');
 const vor=rang(c).find(p=>p.ich),an=!vor.s.d.has(k);
 const ok=await(c.fest?put('app','push',{tage:{[k]:an?true:null}}):put('ch',c.id,{tage:{[k]:an?1:null}}));if(!an||!ok)return;
 await new Promise(r=>setTimeout(r,60));const l=rang(c),m=l.find(p=>p.ich);if(!m)return;
 toast(l.length>1&&m.platz<vor.platz?`Stark! Du bist jetzt auf Platz ${m.platz}`:k!==heuteK()?`${kurz(c,zielAm(c,k))} nachgetragen`:m.s.serie>1?`Stark! ${m.s.serie} Tage am Stück`:'Stark, für heute geschafft!');
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset,s=H.sheet;
 if(d.chtick){const c=chMit(d.chtick);if(c)haken(c,heuteK())}
 else if(d.chauf)openSheet({kind:'ch',id:d.chauf});
 else if('chneu' in d)openSheet({kind:'chneu',f:neuF()});
 else if(d.kat){S.kat=d.kat;draw()}
 else if(d.chans)openSheet({kind:'einladung',id:d.chans});
 else if('frprobe' in d)openSheet({kind:'einladung',probe:true});
 else if(d.chlad)openSheet({kind:'chfr',id:d.chlad,mit:[]});
 else if(b.id==='chzur'){s.schritt=0;neuSheet()}
 else if(d.fw){const w=s.mit||s.f.mit,i=w.indexOf(d.fw);i<0?w.push(d.fw):w.splice(i,1);neuSheet(b.id)}
 else if(d.teilen){if(s?.kind==='frage'){s.wahl=d.teilen;neuSheet(b.id)}else if(teilStand()!==d.teilen){for(const x of $('sheet').querySelectorAll('[data-teilen]'))x.setAttribute('aria-pressed',x===b);await teilenSetzen(d.teilen);if(H.sheet===s&&s)for(const x of $('sheet').querySelectorAll('[data-teilen]'))x.setAttribute('aria-pressed',x.dataset.teilen===teilStand())}}
 else if(b.id==='fok'){const w=s.wahl;if(!w){$('perr').textContent='Wähl bitte eine der drei Möglichkeiten aus.';return}H.sheet=null;G.spaeter.add('frage');close();await teilenSetzen(w)}
 else if(d.einst){openSheet({kind:'set',vals:{}});$('set-'+d.einst).scrollIntoView({block:'start'})}
 else if(b.id==='eja'||b.id==='enein'){const ja=b.id==='eja',id=s.id;if(!s.probe)G.spaeter.add(id);H.sheet=null;close();if(s.probe){toast(ja?'Im Beispiel angenommen':'Im Beispiel abgelehnt');return}
  const ok=await put('ch',id,ja?{raus:null,tage:{}}:{raus:true});if(ok&&ja)await teilenAn();if(ok)toast(ja?'Angenommen, du bist dabei!':'Abgelehnt')}
 else if('frdemo' in d){G.demo=!G.demo;draw();b.closest('section')?.scrollTo(0,0)}
 else if(d.zeit){S.zeit=d.zeit;draw()}
 else if(d.vgl){const [a,v]=d.vgl.split('-');if(a==='wd')S.wdh=+v;else if(a==='ab')S.rel=v==='rel';else S.strecke={...S.strecke,[$('uebung').value.slice(2)]:+v};draw()}
 else if(d.cn)chWahl(s.f,d.cn,b.id);
 else if(d.chtag){delete s.sicher;const c=chMit(s.id);if(!c)return;if(c.art==='plus')haken(c,d.chtag);else{s.tag=d.chtag;delete s.wert;neuSheet(b.id)}}
 else if(d.chmon){delete s.sicher;const [y,m]=s.mon.split('-').map(Number);s.mon=key(new Date(y,m-1+ +d.chmon,1)).slice(0,7);neuSheet(b.id)}
 else if(d.chmit){const c=chMit(d.chmit);if(c&&await put('ch',c.id,{raus:null})){if(!c.fest&&!c.solo)await teilenAn();toast('Du bist dabei!')}}
 else if(d.chraus){const c=chMit(d.chraus);if(!c)return;if(s.sicher!=='raus'){s.sicher='raus';neuSheet(b.id);return}
  const z=c.solo?rueck('ch',c.id):()=>put('ch',c.id,{raus:null,aus:null}).then(ok=>ok&&toast('Du bist wieder dabei'));H.sheet=null;close();if(await put('ch',c.id,c.solo?null:{raus:true,aus:laeuft(c)?1:null}))toast(c.solo?'Challenge gelöscht':'Ausgestiegen',z)}
 else if(d.chweg){if(s.sicher!=='weg'){s.sicher='weg';neuSheet(b.id);return}
  if(busy)return;busy=true;b.disabled=true;
  /* Erst für alle, dann der eigene Stand. Sonst bliebe sie bei den anderen stehen */
  try{await H.db.doc('challenges/'+d.chweg).delete();await store(['echt','ch',d.chweg],null);if(H.sheet===s){H.sheet=null;close()}toast('Challenge für alle gelöscht')}
  catch{delete s.sicher;if(H.sheet===s)neuSheet();toast('Das hat nicht geklappt, versuch es bitte noch einmal')}
  busy=false}
});
document.addEventListener('input',e=>{const s=H.sheet,k=e.target.dataset.cf;if(k&&s?.f){s.f[k]=e.target.value;$('chvor').textContent=vorschau(s.f);$('perr').textContent=''}else if(e.target.id==='chw'&&s)s.wert=e.target.value});
document.addEventListener('submit',async e=>{
 if(e.target.id==='chform')chWeiter();
 if(e.target.id==='frform')chAnlegen();
 if(e.target.id==='chwert'){const s=H.sheet,c=chMit(s.id),t=$('chw').value.trim().replace(',','.'),v=t===''?0:/^\d+(\.\d+)?$/.test(t)?+t:NaN;if(!c)return;if(!(v>=0&&v<=1e6)){$('perr').textContent='Bitte eine Zahl eintragen.';return}
  const k=s.tag||(c.bis<heuteK()?c.bis:heuteK());$('chw').blur();delete s.wert;const ok=await put('ch',c.id,{tage:{[k]:v||null}});if(H.sheet===s)neuSheet();if(ok)toast(v?`${kurz(c,v)} eingetragen`:'Eintrag entfernt')}
});
/* ---------- Ende Challenges und Freunde ---------- */
/* ---------- Siege, Medaillen und Abzeichen ---------- */
/* Gespeichert in app/preise: l/<Challenge> {s:Stufe w|m|j, g:gewonnen, v:ganz geschafft, o:mit aktivem Gegner, t:Titel, d:Ende, neu, weg:Preis dadurch verloren, noch nicht gemeldet}, a/<Abzeichen> höchste Stufe, an/<Abzeichen> neu erreichte Stufe.
   Am Körper (prof.look): sieg 1 bis 3, brust 1 bis 3 = Medaille oder ab 11 Abzeichen, gurt ab 11 Abzeichen. Abzeichen = (Platz in AB + 1) * 10 + Stufe, deshalb AB nur hinten erweitern. */
const PREIS={w:['Lorbeerkranz','Wochen-Challenge',1],m:['Heldencape mit Maske','Monats-Challenge',2],j:['Krone und Königsumhang','Jahres-Challenge',3]},MEDN={w:'Bronzemedaille',m:'Silbermedaille',j:'Goldmedaille'};
const RANG=['','Bronze','Silber','Gold','Legende'],RFARBE=['#8b9099','#b8733a','#c3cad6','#f2b632','#58cfe4'];
/* Kleine Bilder, je Übung eines, 24 x 24. K Kopf, L Linien des Körpers, G Gerät (dicker) */
const pk=(x,y)=>`<circle cx="${x}" cy="${y}" r="2.300" fill="#15171c" stroke="none"/>`,pl=(d,w=2.2)=>`<path d="${d}" stroke-width="${w}"/>`,ph=(x1,x2,y)=>pl(`M${x1} ${y}H${x2}`,1.7)+pl(`M${x1+1.2} ${y-2.6}v5.200M${x2-1.2} ${y-2.6}v5.200`,2.8),
 LAUF=pk(15.5,3.6)+pl('M13.800 7.500L11 13.500M13.800 7.800l3.700 3 3-1.800M13.300 7.600L9 8.300l-1.800 3.400M11 13.500l4.500 2.500-1 5.200M11 13.500L9.300 18l-5 .3'),STERN='M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.700-5 2.700 1.100-5.500L4 9.700 9.600 9z',ZAHL=n=>`<g transform="translate(4.300 -1.500) scale(.68)">${LAUF}</g><text x="12" y="23.500" text-anchor="middle" font-size="10.500" font-weight="800" font-family="Barlow,Arial,sans-serif" fill="#15171c" stroke="none">${n}</text>`;
const ICONS={kraft:ph(2,22,12),sieg:pl(STERN),
 bank:ph(1.5,17.5,4)+pk(4.2,12.7)+pl('M7.500 13.500H15l4.300.3.7 6.700M9.500 13V4.500')+pl('M2.500 17.500h13M5 17.500v4M13 17.500v4',1.7),
 schraeg:ph(9.5,20.5,3.6)+pk(5.8,6.6)+pl('M8 10l6 5.500 5-.5 1 6M8.600 10.300L15 4.500')+pl('M2.500 10.500l8.500 8h6M11 18.500v3.500',1.7),
 klimm:pl('M2 2.200h20',2.4)+pk(12,5.6)+pl('M5.500 2.500L7 8.500l5 1.300 5-1.300 1.500-6M12 9.800V16M12 16l-2 3 1.200 3.200M12 16l2.200 3-.8 3.200'),
 heben:pk(12,3)+pl('M12 6.500v6.300M12 12.800L8.800 21.500M12 12.800l3.200 8.700M12 6.800L7.500 9.500v6M12 6.800l4.500 2.700v6')+ph(1.2,22.8,16),
 druck:ph(1.2,22.8,3.3)+pk(12,7.6)+pl('M12 11.200v5M12 16.200l-3 5.600M12 16.200l3 5.600M12 11.300L6.500 9.300V3.800M12 11.300l5.500-2V3.800'),
 dips:pk(12,3.6)+pl('M12 7.300v7.200M12 14.500l-1.500 4 2.800 3.500M12 7.500L7 8.300 5.500 12.500M12 7.500l5 .8 1.500 4.200')+pl('M2.500 13.200h6M15.500 13.200h6M4 13.200v8.500M20 13.200v8.500',1.7),
 curl:ph(6.5,20.5,4.6)+pl('M3.500 19H15.500L14 6.500',4)+'<ellipse cx="8.300" cy="15.500" rx="4.600" ry="3.600" fill="#15171c" stroke="none"/>',
 bauch:pl('M3 2.200h13',2.4)+pk(12,7)+pl('M8.500 2.500v13.300M8.500 15.800L20.500 13.800',2.8),
 knie:pk(12,3.2)+ph(1.2,22.8,7.6)+pl('M12 7.600v7M12 14.600L5.800 14l1.400 7.500M12 14.600l6.200-.6-1.400 7.500'),
 hip:pk(3.8,8.8)+pl('M6.500 11.500l7.500-.2h5.300l.5 9')+'<circle cx="13.500" cy="7" r="3.600" stroke-width="2"/><circle cx="13.500" cy="7" r=".9" fill="#15171c" stroke="none"/>'+pl('M2.500 14.800h7M6 14.800v6.400',1.8),
 waden:'<path d="M10.500 1.500Q5.800 8 9.300 14.500L8.600 17.200Q12 17.500 14.300 20.300H19.500Q19.300 17.600 14.200 15Q17 8 16 1.500Z" fill="#15171c" stroke="none"/>'+pl('M11 22.500h10M4.500 19V10.500M2.200 13L4.500 10.300 6.800 13',2),
 liege:pk(4,9.500)+pl('M7 11.500l13.500 6M8.500 12v6.500')+pl('M2.500 20.800h19',1.6),
 k5:ZAHL(5),k10:ZAHL(10),
 fleiss:pl('M4 5.500h16v15H4zM4 10h16M8.500 3v4M15.500 3v4',1.9)+pl('M8.500 15l2.500 2.500 4.500-4.700'),
 dran:pl('M12 3c1 4 5 5 5 11a5 5 0 0 1-10 0c0-3 2-4 2-6 2 1 2 2 3 4 1-2 1-5 0-9z')};
const pikt=(i,x,y,g)=>`<g transform="translate(${x} ${y}) scale(${g})" fill="none" stroke="#15171c" stroke-linecap="round" stroke-linejoin="round">${ICONS[i]}</g>`;
/* Stufen für m und w. Kraft als Vielfaches des Körpergewichts, Kraft und Wiederholungen angelehnt an die Vergleichswerte von Strength Level
   (setforset.com/blogs/news/strength-standards-for-men-women, Stand 2021; Schrägbank, Dips, Curl, Beinheben, Hip Thrust und Waden von strengthlevel.com, Dezember 2026): Silber etwa Stufe 3 von 5, Gold Stufe 4, Legende Stufe 5. Der Rest sind eigene Stufen.
   weg: nicht mehr zu holen, wer es schon hat, behält es */
const AB=[
 {id:'bank',b:'Brust',n:'Bankdrücken',i:'bank',m:[1,1.25,1.55,1.95],w:[.6,.8,1.1,1.5],rel:1},
 {id:'knie',b:'Vordere Oberschenkel und Po',n:'Kniebeuge',i:'knie',m:[1.3,1.6,2.05,2.5],w:[.9,1.15,1.6,2.05],rel:1},
 {id:'heben',b:'Unterer Rücken, Nacken und Unterarme',n:'Kreuzheben',i:'heben',m:[1.6,1.9,2.4,2.9],w:[1.1,1.35,1.85,2.4],rel:1},
 {id:'druck',b:'Schultern',n:'Schulterdrücken',i:'druck',m:[.65,.8,1.05,1.3],w:[.4,.5,.7,.95],rel:1},
 {id:'drei',weg:1,n:'Kraftdreikampf',i:'kraft',m:[4,4.75,6,7.3],w:[2.6,3.3,4.5,5.9],rel:1,x:'Bankdrücken, Kniebeuge und Kreuzheben zusammen'},
 {id:'klimm',n:'Klimmzüge am Stück',b:'Breiter und oberer Rücken',i:'klimm',m:[10,15,22,31],w:[3,6,12,20]},
 {id:'liege',weg:1,n:'Liegestütze am Stück',i:'liege',m:[30,45,65,90],w:[12,20,33,50]},
 {id:'k5',n:'5 km Laufen',i:'k5',m:[1620,1440,1260,1080],w:[1800,1620,1410,1215],zeit:1},
 {id:'k10',n:'10 km Laufen',i:'k10',m:[3420,3060,2700,2280],w:[3780,3420,3000,2580],zeit:1},
 {id:'fleiss',n:'Trainingstage in 12 Monaten',i:'fleiss',m:[100,150,200,250],w:[100,150,200,250]},
 {id:'dran',weg:1,n:'Wochen in Folge mit 3 Trainings',i:'dran',m:[8,16,30,52],w:[8,16,30,52]},
 {id:'tonne',weg:1,n:'Bewegtes Gewicht',i:'kraft',m:[250,500,1000,2000],w:[150,300,600,1200],e:'Tonnen'},
 {id:'siege',n:'Gewonnene Challenges',i:'sieg',m:[3,10,25,50],w:[3,10,25,50]},
 {id:'schraeg',b:'Obere Brust',n:'Schrägbankdrücken (Kurzhantel)',i:'schraeg',m:[.42,.5,.63,.77],w:[.25,.3,.42,.55],rel:1,x:'Es zählt das Gewicht einer Hantel'},
 {id:'dips',b:'Trizeps und untere Brust',n:'Dips (Beugestütz) am Stück',i:'dips',m:[15,20,31,43],w:[5,9,18,29]},
 {id:'curl',b:'Bizeps',n:'Bizepscurl (Langhantel)',i:'curl',m:[.5,.6,.8,1],w:[.3,.37,.55,.75],rel:1},
 {id:'bauch',b:'Bauch und Hüftbeuger',n:'Beinheben im Hängen am Stück',i:'bauch',m:[12,17,28,39],w:[10,14,23,33]},
 {id:'hip',b:'Po und hintere Oberschenkel',n:'Hip Thrust (Langhantel)',i:'hip',m:[1.35,1.7,2.5,3.5],w:[1.25,1.55,2.25,3.1],rel:1},
 {id:'waden',b:'Waden',n:'Wadenheben stehend mit Gewicht',i:'waden',m:[1.3,1.6,2.25,3],w:[.95,1.2,1.8,2.45],rel:1}];
/* Reihenfolge in der Übersicht */
const ABTEIL=[['Brust',['bank','schraeg']],['Rücken',['klimm','heben']],['Schultern',['druck']],['Arme',['dips','curl']],['Bauch',['bauch']],['Beine und Po',['knie','hip','waden']],['Laufen',['k5','k10']],['Dranbleiben',['fleiss','siege']]];
const EHREN={sieg:3,brust:AB.length*10+4,gurt:AB.length*10+4},abVon=c=>{const a=AB[Math.floor(c/10)-1],s=c%10;return a&&s>=1&&s<=4?{a,s}:null};
const schild=(i,s)=>`<path d="M12 1l10 3v10c0 7-5 11-10 13C7 25 2 21 2 14V4z" fill="${RFARBE[s]}" stroke="#15171c" stroke-width="1.600" stroke-linejoin="round"/>${pikt(i,3.7,4.9,.69)}`;
const wappen=(i,s)=>`<svg class="wap" viewBox="0 0 24 28" aria-hidden="true" ${s?'':'style="opacity:.45"'}>${schild(i,s)}</svg>`;
/* Alles, was die Figur zusätzlich trägt. o: Maße aus figure() */
function tracht(l,o){
 const {C,sh,s,hy,rx,ry,ne,foot,wa,hi,handX,wy,torsoY,st}=o,z=r1,r={hinten:'',kragen:'',brust:'',gurt:'',maske:'',kopf:''},b=abVon(l.brust),g=abVon(l.gurt),sieg=l.sieg;
 if(sieg===3){
  const W=handX+10,y=foot-3,saum=`M${z(C-s-2)} ${z(sh+4)}Q${z(C-W-2)} ${z(wy)} ${z(C-W)} ${y}H${z(C+W)}Q${z(C+W+2)} ${z(wy)} ${z(C+s+2)} ${z(sh+4)}Z`;
  r.hinten=`<path d="${saum}" fill="#9c1230" ${st}/><path d="M${z(C-W)} ${y-12}H${z(C+W)}V${y}H${z(C-W)}Z" fill="#fff" ${st}/>${Array.from({length:9},(_,i)=>`<path d="M${z(C-W+(i+.5)*2*W/9)} ${y-9}v5" stroke="#15171c" stroke-width="2.400" stroke-linecap="round"/>`).join('')}`;
  const k=q=>`M${C} ${z(sh+20)}Q${z(C+q*s*.55)} ${z(sh+22)} ${z(C+q*(s+5))} ${z(sh+17)}Q${z(C+q*(s+3))} ${z(sh-1)} ${z(C+q*(ne+3))} ${z(sh-9)}Q${z(C+q*ne*.8)} ${z(sh+5)} ${C} ${z(sh+8)}Z`;
  r.kragen=[-1,1].map(q=>`<path d="${k(q)}" fill="#fff" ${st}/>${[.35,.62,.88].map((t,i)=>`<path d="M${z(C+q*s*t)} ${z(sh+[13,11,8][i])}v4" stroke="#15171c" stroke-width="2.400" stroke-linecap="round"/>`).join('')}`).join('')+`<circle cx="${C}" cy="${z(sh+14)}" r="5" fill="#f2b632" ${st}/>`;
  const kb=hy-ry+9,w=rx*.86,ho=hy-ry-17;
  r.kopf=`<path d="M${z(C-w)} ${z(kb)}L${z(C-w-4)} ${z(ho+5)}L${z(C-w*.5)} ${z(ho+14)}L${C} ${z(ho)}L${z(C+w*.5)} ${z(ho+14)}L${z(C+w+4)} ${z(ho+5)}L${z(C+w)} ${z(kb)}Q${C} ${z(kb-6)} ${z(C-w)} ${z(kb)}Z" fill="#f2b632" ${st}/>${[[C-w-4,ho+4],[C,ho-1],[C+w+4,ho+4]].map(([x,y])=>`<circle cx="${z(x)}" cy="${z(y)}" r="3" fill="#fff3c4" stroke="#15171c" stroke-width="1.600"/>`).join('')}<circle cx="${C}" cy="${z(kb-10)}" r="3.200" fill="#d3202f" stroke="#15171c" stroke-width="1.400"/>${[-1,1].map(q=>`<circle cx="${z(C+q*w*.55)}" cy="${z(kb-8.500)}" r="2.400" fill="#1c9fb0" stroke="#15171c" stroke-width="1.400"/>`).join('')}`;
 }
 if(sieg===2){
  const W=handX+4,y=foot-42;
  r.hinten=`<path d="M${z(C-s-1)} ${z(sh+4)}Q${z(C-W-6)} ${z(wy-10)} ${z(C-W)} ${y}Q${z(C-W*.66)} ${y+13} ${z(C-W*.33)} ${y}T${z(C+W*.33)} ${y}T${z(C+W)} ${y}Q${z(C+W+6)} ${z(wy-10)} ${z(C+s+1)} ${z(sh+4)}Z" fill="#f07a13" ${st}/>`;
  r.kragen=[-1,1].map(q=>`<path d="M${z(C+q*(ne-1))} ${z(sh-6)}Q${z(C+q*(s*.7))} ${z(sh-4)} ${z(C+q*(s+3))} ${z(sh+12)}Q${z(C+q*s*.55)} ${z(sh+11)} ${z(C+q*4)} ${z(sh+9)}Z" fill="#f07a13" ${st}/>`).join('')+`<circle cx="${C}" cy="${z(sh+9)}" r="6.500" fill="#ffc933" ${st}/><path d="M${C+1.500} ${z(sh+4.500)}l-4 5h3l-1 4 4-5.500h-3z" fill="#15171c"/>`;
  r.maske=`<path d="M${z(C-rx+1)} ${z(hy-7)}Q${C-10} ${z(hy-12)} ${C} ${z(hy-6)}Q${C+10} ${z(hy-12)} ${z(C+rx-1)} ${z(hy-7)}Q${z(C+rx-2)} ${z(hy+7)} ${C+9} ${z(hy+7)}Q${C+3} ${z(hy+6)} ${C} ${z(hy+1)}Q${C-3} ${z(hy+6)} ${C-9} ${z(hy+7)}Q${z(C-rx+2)} ${z(hy+7)} ${z(C-rx+1)} ${z(hy-7)}Z" fill="#23262e" stroke="#15171c" stroke-width="1.600" stroke-linejoin="round"/>`;
 }
 if(sieg===1)r.kopf=[-1,1].map(q=>Array.from({length:7},(_,i)=>{const a=Math.PI*(.02+i*.066),x=C+q*Math.cos(a)*(rx+2),y=hy-7-Math.sin(a)*(ry-2),dreh=q*(-62+i*-9);return [-1,1].map(k=>`<ellipse cx="${z(x+k*2.600)}" cy="${z(y-3)}" rx="3" ry="7" transform="rotate(${z(dreh*.6+k*28)} ${z(x)} ${z(y)})" fill="${k>0?'#e2b53a':'#f7d774'}" stroke="#15171c" stroke-width="1.300"/>`).join('')}).join('')).join('');
 if(g){const y=torsoY(.76),w=wa*.72+hi*.28+1.500;r.gurt=`<path d="M${z(C-w)} ${z(y)}Q${C} ${z(y+5)} ${z(C+w)} ${z(y)}L${z(C+w+1)} ${z(y+15)}Q${C} ${z(y+21)} ${z(C-w-1)} ${z(y+15)}Z" fill="#4a2c1a" ${st}/><rect x="${C-16}" y="${z(y-6)}" width="32" height="31" rx="7" fill="${RFARBE[g.s]}" ${st}/>${pikt(g.a.i,z(C-12.6),z(y-3.1),1.05)}`}
 const by=sieg>=2?sh+25:sh+20;
 if(b)r.brust=`<g transform="translate(${z(C-21.6)} ${z(by-5)}) scale(1.8)">${schild(b.a.i,b.s)}</g>`;
 else if(l.brust>=1&&l.brust<=3)r.brust=`<path d="M${z(C-ne-1)} ${z(sh-2)}L${C-3} ${z(by+13)}h6L${z(C+ne+1)} ${z(sh-2)}" fill="none" stroke="#1c45bf" stroke-width="5" stroke-linejoin="round"/><circle cx="${C}" cy="${z(by+20)}" r="10" fill="${RFARBE[l.brust]}" ${st}/><path d="${STERN}" transform="translate(${z(C-6)} ${z(by+13.700)}) scale(.5)" fill="#15171c"/>`;
 return r;
}
/* Werte für die Abzeichen aus allen abgehakten Trainings */
const ABNAME={bank:/^bankdrücken( weiter griff)? \(langhantel\)$/,knie:/^(squat \(langhantel\)|full squat|front squat)$/,heben:/^(kreuzheben \(langhantel\)|sumo kreuzheben)$/,druck:/^(sitzendes )?schulterdrücken \(langhantel\)$/,klimm:/^(klimmzug|chin up)( \(gewichtet\)| an ringen| im weiten griff)?$/,schraeg:/^schrägbankdrücken \(kurzhantel\)$/,dips:/^((brust|trizeps) dips( \(gewichtet\))?|dips an ringen)$/,curl:/^bizepscurl \((langhantel|sz stange)\)$/,bauch:/^beinheben hängend$/,hip:/^hip thrust \((langhantel|multipresse)\)$/,waden:/^wadenheben stehend \((langhantel|multipresse|maschine)\)$/,liege:/^(liegestütz( enger griff| \(gewichtet\)| an den ringen)?|diamant liegestütz)$/};
let abAlt=[],abE;
function abWerte(){
 const neu=[real.train,real.days,real.app.preise,G.ueb,heuteK()];if(abAlt.length&&neu.every((x,i)=>x===abAlt[i]))return abE;
 const v=Object.fromEntries(AB.map(a=>[a.id,0]));
 for(const s of Object.values(real.train)){if(s.d>heuteK())continue;const g=gewAm(s.d);
  for(const e of s.ex||[]){if(e.c)continue;const k=uebKey(eintragVon(e.n)?.n||e.n),id=Object.keys(ABNAME).find(x=>ABNAME[x].test(k)),t=typVon(e);
   for(const q of e.sets){if(!zaehlt(q))continue;const wh=Math.min(1000,num(q.wh));if(!wh)continue;const kg=bewegt(e,q,g);if(t==='kgw')v.tonne+=kg*wh/1000;
    if(id&&!AB.find(a=>a.id===id).rel){if(t!=='hilf')v[id]=Math.max(v[id],wh)}else if(id&&g)v[id]=Math.max(v[id],kg/g)}}}
 v.tonne=Math.floor(v.tonne);if(v.bank&&v.knie&&v.heben)v.drei=v.bank+v.knie+v.heben;
 const c=meineWerte().c.lauf||{};v.k5=c[5000]||0;v.k10=c[10000]||0;
 const tage=[...new Set(Object.values(real.train).map(s=>s.d))].filter(d=>d<=heuteK()).sort();
 for(let i=0,j=0;i<tage.length;i++){while(zw(tage[j],tage[i])>=365)j++;v.fleiss=Math.max(v.fleiss,i-j+1)}
 const wo={};for(const d of tage){const x=unkey(d),m=key(add(x,-((x.getDay()+6)%7)));wo[m]=(wo[m]||0)+1}
 let kette=0,vor='';for(const m of Object.keys(wo).sort()){if(wo[m]<3){kette=0;continue}kette=vor&&zw(vor,m)===7?kette+1:1;vor=m;v.dran=Math.max(v.dran,kette)}
 v.siege=Object.values(preise().l).filter(x=>x?.g).length;abAlt=neu;return abE=v;
}
const preise=()=>({l:real.app.preise?.l||{},a:real.app.preise?.a||{},an:real.app.preise?.an||{}});
const abGrenzen=a=>a[real.prof.sex==='w'?'w':'m'];
const abStufe=(a,v)=>{let s=0;for(const [i,g] of abGrenzen(a).entries())if(a.zeit?v>0&&v<=g:v>=g-1e-9)s=i+1;return s};
const abHab=a=>Math.min(4,preise().a[a.id]||0);
const abText=(a,v)=>a.zeit?uhrzeit(v):a.rel?`${de(v,2)}-faches Körpergewicht`:`${de(v)}${a.e?' '+a.e:''}`;
const abAb=(a,v)=>a.zeit?`in höchstens ${uhrzeit(v)}`:a.rel?`ab dem ${de(v,2)}-fachen Körpergewicht`:`ab ${abText(a,v)}`;
const siege=()=>{const o={w:0,m:0,j:0},v={w:0,m:0,j:0};for(const x of Object.values(preise().l))if(x&&o[x.s]!==undefined){if(x.g)o[x.s]++;if(x.v)v[x.s]++}return{g:o,v}};
/* Einen Preis trägt man nur, bis man die nächste Challenge derselben Länge nicht gewinnt. Challenges ohne aktiven Gegner ändern nichts */
const haelt=(s,l=preise().l)=>{const e=Object.values(l).filter(x=>x?.s===s&&(x.g||x.o)),d=e.reduce((a,x)=>x.d>a?x.d:a,'');return e.some(x=>x.d===d&&x.g)};
/* Stufe einer Challenge nach ihrer echten Länge. Unter fünf Tagen gibt es nichts zu gewinnen */
const chStufe=c=>{const t=zw(c.von,c.bis)+1;return t>=300?'j':t>=25?'m':t>=5?'w':''};
const preisText=c=>{const s=chStufe(c);return s?`${PREIS[s][0]} für den Sieg, ${MEDN[s]} für alle, die das Ziel ganz schaffen`:'nichts, Preise gibt es ab fünf Tagen'};
/* Sieg: Platz 1 (Gleichstand zählt für alle), mindestens die Hälfte geschafft und mindestens ein Gegner war aktiv. Medaille: Ziel ganz geschafft, auch allein */
function ergebnis(c){
 const l=rang(c),m=l.find(p=>p.ich),t=zw(c.von,c.bis)+1;if(!m)return{g:0,v:0};
 const teil=c.art==='plus'?m.s.tage/t:m.s.sum/c.ziel,tm=teamStand(c,l);let g=0,o;
 if(tm){const i=tm.findIndex(x=>x.ich);o=i>=0&&tm[1-i].wert>0;g=i>=0&&tm[1-i].wert>0&&tm[i].wert>=tm[1-i].wert&&m.s.sum>0}
 else{o=l.some(p=>!p.ich&&p.s.sum>0);g=m.platz===1&&o}
 return{g:g&&teil>=.5?1:0,v:teil>=1?1:0,...(o?{o:1}:{})};
}
let ehreBusy=false;
async function pruefEhre(){
 if(H.state!=='ok'||G.state==='load'||G.demo||H.demo||ehreBusy||!real.prof.sex)return;
 const p=preise(),d={};
 if(G.state==='ok')for(const c of chVon()){const s=chStufe(c);const aus=real.ch[c.id]?.raus&&real.ch[c.id].aus;if(!s||c.probe||!dabei(c)&&!aus||!zu(c)||p.l[c.id])continue;
  /* Wer mittendrin ausgestiegen ist, hat nicht gewonnen */
  const e=aus?{g:0,v:0,...(rang(c).some(x=>x.s.sum>0)?{o:1}:{})}:ergebnis(c);(d.l??={})[c.id]={s,...e,t:titel(c),d:c.bis,...(e.g||e.v?{neu:1}:{})}}
 const v=abWerte();for(const a of AB){if(a.weg)continue;const s=abStufe(a,v[a.id]);if(s>abHab(a)){(d.a??={})[a.id]=s;(d.an??={})[a.id]=s}}
 const l={...p.l,...d.l};
 if(d.l)for(const s of Object.keys(PREIS))if(haelt(s,p.l)&&!haelt(s,l)){const x=Object.values(d.l).filter(x=>x.s===s&&x.o&&!x.g).sort((a,b)=>a.d<b.d?1:-1)[0];if(x)x.weg=1}
 const ab=real.prof.look?.sieg,ablegen=ab>0&&!haelt(['w','m','j'][ab-1],l);
 if(!d.l&&!d.a&&!ablegen)return;ehreBusy=true;let ok=!d.l&&!d.a||await put('app','preise',d);if(ok&&ablegen)ok=await put('prof',null,{look:{sieg:0}});
 /* Nach einem Fehler erst später noch einmal */
 setTimeout(()=>{ehreBusy=false;if(ok)draw()},ok?300:60000);
}
/* Neues, das noch nicht gefeiert wurde */
const gefeiert=new Set;
function neueEhren(){
 const p=preise(),o=[];
 for(const [id,x] of Object.entries(p.l))if((x?.neu||x?.weg)&&PREIS[x.s]&&!gefeiert.has(id)){const k=PREIS[x.s][2];if(x.weg&&!haelt(x.s))o.push({id,w:9,verl:x.s,b:`${PREIS[x.s][0]} verloren`,t:`Nicht gewonnen: ${x.t}`,bild:{sieg:k},look:{}});if(!x.neu)continue;if(x.g)o.push({id,w:10+k,b:PREIS[x.s][0],t:`Gewonnen: ${x.t}`,bild:{sieg:k},look:haelt(x.s)?{sieg:k}:{}});if(x.v)o.push({id,w:k,b:MEDN[x.s],t:`Ganz geschafft: ${x.t}`,look:{brust:k}})}
 for(const [i,a] of AB.entries()){const s=p.an[a.id];if(s&&!gefeiert.has(a.id+s))o.push({ab:a.id,s,w:3+s,b:`${a.n}, ${RANG[s]}`,t:`Geschafft: ${abAb(a,abGrenzen(a)[s-1])}`,look:{brust:(i+1)*10+s,...(a.rel?{gurt:(i+1)*10+s}:{})}})}
 return o.sort((x,y)=>y.w-x.w);
}
function gesehen(l){const d={};for(const x of l){if(x.ab){gefeiert.add(x.ab+x.s);(d.an??={})[x.ab]=null}else{gefeiert.add(x.id);(d.l??={})[x.id]={neu:null,weg:null}}}put('app','preise',d)}
const feierLook=l=>{const o={...real.prof.look};for(const x of [...l].reverse())Object.assign(o,x.look);return o};
const feierSheet=s=>s.liste.every(x=>x.verl)?verlorenSheet(s):`<div class="blatt feier"><div class="konf" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="left:${(i*37+5)%98}%;background:${['#ffc933','#d3202f','#1c45bf','#1b7f45','#7a3fd0'][i%5]};animation-delay:${(i*13%10)/10}s"></i>`).join('')}</div>
 <h1>${s.liste.some(x=>x.w>10)?'Du hast gewonnen!':s.liste.length>1?'Das hast du dir verdient!':'Neu verdient!'}</h1><svg class="prev" viewBox="20 26 160 368" aria-hidden="true">${figure(koerper(),{...LOOK0,...(real.prof.sex==='w'?{hair:1}:{}),...feierLook(s.liste)})}</svg>
 <ul class="rows">${s.liste.slice(0,4).map(x=>`<li>${x.verl?wappen('sieg',0):ehrBild(x.bild||x.look)}<div class="g"><b>${esc(x.b)}</b><small>${esc(x.t)}</small></div></li>`).join('')}</ul>${s.liste.length>4?`<p class="soft">Dazu ${s.liste.length-4} weitere, alle unter „Deine Erfolge“.</p>`:''}<button class="cta" id="fanz">Anziehen</button><button class="ghost" data-close>Ohne Anziehen weiter</button></div>`;
const verlorenSheet=s=>`<div class="blatt feier"><h1>${s.liste.length>1?'Diese Preise sind weg':s.liste[0].verl==='j'?'Krone und Umhang sind weg':s.liste[0].verl==='m'?'Dein Heldencape ist weg':'Dein Lorbeerkranz ist weg'}</h1><svg class="prev" viewBox="20 26 160 368" aria-hidden="true">${figure(koerper(),{...LOOK0,...(real.prof.sex==='w'?{hair:1}:{}),...real.prof.look,...(haelt(['w','m','j'][(real.prof.look?.sieg||0)-1])?{}:{sieg:0})})}</svg><ul class="rows">${s.liste.map(x=>`<li>${wappen('sieg',0)}<div class="g"><b>${esc(x.b)}</b><small>${esc(x.t)}</small></div></li>`).join('')}</ul><p class="soft">${s.liste.length>1?'Gewinne die nächste Challenge gleicher Länge, dann trägst du den Preis wieder.':`Gewinne die nächste ${PREIS[s.liste[0].verl][1]}, dann trägst du ihn wieder.`} Deine Siege bleiben gezählt.</p><button class="cta" data-erfolge>Deine Erfolge ansehen</button><button class="ghost" data-close>Weiter</button></div>`;
const ehrBild=l=>{const a=abVon(l.brust);return a?wappen(a.a.i,a.s):wappen('sieg',l.sieg?3:l.brust)};
/* Übersicht: alles ansehen, anprobieren und anziehen */
const tragbar=l=>{const s=siege(),k=['w','m','j'],ab=c=>{const x=abVon(c);return!!x&&abHab(x.a)>=x.s};return(!l.sieg||haelt(k[l.sieg-1]))&&(!l.brust||(l.brust<=3?s.v[k[l.brust-1]]>0:ab(l.brust)))&&(!l.gurt||ab(l.gurt))};
function erfolgSheet(s){
 const l=s.look,sg=siege(),v=abWerte(),k=['w','m','j'],ok=tragbar(l),chip=(f,w,t,x)=>`<button id="eh-${f}${w}" data-ehre="${f},${w}" aria-pressed="${(l[f]||0)===w}">${t}${x===undefined?'':x?` <b>${x}×</b>`:' <small>offen</small>'}</button>`;
 return `<div class="top"><h1>Deine Erfolge</h1><button class="home" data-close>Schließen</button></div><div class="prevbox"><svg class="prev" viewBox="20 26 160 368" aria-hidden="true">${figure(koerper(),{...LOOK0,...(real.prof.sex==='w'?{hair:1}:{}),...l})}</svg><button class="cta" id="ehsave" ${ok?'':'disabled'}>${ok?'So anziehen':l.sieg&&sg.g[k[l.sieg-1]]&&!haelt(k[l.sieg-1])?'Verloren, hol dir den nächsten Sieg':'Nur anprobiert, noch nicht verdient'}</button></div><p class="err" id="perr" role="alert"></p>
 <div class="card"><h2>Siege gegen Freunde</h2><p class="soft">Jede gewonnene Challenge bringt einen Preis für deine Figur. Du trägst ihn, bis du die nächste Challenge gleicher Länge nicht gewinnst oder mittendrin aussteigst. Tipp einen an, um ihn anzuprobieren.</p><div class="chips">${chip('sieg',0,'Nichts')}${k.map((x,i)=>chip('sieg',i+1,`${PREIS[x][0]} (${ {w:'Woche',m:'Monat',j:'Jahr'}[x]})${sg.g[x]&&!haelt(x)?' <small>verloren</small>':''}`,sg.g[x])).join('')}</div></div>
 <div class="card"><h2>Medaillen</h2><p class="soft">Für jede Challenge, die du ganz schaffst, auch allein.</p><div class="chips">${chip('brust',0,'Nichts')}${k.map((x,i)=>chip('brust',i+1,MEDN[x],sg.v[x])).join('')}</div></div>
 <div class="card"><h2>Abzeichen</h2><p class="soft">Vier Stufen: Bronze, Silber, Gold und Legende. Kraft zählt im Verhältnis zum Körpergewicht, und Frauen und Männer haben bei Kraft und Laufen eigene Stufen.${real.prof.teilen&&real.prof.werte!==true?' Freunde sehen sie nur, wenn du auch deine Bestwerte teilst.':''}</p>${real.prof.sex&&!gewAm(heuteK())?'<p class="err">Trag unter Gesundheit dein Gewicht ein, sonst zählen die Kraft-Abzeichen nicht.</p>':''}${[...ABTEIL,['Frühere Abzeichen',AB.filter(a=>a.weg&&abHab(a)).map(a=>a.id)]].filter(x=>x[1].length).map(([t,ids])=>`<h3>${t}</h3><ul class="rows abz">${ids.map(id=>{const i=AB.findIndex(a=>a.id===id),a=AB[i],h=abHab(a),g=abGrenzen(a),z=g[h],w=v[a.id],c=(i+1)*10+(h||1),an=f=>Math.floor((l[f]||0)/10)===i+1;
  return `<li>${wappen(a.i,h)}<div class="g"><b>${a.n}${h?`, ${RANG[h]}`:''}</b><small>${a.b?a.b+'. ':''}${a.x?a.x+'. ':''}${w?'Du: '+abText(a,w)+'. ':''}${a.weg?'Bleibt dir erhalten':h<4?`${RANG[h+1]} ${abAb(a,z)}`:'Höchste Stufe erreicht'}</small>${h<4&&!a.weg?`<div class="bar chbar"><i style="width:${w?Math.min(100,(a.zeit?z/w:w/z)*100):0}%"></i></div>`:''}<div class="chips"><button id="eh-b${i}" data-ehre="brust,${c}" aria-pressed="${an('brust')}">Shirt</button><button id="eh-g${i}" data-ehre="gurt,${c}" aria-pressed="${an('gurt')}">Gürtel</button></div></div></li>`}).join('')}</ul>`).join('')}</div>`;
}
/* Kurz auf der Challenge-Seite */
const erfolgKarte=()=>{const s=siege().g,n=s.w+s.m+s.j,h=AB.filter(a=>abHab(a)&&!a.weg);return `<button class="card erf" id="auf-erfolge" data-erfolge><span class="g"><h2>Deine Erfolge</h2><small>${n===1?'1 Sieg':n+' Siege'}, ${h.length} von ${AB.filter(a=>!a.weg).length} Abzeichen</small></span>${h.sort((a,b)=>abHab(b)-abHab(a)).slice(0,3).map(a=>wappen(a.i,abHab(a))).join('')||wappen('sieg',0)}<span aria-hidden="true">›</span></button>`};
/* Freund antippen: ganze Figur, Siege und Abzeichen */
const ehreOk=v=>({siege:Object.fromEntries(['w','m','j'].map(k=>[k,Number.isInteger(v.siege?.[k])&&v.siege[k]>0?Math.min(999,v.siege[k]):0])),abz:Object.fromEntries(AB.filter(a=>Number.isInteger(v.abz?.[a.id])&&v.abz[a.id]>=1&&v.abz[a.id]<=4).map(a=>[a.id,v.abz[a.id]]))});
const lookOeff=()=>{const l=lookOk(real.prof.look);if(real.prof.werte!==true){if(l.brust>3)delete l.brust;delete l.gurt}return l};
const ehreOeff=()=>({siege:siege().g,...(real.prof.werte===true?{abz:Object.fromEntries(AB.filter(a=>abHab(a)).map(a=>[a.id,abHab(a)]))}:{})});
function freundSheet(s){
 const p=andere().find(x=>x.id===s.id),fd=G.leute[s.id];if(!p&&fd)return`<div class="top"><h1>${esc(fd.n)}</h1><button class="home" data-close>Schließen</button></div><p>${istFreund(fd.id)?'Mehr siehst du, sobald dein Freund die App wieder öffnet.':'Ihr seid keine Freunde. Du siehst nur, was ihr in gemeinsamen Challenges schafft.'}</p>${ichWill(fd.id)?'':frKn(fd.id,'an',erWill(fd.id)?'Annehmen':'Anfrage schicken')}`;if(!p)return'<div class="top"><h1>Freund</h1><button class="home" data-close>Schließen</button></div><p>Dieses Profil ist nicht mehr da.</p>';
 const f=p.fem?1:0,sg=p.siege||{},ab=AB.filter(a=>p.abz?.[a.id]);
 return `<div class="top"><h1>${esc(p.n)}</h1><button class="home" data-close>Schließen</button></div><div class="card"><svg class="prev" viewBox="20 26 160 368" aria-hidden="true">${figure({...shape(null,null,null,null,f),fem:f},{...(f?{hair:1}:{}),...lookOk(p.look)})}</svg></div>
 ${p.gym?`<button class="cta" data-besuch="${esc(p.id)}">Gym besuchen</button>`:''}
 <div class="card"><h2>Siege</h2><ul class="rows">${['j','m','w'].map(k=>`<li>${wappen('sieg',sg[k]?PREIS[k][2]:0)}<div class="g"><b>${PREIS[k][1]}</b><small>${sg[k]?sg[k]+'-mal gewonnen':'Noch kein Sieg'}</small></div></li>`).join('')}</ul></div>
 <div class="card"><h2>Abzeichen</h2>${ab.length?`<ul class="rows">${ab.map(a=>`<li>${wappen(a.i,p.abz[a.id])}<div class="g"><b>${a.n}</b><small>${RANG[p.abz[a.id]]}</small></div></li>`).join('')}</ul>`:'<p class="soft">Hier ist noch nichts zu sehen.</p>'}</div>${G.demo?'':`<button type="button" class="ghost" id="fweg-${esc(p.id)}" data-frweg="${esc(p.id)}">${s.sicher===p.id?'Wirklich entfernen?':'Freund entfernen'}</button>`}`;
}
document.addEventListener('click',e=>{
 const fr=e.target.closest('[data-fr]');if(fr&&!e.target.closest('.card button:not([data-fr])')){fr.dataset.fr==='ich'?openSheet({kind:'erfolge',look:{...real.prof.look}}):openSheet({kind:'freund',id:fr.dataset.fr});return}
 const b=e.target.closest('button'),s=H.sheet;if(!b)return;
 if('erfolge' in b.dataset){if(s?.kind==='feier')close();openSheet({kind:'erfolge',look:{...real.prof.look}})}
 else if(b.dataset.ehre&&s?.kind==='erfolge'){const [f,w]=b.dataset.ehre.split(',');s.look[f]=f!=='sieg'&&+w>3&&s.look[f]===+w?0:+w;neuSheet(b.id)}
 else if(b.id==='ehsave'&&tragbar(s.look))commit([[['echt','prof'],{look:Object.fromEntries(['sieg','brust','gurt'].map(k=>[k,s.look[k]||0]))}]],'Angezogen');
 else if(b.id==='fanz'&&s?.kind==='feier'){const l=feierLook(s.liste);close();put('prof',null,{look:Object.fromEntries(['sieg','brust','gurt'].filter(k=>l[k]!==undefined).map(k=>[k,l[k]]))}).then(ok=>ok&&toast('Angezogen'))}
});
/* ---------- Ende Siege, Medaillen und Abzeichen ---------- */
/* ---------- Teams ---------- */
/* Regeln: te = {r:[Personen],b:[Personen]}. Es zählt der Durchschnitt je Mitspieler, damit auch ungleich große Teams fair sind */
const TEAMS=[['r','Rot','#e23a48'],['b','Blau','#4f78ee']];
const teOk=t=>{if(!t||typeof t!=='object')return;const l=k=>Array.isArray(t[k])?t[k].filter(i=>typeof i==='string').slice(0,60):[],r=l('r'),b=l('b').filter(i=>!r.includes(i));return r.length&&b.length?{r,b}:undefined};
function teamStand(c,l){
 if(!c.te)return null;
 return TEAMS.map(([k,n,f])=>{const m=l.filter(p=>c.te[k].includes(p.ich?H.uid||'ich':p.id)),sum=m.reduce((a,p)=>a+p.s.sum,0);return{k,n:'Team '+n,f,m,ich:m.some(p=>p.ich),wert:m.length?Math.round(sum/m.length*10)/10:0}});
}
const teamLage=(c,t)=>{const [a,b]=t[0].wert>=t[1].wert?t:[t[1],t[0]];return a.wert===b.wert?'Beide Teams liegen gleichauf':`${a.n} führt, im Schnitt ${kurz(c,a.wert)} zu ${de(b.wert,1)}`};
const teamBlock=(c,t)=>{const mx=Math.max(1,...t.map(x=>x.wert));return `<div class="teams">${t.map(x=>`<div><div class="kz"><b>${x.n}${x.ich?', dein Team':''}</b><span>${x.m.length?`Ø ${esc(kurz(c,x.wert))}`:'noch niemand'}</span></div><div class="bar"><i style="width:${x.wert/mx*100}%;background:${x.f}"></i></div><small>${esc(x.m.map(p=>p.n).join(', '))}</small></div>`).join('')}</div>`};
/* Auswahl im Schritt Freunde: s.team = {an, m:{Person:'r'|'b'}, fest:[schon verteilte]} */
function teamVon(s){return s.team??=(()=>{const c=s.id&&chMit(s.id),m={};if(c?.te)for(const k of['r','b'])for(const i of c.te[k])m[i]=k;else if(H.uid)m[H.uid]='r';return{an:!!c?.te,m,fest:c?.te?Object.keys(m):[]}})()}
const teamKn=(t,i)=>TEAMS.map(([k,n])=>`<button type="button" class="tk ${k}" id="tk-${esc(i)}-${k}" data-tk="${esc(i)},${k}" aria-pressed="${t.m[i]===k}">${n}</button>`).join('');
function auslosen(s,ids){
 const t=teamVon(s),da=ids.filter(i=>t.m[i]&&!t.fest.includes(i)),l=(da.length?da:ids).filter(i=>i!==H.uid);if(!t.fest.includes(H.uid))l.push(H.uid);
 for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}
 const n={r:0,b:0};for(const i of t.fest)n[t.m[i]]++;let z=Math.random()<.5?'r':'b';for(const i of l){const k=n.r===n.b?z:n.r<n.b?'r':'b';t.m[i]=k;n[k]++}
}
document.addEventListener('click',e=>{const b=e.target.closest('button'),s=H.sheet;if(!b||!s||(s.kind!=='chfr'&&!(s.kind==='chneu'&&s.schritt)))return;const d=b.dataset,t=teamVon(s);
 if(d.tk){const [i,k]=d.tk.split(',');if(t.m[i]===k&&i!==H.uid)delete t.m[i];else t.m[i]=k;neuSheet(b.id)}
 else if(d.tan){t.an=d.tan==='1';neuSheet(b.id)}
 else if(b.id==='tlos'){auslosen(s,[...$('sheet').querySelectorAll('[data-person]')].map(x=>x.dataset.person));neuSheet('tlos')}
});
/* ---------- Ende Teams ---------- */
/* ---------- Trainingsfortschritt ---------- */
/* Jeder Bereich wächst von 0 bis 1: gut zur Hälfte aus Kraftzuwachs, der Rest aus geschafften Sätzen der letzten acht Wochen */
const BEREICH={brust:'Brust',schultern:'Schultern',arme:'Arme',ruecken:'Rücken',bauch:'Bauch',beine:'Beine'};
const MUSKEL=[[/ski.?erg/,{ruecken:1,arme:.6,bauch:.4}],[/ruderergo|rudermasch/,{ruecken:1,beine:.6}],[/bankdr|brust|butterfly|flieg|flys|liegest|push ?up|dips/,{brust:1,arme:.4,schultern:.3}],[/schulter|seitheb|frontheb|military|überkopf|arnold|face ?pull/,{schultern:1,arme:.3}],[/trizeps|bizeps|curl|hammer|unterarm/,{arme:1}],[/latzug|latzieh|ruder|klimmz|pull ?up|rücken|shrug|hyperext/,{ruecken:1,arme:.4}],[/kreuzheb|deadlift/,{ruecken:.7,beine:.8}],[/kniebeug|squat|bein|waden|ausfallschr|lunge|hip ?thrust|glute|gesäß|laufen|jogg|sprint|radfahr|fahrrad|treppe/,{beine:1}],[/crunch|sit-?up|plank|bauch|russian|core|rumpf/,{bauch:1}],[/ganzkörper|burpee/,{brust:.5,schultern:.5,arme:.5,ruecken:.5,bauch:.5,beine:.5}]];
function trifft(name,g){ /* g: selbst gewählter Bereich */
 if(BEREICH[g])return{[g]:1};
 const kt=eintragVon(name);if(kt){const o={[MUS[kt.p][2]]:1};for(const m of kt.s)o[MUS[m][2]]=Math.max(o[MUS[m][2]]||0,.4);return o}
 const fp=fertigVon(name);if(fp)return Object.fromEntries(fp.map(m=>[MUS[m][2],1]));
 const t=String(name).toLowerCase().replace(/drücken/g,'dr').replace(/(bein|knie)heben/g,'bauch').replace(/(bein|leg) ?curls?/g,'bein').replace(/schulterdr\S*/g,'schulter'),o={};
 for(const [r,w] of MUSKEL)if(r.test(t))for(const k in w)o[k]=Math.max(o[k]||0,w[k]);return o;
}
function fortschritt(train){
 const ab=key(add(T,-56)),out={},ue={};for(const k in BEREICH)out[k]={saetze:0,plus:0,wert:0};
 for(const s of Object.values(train).sort((a,b)=>a.d<b.d?-1:1)){
  if(s.d>key(T))continue;const neu=s.d>=ab;
  if(!s.ex?.length){if(neu){const w=trifft(s.name);for(const k in w)out[k].saetze+=6*w[k]}continue}
  for(const e of s.ex){if(e.c){if(neu&&e.sets.some(q=>q.ok)){const w=trifft(e.n);for(const k in w)out[k].saetze+=6*w[k]}continue}
   const ok=e.sets.filter(q=>zaehlt(q)&&satzDa(q));if(!ok.length)continue;let w=trifft(e.n,e.g);
   if(eintragVon(e.n)?.gr==='Cardio'){if(neu){const n=Math.min(6,ok.reduce((a,q)=>a+cardioLast(e,q),0));for(const k in w)out[k].saetze+=n*w[k]}continue}if(e.m&&!Object.keys(w).length){w={};e.m.forEach((m,i)=>{const b=MUS[m]?.[2];if(b)w[b]=Math.max(w[b]||0,i?.4:1)})}
   if(neu)for(const k in w)out[k].saetze+=ok.length*w[k];
   /* Geschätzte Höchstkraft: bewegtes Gewicht mal Wiederholungen umgerechnet. Ohne Gewicht zählen die Wiederholungen, sonst Zeit oder Distanz */
   const t=typVon(e),art=['zeit','kgz','dz'].includes(t)?' zeit':['dist','mz','kgm'].includes(t)?' km':ok.some(q=>bewegt(e,q,gewAm(s.d))>0)?'':' ohne',kraft=Math.max(...ok.map(q=>art===' zeit'?sekunden(q):art===' km'?kmVon(q):art?num(q.wh):bewegt(e,q,gewAm(s.d))*(1+Math.min(30,num(q.wh))/30)));if(!(kraft>0))continue;
   const id=uebKey(e.n)+(art||(t==='hilf'||t==='zus'?' koerper':'')),u=ue[id]??={w,start:kraft,jetzt:0,mal:0,faktor:art?.4:1};
   u.mal++;if(neu)u.jetzt=Math.max(u.jetzt,kraft)}}
 for(const k in out){let a=0,b=0;for(const u of Object.values(ue))if(u.mal>1&&u.jetzt&&u.w[k]>=.5){a+=u.w[k]*lim((u.jetzt/u.start-1)*u.faktor,0,1);b+=u.w[k]}
  const o=out[k];o.plus=b?a/b:0;o.saetze=Math.round(o.saetze);o.wert=lim(.45*lim(o.saetze/80)+.55*lim(o.plus/.4)*lim(o.saetze/12))}
 return out;
}
const stufe=o=>Math.floor(o.wert*10+1e-9);
const kraftNow=()=>{if(H.demo){const f=H.demo.fort||{};return Object.fromEntries(Object.keys(BEREICH).map(k=>[k,{saetze:Math.round(80*(f[k]||0)),plus:.4*(f[k]||0),wert:+(f[k]||0)}]))}return kraftAlt()};
let kraftA=[],kraftE;const kraftAlt=()=>{const n=[real.train,real.days,G.ueb,key(T)];if(!kraftA.length||n.some((x,i)=>x!==kraftA[i])){kraftA=n;kraftE=fortschritt(real.train)}return kraftE};
/* Muskeln kommen nur aus dem Training: ohne Training 0, dann mit dem Schnitt aller Bereiche. Größe, Gewicht und Körperfett bestimmen den Rest */
const koerper=()=>{const f=kraftNow(),fem=real.prof.sex==='w'?1:0,W=Object.keys(BEREICH).map(k=>f[k].wert);return{fem,...shape(val('h'),val('w'),val('kf'),null,fem),M:.95*W.reduce((a,b)=>a+b,0)/W.length,...Object.fromEntries(Object.keys(BEREICH).map(k=>[k,f[k].wert]))}};
/* Fenster hinter dem Symbol über der Figur */
function kraftSheet(){
 const f=kraftNow();return `<div class="blatt"><div class="top"><h1>Dein Fortschritt</h1><button class="home" data-close>Schließen</button></div><p class="soft">Deine Figur startet ohne Muskeln und wird dort immer muskulöser, wo du trainierst und stärker wirst. Nach langer Pause geht es wieder zurück.</p><ul class="rows" id="kraft">${Object.entries(BEREICH).map(([k,t])=>{const o=f[k],n=stufe(o);return `<li><div class="g"><div class="kz"><b>${t}</b><span>Stufe ${n} von 10</span></div><div class="bar"><i style="width:${Math.round(o.wert*100)}%;background:var(--s0)"></i></div><small>${o.saetze?`${de(o.saetze)} ${o.saetze===1?'Satz':'Sätze'} in 8 Wochen${o.plus>=.005?`, ${de(o.plus*100)} % stärker`:''}`:'Noch kein Training in den letzten 8 Wochen'}</small></div></li>`}).join('')}</ul></div>`;
}
/* Meldung nach dem Training, wenn ein Bereich eine Stufe höher ist */
function aufstieg(id,s){const a=fortschritt(real.train),b=fortschritt({...real.train,[id]:s}),h=Object.keys(BEREICH).filter(k=>stufe(b[k])>stufe(a[k])).sort((x,y)=>stufe(b[y])-stufe(b[x]));return h.length?`Stark! ${h.slice(0,2).map(k=>`${BEREICH[k]}: Stufe ${stufe(b[k])}`).join(', ')}`:'Stark, Training geschafft!'}
/* ---------- Ende Trainingsfortschritt ---------- */

/* ---------- Termine ---------- */
/* Eigene Termine: termin/<id> {n,d,v,b,w}. Übernommene Kalender: ics/<id> {d:'JJJJ-MM',k:Kalender,e:[{d,n,v,b}]} */
/* Alle gesetzlichen Feiertage in Deutschland. [Name, wo er gilt], ohne Ort: bundesweit */
const FEST={'01-01':['Neujahr'],'01-06':['Heilige Drei Könige','Baden-Württemberg, Bayern und Sachsen-Anhalt'],'03-08':['Internationaler Frauentag','Berlin und Mecklenburg-Vorpommern'],'05-01':['Tag der Arbeit'],'08-08':['Augsburger Friedensfest','Augsburg'],'08-15':['Mariä Himmelfahrt','Saarland und Teilen Bayerns'],'09-20':['Weltkindertag','Thüringen'],'10-03':['Tag der Deutschen Einheit'],'10-31':['Reformationstag','Brandenburg, Bremen, Hamburg, Mecklenburg-Vorpommern, Niedersachsen, Sachsen, Sachsen-Anhalt, Schleswig-Holstein und Thüringen'],'11-01':['Allerheiligen','Baden-Württemberg, Bayern, Nordrhein-Westfalen, Rheinland-Pfalz und Saarland'],'12-25':['1. Weihnachtstag'],'12-26':['2. Weihnachtstag']},
 OSTERN={'-2':['Karfreitag'],0:['Ostersonntag','Brandenburg'],1:['Ostermontag'],39:['Christi Himmelfahrt'],49:['Pfingstsonntag','Brandenburg'],50:['Pfingstmontag'],60:['Fronleichnam','Baden-Württemberg, Bayern, Hessen, Nordrhein-Westfalen, Rheinland-Pfalz, Saarland und Teilen von Sachsen und Thüringen']};
function feiertage(d){
 const y=d.getFullYear(),m=d.getMonth(),t=d.getDate(),a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b>>2)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c>>2)-h-c%4)%7,n=h+l-7*((a+11*h+22*l)/451|0)+114;
 const o=Math.round((Date.UTC(y,m,t)-Date.UTC(y,(n/31|0)-1,n%31+1))/864e5);
 return[FEST[key(d).slice(5)],OSTERN[o],m===10&&d.getDay()===3&&t>15&&t<23&&['Buß- und Bettag','Sachsen'],y===2028&&m===5&&t===17&&['75. Jahrestag des Volksaufstands','Berlin']].filter(Boolean).map(([n,wo])=>({n,f:wo?'Feiertag nur in '+wo:'Feiertag in ganz Deutschland'}));
}
function termine(d){
 const fei=feiertage(d),nur=s=>s.toLowerCase().replace(/[^a-zäöüß0-9]/g,''),doppelt=(e,k)=>!e.v&&fei.length&&(/feiertag|holiday/i.test(k)||fei.some(f=>nur(e.n).startsWith(nur(f.n))));
 const k=key(d),l=Object.entries(real.termin).filter(([,t])=>t.w?t.d<=k&&unkey(t.d).getDay()===d.getDay():t.d===k).map(([id,t])=>({id,...t}));
 for(const m of Object.values(real.ics))if(m.d===k.slice(0,7))for(const e of m.e)if(e.d===k&&!doppelt(e,m.k))l.push({...e,k:m.k});
 return[...fei,...l.sort((a,b)=>(a.v||'')<(b.v||'')?-1:1)];
}
const zeit=t=>t.v?t.v+(t.b?' bis '+t.b:''):'Ganztägig';
function termCard(){
 const l=termine(sel),wd=fmt(sel,{weekday:'long'}),alt=['tn','tv','tb'].map(i=>$(i)?.value||''),an=$('tw')?.checked,tag=key(sel),gleich=termCard.tag===tag;termCard.tag=tag;
 $('term').innerHTML=`<h2>Termine</h2>${l.length?`<ul class="rows">${l.map(t=>`<li><div class="g"><b>${esc(t.n)}</b><small>${esc(t.f||zeit(t))}${t.w?`, jeden ${wd}`:''}${t.k?', '+esc(t.k):''}</small></div>${t.id?`<button class="ghost edit" id="td-${esc(t.id)}" data-termdel="${esc(t.id)}">Löschen</button>`:''}</li>`).join('')}</ul>`:'<p class="soft">Nichts vor an diesem Tag. Einen Termin kannst du gleich hier eintragen.</p>'}
 <form id="tform" novalidate><h3>Termin eintragen</h3><label>Name<input id="tn" maxlength="60" autocomplete="off" placeholder="z. B. Arbeit oder Uni"></label><div class="two"><label>Von<input type="time" id="tv"></label><label>Bis<input type="time" id="tb"></label></div><label class="check"><input type="checkbox" id="tw">Jeden ${wd} wiederholen</label><p class="err" id="terr" role="alert"></p><button class="cta">Termin speichern</button></form>`;
 if(gleich){['tn','tv','tb'].forEach((i,j)=>$(i).value=alt[j]);$('tw').checked=!!an}
}
const kalender=()=>[...new Set(Object.values(real.ics).map(m=>m.k))];
function icsCard(){
 $('icsliste').innerHTML=kalender().map((k,i)=>`<li><div class="g"><b>${esc(k)}</b><small>${de(Object.values(real.ics).filter(m=>m.k===k).reduce((a,m)=>a+m.e.length,0))} Termine übernommen</small></div><button class="ghost edit" id="kd-${i}" data-kaldel="${esc(k)}">Entfernen</button></li>`).join('');
}
/* Kalenderdatei lesen. Gibt Termine von vor 31 Tagen bis in 366 Tagen zurück, Uhrzeiten in der Zeit dieses Geräts */
function readIcs(text){
 const L=text.replace(/\r?\n[ \t]/g,'').split(/\r?\n/),ev=[];let e=null,tief=0,name='';
 const un=s=>s.replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1').trim();
 for(const z of L){const m=/^([A-Za-z-]+)((?:;(?:[^":;]|"[^"]*")*)*):(.*)$/.exec(z);if(!m)continue;const [,K0,par,v]=m,K=K0.toUpperCase();
  if(K==='BEGIN'){if(v==='VEVENT')e={ex:[]};else if(e)tief++;continue}
  if(K==='END'){if(v==='VEVENT'){if(e?.s)ev.push(e);e=null;tief=0}else if(e)tief--;continue}
  if(!e){if(K==='X-WR-CALNAME')name=un(v);continue}if(tief)continue;
  const tz=/TZID="?([^";:]+)/i.exec(par)?.[1],dt=x=>{const q=/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?/.exec(x);return q&&{w:Date.UTC(+q[1],q[2]-1,+q[3],+(q[4]||0),+(q[5]||0)),tag:!q[4],tz:q[7]?'UTC':tz}};
  if(K==='DTSTART')e.s=dt(v);else if(K==='DTEND')e.e=dt(v);else if(K==='DURATION')e.du=v;else if(K==='SUMMARY')e.n=un(v);else if(K==='UID')e.u=v;else if(K==='STATUS')e.st=v;else if(K==='RRULE')e.r=Object.fromEntries(v.split(';').map(x=>x.split('=')));else if(K==='EXDATE')e.ex.push(...v.split(',').map(dt).filter(Boolean).map(x=>x.w));else if(K==='RECURRENCE-ID')e.rid=dt(v)?.w}
 /* Ortszeit einer Zeitzone in echten Zeitpunkt umrechnen */
 const echt=(w,tz)=>{const d=new Date(w);if(!tz)return new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes());if(tz==='UTC')return d;
  try{const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}),off=t=>{const p=Object.fromEntries(f.formatToParts(t).map(x=>[x.type,+x.value]));return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-t};let t=w-off(w);t=w-off(t);return new Date(t)}catch{return echt(w)}};
 const D=864e5,von=Date.UTC(T.getFullYear(),T.getMonth(),T.getDate())-31*D,bis=von+397*D,WT=['SU','MO','TU','WE','TH','FR','SA'],out=[],weg={};let rest=0;
 for(const x of ev)if(x.rid!==undefined)(weg[x.u]??=new Set).add(x.rid);
 const hm=d=>`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
 const nimm=(x,w)=>{const len=x.e?x.e.w-x.s.w:x.du?(([,W,Dd,Hh,Mm])=>((+W||0)*7+(+Dd||0))*D+(+Hh||0)*36e5+(+Mm||0)*6e4)(/^\+?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(x.du)||[]):0,n=(x.n||'Termin').slice(0,80);
  if(x.s.tag){for(let t=w;t<w+Math.max(D,len);t+=D)if(t>=von&&t<=bis)out.push({d:new Date(t).toISOString().slice(0,10),n});return}
  const a=echt(w,x.s.tz),b=new Date(+a+len);out.push({d:key(a),n,v:hm(a),b:len?hm(b):''})};
 for(const x of ev){if(x.st==='CANCELLED')continue;const s=x.s.w,lang=x.e?Math.max(0,x.e.w-s):0,R=x.r;
  if(!R||x.rid!==undefined){if(s+lang>=von&&s<=bis)nimm(x,s);continue}
  const iv=Math.max(1,+R.INTERVAL||1),u=R.UNTIL&&/^(\d{4})(\d\d)(\d\d)/.exec(R.UNTIL),end=Math.min(bis,u?Date.UTC(+u[1],u[2]-1,+u[3])+D-1:bis),max=+R.COUNT||Infinity,by=R.BYDAY?.split(','),b0=new Date(s),raus=new Set([...x.ex,...(weg[x.u]||[])]);let c=0;
  const wst=(WT.indexOf(R.WKST||'MO')+7)%7,wo=t=>Math.floor((t/D+4-wst)/7);
  if(!['DAILY','WEEKLY','MONTHLY','YEARLY'].includes(R.FREQ)||R.BYSETPOS||R.BYYEARDAY||R.BYWEEKNO){rest++;continue}
  const md=R.BYMONTHDAY?.split(',').map(Number),mo=R.BYMONTH?.split(',').map(Number);
  for(let t=s;t<=end&&c<max;t+=D){const d=new Date(t),last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate(),tag=d.getUTCDate(),wt=WT[d.getUTCDay()],mdiff=(d.getUTCFullYear()-b0.getUTCFullYear())*12+d.getUTCMonth()-b0.getUTCMonth();
   const passt=()=>by.some(y=>{const q=/^([+-]?\d+)?(\w\w)$/.exec(y);return q&&q[2]===wt&&(!q[1]||(R.FREQ==='WEEKLY'||R.FREQ==='DAILY')||(+q[1]>0?Math.ceil(tag/7)===+q[1]:Math.ceil((last-tag+1)/7)===-q[1]))}),mt=()=>md.some(y=>y>0?y===tag:last+y+1===tag);
   if(mo&&!mo.includes(d.getUTCMonth()+1))continue;
   let ok;
   if(R.FREQ==='DAILY')ok=Math.round((t-s)/D)%iv===0&&(!by||passt())&&(!md||mt());
   else if(R.FREQ==='WEEKLY')ok=(wo(t)-wo(s))%iv===0&&(by?passt():d.getUTCDay()===b0.getUTCDay());
   else{const p=R.FREQ==='MONTHLY'?mdiff%iv===0:(d.getUTCFullYear()-b0.getUTCFullYear())%iv===0&&(mo||d.getUTCMonth()===b0.getUTCMonth());ok=p&&(by||md?(!by||passt())&&(!md||mt()):tag===b0.getUTCDate())}
   if(!ok)continue;c++;if(!raus.has(t)&&t+lang>=von)nimm(x,t)}}
 return{name,list:out.sort((a,b)=>a.d+(a.v||'')<b.d+(b.v||'')?-1:1),rest};
}
async function takeIcs(file){
 const sag=t=>$('icsinfo').textContent=t;
 if(file.size>2e7)return sag('Die Datei ist zu groß.');
 let r;const text=await file.text();if(!/BEGIN:VCALENDAR/.test(text))return sag('Das ist keine Kalenderdatei. Sie muss auf .ics enden.');
 try{r=readIcs(text)}catch{return sag('Diese Datei konnte ich nicht lesen.')}
 if(!r.list.length)return sag('In dieser Datei gibt es keine Termine für die nächsten zwölf Monate.');
 const k=(r.name||file.name.replace(/\.ics$/i,'')).slice(0,60),nach={};for(const e of r.list)(nach[e.d.slice(0,7)]??=[]).push(e);
 const alt=Object.entries(real.ics).filter(([,m])=>m.k===k),h=[...k].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(36),jetzt=new Set;
 sag('Termine werden übernommen …');
 try{for(const m in nach){const id=h+'-'+m;jetzt.add(id);await store(['echt','ics',id],{d:m,k,e:nach[m]})}
  for(const [id] of alt)if(!jetzt.has(id))await store(['echt','ics',id],null);
  sag(`${de(r.list.length)} Termine aus „${k}“ übernommen.${r.rest?` ${r.rest} Termine mit ungewöhnlicher Wiederholung fehlen.`:''}`)}
 catch{sag('Nicht alles wurde gespeichert. Versuch es bitte noch einmal.')}
}
document.addEventListener('change',e=>{if(e.target.id==='icsfile'&&e.target.files[0]){takeIcs(e.target.files[0]);e.target.value=''}});
let sicherT=null;
document.addEventListener('click',e=>{const b=e.target.closest('button'),x=b&&(b.dataset.termdel||b.dataset.kaldel);if(!x){sicherT=null;return}
 if(sicherT!==x){sicherT=x;b.textContent='Wirklich?';return}
 sicherT=null;if(b.dataset.termdel){const z=rueck('termin',x);put('termin',x,null);toast('Termin gelöscht',z)}else{const l=Object.entries(real.ics).filter(([,m])=>m.k===x);for(const [id] of l)put('ics',id,null);toast('Kalender entfernt',()=>{for(const [id,m] of l)put('ics',id,m);toast('Wieder da')})}});
document.addEventListener('submit',e=>{if(e.target.id!=='tform')return;const n=$('tn').value.trim(),v=$('tv').value,b=$('tb').value,bad=t=>$('terr').textContent=t;
 if(!n)return bad('Trag bitte einen Namen ein.');if(b&&!v)return bad('Trag bitte auch den Beginn ein.');
 const t={n,d:key(sel),v,b,w:$('tw').checked};termCard.tag='';put('termin',neuId(),t);month();toast('Termin eingetragen')});
/* ---------- Ende Termine ---------- */

function draw(){
 /* Im Training liegt alles andere verdeckt, close() zeichnet es danach */
 if(draw.ok&&!$('train').hidden&&$('sheet').hidden)return;
 $('date').textContent=fmt(T,{weekday:'long',day:'numeric',month:'long'});
 const mon=add(T,-((T.getDay()+6)%7));
 $('week').innerHTML=[0,1,2,3,4,5,6].map(i=>{const d=add(mon,i),st=state(d);return `<button class="${st} ${diff(d)?'':'now'}" data-day="${diff(d)}" aria-label="${fmt(d,{weekday:'long',day:'numeric',month:'long'})}${st==='done'?', trainiert':st?', Training geplant':''}">${fmt(d,{weekday:'short'})}<b>${d.getDate()}</b><i></i></button>`}).join('');
 const w=planOf(T),ds=sessions(key(T)),warten=H.state==='load'||H.state==='slow',next=[1,2,3,4,5,6,7,8,9,10,11,12,13].map(i=>add(T,i)).find(planOf);
 $('today').innerHTML=S.ses?`<small>Training läuft</small><h2>${esc(S.ses.name)}</h2><button id="tgo">Weiter</button>`:ds.length?`<small>Heute geschafft</small><h2>${esc(ds.map(x=>x.name).join(' und '))}</h2>`:warten?'<small>Dein Plan</small><h2>Wird geladen …</h2>':w?`<small>Training heute${esc(uhr(w))}</small><h2>${esc(w.name)}</h2><button id="tgo">Starten</button>`:'<small>Heute ist nichts geplant</small><h2>Ruhetag</h2><button id="planen">Planen</button>';
 tippMal();
 $('agenda').innerHTML=`${offeneMeds().map(([,m])=>`<li><span>${esc(m.t&&m.t.length<8?m.t:'Heute')}</span><b>${esc(m.n)} nehmen</b></li>`).join('')}${supListe(key(T)).filter(x=>!supDa(x.k,key(T))).map(x=>`<li><span>${x.t}</span><b>${esc(x.s.n)} nehmen</b></li>`).join('')}${termine(T).map(t=>`<li><span>${esc(t.v||'Heute')}</span><b>${esc(t.n)}</b></li>`).join('')}${chVon().filter(c=>c.art==='plus'&&laeuft(c)&&dabei(c)&&!c.probe).map(c=>`<li><span>Heute</span><b>${esc(menge(c,zielAm(c,heuteK())))}${stand(c,meinTage(c)).heute?', erledigt':''}</b></li>`).join('')}${next?`<li><span>${diff(next)===1?'Morgen':fmt(next,{weekday:'short',day:'numeric'})}</span><b>${esc(planOf(next).name+uhr(planOf(next)))}</b></li>`:''}`;
 {const l=[...$('agenda').children];if(l.length>3&&!$('agenda').dataset.auf){for(const x of l.slice(2))x.remove();$('agenda').insertAdjacentHTML('beforeend',`<li><button data-mehrheute>${l.length-2} weitere ansehen</button></li>`)}}
 $('sstate').textContent=H.state==='ok'?'':H.state==='load'?'Deine Daten werden geladen …':H.state==='slow'?'Deine Daten sind gerade nicht erreichbar. Ich versuche es weiter.':'Speichern geht hier gerade nicht. Prüf deine Internetverbindung.';
 const ek=key(add(T,eat));$('fsum').innerHTML=kcalHTML(ek)+'<small class="mehr">Genaue Nährwerte ›</small>';$('etitle').textContent=eat===0?'Heute':eat===-1?'Gestern':fmt(add(T,eat),{weekday:'short',day:'numeric',month:'long'});$('enext').disabled=eat===0;
 essenSeite(ek);if(offenE()){if(['mahl','vor','naehr'].includes(H.sheet.teil)){const p=document.activeElement?.id;neuSheet(p)}else malTreffer()}
 health();
 einfKarte();
 chDraw();
 pruefMuenzen();gymMal();
}
const ICON={h:'<path d="M3 12h4l2-5 4 10 2-5h6"/>',e:'<path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 21V3c-3 1-4 5-4 9h4"/>',p:'<path d="M12 5v14M5 12h14"/>',c:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5H4c0 4 1 5 3 5M17 5h3c0 4-1 5-3 5M12 14v4M8 21h8"/>',f:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M18 14c2 1 3 3 3 6"/>'};
$('nav').innerHTML=[['h','Gesundheit',0,''],['e','Essen',1,'m'],['p','Training',null,'plus'],['c','Challenges',3,'m'],['f','Freunde',4,'']].map(([i,t,g,c])=>`<button class="${c}" ${g===null?'id="plus" aria-label="Training starten"':`data-go="${g}"`}><span><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i]}</svg></span>${t}</button>`).join('');
const mark=()=>document.querySelectorAll('nav [data-go]').forEach(b=>+b.dataset.go===page?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const go=(i,jump)=>{i=Math.max(0,Math.min(4,i));main.scrollTo({left:i*main.clientWidth,behavior:jump||calm.matches?'instant':'smooth'});if(jump){const x=i!==page;page=i;mark();if(x)besuch()}};
main.addEventListener('scroll',()=>{const i=Math.round(main.scrollLeft/main.clientWidth);if(i!==page){page=i;mark();besuch()}},{passive:true});
let wide=0;const ro=new ResizeObserver(()=>{if(main.clientWidth!==wide){wide=main.clientWidth;go(page,true)}});

/* ---------- Gesundheit ---------- */
/* Felder: Schlüssel -> [Name, Einheit, kleinster, größter sinnvoller Wert, Nachkommastellen] */
const HF={h:['Größe','cm',100,250,0],w:['Gewicht','kg',25,350,1],kf:['Körperfett','%',2,70,1],mu:['Muskelanteil','%',10,95,1],sys:['Blutdruck, oberer Wert','mmHg',50,280,0],dia:['Blutdruck, unterer Wert','mmHg',30,180,0],bz:['Blutzucker','mg/dl',20,700,0],al:['Linker Oberarm','cm',10,90,1],ar:['Rechter Oberarm','cm',10,90,1],br:['Brust','cm',40,220,1],ba:['Bauch','cm',40,250,1],hu:['Hüfte','cm',40,250,1],bl:['Linker Oberschenkel','cm',20,130,1],rb:['Rechter Oberschenkel','cm',20,130,1],ual:['Linker Unterarm','cm',10,70,1],uar:['Rechter Unterarm','cm',10,70,1],usl:['Linker Unterschenkel','cm',15,90,1],usr:['Rechter Unterschenkel','cm',15,90,1]};
const PARTS={kopf:['Vitalwerte',['h','w','kf','mu','sys','dia','bz']],al:['Oberarmumfang',['al','ar']],ar:['Oberarmumfang',['al','ar']],ual:['Unterarmumfang',['ual','uar']],uar:['Unterarmumfang',['ual','uar']],br:['Brustumfang',['br']],ba:['Bauchumfang',['ba']],hu:['Hüftumfang',['hu']],bl:['Oberschenkelumfang',['bl','rb']],rb:['Oberschenkelumfang',['bl','rb']],usl:['Unterschenkelumfang',['usl','usr']],usr:['Unterschenkelumfang',['usl','usr']]};
const VIEWS=[['Gewicht',['w']],['Körperfett',['kf']],['Muskelanteil',['mu']],['Blutdruck',['sys','dia'],['Oberer Wert','Unterer Wert']],['Blutzucker',['bz']],['Oberarme',['al','ar'],['Links','Rechts']],['Unterarme',['ual','uar'],['Links','Rechts']],['Brust',['br']],['Bauch',['ba']],['Hüfte',['hu']],['Oberschenkel',['bl','rb'],['Links','Rechts']],['Unterschenkel',['usl','usr'],['Links','Rechts']]];
/* Aussehen: Schlüssel -> [Titel, Auswahl, Reiter]. Neue Möglichkeiten nur hinten anfügen, gespeichert wird die Nummer.
   Bei Farben heißt 'app': wie in der Farbauswahl der App. Den Körperbau bestimmen nur Werte und Training. */
const LOOK={skin:['Haut',['#f6cfae','#e5ac80','#bd7f52','#8a5636','#5b3826','#fbe3d2','#d2966a'],0],
 hair:['Frisur',['Kurz','Lang','Locken','Glatze','Stoppeln','Stachelig','Dutt','Kinnlang','Pferdeschwanz'],0],color:['Haarfarbe',['#2b1d16','#6b4226','#c98f3c','#b4472a','#9a9ca3','#f0d68a','#f3f1ec','#2f6fde','#d9448f','#2e9d63'],0],eye:['Augenfarbe',['#5a3a22','#2f74c0','#3c8a4e','#7c8794','#a8752a','#15171c'],0],beard:['Bart',['Ohne','Vollbart','Schnurrbart','Dreitagebart','Kinnbart'],0],mouth:['Gesicht',['Lachen','Grinsen','Ernst'],0],glass:['Brille',['Ohne','Brille','Sonnenbrille'],0],
 top:['Oberteil',['Tanktop','T-Shirt','Hoodie'],1],shirt:['Farbe vom Oberteil',['app','#f3f1ec','#2a2d35','#d3202f','#f07a13','#ffc933','#1b7f45','#1c9fb0','#1c45bf','#7a3fd0','#cf2579'],1],hose:['Hose',['Kurz','Lang'],1],pants:['Farbe der Hose',['app','#2a2d35','#8b9099','#f3f1ec','#d3202f','#1b7f45','#1c45bf','#7a3fd0','#6d5a3f'],1],shoe:['Schuhe',['#ffffff','#2a2d35','#d3202f','#ffc933','#1c45bf','#1b7f45','#cf2579'],1],kopf:['Auf dem Kopf',['Nichts','Stirnband','Cap'],1],band:['Farbe von Stirnband und Cap',['#f3f1ec','#2a2d35','#d3202f','#ffc933','#1c45bf','#1b7f45','#7a3fd0'],1]};
const LOOK0=Object.fromEntries(Object.keys(LOOK).map(k=>[k,k==='color'?1:0]));
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const unkey=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const isNum=v=>typeof v==='number'&&isFinite(v);
/* real: gespeicherte Werte, demo: Beispiele, die nie gespeichert werden */
const real={days:{},prof:{},meds:{},food:{},train:{},plan:{},app:{},termin:{},ics:{},ch:{},speise:{},mahlz:{},supp:{},vorl:{}};
const H={demo:null,db:null,uid:null,state:'load',view:0,range:0,off:0,pick:null,sheet:null};
const cur=()=>H.demo||real;
const lastOf=(k,until)=>{if(k==='h')return isNum(cur().prof.h)?{v:cur().prof.h}:null;const ds=cur().days;for(const d of Object.keys(ds).sort().reverse())if((!until||d<=until)&&isNum(ds[d][k]))return{v:ds[d][k],d};return null};
const val=k=>lastOf(k)?.v;
const show=(k,v=val(k))=>isNum(v)?de(v,HF[k][4])+' '+HF[k][1]:null;
const when=d=>{const o=diff(unkey(d));return o===0?'heute':o===-1?'gestern':'am '+fmt(unkey(d),{day:'numeric',month:'numeric',year:'2-digit'})};

/* Figur: aus Größe, Gewicht, Körperfett und Muskelanteil werden Länge k, Fülle F und Muskeln M */
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function shape(h,w,kf,mu,fem=0){
 const cm=isNum(h)?h:fem?165:175,bmi=isNum(w)?w/(cm/100)**2:23;
 const byBmi=lim((bmi-19)/21,0,1.15),byFat=isNum(kf)?lim((kf-8-8*fem)/32,0,1.15):null;
 const F=byFat===null?byBmi:.65*byFat+.35*byBmi*Math.min(1,.35+byFat);
 const byMu=isNum(mu)?lim(mu>60?(mu-62)/28:(mu+7*fem-32)/22):null;
 const lean=isNum(kf)&&isNum(w)?lim((bmi*(1-kf/100)+3*fem-16)/9):null;
 const got=[byMu,lean].filter(x=>x!==null);
 return{k:lim(1+(cm-175)/190,.82,1.12),F,M:got.length?got.reduce((a,b)=>a+b)/got.length:.3};
}
const r1=n=>Math.round(n*10)/10;
function blob(p){ /* weiche geschlossene Linie durch alle Punkte */
 const n=p.length,g=i=>p[(i+n)%n];let s=`M${r1(p[0][0])} ${r1(p[0][1])}`;
 for(let i=0;i<n;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),t=6;s+=`C${r1(b[0]+(c[0]-a[0])/t)} ${r1(b[1]+(c[1]-a[1])/t)} ${r1(c[0]-(d[0]-b[0])/t)} ${r1(c[1]-(d[1]-b[1])/t)} ${r1(c[0])} ${r1(c[1])}`}
 return s+'Z';
}
function limb(p){ /* Punkte [x, y, halbe Breite] entlang der Mitte */
 const L=[],R=[];p.forEach(([x,y,w],i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;L.push([x+nx*w,y+ny*w]);R.unshift([x-nx*w,y-ny*w])});
 return blob([...L,...R]);
}
function figure({k,F,M:M0,fem=0,brust=0,schultern=0,arme=0,ruecken=0,bauch=0,beine=0},look,mu){ /* mu: {hinten, last} zeigt Muskeln mit Belastung statt Oberteil */
 const w=fem>.5,M=M0*(1-.25*fem),l={...LOOK0,...(w?{hair:1}:{}),...look,...(look?.sieg===3||look?.sieg===1?{kopf:0}:{}),...(look?.sieg===2?{glass:0}:{}),...(mu?{top:0,hose:0,brust:0,gurt:0}:{})},pick=x=>{const a=LOOK[x][1];return a[l[x]]||a[0]},skin=pick('skin'),hair=pick('color'),C=100,ink='#15171c';
 const shirt=pick('shirt')==='app'?'var(--red)':pick('shirt'),pants=pick('pants')==='app'?'var(--blue)':pick('pants'),tee=l.top===1,hood=l.top===2,lang=l.hose===1;
 const foot=378,hip=foot-142*k,sh=hip-104*k,ry=30,hy=sh-19-ry,aF=1+.34*arme,bF=1+.32*beine;
 const s=34+18*M+6*F-6.5*fem+(9-2*fem)*schultern+2*brust+2*ruecken,c=30+13*M+14*F-4*fem+(6-2*fem)*brust+(6-2*fem)*ruecken,wa=23+3*M+33*F-4.5*fem,hi=25+2*M+20*F+5.5*fem+2*beine;
 const au=(7.5+9*M+6*F-1.2*fem)*aF,fa=(6.3+3.2*M+4*F-.8*fem)*aF,wr=4.8+1.5*F,th=(12.5+5.5*M+10*F+1.2*fem)*bF,ca=(8.5+4*M+5*F)*bF,an=6+2*F,ne=8.5+6*M+5*F-1.5*fem;
 const st=`stroke="${ink}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`,ln=(d,o=1,w=2)=>o<=0?'':`<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" opacity="${r1(o*10)/10}"/>`;
 const torsoY=t=>sh+(hip-sh)*t,lk=mu?()=>'':ln,von=mu?.hinten;
 const elbowX=Math.max(s+9,wa+fa+5),handX=Math.max(s+13,hi+wr+9),ey=torsoY(.5),wy=torsoY(1.0),mir=(q,x)=>C+q*x;
 const arm=(q,part)=>{const p=[[mir(q,s-au*.55),sh+au*.75,au*.95],[mir(q,(s-au*.4+elbowX)/2),sh+(ey-sh)*.52,au*1.02+M*1.5],[mir(q,elbowX),ey,fa*.95],[mir(q,(elbowX*1.3+handX*.7)/2),ey+(wy-ey)*.4,fa*1.08],[mir(q,handX),wy,wr]];
  const bx=mir(q,(s-au*.4+elbowX)/2),by=sh+(ey-sh)*.5,wide=(a,n)=>a.map(([x,y,w])=>[x,y,w+n]);
  const cut=[p[0],p[1],[(p[1][0]*.6+p[2][0]*.4),p[1][1]*.6+p[2][1]*.4,p[1][2]*.75+p[2][2]*.25]];
  return `<g data-part="${part}"><ellipse cx="${r1(mir(q,handX+1))}" cy="${r1(wy+8)}" rx="${r1(wr+3.2)}" ry="10" fill="${skin}" ${st}/><path d="${limb(hood?wide(p,1.6):p)}" fill="${hood?shirt:skin}" ${st}/>${tee?`<path d="${limb(wide(cut,1.8))}" fill="${shirt}" ${st}/>`:''}${lk(`M${r1(bx-q*au*.55)} ${r1(by+au*.7)}q${r1(q*au*.6)} ${r1(au*.35)} ${r1(q*au*1.05)} ${r1(-au*.25)}`,hood||tee?0:Math.max(lim((M-.45)*2.2)*lim(1.2-F),arme*lim(1.3-F)))}${hood?ln(`M${r1(mir(q,handX)-wr-1)} ${r1(wy-6)}h${r1(2*wr+2)}`,.7):''}<path data-part="u${part}" d="${limb([...wide(p.slice(2),4),[mir(q,handX+1),wy+18,wr+5]])}" fill="transparent"/></g>`};
 const off=Math.max(hi*.5,th*.86),fx=off+3+4*F;
 const leg=(q,part)=>{const kn=hip+(foot-hip)*.5,X=x=>mir(q,x),n=lang?2:0;
  return `<g data-part="${part}"><path d="M${r1(X(fx-an-1))} ${foot-7}h${r1(q*(an*2+2))}q${r1(q*13)} 3 ${r1(q*12)} 13h${r1(-q*(an*2+15))}z" fill="${pick('shoe')}" ${st}/><path d="${limb([[X(off),hip-4,th+n],[X(off+.5),hip+(kn-hip)*.5,th*.97+n],[X((off+fx)/2),kn,ca*.98+n*1.5],[X(fx),kn+(foot-kn)*.36,ca*1.12+n],[X(fx),foot-8,an+n]])}" fill="${lang?pants:skin}" ${st}/>${lang||von?'':ln(`M${r1(X((off+fx)/2)-5)} ${r1(kn+1)}q5 4 10 0`,.55)+lk(`M${r1(X(fx+ca*.45))} ${r1(kn+(foot-kn)*.3)}q${r1(-q*2)} 10 ${r1(-q*5)} 16`,Math.max(lim((M-.45)*2)*lim(1.2-F),beine*lim(1.3-F)))+lk(`M${r1(X(off+th*.35))} ${r1(hip+(kn-hip)*.62)}q${r1(q*3)} 9 ${r1(-q*2)} 17`,beine*lim(1.3-F))}<path data-part="${q<0?'usl':'usr'}" d="${limb([[X((off+fx)/2),kn+4,ca+5],[X(fx),kn+(foot-kn)*.36,ca*1.12+5],[X(fx+3),foot+6,an+9]])}" fill="transparent"/></g>`};
 const short=q=>{const y=hip+(foot-hip)*(lang?.12:mu?.13:.3),X=x=>mir(q,x);return `M${C} ${r1(hip-15)}L${r1(X(hi+1.5))} ${r1(hip-15)}Q${r1(X(Math.max(hi,off+th)+3))} ${r1(hip+8)} ${r1(X(off+th+(lang?1:3.5)))} ${r1(y)}L${r1(X(Math.max(1.5,off-th-1)))} ${r1(y+2)}L${C} ${r1(hip+14)}Z`};
 const sideL=[[C-ne,sh-5],[C-s*.74,sh+2],[C-s+1,sh+12],[C-c,torsoY(.27)],[C-(c*(.42-.2*fem)+wa*(.58+.2*fem)),torsoY(.45)],[C-wa,torsoY(.68)],[C-hi,torsoY(.9)],[C-hi*.94,hip+6]];
 const body=blob([...sideL,...sideL.map(([x,y])=>[2*C-x,y]).reverse()]);
 const stoff=hood?0:tee?.5:1,def=Math.max(lim((M-.4)*1.9)*lim(1.15-1.5*F),bauch*lim(1.25-1.2*F))*stoff,py=torsoY(.3);
 const zone=(part,a,b)=>`<rect data-part="${part}" x="${r1(C-Math.max(c,wa,hi))}" y="${r1(a)}" width="${r1(2*Math.max(c,wa,hi))}" height="${r1(b-a)}" fill="transparent"/>`;
 const rx=24+7*F-1.2*fem,hat=l.kopf===2,curl=(r,up)=>Array.from({length:9},(_,i)=>{const a=Math.PI*(1+i/8);return `<circle cx="${r1(C+Math.cos(a)*rx)}" cy="${r1(hy-6-up+Math.sin(a)*(ry-5))}" r="${r}" fill="${hair}"/>`}).join('');
 const capD=`M${r1(C-rx-1.5)} ${r1(hy-2)}C${r1(C-rx-5)} ${r1(hy-45)} ${r1(C+rx+5)} ${r1(hy-45)} ${r1(C+rx+1.5)} ${r1(hy-2)}C${r1(C+rx-3)} ${r1(hy-14)} ${r1(C+9)} ${r1(hy-13)} ${r1(C+2)} ${r1(hy-19)}C${r1(C-6)} ${r1(hy-12)} ${r1(C-rx+3)} ${r1(hy-14)} ${r1(C-rx-1.5)} ${r1(hy-2)}Z`;
 const cap=`<path d="${capD}" fill="${hair}" ${st}/>`,igel=`<path d="M${r1(C-rx-1)} ${r1(hy-4)}${Array.from({length:7},(_,i)=>{const a=Math.PI*(1+(i+.5)/7),b=Math.PI*(1+(i+1)/7);return `L${r1(C+Math.cos(a)*(rx+9))} ${r1(hy-6+Math.sin(a)*(ry+9))}L${r1(C+Math.cos(b)*(rx+.5))} ${r1(hy-5+Math.sin(b)*(ry-3))}`}).join('')}Q${C} ${r1(hy-22)} ${r1(C-rx-1)} ${r1(hy-4)}Z" fill="${hair}" ${st}/>`;
 const hinten=(y,b)=>`<path data-part="kopf" d="M${r1(C-rx-4)} ${r1(hy-8)}Q${r1(C-rx-b)} ${r1(y-13)} ${r1(C-rx-3)} ${r1(y)}H${r1(C+rx+3)}Q${r1(C+rx+b)} ${r1(y-13)} ${r1(C+rx+4)} ${r1(hy-8)}Z" fill="${hair}" ${st}/>`;
 const bartD=`M${r1(C-rx+1)} ${r1(hy+5)}Q${r1(C-rx+5)} ${r1(hy+13)} ${C} ${r1(hy+11)}Q${r1(C+rx-5)} ${r1(hy+13)} ${r1(C+rx-1)} ${r1(hy+5)}Q${r1(C+rx)} ${r1(hy+ry+4)} ${C} ${r1(hy+ry+5)}Q${r1(C-rx)} ${r1(hy+ry+4)} ${r1(C-rx+1)} ${r1(hy+5)}Z`;
 const frisur={0:cap,1:cap,2:curl(7,4),4:`<path d="${capD}" fill="${hair}" opacity=".55"/>`,5:igel,6:cap,7:cap,8:cap}[l.hair]||'';
 const bart={1:`<path d="${bartD}" fill="${hair}" ${st}/>`,3:`<path d="${bartD}" fill="${hair}" opacity=".35"/>`,4:`<path d="M${C-8} ${r1(hy+25)}Q${C} ${r1(hy+21)} ${C+8} ${r1(hy+25)}Q${C+8} ${r1(hy+38)} ${C} ${r1(hy+39)}Q${C-8} ${r1(hy+38)} ${C-8} ${r1(hy+25)}Z" fill="${hair}" ${st}/>`}[l.beard]||'';
 const mund=[`<path d="M${C-9} ${r1(hy+14)}Q${C} ${r1(hy+24)} ${C+9} ${r1(hy+14)}Z" fill="#fff" ${st}/>`,ln(`M${C-8} ${r1(hy+15)}Q${C+2} ${r1(hy+22)} ${C+9} ${r1(hy+13)}`,1,2.4),ln(`M${C-7} ${r1(hy+17)}h14`,1,2.4)][l.mouth]||'';
 const auge=q=>`<ellipse cx="${C+q*9.5}" cy="${r1(hy-1)}" rx="4.8" ry="4.3" fill="#fff" stroke="${ink}" stroke-width="1.4"/><circle cx="${C+q*9.5}" cy="${r1(hy-.8)}" r="3.3" fill="${pick('eye')}"/><circle cx="${C+q*9.5}" cy="${r1(hy-.8)}" r="1.5" fill="${ink}"/>`;
 const brille=l.glass?`<g fill="${l.glass===2?ink:'none'}" stroke="${ink}" stroke-width="2.2">${[-1,1].map(q=>`<rect x="${C+q*10-8}" y="${r1(hy-8)}" width="16" height="13" rx="5"/>`).join('')}<path d="M${C-2} ${r1(hy-3)}h4M${C-18} ${r1(hy-4)}L${r1(C-rx)} ${r1(hy-2)}M${C+18} ${r1(hy-4)}L${r1(C+rx)} ${r1(hy-2)}"/></g>`:'';
 const kopf=l.kopf===1?`<path d="M${r1(C-rx-1)} ${r1(hy-17)}Q${C} ${r1(hy-25)} ${r1(C+rx+1)} ${r1(hy-17)}V${r1(hy-9)}Q${C} ${r1(hy-17)} ${r1(C-rx-1)} ${r1(hy-9)}Z" fill="${pick('band')}" ${st}/>`:hat?`<path d="M${r1(C-rx-3)} ${r1(hy-12)}C${r1(C-rx-4)} ${r1(hy-48)} ${r1(C+rx+4)} ${r1(hy-48)} ${r1(C+rx+3)} ${r1(hy-12)}Z" fill="${pick('band')}" ${st}/><path d="M${r1(C-rx-3)} ${r1(hy-13)}Q${C} ${r1(hy-23)} ${r1(C+rx+3)} ${r1(hy-13)}Q${r1(C+rx+7)} ${r1(hy-6)} ${r1(C+rx-2)} ${r1(hy-9)}Q${C} ${r1(hy-17)} ${r1(C-rx+2)} ${r1(hy-9)}Q${r1(C-rx-7)} ${r1(hy-6)} ${r1(C-rx-3)} ${r1(hy-13)}Z" fill="${pick('band')}" ${st}/>`:'';
 /* Kopf von hinten */
 const hinterkopf=()=>{const h=l.hair,u=hy+ry*({1:.8,7:.8,5:.35,4:.42}[h]??.5),d=`M${r1(C-rx-1.5)} ${r1(hy+2)}C${r1(C-rx-5)} ${r1(hy-46)} ${r1(C+rx+5)} ${r1(hy-46)} ${r1(C+rx+1.5)} ${r1(hy+2)}Q${r1(C+rx-1)} ${r1(u)} ${r1(C+rx*.62)} ${r1(u+4)}Q${C} ${r1(u+8)} ${r1(C-rx*.62)} ${r1(u+4)}Q${r1(C-rx+1)} ${r1(u)} ${r1(C-rx-1.5)} ${r1(hy+2)}Z`,lang=`M${r1(C-rx-2)} ${r1(hy-6)}Q${r1(C-rx-7)} ${r1(hy+ry)} ${r1(C-rx)} ${r1(sh-7)}Q${C} ${r1(sh-3)} ${r1(C+rx)} ${r1(sh-7)}Q${r1(C+rx+7)} ${r1(hy+ry)} ${r1(C+rx+2)} ${r1(hy-6)}Z`;
  const basis=h===3?'':h===4?`<path d="${d}" fill="${hair}" opacity=".55"/>`:`${h===1||h===7?`<path d="${lang}" fill="${hair}" ${st}/>`:''}<path d="${d}" fill="${hair}" ${h===1||h===7?'':st}/>`;
  const zopf=h===8?`<path d="M${C-5} ${r1(hy-12)}Q${C-17} ${r1(hy+12)} ${C-2} ${r1(sh-1)}Q${C+15} ${r1(hy+14)} ${C+5} ${r1(hy-12)}Z" fill="${hair}" ${st}/><path d="M${C-7} ${r1(hy-12)}h14" ${st}/>`:h===6&&!hat?`<circle cx="${C}" cy="${r1(hy-ry-4)}" r="11" fill="${hair}" ${st}/>`:'';
  const kappe=hat?`<path d="M${r1(C-rx-3)} ${r1(hy-4)}C${r1(C-rx-5)} ${r1(hy-50)} ${r1(C+rx+5)} ${r1(hy-50)} ${r1(C+rx+3)} ${r1(hy-4)}Q${C} ${r1(hy+2)} ${r1(C-rx-3)} ${r1(hy-4)}Z" fill="${pick('band')}" ${st}/>`:l.kopf===1?`<path d="M${r1(C-rx-1.5)} ${r1(hy-15)}Q${C} ${r1(hy-9)} ${r1(C+rx+1.5)} ${r1(hy-15)}V${r1(hy-6)}Q${C} ${r1(hy)} ${r1(C-rx-1.5)} ${r1(hy-6)}Z" fill="${pick('band')}" ${st}/>`:'';
  return (h===2&&!hat?curl(9,0)+basis+curl(7,2):h===5&&!hat?igel+basis:basis)+kappe+zopf};
 const mf=mu?muskelTeile(mu,{C,sh,s,hip,foot,ne,c,wa,hi,fem,au,fa,wr,M,th,ca,an,off,fx,elbowX,handX,ey,wy,torsoY,k,F}):null,tr=tracht(l,{C,sh,s,hy,rx,ry,ne,foot,wa,hi,handX,wy,torsoY,st}),sc=Math.min(1,(l.sieg===3?80:86)/(handX+(l.sieg===3?12:wr+4)),86/(elbowX+fa));
 const hosen=`<path data-part="hu" d="${short(-1)}${short(1)}" fill="${pants}" ${lang?'':st}/>${lang?ln(`M${C} ${r1(hip+2)}v14`,1,2.4):''}`;
 if(mu)tr.hinten=tr.kragen='';if(von)tr.maske='';
 const bild=`<g ${sc<1?`transform="translate(${r1(100-100*sc)} ${r1(390-390*sc)}) scale(${Math.round(sc*1000)/1000})"`:''}><ellipse cx="${C}" cy="386" rx="${r1(fx+an+22)}" ry="6" fill="${ink}" opacity=".16"/>${tr.hinten}
 ${von?'':l.hair===1?hinten(sh+15,13):l.hair===7?hinten(hy+ry-2,9):''}${l.hair===8&&!von?`<path data-part="kopf" d="M${r1(C+rx-8)} ${r1(hy-20)}Q${r1(C+rx+24)} ${r1(hy-26)} ${r1(C+rx+17)} ${r1(hy+12)}Q${r1(C+rx+15)} ${r1(hy+32)} ${r1(C+rx+22)} ${r1(sh+6)}Q${r1(C+rx+1)} ${r1(hy+38)} ${r1(C+rx+3)} ${r1(hy+8)}Z" fill="${hair}" ${st}/>`:''}${l.hair===6&&!hat&&!von?`<circle data-part="kopf" cx="${C}" cy="${r1(hy-ry-10)}" r="11" fill="${hair}" ${st}/>`:''}
 ${leg(-1,'bl')}${leg(1,'rb')}
 ${mu?'':hosen}
 <path d="M${r1(C-ne)} ${r1(hy+12)}V${r1(sh+8)}H${r1(C+ne)}V${r1(hy+12)}Z" fill="${skin}" ${st}/>
 <path data-part="br" d="${body}" fill="${mu?skin:shirt}" ${st}/>${mu?`<path d="M${r1(C-ne+1.2)} ${r1(sh-13)}H${r1(C+ne-1.2)}V${r1(sh+1)}H${r1(C-ne+1.2)}Z" fill="${skin}"/>${w?mf.top(shirt,st):''}${hosen}${mf.rumpf}`:''}
 ${mu?'':`<path d="M${r1(C-ne-4)} ${r1(sh-4)}Q${C} ${r1(sh+(hood?12:tee?17:27))} ${r1(C+ne+4)} ${r1(sh-4)}Q${C} ${r1(sh-9)} ${r1(C-ne-4)} ${r1(sh-4)}Z" fill="${skin}" ${st}/>
 ${[-1,1].map(q=>ln(`M${r1(C+q*3)} ${r1(py)}Q${r1(C+q*c*.5)} ${r1(py+9+4*F)} ${r1(C+q*c*.8)} ${r1(py-3)}`,hood?0:Math.max(def,brust*stoff,lim((F-.45)*1.2)*.6)*(w?0:1))+[.47,.58,.69].map(t=>ln(`M${r1(C+q*3)} ${r1(torsoY(t))}h${r1(q*wa*.36)}`,def)).join('')).join('')}${ln(`M${C} ${r1(py+2)}V${r1(torsoY(.76))}`,def)}
 ${hood?`<path d="M${r1(C-wa*.55)} ${r1(torsoY(.9))}L${r1(C-wa*.38)} ${r1(torsoY(.66))}H${r1(C+wa*.38)}L${r1(C+wa*.55)} ${r1(torsoY(.9))}Z" fill="none" ${st}/>${ln(`M${C-6} ${r1(sh+8)}v18M${C+6} ${r1(sh+8)}v18`,.8)}`:ln(`M${r1(C-wa*.66)} ${r1(torsoY(.84))}Q${C} ${r1(torsoY(.84)+4+9*F)} ${r1(C+wa*.66)} ${r1(torsoY(.84))}`,lim((F-.35)*2.5)*.8)}
 ${w&&!hood?[-1,1].map(q=>ln(`M${r1(C+q*2.5)} ${r1(py+3)}Q${r1(C+q*c*.42)} ${r1(py+14+3*F)} ${r1(C+q*c*.84)} ${r1(py)}`,.65)).join(''):''}`}
 ${tr.gurt}${tr.brust}${zone('br',sh+6,torsoY(.4))}${zone('ba',torsoY(.4),torsoY(.84))}${zone('hu',torsoY(.84),hip+8)}
 ${arm(-1,'al')}${arm(1,'ar')}${mf?mf.arme:''}${tr.kragen}
 <g data-part="kopf"><circle cx="${r1(C-rx)}" cy="${r1(hy+3)}" r="6" fill="${skin}" ${st}/><circle cx="${r1(C+rx)}" cy="${r1(hy+3)}" r="6" fill="${skin}" ${st}/>
 ${l.hair===2&&!hat?curl(9,0):''}<path d="${blob([[C,hy-ry],[C-rx*.8,hy-ry*.62],[C-rx,hy],[C-rx*(.8-.07*fem+.14*F),hy+ry*.6],[C,hy+ry+3*F],[C+rx*(.8-.07*fem+.14*F),hy+ry*.6],[C+rx,hy],[C+rx*.8,hy-ry*.62]])}" fill="${skin}" ${st}/>
 ${von?hinterkopf():`${bart}${hat?'':frisur}${tr.maske}${auge(-1)}${auge(1)}${w?ln(`M${C-14} ${r1(hy-2.5)}l-4-3M${C-12.5} ${r1(hy-4.500)}l-2.500-3.500M${C+14} ${r1(hy-2.5)}l4-3M${C+12.5} ${r1(hy-4.500)}l2.500-3.500`,1,1.8):''}${ln(`M${C-14} ${r1(hy-9)}q5-3 9 0M${C+5} ${r1(hy-9)}q5-3 9 0`,1,2.4)}${ln(`M${C} ${r1(hy+2)}q4 5-1 6`,.7)}
 ${w&&!l.beard&&l.mouth!==0?ln(`M${C-3} ${r1(hy+21.500)}q3 1.500 6 0`,.5,1.6):''}${mund}${l.beard===2?`<path d="M${C} ${r1(hy+10)}Q${C-7} ${r1(hy+8)} ${C-13} ${r1(hy+15)}Q${C-5} ${r1(hy+16)} ${C} ${r1(hy+13.5)}Q${C+5} ${r1(hy+16)} ${C+13} ${r1(hy+15)}Q${C+7} ${r1(hy+8)} ${C} ${r1(hy+10)}Z" fill="${hair}" stroke="${ink}" stroke-width="1.4"/>`:''}${brille}${kopf}`}${tr.kopf}${ln(`M${C-9} ${r1(hy+ry+6)}Q${C} ${r1(hy+ry+11)} ${C+9} ${r1(hy+ry+6)}`,l.beard===1||von?0:lim((F-.6)*3))}</g></g>`;
 return mu?bild.replace(/<(path|rect) data-part="(?!kopf)\w+"[^>]*fill="transparent"\/>/g,'').replace(/ data-part="(?!kopf)\w+"/g,''):bild;
}
/* Muskeln auf der Figur, passend zu ihren Maßen. Achsen: T Rumpf (0 Schulter, 1 Hüfte), A Arm (1 Ellbogen, 2 Handgelenk), L Bein (1 Knie, 2 Knöchel).
   [Muskel, Achse, von, bis, innen, außen]: innen und außen als Anteil der halben Breite, Minus ist die Innenseite */
const MVORN=[['bro','T',.085,.185,.07,.97],['brm','T',.19,.29,.05,.99],['bru','T',.295,.365,.07,.92],['ba','T',.415,.51,.05,.4],['ba','T',.52,.615,.05,.4],['ba','T',.625,.755,.05,.36],['bs','T',.43,.76,.5,.93],['hb','T',.875,1.03,.2,.62],
 ['gm','L',.03,.28,.6,.98],['ad','L',.2,.62,-.93,-.52],['qu','L',.2,.88,-.44,.86],['wa','L',1.12,1.62,.3,.88],['wa','L',1.12,1.55,-.88,-.34],['sv','A',.03,.38,-.86,-.06],['ss','A',.03,.4,.02,.9],['bi','A',.44,.92,-.72,.72],['ua','A',1.06,1.72,-.74,.74]],
 MHINTEN=[['or','T',.15,.345,.46,.96],['lat','T',.36,.68,.36,.95],['ur','T',.62,.85,.05,.31],['bs','T',.7,.85,.42,.93],['gm','T',.86,.94,.62,.98],['ge','T',.95,1.15,.05,.95],
 ['ad','L',.32,.66,-.95,-.55],['be','L',.32,.9,-.48,.84],['wa','L',1.08,1.6,.04,.88],['wa','L',1.08,1.6,-.88,-.04],['sh','A',.03,.38,-.86,-.06],['ss','A',.03,.4,.02,.9],['tri','A',.44,.94,-.74,.74],['ua','A',1.06,1.72,-.74,.74]];
function muskelTeile({hinten,last},{C,sh,s,hip,foot,ne,c,wa,hi,fem,au,fa,wr,M,th,ca,an,off,fx,elbowX,handX,ey,wy,torsoY}){
 const zw2=(P,v)=>{if(v<=P[0][0])return P[0].slice(1);for(let i=1;i<P.length;i++)if(v<=P[i][0]){const a=P[i-1],b=P[i],f=(v-a[0])/(b[0]-a[0]);return a.slice(1).map((x,j)=>x+(b[j+1]-x)*f)}return P.at(-1).slice(1)};
 const arm=[[0,s-au*.55,sh+au*.75,au*.95],[.5,(s-au*.4+elbowX)/2,sh+(ey-sh)*.52,au*1.02+M*1.5],[1,elbowX,ey,fa*.95],[1.5,(elbowX*1.3+handX*.7)/2,ey+(wy-ey)*.4,fa*1.08],[2,handX,wy,wr]],kn=hip+(foot-hip)*.5;
 const bein=[[0,off,hip-4,th],[.5,off+.5,hip+(kn-hip)*.5,th*.97],[1,(off+fx)/2,kn,ca*.98],[1.36,fx,kn+(foot-kn)*.36,ca*1.12],[2,fx,foot-8,an]];
 const breit=[[sh-5,ne],[sh+2,s*.74],[sh+12,s-1],[torsoY(.27),c],[torsoY(.45),c*(.42-.2*fem)+wa*(.58+.2*fem)],[torsoY(.68),wa],[torsoY(.9),hi],[hip+6,hi*.94]],innen=arm.slice(0,3).map(([,x,y,w])=>[y,x-w-1]);
 /* Sichtbare halbe Breite: der Arm liegt vor dem Rumpf */
 const T=v=>{const y=torsoY(v),b=zw2(breit,y)[0];return[0,y,y<ey?Math.min(b,zw2(innen,y)[0]):b]},ax={T,A:v=>v<0?arm[0].slice(1).map((x,j)=>x+(arm[1][j+1]-x)*v*2):zw2(arm,v),L:v=>zw2(bein,v)};
 const kappe=-.21*au/Math.hypot(arm[1][1]-arm[0][1],arm[1][2]-arm[0][2]);
 const form=(m,d)=>{const f=lastFarbe(last[m]||0);return `<path data-mus="${m}" d="${d}" fill="${f||'#15171c'}" ${f?'':'fill-opacity="0"'} stroke="#15171c" stroke-width="1.3" stroke-opacity="${f?1:.32}"/>`};
 const fleck=(q,[m,a,v0,v1,o0,o1])=>{if(a==='A'&&v0<.1)v0=kappe; /* Schulter bis oben auf den Arm */
  const P=(v,o)=>{const [x,y,w]=ax[a](v);return[C+q*(x+o*w),y]},n=v1-v0,b=o1-o0;return form(m,blob([P(v0,o0+b*.27),P(v0,o1-b*.27),P(v0+n*.28,o1),P(v0+n*.72,o1),P(v1,o1-b*.27),P(v1,o0+b*.27),P(v0+n*.72,o0),P(v0+n*.28,o0)]))};
 const alle=t=>(hinten?MHINTEN:MVORN).filter(x=>t.includes(x[1])).map(x=>fleck(-1,x)+fleck(1,x)).join(''),paar=(m,p)=>[-1,1].map(q=>form(m,blob(p.map(([x,y])=>[C+q*x,y])))).join('');
 const tw=T(.2)[2],nacken=paar('na',[[ne*.2,sh-15],[ne*.8,sh-15],[ne*.86,sh-7],[ne*.72,sh-2],[ne*.22,sh-2]]),
  trapez=hinten?paar('tra',[[1.5,sh],[ne*.8,sh],[s*.62,sh+5],[Math.min(s*.5,tw*.8),torsoY(.12)],[tw*.4,torsoY(.24)],[2,torsoY(.42)],[1.5,torsoY(.2)]]):paar('tra',[[ne*.95,sh-3],[s*.5,sh+.5],[s*.7,sh+5],[s*.42,sh+6],[ne*.6,sh+4]]);
 const top=(farbe,st)=>{const [,y0]=T(.1),[,y1,w1]=T(hinten?.33:.385),[,y2,w2]=T(.2),n=zw2(breit,torsoY(.3))[0]-1,x=q=>C+q*ne*1.25;
  return `<path d="M${r1(x(-1)-3)} ${r1(sh+1)}L${r1(x(-1)+3)} ${r1(sh)}Q${r1(C-ne*.7)} ${r1(y2)} ${C} ${r1(y2)}Q${r1(C+ne*.7)} ${r1(y2)} ${r1(x(1)-3)} ${r1(sh)}L${r1(x(1)+3)} ${r1(sh+1)}Q${r1(C+ne*1.6)} ${r1(y2)} ${r1(C+n)} ${r1(torsoY(.27))}L${r1(C+n-1)} ${r1(y1)}Q${C} ${r1(y1+5)} ${r1(C-n+1)} ${r1(y1)}L${r1(C-n)} ${r1(torsoY(.27))}Q${r1(C-ne*1.6)} ${r1(y2)} ${r1(x(-1)-3)} ${r1(sh+1)}Z" fill="${farbe}" ${st}/>`};
 return{top,rumpf:nacken+alle('TL')+trapez,arme:alle('A')};
}
const target=()=>koerper();
let now=null,anim=0,seite=false; /* seite: Rücken zeigen */
function pose(){
 const to=target(),look=cur().prof.look,from=now;cancelAnimationFrame(anim);
 const mu={hinten:seite,last:belastung()},put=()=>{$('fig').innerHTML=figure(now,look,mu)};
 if(!from||calm.matches||Object.keys(to).every(x=>Math.abs(from[x]-to[x])<.002)){now=to;put();return}
 const t0=performance.now(),step=t=>{const p=lim((t-t0)/600),e=1-(1-p)**3;now={};for(const x in to)now[x]=from[x]+(to[x]-from[x])*e;put();if(p<1)anim=requestAnimationFrame(step)};
 anim=requestAnimationFrame(step);
}

/* Übersicht */
const TAGS=[['br','Brust'],['kopf','Kopf'],['al','Linker Oberarm'],['ar','Rechter Oberarm'],['ual','Linker Unterarm'],['uar','Rechter Unterarm'],['hu','Hüfte'],['ba','Bauch'],['bl','Linker Oberschenkel'],['rb','Rechter Oberschenkel'],['usl','Linker Unterschenkel'],['usr','Rechter Unterschenkel']];
function health(){
 const tKey=key(day0()),td=cur().days[tKey]||{};
 pose();hello();profilbild();
 const tag=([p,t])=>{const v=p==='kopf'?show('h'):show(p);return `<button data-part="${p}">${t.replace(' ','<br>')}<b class="${v?'':'none'}">${v||(p==='kopf'?'Größe':'Eintragen')}</b></button>`};
 $('tagl').innerHTML=TAGS.filter((_,i)=>i%2===0).map(tag).join('');$('tagr').innerHTML=TAGS.filter((_,i)=>i%2).map(tag).join('');
 const miss=['h','w','kf'].filter(k=>!isNum(val(k))).map(k=>HF[k][0]);
 $('fighint').textContent=miss.length?`Tipp auf den Kopf und ergänze: ${miss.join(', ')}. Danach passt sich die Figur an. Tipp auf einen Muskel für Belastung und Übungen.`:'Tipp auf Kopf, Muskel oder einen Umfang am Rand.';
 const bp=isNum(td.sys)&&isNum(td.dia)?`${de(td.sys)}/${de(td.dia)}`:null;
 $('vit').innerHTML=[['w','Gewicht',isNum(td.w)?de(td.w,1):null,'kg'],['sys','Blutdruck',bp,'mmHg'],['bz','Blutzucker',isNum(td.bz)?de(td.bz):null,'mg/dl'],['kf','Körperfett',isNum(td.kf)?de(td.kf,1):null,'%'],['mu','Muskelanteil',isNum(td.mu)?de(td.mu,1):null,'%'],['sl','Schlaf',isNum(td.sl)?hm(td.sl):null,'Stunden']].map(([f,t,v,u])=>`<button data-part="${f==='sl'?'sl':'kopf'}" data-focus="${f}"><small>${t}</small>${v?`<b>${v}</b><small>${u}</small>`:'<b class="none">Eintragen</b>'}</button>`).join('');
 malMeds();
 lastKarte();schlafKarte();
 $('hstate').textContent=H.demo?'':H.state==='ok'?'Deine Werte sind gespeichert und für andere Nutzer der App nicht sichtbar.':H.state==='load'?'Deine Werte werden geladen …':H.state==='slow'?'Deine Werte sind gerade nicht erreichbar. Ich versuche es weiter.':'Speichern geht hier gerade nicht. Prüf deine Internetverbindung.';
 chart();
}

/* Verlauf */
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
function series(){
 const ks=VIEWS[H.view][1],ds=cur().days,t=day0(),slots=[];
 if(H.range===2)for(let i=11;i>=0;i--){const m=new Date(t.getFullYear(),t.getMonth()-i-12*H.off,1),pre=key(m).slice(0,7),inM=Object.keys(ds).filter(d=>d.startsWith(pre));slots.push({d:m,v:ks.map(k=>{const a=inM.map(d=>ds[d][k]).filter(isNum);return a.length?avg(a):null})})}
 else{const n=H.range?30:7;for(let i=n-1;i>=0;i--){const d=add(t,-i-n*H.off),x=ds[key(d)]||{};slots.push({d,v:ks.map(k=>isNum(x[k])?x[k]:null)})}}
 return slots;
}
const slotName=s=>H.range===2?fmt(s.d,{month:'long',year:'numeric'}):fmt(s.d,{weekday:'short',day:'numeric',month:'long'});
function chart(){
 const [name,ks,sub]=VIEWS[H.view],u=HF[ks[0]][1],dg=HF[ks[0]][4],S1=series(),has=S1.filter(s=>s.v.some(v=>v!==null)),svg=$('plot'),W=svg.clientWidth||310,HH=210;
 $('views').innerHTML=VIEWS.map((v,i)=>`<button id="v${i}" data-view="${i}" aria-pressed="${i===H.view}">${v[0]}</button>`).join('');
 document.querySelectorAll('#ranges button').forEach((b,i)=>b.setAttribute('aria-pressed',i===H.range));
 $('span').textContent=`${fmt(S1[0].d,H.range===2?{month:'short',year:'numeric'}:{day:'numeric',month:'short'})} bis ${fmt(S1[S1.length-1].d,H.range===2?{month:'short',year:'numeric'}:{day:'numeric',month:'short',year:'numeric'})}`;
 $('later').disabled=H.off===0;
 $('legend').innerHTML=sub?sub.map((t,i)=>`<span><i style="background:var(--s${i})"></i>${t}</span>`).join(''):'';
 const pick=has.includes(S1[H.pick])?S1[H.pick]:has[has.length-1];
 const txt=v=>v.map(x=>x===null?'–':ks[0]==='sl'?hm(x):de(x,dg)).join(' / ');
 $('read').innerHTML=pick?`<span class="num">${txt(pick.v)}</span> <span>${u}, ${slotName(pick)}${H.range===2?' (Durchschnitt)':''}</span>`:`<span class="soft">Für ${name} gibt es in diesem Zeitraum noch keine Werte. Sobald du etwas einträgst, erscheint hier deine Kurve.</span>`;
 svg.setAttribute('viewBox',`0 0 ${W} ${HH}`);svg.setAttribute('aria-label',pick?`${name} im Verlauf, ${has.length} Werte`:`${name}, keine Werte`);
 const all=has.flatMap(s=>s.v).filter(v=>v!==null),L=36,R=10,T0=12,B=26;
 $('tbl').innerHTML=has.slice().reverse().map(s=>`<li><div class="g">${slotName(s)}</div><b>${txt(s.v)} ${u}</b>${H.range===2?'':`<button class="ghost edit" data-part="${ks[0]==='w'||PARTS.kopf[1].includes(ks[0])?'kopf':ks[0]}" data-focus="${ks[0]}" data-date="${key(s.d)}" aria-label="${slotName(s)} ändern">Ändern</button>`}</li>`).join('');
 $('list').hidden=!has.length;svg.style.display=has.length?'block':'none';
 if(!has.length)return;
 let lo=Math.min(...all),hi=Math.max(...all);if(hi-lo<2){const m=(hi+lo)/2;lo=m-1;hi=m+1}
 const raw=(hi-lo)/3,p=10**Math.floor(Math.log10(raw)),stp=[1,2,5,10].map(x=>x*p).find(x=>x>=raw);lo=Math.floor(lo/stp)*stp;hi=Math.ceil(hi/stp)*stp;
 const X=i=>L+8+(W-L-R-16)*i/(S1.length-1),Y=v=>T0+(HH-T0-B)*(1-(v-lo)/(hi-lo));
 let o='';for(let t=lo;t<=hi+stp/2;t+=stp)o+=`<line x1="${L}" x2="${W-R}" y1="${r1(Y(t))}" y2="${r1(Y(t))}" stroke="var(--line)"/><text x="${L-7}" y="${r1(Y(t)+4)}" text-anchor="end">${de(t,1)}</text>`;
 S1.forEach((s,i)=>{const on=H.range===0||(H.range===1?(S1.length-1-i)%7===1:i%2===1);if(on)o+=`<text x="${r1(X(i))}" y="${HH-6}" text-anchor="middle">${H.range===0?fmt(s.d,{weekday:'short'}):H.range===1?fmt(s.d,{day:'numeric',month:'numeric'}):fmt(s.d,{month:'short'}).replace('.','')}</text>`});
 const pi=S1.indexOf(pick);o+=`<line x1="${r1(X(pi))}" x2="${r1(X(pi))}" y1="${T0}" y2="${HH-B}" stroke="var(--soft)"/>`;
 ks.forEach((k,j)=>{const pts=S1.map((s,i)=>s.v[j]===null?null:[X(i),Y(s.v[j]),i]).filter(Boolean);o+=`<path d="M${pts.map(q=>r1(q[0])+' '+r1(q[1])).join('L')}" fill="none" stroke="var(--s${j})" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  pts.forEach(q=>{const on=q[2]===pi;if(on||pts.length<13)o+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${on?6:4}" fill="var(--s${j})" stroke="var(--card)" stroke-width="2"/>`})});
 svg.innerHTML=o;
}
const near=e=>{const S1=series(),r=$('plot').getBoundingClientRect(),x=(e.clientX-r.left-44)/(r.width-62)*(S1.length-1);let b=null;S1.forEach((s,i)=>{if(s.v.some(v=>v!==null)&&(b===null||Math.abs(i-x)<Math.abs(b-x)))b=i});if(b!==null&&b!==H.pick){H.pick=b;chart()}};
$('plot').addEventListener('pointermove',e=>{if(e.pointerType==='mouse')near(e)});
$('plot').addEventListener('click',near);
$('plot').addEventListener('keydown',e=>{const q=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!q)return;e.preventDefault();e.stopPropagation();const S1=series(),ok=S1.map((s,i)=>s.v.some(v=>v!==null)?i:-1).filter(i=>i>=0),at=ok.includes(H.pick)?ok.indexOf(H.pick):ok.length-1;H.pick=ok[lim(at+q,0,ok.length-1)];chart()});

/* Eingabeseiten */
const str=v=>isNum(v)?String(v).replace('.',','):'';
function sheet(){
 const s=H.sheet;if(!s)return;let h='';
 if(s.kind==='part'){const [t,f]=PARTS[s.part];
  h=`<div class="top"><h1>${t}</h1><button class="home" data-close>Schließen</button></div>${s.part==='kopf'?medBox():''}<form id="pform" novalidate>${s.part==='kopf'?'<h2>Werte</h2>':''}<label>Tag<input type="date" id="pdate" value="${s.date}" max="${key(day0())}"></label>${f.map(k=>{const l=lastOf(k,s.date),d=cur().days[s.date]||{},v=k==='h'?cur().prof.h:d[k];return `<label for="f-${k}">${HF[k][0]} (${HF[k][1]})<input id="f-${k}" inputmode="decimal" autocomplete="off" value="${esc(s.vals[k]??str(v))}"><small class="hint">${k==='h'?'Gilt dauerhaft, nicht nur für diesen Tag':l&&l.d!==s.date?`Zuletzt ${show(k,l.v)} ${when(l.d)}`:''}</small></label>`}).join('')}<p class="err" id="perr" role="alert"></p><button class="cta">Speichern</button></form>${H.demo?'<small>Beispielmodus: Diese Eingabe wird nicht gespeichert.</small>':''}`}
 if(s.kind==='med'){const m=s.id?cur().meds[s.id]||{}:{},v=s.vals;
  h=`<div class="top"><h1>Medikament</h1><button class="home" data-close>Schließen</button></div><form id="mform" novalidate><label>Name<input id="f-n" maxlength="80" autocomplete="off" value="${esc(v.n??m.n??'')}"></label><label>Menge<input id="f-m" maxlength="60" autocomplete="off" placeholder="z. B. 1 Tablette" value="${esc(v.m??m.m??'')}"></label><p class="soft">Nimmst du es mehrmals am Tag, leg es für jede Uhrzeit einmal an.</p><div><h3>Wann</h3><div class="chips" role="group" aria-label="Tageszeit">${PH.map(([,t])=>`<button type="button" data-medzeit="${t.toLowerCase()}" aria-pressed="${(v.t??m.t??'').trim().toLowerCase()===t.toLowerCase()}">${t}</button>`).join('')}</div></div><label>Oder genauer<input id="f-t" maxlength="60" autocomplete="off" placeholder="z. B. 20:00 oder nach dem Essen" value="${esc(v.t??m.t??'')}"></label><p class="soft">Die App erinnert dich ab dieser Tageszeit, wenn du den Gesundheitsbereich öffnest.</p><p class="err" id="perr" role="alert"></p><button class="cta">Speichern</button></form>${s.id?'<button class="ghost" id="meddel">Medikament löschen</button>':''}${H.demo?'<small>Beispielmodus: Diese Eingabe wird nicht gespeichert.</small>':''}`}
 if(s.kind==='set')h=settings(s);
 if(s.kind==='sich')h=sichSheet(s);
 if(s.kind==='look')h=lookSheet(s);
 if(s.kind==='muskel')h=muskelSheet(s);
 if(s.kind==='fort')h=kraftSheet();
 if(s.kind==='heute')h=heuteSheet(s);
 if(s.kind==='schlaf')h=schlafSheet(s);
 if(s.kind==='neu')h=neuSheetHtml(s);
 if(s.kind==='tour')h=tourSheet(s);
 if(s.kind==='werte')h=werteSheet(s);
 if(s.kind==='ch')h=chSheet(s);
 if(s.kind==='chneu')h=chNeu(s);
 if(s.kind==='chfr')h=freundeWahl(s,titel(chMit(s.id)),'');
 if(s.kind==='einladung')h=einladSheet(s);
 if(s.kind==='frage')h=frageSheet(s);
 if(s.kind==='erfolge')h=erfolgSheet(s);
 if(s.kind==='freund')h=freundSheet(s);
 if(s.kind==='freunde'){s.sig=frSig();h=freundeSheet(s)}
 if(s.kind==='anfrage')h=anfrageSheet(s);
 if(s.kind==='feier')h=feierSheet(s);
 if(s.kind==='essen')h=essenSheet(s);
 if(s.kind==='ziel')h=zielSheet(s);
 if(s.kind==='supp')h=suppSheet(s);
 if(s.kind==='supf')h=supFenster(s);
 if(s.kind==='trink')h=trinkSheet(s);
 if(s.kind==='zneu')h=zneuFenster(s);
 if(s.kind==='erinnern')h=erinnerSheet(s);
 $('sheet').classList.toggle('fenster',['heute','anfrage','einladung','frage','feier','erinnern','supf','zneu','muskel','fort'].includes(s.kind));
 $('sheet').classList.toggle('tour',s.kind==='tour');$('sheet').style.bottom=s.kind==='tour'?$('nav').offsetHeight+12+'px':'';tourZeig(s.kind==='tour'?TOUR[s.i][3]:'');
 $('sheet').innerHTML=h;
}
const openSheet=s=>{H.sheet=s;sheet();open('sheet');if(s.focus)$('f-'+s.focus)?.focus()};
/* Nur geänderte Felder schreiben, damit nichts anderes überschrieben wird */
let bereit,letzte=Promise.resolve();const verbunden=new Promise(r=>bereit=r);
const store=(path,data)=>{const p=letzte.then(()=>schreib(path,data));letzte=p.catch(()=>{});return p};
async function schreib(path,data){
 if(H.demo&&path[0]!=='echt'){const [,kind,id]=path;if(kind==='prof')Object.assign(H.demo.prof,data);else if(data===null)delete H.demo[kind][id];else H.demo[kind][id]={...H.demo[kind][id],...data};return}
 await verbunden;if(!H.db||!H.uid)throw new Error('Speichern geht hier gerade nicht.');
 const base='data/users/'+H.uid,[,kind,id]=path,ref=kind==='prof'?H.db.doc(base+'/profile'):H.db.doc(`${base}/lists/${kind}/${id}`);
 if(data===null)return ref.delete();
 try{await ref.update(data)}catch(e){if(e?.code!=='invalid_argument')throw e;await ref.set(data)}
}
/* Vom Medikament zurück zu den Vitalwerten, schon Getipptes bleibt stehen */
const zurueck=()=>H.sheet?.kind==='part'?{...H.sheet,focus:''}:null;
let busy=false;
async function commit(jobs,msg,zur){
 if(busy)return;busy=true;const s=H.sheet,b=$('sheet').querySelector('.cta');if(b){b.disabled=true;b.textContent='Wird gespeichert …'}
 try{for(const [p,d] of jobs)await store(p,d);if(H.sheet===s){H.sheet=null;close();if(s?.zur)openSheet(s.zur);toast(H.demo&&jobs[0][0][0]!=='echt'?'Im Beispiel eingetragen':msg,zur)}}
 catch{if(H.sheet===s&&$('perr')){$('perr').textContent='Das hat nicht geklappt, der Eintrag ist nicht gespeichert. Versuch es bitte noch einmal.';if(b){b.disabled=false;b.textContent='Speichern'}}}
 busy=false;
}
function savePart(){
 const s=H.sheet,f=PARTS[s.part][1],day={},prof={},old=cur().days[s.date]||{},bad=(k,t)=>{$('perr').textContent=t;$('f-'+k).focus()};
 if(!/^\d{4}-\d\d-\d\d$/.test(s.date)||s.date>key(day0())){$('perr').textContent='Wähl bitte einen Tag bis heute.';return}
 const seen={};
 for(const k of f){const raw=$('f-'+k).value.trim().replace(',','.'),[n,u,a,b]=HF[k];let v=null;
  if(raw){v=/^\d+(\.\d+)?$/.test(raw)?+raw:NaN;if(k==='h'&&v>1&&v<2.6)v=Math.round(v*100);if(!(v>=a&&v<=b))return bad(k,`${n}: Bitte eine Zahl zwischen ${a} und ${b} ${u} eintragen.`)}
  seen[k]=v;if(k==='h'){if(v!==(cur().prof.h??null))prof.h=v}else if(v!==(old[k]??null))day[k]=v}
 if('sys' in seen){if((seen.sys===null)!==(seen.dia===null))return bad(seen.sys===null?'sys':'dia','Für den Blutdruck brauche ich beide Werte.');if(seen.sys!==null&&seen.sys<=seen.dia)return bad('sys','Beim Blutdruck muss der obere Wert größer sein als der untere.')}
 if($('f-zu')){const x=schlafLesen(s);if(!x)return;Object.assign(day,x)}
 const jobs=[];if(Object.keys(prof).length)jobs.push([['','prof'],prof]);if(Object.keys(day).length)jobs.push([['','days',s.date],{...day,d:s.date}]);
 if(!jobs.length){$('perr').textContent='Du hast noch nichts geändert.';return}
 commit(jobs,'Gespeichert');
}
document.addEventListener('click',e=>{
 const p=e.target.closest('[data-part]');if(p&&!main.inert){if(p.dataset.part==='sl'||UHR.includes(p.dataset.part)){openSheet({kind:'schlaf',date:p.dataset.date||key(day0()),vals:{},focus:p.dataset.part==='sl'?'':p.dataset.part});return}const f=p.dataset.focus||(p.dataset.part==='kopf'?'':p.dataset.part);openSheet({kind:'part',part:p.dataset.part,date:p.dataset.date||key(day0()),vals:{},focus:f});return}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.view){H.view=+d.view;H.pick=null;chart();$('v'+d.view).focus({preventScroll:true})}
 else if(d.range){H.range=+d.range;H.off=0;H.pick=null;chart()}
 else if(b.id==='earlier'||b.id==='later'){H.off=Math.max(0,H.off+(b.id==='earlier'?1:-1));H.pick=null;chart()}
 else if(b.id==='medadd')openSheet({kind:'med',vals:{},focus:'n',zur:zurueck()});
 else if(d.med)openSheet({kind:'med',id:d.med,vals:{},zur:zurueck()});
 else if(b.id==='meddel')commit([[['','meds',H.sheet.id],null]],'Medikament gelöscht',rueck('meds',H.sheet.id));
 else if(b.id==='lookgo')openSheet({kind:'look',look:{...LOOK0,...(real.prof.sex==='w'?{hair:1}:{}),...cur().prof.look}});
 else if(d.look){const [k,i]=d.look.split(',');H.sheet.look[k]=+i;neuSheet('l-'+k+i)}
 else if(b.id==='lsave')commit([[['','prof'],{look:H.sheet.look}]],'Gespeichert');
});
document.addEventListener('input',e=>{const s=H.sheet,id=e.target.id;if(!s||$('sheet').hidden)return;if(id==='pdate'){if(e.target.value){s.date=e.target.value;s.vals={};sheet();$('pdate').focus()}}else if(id.startsWith('f-')&&s.vals){s.vals[id.slice(2)]=e.target.value;$('perr').textContent=''}});
document.addEventListener('submit',e=>{
 if(e.target.id==='pform')savePart();
 if(e.target.id==='mform'){const g=i=>$('f-'+i).value.trim();if(!g('n')){$('perr').textContent='Trag bitte den Namen ein.';$('f-n').focus();return}commit([[['','meds',H.sheet.id||'m'+Date.now().toString(36)],{n:g('n'),m:g('m'),t:g('t')}]],'Gespeichert')}
});
new ResizeObserver(()=>chart()).observe($('plotbox'));
async function connect(){
 const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):null,[db,user]=await Promise.all([use('db'),use('user')]),uid=await user?.id?.();
 if(!db||!uid){H.state='off';bereit();draw();return}
 H.db=db;H.uid=uid;user.isOwner?.().then(x=>{G.besitzer=x===true;frNeu()},()=>{});bereit();const base='data/users/'+uid,fresh=new Set,slow=setTimeout(()=>{if(H.state==='load'){H.state='slow';draw()}},10000);
 const got=(n,s)=>{if(!s.metadata.fromCache)fresh.add(n);if(fresh.size===14&&H.state!=='ok'){clearTimeout(slow);H.state='ok';if(H.sheet?.kind==='set'&&!Object.keys(H.sheet.vals).length)sheet();besuch()}syncFarben();takeSes();refresh();if((n==='vorl'||n==='train'||n==='plan')&&!TV.v&&!S.ses&&!$('train').hidden)trNeuMal();ersterStart();einfWeiter()},bad=()=>{clearTimeout(slow);H.state='off';draw()};
 const all=s=>Object.fromEntries(s.docs.map(x=>[x.id,x.data()]));
 db.doc(base+'/profile').onSnapshot(s=>{real.prof=s.exists?s.data():{};got('p',s)},bad);
 for(const k of['days','food','train','plan','termin','ics'])db.collection(base+'/lists/'+k).orderBy('d','desc').limit(1000).onSnapshot(s=>{real[k]=k==='days'?mitQuellen(all(s)):all(s);got(k,s)},bad);
 for(const k of['meds','app','ch','speise','mahlz','supp','vorl'])db.collection(base+'/lists/'+k).onSnapshot(s=>{real[k]=all(s);got(k,s)},bad);
 verbindeFreunde(db);
}
/* ---------- Ende Gesundheit ---------- */
/* ---------- Essen ---------- */
/* Eintrag eines Tages: {n:Name, mk:Marke, t:Mahlzeit, g:Menge, u:Einheit, je:Bezugsmenge, r:[kcal,Eiweiß,Kohlenh.,Fett] je Bezugsmenge,
   e,p,k,f: Werte der gegessenen Menge, q:Kennung}. Ältere Einträge haben nur n,p,k,f und zählen als eine Portion.
   x: [gesättigt,einfach ungesättigt,mehrfach ungesättigt,Zucker,Ballaststoffe,Salz] in g je Bezugsmenge, null = unbekannt.
   Kennung: b… aus lebensmittel.csv, o… Strichcode aus produkte.csv, s… selbst angelegt (Liste speise). */
const MAHL=[['f','Frühstück','Früh'],['m','Mittagessen','Mittag'],['a','Abendessen','Abend'],['s','Snacks','Snack']];
const mahlName=t=>MAHL.find(x=>x[0]===t)?.[1]||'Ohne Mahlzeit';
const jetztMahl=()=>{const h=new Date().getHours();return h<11?'f':h<15?'m':h<17?'s':h<22?'a':'s'};
let eNr=0;const eId=()=>neuId()+(eNr++%1296).toString(36).padStart(2,'0');
const r1z=x=>Math.round(x*10)/10;
const leerNull=a=>a.map(v=>v===''||v===undefined?null:+v);
const werte=(s,g)=>{const x=s.r.map(v=>v*g/s.je);return{e:r1z(x[0]),p:r1z(x[1]),k:r1z(x[2]),f:r1z(x[3])}};
const speiseVon=m=>m.r?{id:m.q||'',n:m.n,mk:m.mk||'',u:m.u,je:m.je,r:[...m.r],...(m.x?{x:[...m.x]}:{})}:{id:'',n:m.n,mk:'',u:'Portion',je:1,r:[kc(m),m.p,m.k,m.f]};
const mengeText=(g,u)=>u==='Portion'?`${de(g,2)} ${g===1?'Portion':'Portionen'}`:`${de(g,1)} ${u}`;
const eintrag=(s,g,t)=>({n:s.n,...(s.mk?{mk:s.mk}:{}),...(s.id?{q:s.id}:{}),t,g,u:s.u,je:s.je,r:s.r,...(s.x?.some(v=>v!==null)?{x:s.x}:{}),...werte(s,g)});
/* z: Grundziel des Tages, damit alte Tage im Kalender ihre Farbe behalten, wenn sich das Ziel ändert */
const speicherTag=(tag,m)=>put('food',tag,{d:tag,m,...(tag===key(T)||!real.food[tag]?.z?{z:goal()}:{})});
const esse=(ms,tag)=>speicherTag(tag,Object.fromEntries(ms.map(m=>[eId(),m])));
const summe=l=>l.reduce((a,m)=>({p:a.p+m.p,k:a.k+m.k,f:a.f+m.f,e:a.e+kc(m)}),{p:0,k:0,f:0,e:0});
const makros=x=>`Eiweiß ${de(x.p)} g, Kohlenh. ${de(x.k)} g, Fett ${de(x.f)} g`;

/* Tagesziel: Grundziel plus Verbrauch aus abgehaktem Training.
   MET-Werte: 2024 Adult Compendium of Physical Activities (pacompendium.com), 1 MET = 1 kcal je kg und Stunde. Darin steckt der
   Ruheverbrauch schon. Deshalb geht für die Trainingszeit ab, was das Grundziel für diese Zeit ohnehin enthält.
   MET_TEMPO: [Meilen je Stunde, bei ruder und ski Watt; MET]. Für das Ski-Ergometer nennt die Tabelle keine Wattstufen, es rechnet wie Rudern (Schätzung). Über 225 Watt endet die Tabelle,
   der letzte Punkt bei Rudern ist mit rund 0,04 MET je Watt fortgeschrieben (Schätzung).
   SPÄTER, iPhone-App mit Apple Health: verbrauch() ist die einzige Stelle für Trainingskalorien. Gibt es für ein Training einen gemessenen
   Wert (Aktivitätsenergie des Workouts), ersetzt er trainingKcal() für genau dieses Training, nie beides addieren. Aktivitätsenergie enthält keinen
   Ruheverbrauch. Wird die Aktivitätsenergie des ganzen Tages benutzt, muss der Alltag aus dem Grundziel heraus (nur der Ruheverbrauch bleibt), sonst zählt der Alltag doppelt. */
const RUDERN=[[75,5],[125,7.5],[175,11],[225,14],[400,21]],MET_TEMPO={
 lauf:[[3.15,3.3],[4.1,6.5],[4.55,7.8],[5.1,8.5],[5.65,9],[6.15,9.3],[6.7,10.5],[7,11],[7.5,11.8],[8,12],[8.6,12.5],[9,13],[9.45,14.8],[10,14.8],[11,16.8],[12,18.5],[13,19.8],[14,23]],
 rad:[[5.5,3.5],[9.4,5.8],[11,6.8],[13,8],[15,10],[17.5,12],[21,16.8]],ruder:RUDERN,ski:RUDERN};
/* Meter je Sekunde: ohne Zeit angenommen, darunter und darüber ist die Eingabe wohl ein Tippfehler */
const TEMPO={lauf:[2.5,.8,8],rad:[5.6,1.4,20],ruder:[3.5,1.5,7],ski:[3.5,1.5,7]};
const zwischen=(l,x)=>{if(x<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(x<=l[i][0]){const [a,b]=l[i-1],[c,d]=l[i];return b+(d-b)*(x-a)/(c-a)}return l.at(-1)[1]};
const ausdauer=(c,q)=>{const m=meter(q),t=sekunden(q),[std,min,max]=TEMPO[c]||TEMPO.lauf;if(!m)return{h:0,met:0};
 const v=t&&m/t>=min&&m/t<=max?m/t:std;return{h:m/v/3600,met:zwischen(MET_TEMPO[c]||MET_TEMPO.lauf,c==='ruder'||c==='ski'?2.8*v**3:v*2.23694)}};
/* Cardio aus der Liste: Zeit, sonst aus Strecke, Etagen oder Stufen geschätzt [km je Stunde]. MET steht beim Eintrag im Katalog.
   Für Air Bike, Liegeergometer und Spinning ist der Wert geschätzt, die Tabelle nennt dort nur ähnliche Geräte */
const KMH={Gehen:5,Wandern:4,Laufband:9,Skaten:14,Skifahren:20,Crosstrainer:9,Schwimmen:2,Sprinten:22};
const cardio=(e,q)=>{const k=eintragVon(e.n),s=sekunden(q),km=kmVon(q),h=s?s/3600:km?km/(KMH[k?.n]||25):num(q.et)?num(q.et)/240:num(q.sf)/3600,v=s&&km?km/h/1.60934:0;
 return{h:Math.min(24,h),met:k?.n==='Laufband'||k?.n==='Gehen'&&v?zwischen(MET_TEMPO.lauf,v||KMH.Laufband/1.60934):k?.met||5}};
const zeitUeb=(e,q)=>{const k=eintragVon(e.n);return k?.gr==='Cardio'||k?.gr==='Ganzkörper'&&k.t==='zeit'&&sekunden(q)>0};
/* Kraft: Werte gelten samt Satzpausen. Wie schwer das Gewicht ist, unterscheidet die Tabelle nicht */
const kraftMet=n=>eintragVon(n)?.met?eintragVon(n).met:/burpee|jump|kettlebell.?swing|mountain ?climb/i.test(n)?7.5:/kniebeug|squat|kreuzheb|deadlift/i.test(n)?5:/crunch|sit.?up|plank/i.test(n)?2.8:/liegest|push.?up|klimmz|pull.?up|chin.?up|ausfallschr|lunge|(^|\W)dips?(\W|$)/i.test(n)&&!/masch|kabel|gerät/i.test(n)?3.8:3.5;
function trainingKcal(s,kg,grund){
 let e=0,ausH=0;const saetze=[],plus=(h,met)=>{e+=Math.max(0,met*kg-grund)*h};
 for(const x of s.ex||[])for(const q of x.sets||[])if(q.ok){if(x.c){const a=ausdauer(x.c,q);ausH+=a.h;plus(a.h,a.met)}else if(zeitUeb(x,q)){const a=cardio(x,q);ausH+=a.h;plus(a.h,a.met)}else saetze.push(kraftMet(x.n||''))}
 /* Zeit je Satz mit Pause: aus der gestoppten Trainingszeit, höchstens 5 Minuten. Ohne brauchbare Zeit 2,75 Minuten (Schätzung) */
 const je=saetze.length?((s.min||0)-ausH*60)/saetze.length:0,h=(je>=1?Math.min(5,je):2.75)/60;for(const m of saetze)plus(h,m);
 return e;
}
function verbrauch(tag){
 const l=sessions(tag);if(!l.length)return 0;
 const w=Object.keys(real.days).filter(d=>d<=tag&&isNum(real.days[d].w)).sort().pop(),kg=w?real.days[w].w:echt('w')||75,p=real.prof,h=echt('h');
 const grund=isNum(h)&&isNum(p.geb)?eer(kg,h,T.getFullYear()-p.geb,p.sex,p.akt)/24:kg*(ALLTAG[p.akt]||ALLTAG[0])[1];
 return Math.min(3000,Math.round(l.reduce((e,s)=>e+trainingKcal(s,kg,grund),0)/10)*10);
}
function tagesZiel(tag){
 const b=tag===key(T)?goal():real.food[tag]?.z||goal(),v=verbrauch(tag);
 return{p:b.p+Math.round(v*.1/4),k:b.k+Math.round(v*.7/4),f:b.f+Math.round(v*.2/9),v};
}


/* Lebensmittel: erst beim Öffnen der Suche laden */
const DB={b:[],p:[],ps:[],code:null,st:''};
const norm=s=>s.toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/([aou])e/g,'$1').replace(/[^a-z0-9%]+/g,' ').trim();
async function hole(d){const r=await fetch(d);if(!r.ok)throw new Error(d);return(await r.text()).trim().split('\n').slice(1)}
let dbLauf=null;
const ladeDb=()=>dbLauf??=(async()=>{
 DB.st='lade';
 try{
  const b=hole('lebensmittel.csv'),p=hole('produkte.csv');p.catch(()=>{});
  DB.b=(await b).map((z,nr)=>{const [c,n,e,pr,k,f,u,al,por,an,...x]=z.split('|'),name=al||n,s=norm(name+' '+(an||'')+' '+n);return{s,nr,z:s.replace(/ /g,''),a:norm(name),kur:!!al,o:{id:'b'+c,n:name,mk:'',u,je:100,r:[+e,+pr,+k,+f],x:leerNull(x),por:por?por.split(',').map(x=>{const i=x.lastIndexOf('=');return{t:x.slice(0,i),g:+x.slice(i+1)}}):[]}}});malTreffer();
  DB.p=await p;DB.ps=DB.p.map(z=>{const i=z.indexOf('|'),j=z.indexOf('|',i+1);return norm(z.slice(i+1,z.indexOf('|',j+1)))});DB.st='da';
 }catch{DB.st='fehler';dbLauf=null}
 malTreffer();
})();
const produkt=z=>{const [c,n,mk,e,p,k,f,sv,pk,u,...x]=z.split('|'),por=[];if(+sv&&+sv!==100)por.push({t:'1 Portion',g:+sv});if(+pk&&pk!==sv)por.push({t:'Ganze Packung',g:+pk});return{id:'o'+c,n,mk,u,je:100,r:[+e,+p,+k,+f],x:leerNull(x),por}};
const codeNorm=c=>{c=c.replace(/^0+/,'');return c.padStart(c.length>8?13:8,'0')};
function perCode(c){c=codeNorm(c);
 const eigen=Object.entries(real.speise).find(([,s])=>s.code===c);if(eigen)return eigene(eigen);
 DB.code??=new Map(DB.p.map((z,i)=>[z.slice(0,z.indexOf('|')),i]));const i=DB.code.get(c);return i===undefined?null:produkt(DB.p[i])}
const eigene=([id,s])=>({id,n:s.n,mk:s.mk||'',u:s.u,je:s.je,r:[...s.r],...(s.x?{x:[...s.x]}:{}),por:s.por||[]});
/* Portionen kennt der Eintrag nicht, deshalb hier über die Kennung */
const portionen=s=>s.por||(s.id[0]==='b'?DB.b.find(x=>x.o.id===s.id)?.o.por:s.id[0]==='o'&&DB.p.length?perCode(s.id.slice(1))?.por:real.speise[s.id]?.por)||[];
const wort=(s,q)=>s===q?0:s.startsWith(q+' ')?.5:s.startsWith(q)?1:(' '+s+' ').includes(' '+q+' ')?2:(' '+s).includes(' '+q)?3:5;
function suche(q){
 const ziffern=q.replace(/\s/g,'');if(/^\d{8,14}$/.test(ziffern)){const s=perCode(ziffern);return s?[s]:[]}
 const n=norm(q);if(!n)return[];
 const lauf=w=>{const hat=s=>w.every(x=>s.includes(x)),l=[],ganz=w.join(' ');
  for(const e of Object.entries(real.speise)){const s=norm(e[1].n+' '+(e[1].mk||''));if(hat(s))l.push([wort(s,ganz)-6,eigene(e)])}
  for(const x of DB.b)if(hat(x.s)||hat(x.z)){const a=wort(x.a,ganz),i=a===5&&(' '+x.s).includes(' '+w[0])?2.5:a;l.push([i+(x.kur?x.nr/250:3.2+x.a.length/60),x.o])}
  const da=new Set;let m=0;
  for(let i=0;i<DB.ps.length&&m<120;i++)if(hat(DB.ps[i])){const o=produkt(DB.p[i]),k=norm(o.n+o.mk)+o.r[0];if(da.has(k))continue;da.add(k);m++;l.push([wort(DB.ps[i],ganz)+2+i/12000+DB.ps[i].length/60,o])}
  return l.sort((a,b)=>a[0]-b[0]).slice(0,60).map(x=>x[1])};
 const w=n.split(' '),r=lauf(w);
 return r.length?r:lauf(w.map(x=>x.length>4?x.replace(/(en|er|n|e|s)$/,''):x));
}
/* Zuletzt gegessen: häufig, neulich und zur gleichen Mahlzeit zuerst; g = letzte Menge */
function zuletzt(t){
 const m=new Map;
 for(const d of Object.keys(real.food).sort().slice(-90))for(const x of meals(d)){const s=speiseVon(x),k=s.id||s.n+s.r,a=m.get(k)||{p:0};m.set(k,{s,g:x.r?x.g:1,p:a.p+.94**-diff(unkey(d))*(x.t===t?2.5:1)})}
 return[...m.values()].sort((a,b)=>b.p-a.p).slice(0,30);
}
const favs=()=>Object.entries(real.app.fav?.m||{}).filter(([,s])=>s).map(([id,s])=>({...s,id}));
const letzteMenge=s=>{for(const d of Object.keys(real.food).sort().reverse()){const x=meals(d).reverse().find(x=>x.q&&x.q===s.id);if(x)return x.g}const p=portionen(s)[0];return p&&!(p.t==='Ganze Packung'&&p.g>250)?p.g:s.je===1?1:100};

/* Seite */
/* Kleiner Kalender: ekal = erster gezeigter Tag (Montag oder Monatserster), null = passend zum gewählten Tag. Standard ist die Woche */
let ekal=null,ekMonat=false;
const ekStart=(d,monat=ekMonat)=>monat?new Date(d.getFullYear(),d.getMonth(),1):add(d,-((d.getDay()+6)%7));
const setTag=n=>{eat=Math.min(0,n);ekal=null;draw()};
function essenSeite(ek){
 const alle=meals(ek),zeile=([t,n])=>{const l=alle.filter(m=>t?m.t===t:!MAHL.some(x=>x[0]===m.t));if(!t&&!l.length)return'';
  return `<li><button class="mz" id="mz-${t}" data-mahl="${t}"><span class="g"><b>${n}</b></span>${l.length?`<span class="num">${de(summe(l).e)}</span><small>kcal</small>`:'<small>Eintragen</small>'}<span aria-hidden="true">›</span></button></li>`};
 const f=document.activeElement?.id;$('meals').innerHTML=[...MAHL,['','Ohne Mahlzeit']].map(zeile).join('');
 if(H.sheet?.kind==='supf'&&!$('sheet').hidden){if(H.sheet.l.every(k=>supDa(k,key(T)))){H.sheet=null;close();toast('Alles genommen, stark!')}else neuSheet(document.activeElement?.id)}
 trinkKarte(ek);supKarte(ek);kalKarte(ek);if(f&&/^(gl-|wt-|trinkgo|mz-|si-|se-|kd|ekv|ekn|ekgr)/.test(f))$(f)?.focus({preventScroll:true});
}
function zielKarte(ek){
 const z=goal(),v=verbrauch(ek),p=real.prof,w=echt('w');
 return `<div class="card"><h2>Dein Tagesziel</h2><p>${de(kc(z))} kcal${p.zw?`, ${ZW[p.zw]?.[0]||'Halten'}${p.zg&&p.zw!=='halt'?` bis ${de(p.zg,1)} kg`:''}`:''}</p><p class="soft">${makros(z)}</p><p class="soft">${p.zw?p.zgew&&w&&Math.abs(w-p.zgew)>=3?`Dein Gewicht hat sich seitdem um ${de(Math.abs(w-p.zgew),1)} kg geändert. Rechne dein Ziel am besten neu aus.`:v?`Dazu kommen ${de(v)} kcal für das Training an diesem Tag.`:'An Trainingstagen steigt das Ziel automatisch mit.':p.ziel?'Von dir selbst eingetragen.':'Das ist nur ein Startwert. Lass dir ausrechnen, was zu dir passt.'}</p><button class="ghost edit wide" id="zielgo">${p.zw?'Ziel ändern':'Ziel ausrechnen'}</button></div>`;
}
/* Genaue Nährwerte eines Tages oder einer Mahlzeit. Fehlt eine Angabe, steht „mindestens“ davor. */
function naehrSumme(l){
 const x=Array.from({length:7},()=>({v:0,fehlt:0,ca:false}));
 for(const m of l){const f=m.r?m.g/m.je:1,a=m.x||[];
  for(let i=0;i<6;i++)if(isNum(a[i]))x[i].v+=a[i]*f;else if(i<3?m.f>0:i===3?m.k>0:kc(m)>0)x[i].fehlt++;
  if(isNum(a[1])&&isNum(a[2]))x[6].v+=(a[1]+a[2])*f;else if(isNum(a[0])){x[6].v+=Math.max(0,.95*m.f-a[0]*f);x[6].ca=true}else if(m.f>0)x[6].fehlt++}
 return x;
}
/* Mineralstoffe und Vitamine je 100 g aus mikro.csv, nur für Kennungen mit b. [Name, Einheit, Referenzmenge am Tag nach EU-Verordnung 1169/2011, Gruppe] */
const MIKRO=[['Kalium','mg',2000,0],['Calcium','mg',800,0],['Magnesium','mg',375,0],['Phosphor','mg',700,0],['Eisen','mg',14,0],['Zink','mg',10,0],['Jod','µg',150,0],['Vitamin A','µg',800,1],['Vitamin D','µg',5,1],['Vitamin E','mg',12,1],['Vitamin C','mg',80,1],['Vitamin B6','mg',1.4,1],['Folat','µg',200,1],['Vitamin B12','µg',2.5,1],['Omega-3-Fettsäuren','g',0,2]];
let mkLauf=null;const ladeMikro=()=>mkLauf??=hole('mikro.csv').then(l=>new Map(l.map(z=>{const [c,...x]=z.split('|');return['b'+c,leerNull(x)]}))).catch(()=>{mkLauf=null;return null});
const inSheet=s=>meals(s.tag).filter(m=>s.ganz||(s.t?m.t===s.t:!MAHL.some(x=>x[0]===m.t)));
async function malMikro(){
 const M=await ladeMikro(),s=H.sheet,box=$('mikro');if(s?.teil!=='naehr'||!box)return;
 if(!M){box.innerHTML='<p class="soft">Mineralstoffe und Vitamine laden gerade nicht.</p>';return}
 const l=inSheet(s).filter(m=>kc(m)>0||m.q),mit=l.filter(m=>M.has(m.q)),v=MIKRO.map((_,i)=>mit.reduce((a,m)=>a+(M.get(m.q)[i]||0)*m.g/m.je,0));
 const zeile=i=>{const [n,u,ref]=MIKRO[i],x=v[i];return `<li><span class="g">${n}</span><span class="soft">${de(x,x<10?1:0)} ${u}</span>${ref?`<b class="pz">${de(x/ref*100)} %</b>`:''}</li>`},gr=g=>MIKRO.map((x,i)=>x[3]===g?zeile(i):'').join('');
 box.innerHTML=!mit.length?`<h2>Mineralstoffe und Vitamine</h2><p class="soft">${l.length?'Für diese Lebensmittel gibt es dazu keine Angaben. Bei Produkten mit Strichcode fehlen sie meistens.':'Noch nichts eingetragen.'}</p>`:`<h2>Mineralstoffe</h2><ul class="rows mk">${gr(0)}</ul><h2>Vitamine</h2><ul class="rows mk">${gr(1)}</ul><h2>Weitere</h2><ul class="rows mk">${gr(2)}</ul><p class="soft">Prozent der EU-Referenzmenge für Erwachsene am Tag.${mit.length<l.length?` Berechnet aus ${mit.length} von ${l.length} Einträgen, bei den anderen fehlen die Angaben. Es kann also mehr sein.`:''}</p>`;
}
function naehrSheet(s){
 setTimeout(malMikro);
 const l=inSheet(s),x=summe(l),n=naehrSumme(l),z=s.ganz?tagesZiel(s.tag):null,o=diff(unkey(s.tag)),wo=o===0?'Heute':o===-1?'Gestern':fmt(unkey(s.tag),{weekday:'long',day:'numeric',month:'long'});
 const g=(q,d=1)=>q.fehlt&&!q.v?'–':`${q.fehlt?'mind. ':q.ca?'rund ':''}${de(q.v,d)} g`,unter=(t,q)=>`<li class="unter"><span class="g">${t}</span><span>${g(q)}</span></li>`,haupt=(c,t)=>`<li><b class="g"><i style="background:var(--${c})"></i>${t}</b><b>${de(x[c],1)}${z?` / ${de(z[c])}`:''} g</b></li>`,fehlt=n.slice(0,6).some(q=>q.fehlt);
 return `<div class="top"><div><h1>Nährwerte</h1><small>${s.ganz?'':mahlName(s.t)+', '}${s.ganz?wo:wo[0].toLowerCase()===wo[0]?wo:wo}</small></div><button class="home" id="ezur">${s.ganz?'Fertig':'Zurück'}</button></div>
 <div class="card"><div class="big" style="margin:0"><span class="num">${de(x.e)}</span><span>${z?`von ${de(kc(z))} kcal`:'kcal'}</span></div>
 <ul class="rows naehr">${haupt('p','Eiweiß')}${haupt('k','Kohlenhydrate')}${unter('davon Zucker',n[3])}${haupt('f','Fett')}${unter('Gesättigte Fettsäuren',n[0])}${unter('Ungesättigte Fettsäuren',n[6])}${unter('davon einfach ungesättigt',n[1])}${unter('davon mehrfach ungesättigt',n[2])}<li><b class="g">Ballaststoffe</b><b>${g(n[4])}</b></li><li><b class="g">Salz</b><b>${g(n[5])}</b></li></ul>
 ${fehlt?'<p class="soft">„mind.“ und „–“ heißen: Bei manchen Lebensmitteln fehlt diese Angabe.</p>':''}</div>
 <div class="card" id="mikro"><p class="soft">Mineralstoffe und Vitamine werden geladen …</p></div>
 ${s.ganz?zielKarte(s.tag)+lernKarte()+$('quelle').innerHTML:''}`;
}
function kalKarte(ek){
 const m=ekal||ekStart(unkey(ek)),n=ekMonat?new Date(m.getFullYear(),m.getMonth()+1,0).getDate():7,off=ekMonat?(m.getDay()+6)%7:0,wort=ekMonat?'Monat':'Woche';let gut=0,rot=0,sup=false;
 const tage=Array.from({length:n},(_,i)=>{const d=add(m,i),k=key(d),o=diff(d),da=o<=0&&meals(k).length>0,e=da?Math.round(kc(sum(k))):0,z=da?kc(tagesZiel(k)):0,ueber=e>z,s=o<=0&&supAlle(k);if(da)ueber?rot++:gut++;if(s)sup=true;
  return `<button id="kd${i}" data-ekd="${o}" class="${da?ueber?'ueb':'unt':''}" ${o>0?'disabled':''} ${k===ek?'aria-current="date"':''} aria-label="${fmt(d,{day:'numeric',month:'long'})}${da?`: ${de(e)} von ${de(z)} kcal, ${ueber?'über':'unter'} dem Ziel`:', keine Einträge'}${s?', alle Supplements genommen':''}"><b>${d.getDate()}</b><small>${da?de(e):''}</small>${s?'<i></i>':''}</button>`}).join('');
 $('ekal').innerHTML=`<div class="top"><button class="x" id="ekv" aria-label="${wort} davor">‹</button><h2>${ekMonat?fmt(m,{month:'long',year:'numeric'}):key(m)===key(ekStart(T))?'Diese Woche':key(m)===key(add(ekStart(T),-7))?'Letzte Woche':`${fmt(m,{day:'numeric',month:'short'})} bis ${fmt(add(m,6),{day:'numeric',month:'short'})}`}</h2><button class="x" id="ekn" aria-label="${wort} danach" ${diff(add(m,n))>0?'disabled':''}>›</button></div><div class="kk">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<small>${x}</small>`).join('')}${'<span></span>'.repeat(off)}${tage}</div><div class="kleg"><span><i class="unt"></i>Im Ziel: ${gut}</span><span><i class="ueb"></i>Drüber: ${rot}</span>${sup?'<span><i class="pkt"></i>Supplements genommen</span>':''}</div><button class="ghost edit wide" id="ekgr" aria-expanded="${ekMonat}">${ekMonat?'Nur die Woche zeigen':'Ganzen Monat zeigen'}</button>`;
}

/* ---------- Supplements ---------- */
/* supp/{id}: {n:Name, m:Menge, z:{mo,mi,ab}, d:seit}. Genommen: beim Tag unter sup, Schlüssel id_Tageszeit, Wert ist der Name */
const PH=[['mo','Morgens',0],['mi','Mittags',11],['ab','Abends',17]];
const phase=()=>{const h=new Date().getHours();return h<11?0:h<17?1:2};
const supListe=tag=>PH.flatMap(([p,t],i)=>Object.entries(real.supp).filter(([,s])=>s.z?.[p]&&(!tag||s.d<=tag)).sort((a,b)=>a[1].n.localeCompare(b[1].n,'de')).map(([id,s])=>({id,s,k:id+'_'+p,t,i})));
const supDa=(k,tag)=>!!real.days[tag]?.sup?.[k];
const supAlle=tag=>{const l=supListe(tag);return l.length?l.every(x=>supDa(x.k,tag)):Object.values(real.days[tag]?.sup||{}).some(Boolean)};
const supOffen=()=>supListe(key(T)).filter(x=>x.i<=phase()&&!supDa(x.k,key(T)));
const supHaken=(x,tag,v)=>{const ok=supDa(x.k,tag);return `<button class="ok" id="${v}-${esc(x.k)}" data-sup="${esc(x.k)}" data-suptag="${tag}" aria-pressed="${ok}" aria-label="${esc(x.s.n)}, ${x.t.toLowerCase()} ${ok?'genommen':'als genommen abhaken'}">✓</button>`};
function supKarte(ek){
 const l=supListe(ek);
 $('esup').innerHTML=`<h2>Supplements</h2>${l.length?`<ul class="rows">${l.map(x=>`<li><button class="zl g" id="se-${esc(x.k)}" data-supedit="${esc(x.id)}" aria-label="${esc(x.s.n)} ändern"><b>${esc(x.s.n)}</b><small>${x.t}${x.s.m?', '+esc(x.s.m):''}</small></button>${supHaken(x,ek,'si')}</li>`).join('')}</ul>`:'<p class="soft">Zum Beispiel Kreatin: hier abhaken und erinnert werden.</p>'}<button class="ghost edit wide" id="supneu">Supplement hinzufügen</button>`;
}
const SUPV=['Kreatin','Vitamin D','Omega 3','Magnesium','Zink','Proteinpulver','Multivitamin'];
function suppSheet(s){const v=s.sv;
 return `<div class="top"><h1>Supplement</h1><button class="home" data-close>Schließen</button></div><form class="card" id="spform" novalidate><label for="sp-n">Name<input id="sp-n" data-sp="n" maxlength="60" autocomplete="off" value="${esc(v.n)}"></label>${s.id?'':`<div class="chips" style="margin:0">${SUPV.map(x=>`<button type="button" data-spv="${x}">${x}</button>`).join('')}</div>`}<label for="sp-m">Menge (freiwillig)<input id="sp-m" data-sp="m" maxlength="40" autocomplete="off" placeholder="so wie auf der Packung" value="${esc(v.m)}"></label><h3>Wann nimmst du es?</h3><div class="chips" style="margin:0" role="group" aria-label="Tageszeit">${PH.map(([p,t])=>`<button type="button" id="sph-${p}" data-sph="${p}" aria-pressed="${!!v.z[p]}">${t}</button>`).join('')}</div><p class="soft">Du kannst mehrere Tageszeiten wählen.</p><p class="err" id="perr" role="alert"></p><button class="cta">Speichern</button></form>${s.id?'<button class="ghost" id="spweg">Supplement löschen</button>':''}`;
}
function supFenster(s){return `<div class="blatt"><div class="top"><h1>Schon genommen?</h1><button class="home" data-close>Später</button></div><p class="soft">Deine Supplements für ${['heute Morgen','heute Mittag','heute Abend'][phase()]}</p><ul class="rows" id="supf">${supListe(key(T)).filter(x=>s.l.includes(x.k)).map(x=>`<li><div class="g"><b>${esc(x.s.n)}</b><small>${x.t}${x.s.m?', '+esc(x.s.m):''}</small></div>${supHaken(x,key(T),'sf')}</li>`).join('')}</ul></div>`}
/* Beim Wechsel zum Essen: zuerst einmal das Ziel, sonst einmal je Tageszeit die offenen Supplements */
function essenFenster(){
 if(page!==1||main.inert||H.state!=='ok'||!real.prof.sex||$('farben')?.hidden===false)return;
 const g=real.app.gesehen||{};
 if(!real.prof.zw&&!g.ziel){put('app','gesehen',{ziel:true});return zielAuf(true)}
 if(lernen())return;
 const o=supOffen(),m=key(T)+'-'+phase();if(!o.length||g.sup===m)return;
 put('app','gesehen',{sup:m});openSheet({kind:'supf',l:o.map(x=>x.k)});
}
/* Zeile für den großen Kalender */
const essenTag=k=>{const e=meals(k).length?`Gegessen: ${de(kc(sum(k)))} von ${de(kc(tagesZiel(k)))} kcal`:'',l=Object.values(real.days[k]?.sup||{}).filter(Boolean),z=new Map;for(const x of l)z.set(x,(z.get(x)||0)+1);const s=l.length?'Supplements genommen: '+[...z].map(([n,c])=>esc(n)+(c>1?` (${c} Mal)`:'')).join(', '):'';const tr=real.days[k]?.tr;return e||s||tr?`<h3>Ernährung</h3>${e?`<p>${e}</p>`:''}${tr?`<p>Getrunken: ${liter(tr)}</p>`:''}${s?`<p>${s}</p>`:''}`:''};
/* ---------- Ende Supplements ---------- */

/* Fenster: Suche, Menge, eigenes Lebensmittel */
const offenE=()=>H.sheet?.kind==='essen'&&!$('sheet').hidden;
const essenZeile=({s,g},i)=>`<li><button class="zl g" id="ef${i}" data-efood="${i}"><b>${esc(s.n)}</b><small>${s.mk?esc(s.mk)+', ':''}${mengeText(g,s.u)}, ${de(werte(s,g).e)} kcal</small></button><button class="x plusm" data-eschnell="${i}" aria-label="${esc(s.n)}, ${mengeText(g,s.u)} eintragen">+</button></li>`;
let TR=[];
function malTreffer(){
 const s=H.sheet,box=$('treffer');if(s?.kind!=='essen'||s.teil!=='suche'||!box)return;
 const q=s.q.trim(),laedt=DB.st==='lade'||!DB.st;let leer='';
 if(q){TR=suche(q).map(x=>({s:x,g:letzteMenge(x)}));leer=laedt?'Lebensmittel werden geladen …':/^\d{8,14}$/.test(q)?'Diesen Strichcode kenne ich nicht. Leg das Produkt unten einmal an, dann findet die App es beim nächsten Mal.':'Nichts gefunden. Versuch es kürzer oder leg es unten selbst an.'}
 else if(s.tab===1){TR=favs().map(x=>({s:x,g:letzteMenge(x)}));leer='Noch keine Favoriten. Tipp bei einem Lebensmittel auf „Als Favorit merken“.'}
 else if(s.tab===2){TR=Object.entries(real.speise).map(eigene).sort((a,b)=>a.n.localeCompare(b.n,'de')).map(x=>({s:x,g:letzteMenge(x)}));leer='Noch nichts angelegt.'}
 else{TR=zuletzt(s.t);if(!TR.length){TR=['Haferflocken','Ei, gekocht','Magerquark','Banane','Hähnchenbrust, gebraten','Reis, gekocht','Nudeln, gekocht','Apfel'].map(n=>DB.b.find(x=>x.o.n===n)?.o).filter(Boolean).map(x=>({s:x,g:letzteMenge(x)}));leer='Lebensmittel werden geladen …'}}
 const f=document.activeElement?.id;box.innerHTML=TR.map(essenZeile).join('')||`<li class="soft">${leer}</li>`;if(f?.startsWith('ef'))$(f)?.focus({preventScroll:true});
 $('dbinfo').textContent=q&&TR.length&&laedt?'Produkte aus dem Supermarkt werden noch geladen …':DB.st==='fehler'?'Die Lebensmittelliste lädt gerade nicht. Schließ das Fenster und öffne es noch einmal.':'';
 $('ereiter').hidden=!!q;
 const l=s.bau?s.bau.z:meals(s.tag).filter(m=>m.t===s.t);$('estand').textContent=l.length?`${l.length} ${l.length===1?'Eintrag':'Einträge'}, ${de(summe(l).e)} kcal`:'';
}
const kopfZ=(t,x='')=>`<div class="top"><button class="home" id="ezur">Zurück</button>${x}</div><h1>${t}</h1>`;
const SVG_CODE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M17 8v8"/></svg>';
const mSumme=x=>`<div class="big"><span class="num">${de(x.e)}</span><span>kcal</span></div><div class="mac">${[['p','Eiweiß'],['k','Kohlenhydrate'],['f','Fett']].map(([c,t])=>`<div><small>${t}</small><b><i class="pk" style="background:var(--${c})"></i>${de(x[c],1)} g</b></div>`).join('')}</div>`;
const mZeilen=(l,art)=>`<ul class="rows">${l.map((m,i)=>`<li><button class="zl g" ${art==='bau'?`data-bi="${i}"`:`data-eintrag="${esc(m.id)}"`}><b>${esc(m.n)}</b><small>${m.r?mengeText(m.g,m.u)+', ':''}${de(kc(m))} kcal${m.mk?', '+esc(m.mk):''}</small></button><button class="x" ${art==='bau'?`data-bx="${i}"`:`data-ex="${esc(m.id)}"`} aria-label="${esc(m.n)} löschen">×</button></li>`).join('')}</ul>`;
/* Kalorien aus einer Beschreibung. Gibt es nur in der Web-App, denn die Schätzung läuft über deren Server */
const kiDa=()=>window.GBWEB?.schaetzen,SVG_KI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13 7l4 4"/></svg>';
/* Eine Mahlzeit des Tages */
function mahlSheet(s){
 const l=meals(s.tag).filter(m=>s.t?m.t===s.t:!MAHL.some(x=>x[0]===m.t)),g=s.t?meals(key(add(unkey(s.tag),-1))).filter(m=>m.t===s.t):[],o=diff(unkey(s.tag));
 return `<div class="top"><div><h1>${mahlName(s.t)}</h1><small>${o===0?'Heute':o===-1?'Gestern':fmt(unkey(s.tag),{weekday:'long',day:'numeric',month:'long'})}</small></div><button class="home" data-close>Fertig</button></div>
 <button class="card kcal" id="enaehr" aria-label="Genaue Nährwerte ansehen">${mSumme(summe(l))}<small class="mehr">Genaue Nährwerte ›</small></button>
 ${l.length?`<div class="card">${mZeilen(l)}</div>`:''}
 ${!s.t?'':`<button class="cta plusz" id="eoffen" aria-expanded="${!!s.offen}">+ Essen hinzufügen</button>
 ${s.offen?`<div class="wahl3${kiDa()?' vier':''}">${kiDa()?`<button class="card" id="eki">${SVG_KI}<span>Beschreiben</span></button>`:''}<label class="card scan">${SVG_CODE}<span>Strichcode</span><input type="file" id="ecode" accept="image/*" capture="environment" aria-label="Strichcode fotografieren"></label><button class="card" id="esuche"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/></svg><span>Suchen</span></button><button class="card" id="evor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span>Meine Mahlzeiten</span></button></div>`:''}
 <p class="soft hint" id="cinfo" role="status">${esc(s.info||'')}</p>
 ${!l.length&&g.length?`<button class="ghost" id="ewie">Wie am Vortag (${de(summe(g).e)} kcal)</button>`:''}
 ${l.length?'<button class="ghost" id="emerk">Als eigene Mahlzeit speichern</button>':''}`}`;
}
/* Gespeicherte Mahlzeiten: mahlz/{id}: {n:Name, t:Mahlzeit, z:{Nr:Eintrag}} */
const mTeile=m=>Object.entries(m.z||{}).filter(([,x])=>x).sort((a,b)=>a[0]<b[0]?-1:1).map(([,x])=>x);
function vorSheet(s){
 const l=Object.entries(real.mahlz).filter(([,m])=>m.t===s.vt).sort((a,b)=>a[1].n.localeCompare(b[1].n,'de'));
 return `${kopfZ('Meine Mahlzeiten')}<div class="seg" style="margin:0;background:var(--card)" role="group" aria-label="Mahlzeit">${MAHL.map(([k,,t])=>`<button id="vt-${k}" data-vt="${k}" aria-pressed="${s.vt===k}">${t}</button>`).join('')}</div>
 <ul class="rows card">${l.map(([id,m])=>{const x=summe(mTeile(m));return `<li><button class="zl g" id="vm-${esc(id)}" data-vm="${esc(id)}" aria-label="${esc(m.n)} ansehen und ändern"><b>${esc(m.n)}</b><small>${de(x.e)} kcal, ${makros(x)}</small></button><button class="x plusm" data-vplus="${esc(id)}" aria-label="${esc(m.n)} zu ${mahlName(s.t)} hinzufügen">+</button></li>`}).join('')||`<li class="soft">Für ${mahlName(s.vt)} ist noch nichts gespeichert.</li>`}</ul>
 <button class="cta" id="vneu">Neue Mahlzeit zusammenstellen</button><p class="soft">Mit + kommt alles auf einmal zu ${mahlName(s.t)}. Tipp auf den Namen, um die Mahlzeit zu ändern.</p>`;
}
function bauSheet(s){const b=s.bau;
 return `${kopfZ(b.id?'Mahlzeit ändern':'Eigene Mahlzeit')}<form class="card" id="bform" novalidate><label for="eb-n">Name<input id="eb-n" maxlength="60" autocomplete="off" placeholder="z. B. Protein-Porridge" value="${esc(b.n)}"></label><div class="seg" style="margin:0" role="group" aria-label="Gehört zu">${MAHL.map(([k,,t])=>`<button type="button" id="bt-${k}" data-bt="${k}" aria-pressed="${b.t===k}">${t}</button>`).join('')}</div>
 ${b.z.length?mZeilen(b.z,'bau')+mSumme(summe(b.z)):'<p class="soft">Füg die Lebensmittel hinzu, aus denen die Mahlzeit besteht.</p>'}<button type="button" class="ghost edit wide" id="bplus">+ Lebensmittel</button><p class="err" id="perr" role="alert"></p><button class="cta">Mahlzeit speichern</button></form>${b.id?'<button class="ghost" id="bweg">Mahlzeit löschen</button>':''}`;
}
function bauSpeichern(){const s=H.sheet,b=s.bau,n=b.n.trim().replace(/\s+/g,' '),bad=t=>$('perr').textContent=t;
 if(!n){bad('Gib der Mahlzeit bitte einen Namen.');$('eb-n').focus();return}if(!b.z.length)return bad('Füg bitte mindestens ein Lebensmittel hinzu.');
 const z={};b.z.forEach((x,i)=>z['z'+String(i).padStart(3,'0')]=x);for(const k in real.mahlz[b.id]?.z||{})if(!(k in z))z[k]=null;
 put('mahlz',b.id||'m'+eId(),{n,t:b.t,z});zeigE({teil:'vor',vt:b.t,bau:null},'ezur');toast('Mahlzeit gespeichert')}
function zurueckE(){const s=H.sheet;
 if(s.teil==='naehr'&&s.ganz){H.sheet=null;return close()}
 if(s.teil==='menge')return zeigE({teil:s.eid?'mahl':s.bi!=null?'bau':s.von||'suche',eid:null,bi:null},'ezur');
 if(s.teil==='suche')return zeigE({teil:s.bau?'bau':'mahl',info:'',q:''},'ezur');
 if(s.teil==='neu')return zeigE({teil:'suche'},'ezur');
 if(s.teil==='bau')return zeigE({teil:s.bauVon||'vor',bau:null},'ezur');
 zeigE({teil:'mahl'},'eoffen')}
function essenSheet(s){
 const t={naehr:naehrSheet,mahl:mahlSheet,ki:kiSheet,menge:mengeSheet,neu:neuesSheet,vor:vorSheet,bau:bauSheet}[s.teil];if(t)return t(s);
 setTimeout(malTreffer);
 return `<div class="top"><button class="home" id="ezur">Zurück</button><small id="estand" role="status"></small></div><h1>${s.bau?'Lebensmittel hinzufügen':mahlName(s.t)}</h1>
 <div class="suchz"><input id="eq" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" maxlength="60" placeholder="Essen oder Marke" aria-label="Lebensmittel suchen" value="${esc(s.q)}"><label class="scan">${SVG_CODE}<span>Strichcode</span><input type="file" id="ecode" accept="image/*" capture="environment" aria-label="Strichcode fotografieren"></label></div>
 <p class="soft hint" id="cinfo" role="status">${esc(s.info||'')}</p>
 <div class="seg" id="ereiter" style="margin:0;background:var(--card)">${['Zuletzt','Favoriten','Eigene'].map((t,i)=>`<button id="etab${i}" data-etab="${i}" aria-pressed="${s.tab===i}">${t}</button>`).join('')}</div>
 <ul class="rows card" id="treffer"></ul><small class="hint" id="dbinfo" role="status"></small>
 <button class="ghost" id="eneu">Eigenes Lebensmittel anlegen</button>`;
}
const mengeWerte=s=>mSumme(werte(s.food,num(s.g)));
const zahlText=g=>String(r1z(g)).replace('.',',');
function mengeSheet(s){
 const f=s.food,por=portionen(f),fav=!!real.app.fav?.m?.[f.id],ein=f.u==='Portion'?'Portionen':f.u;
 return `<div class="top"><button class="home" id="ezur">Zurück</button>${f.id?`<button class="home" id="efav" aria-pressed="${fav}">${fav?'Favorit entfernen':'Als Favorit merken'}</button>`:''}</div>
 <div><h1 class="lang">${esc(f.n)}</h1><p class="soft">${f.mk?esc(f.mk)+', ':''}${de(f.r[0])} kcal je ${f.je===1?'Portion':'100 '+f.u}</p></div>
 <form class="card" id="gform" novalidate><label for="eg">Menge (${ein})<input id="eg" inputmode="decimal" autocomplete="off" value="${esc(s.g)}"></label>
 <div class="chips" style="margin:0">${(f.u==='Portion'?[{t:'½',g:.5},{t:'1',g:1},{t:'2',g:2}]:[...por,{t:'',g:100}]).map(p=>`<button type="button" data-epor="${p.g}" aria-pressed="${num(s.g)===p.g}">${esc(p.t)}${f.u==='Portion'?'':p.t?` (${de(p.g)} ${f.u})`:`100 ${f.u}`}</button>`).join('')}</div>
 <div id="ewerte">${mengeWerte(s)}</div>
 ${!s.eid?'':`<div class="seg" style="margin:0" role="group" aria-label="Mahlzeit">${MAHL.map(([k,,t])=>`<button type="button" id="esl-${k}" data-eslot="${k}" aria-pressed="${s.nt===k}">${t}</button>`).join('')}</div>`}
 <p class="err" id="perr" role="alert"></p><button class="cta">${s.eid||s.bi!=null?'Speichern':s.bau?'Hinzufügen':'Eintragen'}</button></form>
 ${s.eid?`<button class="ghost" id="eweg">Eintrag löschen</button>`:real.speise[f.id]?`<button class="ghost" id="espeiseweg">Eigenes Lebensmittel löschen</button>`:''}
 ${f.id[0]==='o'?'<small>Diese Angaben haben Nutzer von Open Food Facts eingetragen. Schau im Zweifel auf die Packung.</small>':''}`;
}
function neuesSheet(s){
 const v=s.neu,x=k=>esc(v[k]??'');
 return `<div class="top"><h1>Eigenes Lebensmittel</h1><button class="home" id="ezur">Zurück</button></div>${s.code?`<p class="soft">Strichcode ${esc(s.code)} ist noch unbekannt. Übernimm die Angaben von der Packung, dann findet die App das Produkt beim nächsten Mal.</p>`:''}
 <form class="card" id="nsform" novalidate><label for="en-n">Name<input id="en-n" maxlength="60" autocomplete="off" value="${x('n')}"></label><label for="en-mk">Marke (freiwillig)<input id="en-mk" maxlength="40" autocomplete="off" value="${x('mk')}"></label>
 <div class="seg" style="margin:0" role="group" aria-label="Angaben gelten für">${['100 g','100 ml','Portion'].map((t,i)=>`<button type="button" id="ebez${i}" data-ebez="${i}" aria-pressed="${(v.bez||0)===i}">${i<2?'je ':'je '}${t}</button>`).join('')}</div>
 <div class="two"><label for="en-e">Kalorien (kcal)<input id="en-e" inputmode="decimal" autocomplete="off" value="${x('e')}"></label><label for="en-p">Eiweiß (g)<input id="en-p" inputmode="decimal" autocomplete="off" value="${x('p')}"></label><label for="en-k">Kohlenh. (g)<input id="en-k" inputmode="decimal" autocomplete="off" value="${x('k')}"></label><label for="en-f">Fett (g)<input id="en-f" inputmode="decimal" autocomplete="off" value="${x('f')}"></label></div>
 ${v.bez===2?'':`<label for="en-g">Eine Portion wiegt (freiwillig, in ${v.bez===1?'ml':'g'})<input id="en-g" inputmode="decimal" autocomplete="off" value="${x('g')}"></label>`}
 <details ${['gs','zu','ba','sa'].some(k=>v[k])?'open':''}><summary>Mehr Angaben (freiwillig)</summary><div class="two"><label for="en-gs">Gesättigte Fettsäuren (g)<input id="en-gs" inputmode="decimal" autocomplete="off" value="${x('gs')}"></label><label for="en-zu">Zucker (g)<input id="en-zu" inputmode="decimal" autocomplete="off" value="${x('zu')}"></label><label for="en-ba">Ballaststoffe (g)<input id="en-ba" inputmode="decimal" autocomplete="off" value="${x('ba')}"></label><label for="en-sa">Salz (g)<input id="en-sa" inputmode="decimal" autocomplete="off" value="${x('sa')}"></label></div></details>
 <p class="soft">Ohne Kalorien rechnet die App sie aus Eiweiß, Kohlenhydraten und Fett aus.</p><p class="err" id="perr" role="alert"></p><button class="cta">Weiter zur Menge</button></form>`;
}
/* s.ki: {n, txt, laedt, fehler, erg:{n,teile,fehlt}, w:{e,p,k,f} als Eingaben} */
function kiSheet(s){
 const f=s.ki,x=f.erg;
 return `${kopfZ('Essen beschreiben')}<form class="card" id="kiform" novalidate><p class="soft">Die KI schätzt daraus die Kalorien. Je genauer du schreibst, desto besser wird es: Mengen, Zutaten, Öl und Soße.</p>
 <label for="ki-n">Name des Gerichts<input id="ki-n" maxlength="60" autocomplete="off" placeholder="z. B. Hähnchen-Curry mit Reis" value="${esc(f.n)}"></label>
 <label for="ki-txt">Beschreibung<textarea class="notz" id="ki-txt" rows="5" maxlength="500" placeholder="z. B. 200 g gekochter Reis, 150 g Hähnchenbrust, Soße mit Kokosmilch, 1 EL Öl">${esc(f.txt)}</textarea></label>
 <p class="err" id="kierr" role="alert">${esc(f.fehler||'')}</p><button class="${x?'ghost':'cta'}${f.laedt?' laedt':''}" id="kilos" ${f.laedt?'disabled':''}>${f.laedt?'Wird geschätzt …':x?'Neu schätzen':'Kalorien schätzen'}</button>
 <small>Name und Beschreibung gehen dafür an den KI-Dienst von Cloudflare, sonst nichts von dir.</small></form>
 ${x?`<form class="card" id="kierg" novalidate><h2>${esc(f.n.trim()||x.n)}</h2><ul class="rows">${x.teile.map(t=>`<li><span class="zl g"><b>${esc(t.n)}</b><small>etwa ${de(t.g)} g, ${de(t.e)} kcal</small></span></li>`).join('')}</ul>
 ${x.fehlt?`<p class="soft">Genauer wird es, wenn du dazuschreibst: ${esc(x.fehlt)}</p>`:''}<div class="two">${[['e','Kalorien (kcal)'],['p','Eiweiß (g)'],['k','Kohlenh. (g)'],['f','Fett (g)']].map(([k,t])=>`<label for="kw-${k}">${t}<input id="kw-${k}" inputmode="decimal" autocomplete="off" value="${esc(f.w[k])}"></label>`).join('')}</div>
 <p class="soft">Das ist eine grobe Schätzung. Du kannst die Zahlen ändern.</p><p class="err" id="perr" role="alert"></p><button class="cta">Eintragen</button></form>`:''}`;
}
async function kiSchaetzen(){const s=H.sheet,f=s.ki;if(f.laedt)return;if(!/\p{L}/u.test(f.n+f.txt)){$('kierr').textContent='Beschreib bitte, was du gegessen hast.';$('ki-txt').focus();return}
 f.laedt=true;f.fehler='';f.erg=null;document.activeElement?.blur?.();neuSheet('');
 let x=null;try{x=await kiDa()(f.n.trim(),f.txt.trim())}catch(e){f.fehler=e.message}
 f.laedt=false;if(x){const z=summe(x.teile);f.erg=x;f.w={e:String(Math.round(z.e)),p:zahlText(z.p),k:zahlText(z.k),f:zahlText(z.f)}}
 if(H.sheet!==s||s.ki!==f||s.teil!=='ki')return;neuSheet('');(x?$('kierg'):$('kierr'))?.scrollIntoView({block:x?'start':'center',behavior:calm.matches?'instant':'smooth'})}
function kiEintragen(){const s=H.sheet,f=s.ki,w={};
 for(const [k,t,max] of [['e','Kalorien',9999],['p','Eiweiß',999],['k','Kohlenhydrate',999],['f','Fett',999]]){const r=String(f.w[k]).trim().replace(',','.')||'0';if(!/^\d+(\.\d+)?$/.test(r)||+r>max||(k==='e'&&!+r)){$('perr').textContent=`${t}: Bitte prüf die Zahl.`;$('kw-'+k).focus();return}w[k]=+r}
 const n=(f.n.trim()||f.erg.n).replace(/\s+/g,' ').slice(0,60);esse([eintrag({n,mk:'KI-Schätzung',u:'Portion',je:1,r:[w.e,w.p,w.k,w.f]},1,s.t)],s.tag);zeigE({teil:'mahl',offen:false,ki:null},'eoffen');toast(`${n} eingetragen`)}
const zeigE=(d,fokus)=>{Object.assign(H.sheet,d);sheet();$('sheet').scrollTop=0;$(fokus)?.focus({preventScroll:true})};
const waehle=(s,g)=>zeigE({von:H.sheet.teil==='mahl'?'mahl':'suche',teil:'menge',food:s,g:zahlText(g),info:'',code:''},'ezur');
/* In den Tag oder in die Mahlzeit, die gerade zusammengestellt wird */
const rein=ms=>{const s=H.sheet;if(s.bau)s.bau.z.push(...ms);else esse(ms,s.tag)};
async function speichereMenge(){
 const s=H.sheet,g=num(s.g),max=s.food.u==='Portion'?50:5000;if(!(g>0&&g<=max)){$('perr').textContent=`Trag bitte eine Menge zwischen 1 und ${de(max)} ein.`;$('eg').focus();return}
 const m=eintrag(s.food,g,s.eid?s.nt:s.t);
 if(s.eid){speicherTag(s.tag,{[s.eid]:m});zeigE({teil:'mahl',eid:null},'eoffen');toast('Gespeichert')}
 else if(s.bi!=null){s.bau.z[s.bi]=m;zeigE({teil:'bau',bi:null},'ezur')}
 else{rein([m]);zeigE(s.bau?{teil:'bau'}:{teil:'mahl',offen:false,q:'',tab:0},'ezur');toast(`${m.n} ${s.bau?'hinzugefügt':'eingetragen'}`)}
}
function speichereNeu(){
 const s=H.sheet,v=s.neu,bad=(t,i)=>{$('perr').textContent=t;$('en-'+i).focus()},b=v.bez||0,w={};
 const n=(v.n||'').trim().replace(/\s+/g,' ');if(!n)return bad('Trag bitte einen Namen ein.','n');
 for(const [k,t] of [['e','Kalorien'],['p','Eiweiß'],['k','Kohlenhydrate'],['f','Fett'],['g','Portion'],['gs','Gesättigte Fettsäuren'],['zu','Zucker'],['ba','Ballaststoffe'],['sa','Salz']]){const r=(v[k]||'').trim().replace(',','.');if(!r){w[k]=null;continue}if(!/^\d+(\.\d+)?$/.test(r)||+r>(k==='e'?b===2?5000:950:k==='g'?3000:b===2?500:100)){if(k==='g'&&b===2){w.g=null;continue}return bad(`${t}: Bitte prüf die Zahl.`,k)}w[k]=+r}
 if(w.gs>(w.f??500))return bad('Gesättigte Fettsäuren können nicht mehr sein als das Fett.','gs');if(w.zu>(w.k??500))return bad('Zucker kann nicht mehr sein als die Kohlenhydrate.','zu');
 if(['e','p','k','f'].every(k=>w[k]===null))return bad('Trag bitte die Kalorien oder die Nährwerte ein.','e');
 if(b<2&&(w.p||0)+(w.k||0)+(w.f||0)>101)return bad('Eiweiß, Kohlenhydrate und Fett sind zusammen mehr als 100 g. Bitte prüf die Zahlen.','p');
 const r=[w.e??Math.round(4*(w.p||0)+4*(w.k||0)+9*(w.f||0)),w.p||0,w.k||0,w.f||0],id='s'+eId(),mk=(v.mk||'').trim();
 const x={n,mk,u:['g','ml','Portion'][b],je:b===2?1:100,r,x:[w.gs,null,null,w.zu,w.ba,w.sa],por:b<2&&w.g?[{t:'1 Portion',g:w.g}]:[],code:s.code||'',d:key(T)};
 put('speise',id,x);H.sheet.neu={};waehle(eigene([id,x]),x.por[0]?.g||(b===2?1:100));
}

/* Strichcode aus einem Foto lesen */
const ZX='zxing.js';
const ladeZx=()=>window.ZXing?Promise.resolve():new Promise((ok,nein)=>{const s=document.createElement('script');s.src=ZX;s.onload=ok;s.onerror=()=>{s.remove();nein(new Error('zxing'))};document.head.append(s)});
async function liesCode(datei){
 const bild=await createImageBitmap(datei),Z=(await ladeZx(),window.ZXing),hint=new Map([[Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E]],[Z.DecodeHintType.TRY_HARDER,true]]);
 const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
 for(const [gr,aus] of [[1000,1],[1600,1],[1000,.5],[600,1],[1400,.6]])for(const dreh of [0,90]){
  const bw=bild.width*aus,bh=bild.height*aus,f=Math.min(1,gr/Math.max(bw,bh)),w=Math.round(bw*f),h=Math.round(bh*f);c.width=dreh?h:w;c.height=dreh?w:h;
  x.save();if(dreh){x.translate(h,0);x.rotate(Math.PI/2)}x.drawImage(bild,(bild.width-bw)/2,(bild.height-bh)/2,bw,bh,0,0,w,h);x.restore();
  const d=x.getImageData(0,0,c.width,c.height).data,l=new Uint8ClampedArray(c.width*c.height);for(let i=0;i<l.length;i++)l[i]=(d[4*i]*77+d[4*i+1]*150+d[4*i+2]*29)>>8;
  for(const B of [Z.HybridBinarizer,Z.GlobalHistogramBinarizer])try{const r=new Z.MultiFormatReader;const e=r.decode(new Z.BinaryBitmap(new B(new Z.RGBLuminanceSource(l,c.width,c.height))),hint);let t=e.getText();if(e.getBarcodeFormat()===Z.BarcodeFormat.UPC_E)t=Z.UPCEReader.convertUPCEtoUPCA(t);if(/^\d{8,14}$/.test(t))return t}catch{}
  await new Promise(r=>setTimeout(r));
 }
 return null;
}
async function fotoCode(datei){
 const s=H.sheet,sag=t=>{if(H.sheet===s&&(s.teil==='suche'||s.teil==='mahl')){s.info=t;if($('cinfo'))$('cinfo').textContent=t}};sag('Strichcode wird gelesen …');
 let c;try{[c]=await Promise.all([liesCode(datei),ladeDb()])}catch{return sag('Das Foto ließ sich nicht lesen. Tipp die Zahl unter dem Strichcode in die Suche ein.')}
 if(H.sheet!==s||(s.teil!=='suche'&&s.teil!=='mahl'))return;
 if(!c)return sag('Kein Strichcode erkannt. Geh näher ran, halte das Handy ruhig oder tipp die Zahl unter dem Strichcode in die Suche ein.');
 if(DB.st!=='da')return sag('Die Lebensmittelliste lädt gerade nicht. Versuch es bitte gleich noch einmal.');
 const f=perCode(c);if(f)waehle(f,letzteMenge(f));else zeigE({teil:'neu',code:codeNorm(c),info:''},'en-n');
}

/* Grundziel ausrechnen: Tagesverbrauch ohne Sport nach eer(). Sport kommt über verbrauch() dazu.
   EER: Dietary Reference Intakes for Energy, National Academies 2023, Kapitel 5, aus Messungen mit doppelt markiertem Wasser. [fest, je Jahr, je cm, je kg], Stufen wie ALLTAG.
   Bis 18 Jahre die Formeln für Jugendliche, dazu 20 kcal für das Wachstum. Der übliche Fehler bei einer Person liegt bei 240 bis 340 kcal, deshalb lernt das Ziel mit.
   Ob der Körper Trainingskalorien teilweise wieder einspart, ist umstritten (dafür Careau 2021, dagegen PNAS 2025). Sie zählen hier voll, eine Abweichung gleicht das Mitlernen aus. */
const EER={m:[[753.07,-10.83,6.5,14.1],[581.47,-10.83,8.3,14.94],[1004.82,-10.83,6.52,15.91],[-517.88,-10.83,15.61,19.11]],w:[[584.9,-7.01,5.72,11.71],[575.77,-7.01,6.6,12.14],[710.25,-7.01,6.54,12.34],[511.83,-7.01,9.07,12.56]],
 mj:[[-427.51,3.68,13.01,13.15],[39.12,3.68,8.62,20.28],[-368.19,3.68,12.66,20.46],[-651.75,3.68,15.38,23.25]],wj:[[75.59,-22.25,8.43,17.07],[-277.54,-22.25,12.77,14.73],[-169.55,-22.25,11.74,18.34],[-689.59,-22.25,18.22,14.25]]};
const eer=(w,h,a,sex,akt)=>{const t=EER[(sex==='w'?'w':'m')+(a<19?'j':'')],[c,j,l,g]=t[akt]||t[0];return c+j*a+l*h+g*w};
/* Energie je kg Gewichtsänderung und weniger Verbrauch je verlorenem kg am Tag: Sanghvi, Hall u. a. 2015 */
const KCAL_KG=8840,KCAL_WENIGER=25.8;
/* Körperfett nur, wenn es in den letzten 90 Tagen gemessen wurde */
const kfNeu=()=>{const ab=key(add(T,-90)),d=Object.keys(real.days).filter(d=>d>=ab&&d<=key(T)&&isNum(real.days[d].kf)).sort().pop(),x=d&&real.days[d].kf;return x>=5&&x<=55?x:null};
/* [Name, Anteil vom Verbrauch, Eiweiß je kg]. Minus höchstens 500 kcal, bei starkem Übergewicht 600 (S3-Leitlinie Adipositas 2024: 500 bis 600), bei „beides“ 400: um 500 kcal am Tag blieb der Muskelzuwachs in Studien aus (Murphy und Koehler 2022).
   Aufbauen: 10 bis 20 % mehr, 1,6 bis 2,2 g Eiweiß je kg (Iraki u. a. 2019), kleiner Überschuss von 5 bis 20 % (Helms u. a. 2023).
   Mit gemessenem Körperfett beim Abnehmen 2,6 g Eiweiß je kg fettfreier Masse (Empfehlung 2,3 bis 3,1). ALLTAG: PAL-Werte der DGE. */
const ZW={ab:['Abnehmen',.82,2],halt:['Halten',1,1.6],auf:['Muskeln aufbauen',1.1,2],beides:['Muskeln aufbauen und abnehmen',.88,2.2]},ALLTAG=[['Viel sitzen',1.4],['Gemischt',1.6],['Viel auf den Beinen',1.8],['Harte körperliche Arbeit',2]];
const echt=k=>k==='h'?real.prof.h:Object.keys(real.days).sort().reverse().map(d=>real.days[d][k]).find(isNum);
const grundumsatz=(w,h,a,sex)=>10*w+6.25*h-5*a+(sex==='w'?-161:5);
/* [wenn das Ziel mitlernt, wenn es gleich bleibt]. Mit jedem kg sinkt der Verbrauch, ohne Anpassung geht es deshalb immer langsamer, 0 = so nicht erreichbar */
const wochen=(kg,tag)=>{const q=kg*KCAL_WENIGER/tag;return[Math.max(1,Math.round(kg*KCAL_KG/tag/7)),q<.9?Math.max(1,Math.round(-Math.log(1-q)*KCAL_KG/KCAL_WENIGER/7)):0]};
function zielRechnung(v){
 const a=T.getFullYear()-num(v.geb),h=num(v.h),w=num(v.w),zg=num(v.zg),nein=t=>({nein:t}),runter=v.zw==='ab'||v.zw==='beides';
 if(!(a>=14&&a<=100&&h>=120&&h<=230&&w>=35&&w<=300))return nein('Trag Gewicht, Größe und Geburtsjahr ein, dann erscheint hier dein Ziel.');
 if(runter&&a<18)return nein('Unter 18 rechnet die App kein Abnehmziel aus. Sprich darüber bitte mit einem Arzt.');
 if(runter&&w/(h/100)**2<18.5)return nein('Du bist schon leicht für deine Größe. Zum Abnehmen rechnet die App deshalb kein Ziel aus.');
 if(v.zw!=='halt'&&zg){if(runter&&zg>=w)return nein('Dein Zielgewicht muss unter deinem Gewicht liegen.');if(v.zw==='auf'&&zg<=w)return nein('Dein Zielgewicht muss über deinem Gewicht liegen.');if(runter&&zg/(h/100)**2<18.5)return nein(`Das wäre Untergewicht. Wähl bitte mindestens ${de(Math.ceil(18.5*(h/100)**2))} kg.`);if(zg>300)return nein('Bitte prüf dein Zielgewicht.')}
 const g=grundumsatz(w,h,a,v.sex),br=(v.alt?g*ALLTAG[v.akt][1]:eer(w,h,a,v.sex,v.akt))+(v.akt===v.korAkt&&v.kor||0),e=Math.max(g,v.sex==='w'?1200:1500,br*ZW[v.zw][1],v.zw==='beides'?br-400:v.zw==='ab'?br-(!v.alt&&w/(h/100)**2>=30?600:500):0);
 const ref=Math.min(w,27.5*(h/100)**2),p=Math.round((runter&&v.kf&&!v.alt?Math.min(3*ref,Math.max(1.6*ref,2.6*w*(1-v.kf/100))):ref*ZW[v.zw][2])/5)*5,f=Math.round(Math.max(.8*ref,e*.27/9)/5)*5,k=Math.max(50,Math.round((e-4*p-9*f)/20)*5),s=4*p+4*k+9*f,tag=Math.abs(br-s);
 return{p,k,f,e:s,br:Math.round(br/10)*10,kor:v.akt===v.korAkt&&v.kor||0,wo:v.zw!=='halt'&&zg&&tag>50?wochen(Math.abs(w-zg),tag):0};
}
const zielErg=v=>{const r=zielRechnung(v);return r.nein?`<p class="soft">${r.nein}</p>`:`${mSumme(r)}<p class="soft">Ohne Sport verbrauchst du geschätzt ${de(r.br)} kcal am Tag${r.kor?', aus deinen Einträgen gelernt':''}.${r.wo?` Dein Zielgewicht erreichst du so in ungefähr ${r.wo[0]}${r.wo[1]>r.wo[0]?` bis ${r.wo[1]}`:''} ${r.wo[0]===1&&r.wo[1]<2?'Woche':'Wochen'}.${r.wo[1]?'':' Das klappt nur, wenn dein Ziel mitlernt, denn mit weniger Gewicht verbrauchst du auch weniger.'}`:''}</p>${v.zw==='beides'?'<p class="soft">Du isst nur etwas weniger als du verbrauchst, dafür mehr Eiweiß. Muskeln wachsen dabei nur mit regelmäßigem Krafttraining, und das Abnehmen dauert länger.</p>':''}`};
const zielAuf=erst=>openSheet({kind:'ziel',erst,z:{zw:real.prof.zw||'auf',akt:real.prof.akt??0,geb:real.prof.geb||'',zg:str(real.prof.zg),h:str(echt('h')),w:str(echt('w')),sex:real.prof.sex,kor:lernKor(),korAkt:lern().akt??real.prof.akt??0,kf:kfNeu()}});
function zielSheet(s){
 const v=s.z,seg=(n,l,akt)=>`<div class="seg zseg" style="margin:0" role="group">${l.map(([k,t])=>`<button type="button" id="z-${n}${k}" data-zwahl="${n},${k}" aria-pressed="${String(akt)===String(k)}">${t}</button>`).join('')}</div>`,feld=(k,t,p='')=>`<label for="zi-${k}">${t}<input id="zi-${k}" data-zi="${k}" inputmode="decimal" autocomplete="off" placeholder="${p}" value="${esc(v[k])}"></label>`;
 return `${s.schritt?'<small>Schritt 2 von 2</small>':''}<div class="top"><h1>${s.erst?'Was ist dein Ziel?':'Dein Tagesziel'}</h1><button class="home" data-close>${s.erst?'Später':'Schließen'}</button></div>${s.erst?'<p class="soft">Ein paar Angaben, dann rechnet die App aus, wie viel du am Tag essen solltest.</p>':''}
 <form class="card" id="zform" novalidate>${seg('zw',Object.entries(ZW).map(([k,x])=>[k,x[0]]),v.zw)}
 <div class="${s.kurz?'':'two'}">${s.kurz?'':feld('w','Gewicht (kg)')}<div id="zgbox" ${v.zw==='halt'?'hidden':''}>${feld('zg','Zielgewicht (kg)','freiwillig')}</div>${s.kurz?'':feld('h','Größe (cm)')+feld('geb','Geburtsjahr','z. B. 1998')}</div>
 <div><h3>Wie aktiv ist dein Alltag?</h3><p class="soft">Ohne Sport. Dein Training zählt die App extra dazu, sobald du es einträgst.</p></div>${seg('akt',ALLTAG.map((x,i)=>[i,x[0]]),v.akt)}
 <div id="zerg" aria-live="polite">${zielErg(v)}</div><p class="err" id="perr" role="alert"></p><button class="cta">Als Ziel übernehmen</button></form>
 <details class="quelle"><summary>Wie rechnet die App?</summary><p class="soft">Tagesverbrauch: <a href="https://www.nationalacademies.org/read/26818/chapter/7">Formeln der US-Akademie der Wissenschaften von 2023</a>. Sie beruhen auf Messungen des echten Verbrauchs im Alltag. Bei einzelnen Menschen liegen sie trotzdem oft 200 bis 350 kcal daneben. Deshalb lernt dein Ziel aus deinem Gewicht und deinem Essen mit.</p><p class="soft">Training: <a href="https://pacompendium.com/adult-compendium/">Compendium of Physical Activities 2024</a>, nach Übung, Tempo, Dauer und deinem Gewicht. Was du in der Zeit ohnehin verbrauchst, ist abgezogen. Geschätzt sind die Zeit je Satz, wenn keine gestoppt wurde, das Tempo ohne eingetragene Zeit und das Ski-Ergometer.</p><p class="soft">Abnehmen: 18 % weniger, höchstens 500 kcal, bei starkem Übergewicht 600 kcal nach der <a href="https://www.ptaheute.de/aktuelles/2024/12/02/adipositas-leitlinie-was-hilft-zur-gewichtsabnahme">deutschen Leitlinie von 2024</a>. Aufbauen: 10 % mehr, denn <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10620361/">ein größerer Überschuss bringt vor allem mehr Fett</a>. Eiweiß: aus Studien zu <a href="https://pubmed.ncbi.nlm.nih.gov/31247944/">Muskelaufbau</a> und <a href="https://portal.fis.tum.de/en/publications/energy-deficiency-impairs-resistance-training-gains-in-lean-mass-/">Abnehmen</a>. Trägst du dein Körperfett ein, richtet es sich beim Abnehmen nach deiner Masse ohne Fett.</p></details>
 <small>Das ist eine Schätzung und kein ärztlicher Rat. Bei Schwangerschaft, Krankheit oder Essstörung sprich bitte vorher mit einem Arzt. Von Hand änderst du das Ziel in den Einstellungen.</small>`;
}
async function zielSpeichern(){const v=H.sheet.z,r=zielRechnung(v);if(r.nein){$('perr').textContent=r.nein;return}
 const w=r1z(num(v.w)),jobs=[];if(w!==echt('w'))jobs.push([['echt','days',key(T)],{d:key(T),w}]);
 jobs.push([['echt','prof'],{geb:Math.round(num(v.geb)),h:Math.round(num(v.h)),akt:v.akt,zw:v.zw,zg:v.zw==='halt'?null:r1z(num(v.zg))||null,zgew:w,ziel:{p:r.p,k:r.k,f:r.f}}]);
 jobs.push([['echt','app','lern'],{seit:key(T),kor:r.kor,akt:v.akt,z:r.e,am:null,f:2}]);
 await commit(jobs,'Neues Ziel übernommen')}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,s=H.sheet;
 if(d.mahl!==undefined){ladeDb();openSheet({kind:'essen',teil:'mahl',t:d.mahl,tag:key(add(T,eat)),q:'',tab:0,neu:{}})}
 else if(d.ekd)  {setTag(+d.ekd);main.children[1].scrollTo({top:0,behavior:calm.matches?'instant':'smooth'})}
 else if(b.id==='ekv'||b.id==='ekn'){const m=ekal||ekStart(add(T,eat)),v=b.id==='ekn'?1:-1;ekal=ekMonat?new Date(m.getFullYear(),m.getMonth()+v,1):add(m,7*v);draw()}
 else if(b.id==='ekgr'){/* Beim Umschalten in der Zeit bleiben, die gerade zu sehen ist */
  if(ekal){const t=add(T,eat),drin=key(ekStart(t))===key(ekal);ekal=drin?null:ekStart(ekMonat?ekal:add(ekal,3),!ekMonat)}
  ekMonat=!ekMonat;draw()}
 else if(d.sup){const x=supListe().find(x=>x.k===d.sup),an=supDa(d.sup,d.suptag);if(x)put('days',d.suptag,{d:d.suptag,sup:{[d.sup]:an?null:x.s.n}})}
 else if(b.id==='supneu')openSheet({kind:'supp',sv:{n:'',m:'',z:{}}});
 else if(d.supedit){const x=real.supp[d.supedit];if(x)openSheet({kind:'supp',id:d.supedit,sv:{n:x.n,m:x.m||'',z:{...x.z}}})}
 else if(d.spv){s.sv.n=d.spv;$('sp-n').value=d.spv;$('perr').textContent=''}
 else if(d.sph){const an=!s.sv.z[d.sph];s.sv.z[d.sph]=an;b.setAttribute('aria-pressed',an);$('perr').textContent=''}
 else if(b.id==='spweg')commit([[['echt','supp',s.id],null]],'Supplement gelöscht',rueck('supp',s.id));
 else if(d.medzeit){s.vals.t=d.medzeit;$('f-t').value=d.medzeit;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b)}
 else if(b.id==='fsum')openSheet({kind:'essen',teil:'naehr',ganz:true,t:'',tag:key(add(T,eat)),q:'',tab:0,neu:{}});
 else if(b.id==='zielgo')zielAuf(false);
 else if(d.zwahl){const [n,k]=d.zwahl.split(',');s.z[n]=n==='zw'?k:+k;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);$('zgbox').hidden=s.z.zw==='halt';$('zerg').innerHTML=zielErg(s.z);$('perr').textContent=''}
 else if(s?.kind!=='essen')return;
 else if(d.eintrag){const m=meals(s.tag).find(x=>x.id===d.eintrag);if(!m)return;zeigE({teil:'menge',eid:m.id,nt:s.t||jetztMahl(),food:speiseVon(m),g:zahlText(m.r?m.g:1)},'ezur');ladeDb().then(()=>{const n=H.sheet;if(n?.eid===m.id&&n.teil==='menge'&&portionen(n.food).length&&document.activeElement?.id!=='eg')sheet()})}
 else if(d.ex)essWeg(s.tag,d.ex);
 else if(b.id==='eoffen'){s.offen=!s.offen;neuSheet('eoffen')}
 else if(b.id==='enaehr')zeigE({teil:'naehr'},'ezur');
 else if(b.id==='esuche')zeigE({teil:'suche',info:''},'eq');
 else if(b.id==='eki')zeigE({teil:'ki',info:'',ki:{n:'',txt:'',w:{}}},'ki-n');
 else if(b.id==='evor')zeigE({teil:'vor',vt:s.t},'ezur');
 else if(b.id==='ewie'){esse(meals(key(add(unkey(s.tag),-1))).filter(m=>m.t===s.t).map(({id,...m})=>m),s.tag);toast(`${mahlName(s.t)} übernommen`)}
 else if(b.id==='emerk')zeigE({teil:'bau',bauVon:'mahl',bau:{n:'',t:s.t,z:meals(s.tag).filter(m=>m.t===s.t).map(({id,...m})=>m)}},'eb-n');
 else if(d.vt){s.vt=d.vt;neuSheet(b.id)}
 else if(d.vplus){const m=real.mahlz[d.vplus];if(m){esse(mTeile(m).map(x=>({...x,t:s.t})),s.tag);zeigE({teil:'mahl',offen:false},'eoffen');toast(`${m.n} eingetragen`)}}
 else if(d.vm){const m=real.mahlz[d.vm];if(m)zeigE({teil:'bau',bauVon:'vor',bau:{id:d.vm,n:m.n,t:m.t,z:mTeile(m)}},'ezur')}
 else if(b.id==='vneu')zeigE({teil:'bau',bauVon:'vor',bau:{n:'',t:s.vt,z:[]}},'eb-n');
 else if(d.bt){s.bau.t=d.bt;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b)}
 else if(d.bi){const m=s.bau.z[d.bi];zeigE({teil:'menge',bi:+d.bi,food:speiseVon(m),g:zahlText(m.r?m.g:1)},'ezur')}
 else if(d.bx){s.bau.z.splice(+d.bx,1);neuSheet('bplus')}
 else if(b.id==='bplus')zeigE({teil:'suche',q:'',tab:0,info:''},'eq');
 else if(b.id==='bweg'){if(b.dataset.sicher){const z=rueck('mahlz',s.bau.id);put('mahlz',s.bau.id,null);zeigE({teil:'vor',bau:null},'ezur');toast('Mahlzeit gelöscht',z)}else{b.dataset.sicher=1;b.textContent='Wirklich löschen?'}}
 else if(d.etab){s.tab=+d.etab;for(let i=0;i<3;i++)$('etab'+i).setAttribute('aria-pressed',i===s.tab);malTreffer()}
 else if(d.efood)waehle(TR[d.efood].s,TR[d.efood].g);
 else if(d.eschnell){const x=TR[d.eschnell];rein([eintrag(x.s,x.g,s.t)]);malTreffer();toast(`${x.s.n}, ${mengeText(x.g,x.s.u)} ${s.bau?'hinzugefügt':'eingetragen'}`)}
 else if(b.id==='eneu')zeigE({teil:'neu',code:/^\d{8,14}$/.test(s.q.trim())?codeNorm(s.q.trim()):'',neu:/^\d*$/.test(s.q.trim())?{}:{n:s.q.trim()}},'en-n');
 else if(b.id==='ezur')zurueckE();
 else if(d.epor){s.g=zahlText(+d.epor);$('eg').value=s.g;malMenge()}
 else if(d.eslot){s.nt=d.eslot;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b)}
 else if(d.ebez){s.neu.bez=+d.ebez;sheet();$(b.id).focus({preventScroll:true})}
 else if(b.id==='efav'){const an=b.getAttribute('aria-pressed')==='true',{id,n,mk,u,je,r,x}=s.food;put('app','fav',{m:{[id]:an?null:{n,mk,u,je,r,...(x?{x}:{})}}});b.setAttribute('aria-pressed',!an);b.textContent=an?'Als Favorit merken':'Favorit entfernen'}
 else if(b.id==='eweg'){const x=s.eid;zeigE({teil:'mahl',eid:null},'eoffen');essWeg(s.tag,x)}
 else if(b.id==='espeiseweg'){if(b.dataset.sicher){const z=rueck('speise',s.food.id);put('speise',s.food.id,null);put('app','fav',{m:{[s.food.id]:null}});zeigE({teil:'suche'},'ezur');toast('Gelöscht. Bisherige Einträge bleiben.',z)}else{b.dataset.sicher=1;b.textContent='Wirklich löschen?'}}
});
const malMenge=()=>{$('ewerte').innerHTML=mengeWerte(H.sheet);$('perr').textContent='';for(const x of document.querySelectorAll('[data-epor]'))x.setAttribute('aria-pressed',+x.dataset.epor===num(H.sheet.g))};
let suchT=0;
document.addEventListener('input',e=>{const t=e.target,s=H.sheet;if(!s)return;
 if(t.id==='eq'){s.q=t.value;clearTimeout(suchT);suchT=setTimeout(malTreffer,120)}
 else if(t.id==='eg'){s.g=t.value;malMenge()}
 else if(t.id.startsWith('en-')){s.neu[t.id.slice(3)]=t.value;$('perr').textContent=''}
 else if(t.id==='ki-n'||t.id==='ki-txt')s.ki[t.id.slice(3)]=t.value;
 else if(t.id.startsWith('kw-')){s.ki.w[t.id.slice(3)]=t.value;$('perr').textContent=''}
 else if(t.id==='eb-n'){s.bau.n=t.value;$('perr').textContent=''}
 else if(t.dataset.sp){s.sv[t.dataset.sp]=t.value;$('perr').textContent=''}
 else if(t.dataset.zi){s.z[t.dataset.zi]=t.value;$('zerg').innerHTML=zielErg(s.z);$('perr').textContent=''}
});
document.addEventListener('change',e=>{const f=e.target.id==='ecode'&&e.target.files[0];if(f){fotoCode(f);e.target.value=''}});
document.addEventListener('keydown',e=>{if(e.target.id==='eq'&&e.key==='Enter')e.target.blur()});
document.addEventListener('submit',e=>{const i=e.target.id;if(i==='gform')speichereMenge();else if(i==='nsform')speichereNeu();else if(i==='zform')zielSpeichern();else if(i==='bform')bauSpeichern();else if(i==='kiform')kiSchaetzen();else if(i==='kierg')kiEintragen();
 else if(i==='spform'){const s=H.sheet,v=s.sv,n=v.n.trim().replace(/\s+/g,' ');if(!n){$('perr').textContent='Trag bitte einen Namen ein.';$('sp-n').focus()}else if(!PH.some(([p])=>v.z[p]))$('perr').textContent='Wähl bitte mindestens eine Tageszeit.';else commit([[['echt','supp',s.id||'n'+eId()],{n,m:v.m.trim(),z:Object.fromEntries(PH.map(([p])=>[p,!!v.z[p]])),d:real.supp[s.id]?.d||key(T)}]],'Gespeichert')}});
/* ---------- Trinken ---------- */
/* days/<tag>: tr = getrunken in ml, wt = Wetter 0 bis 2. app/trink {ziel: eigenes Ziel in ml oder null}.
   Grundmenge: D-A-CH-Referenzwerte Wasser je kg und Tag (unter 19: 40 ml, unter 51: 35 ml, sonst 30 ml), davon rund 54 % aus Getränken (1.410 von 2.600 ml), Erwachsene mindestens 1,5 Liter.
   Training: 0,4 bis 0,8 Liter je Stunde (Sporthochschule Köln), hier 0,6. Zuschlag für Wetter und Obergrenze von 4 Litern sind gewählt.
   Die Seite kommt nicht an Wetterdaten, deshalb wählt man selbst. In der iPhone-App kann die Temperatur wt ersetzen, Standort nur mit Erlaubnis. */
const GLAS=250,WETTER=[['Normal',0],['Warm, ab&nbsp;25°',500],['Heiß, ab&nbsp;30°',1000]],liter=ml=>`${de(ml/1000,2)} Liter`;
const essGew=tag=>{const w=Object.keys(real.days).filter(d=>d<=tag&&isNum(real.days[d].w)).sort().pop();return w?real.days[w].w:echt('w')||75};
const trainingH=s=>{let aus=0,n=0;for(const x of s.ex||[])for(const q of x.sets||[])if(q.ok){if(x.c)aus+=ausdauer(x.c,q).h;else if(zeitUeb(x,q))aus+=cardio(x,q).h;else n++}
 return Math.min(4,s.min>0?Math.max(aus,Math.min(s.min/60,aus+n*5/60)):aus+n*2.75/60)};
function trinkZiel(tag){
 const eigen=real.app.trink?.ziel,h=echt('h'),geb=real.prof.geb,a=isNum(geb)?T.getFullYear()-geb:30,kg=essGew(tag),ref=isNum(h)?Math.min(kg,27.5*(h/100)**2):kg;
 const grund=Math.max(a<19?1200:1500,Math.round(ref*(a<19?40:a<51?35:30)*.54/50)*50),st=sessions(tag).reduce((x,s)=>x+trainingH(s),0),sport=Math.round(st*600/50)*50,wetter=WETTER[real.days[tag]?.wt||0]?.[1]||0;
 return{grund,sport,st,wetter,eigen:isNum(eigen)?eigen:0,ziel:isNum(eigen)?eigen:Math.min(4000,Math.round((grund+sport+wetter)/GLAS)*GLAS)};
}
const GLASB='<svg viewBox="0 0 24 28" aria-hidden="true"><path class="w" d="M5.2 9h13.6l-1.5 15.2H6.7z"/><path class="r" d="M3.8 3h16.4L18 25H6z"/></svg>';
function trinkKarte(ek){
 const z=trinkZiel(ek),ml=real.days[ek]?.tr||0,voll=Math.round(ml/GLAS),n=Math.min(24,Math.max(Math.ceil(z.ziel/GLAS),voll+1)),wt=real.days[ek]?.wt||0;
 $('etrink').innerHTML=`<div class="top"><h2>Trinken</h2><button class="home" id="trinkgo" style="background:var(--bg)">Ziel</button></div><div class="big"><span class="num">${de(ml/1000,2)}</span><span>von ${z.ziel===1000?'1 Liter':de(z.ziel/1000,2)+' Litern'}${ml>=z.ziel?ml>z.ziel&&z.eigen?', über deinem Ziel':', geschafft':''}</span></div>
 <div class="gl" role="group" aria-label="Gläser zu je 250 Milliliter">${Array.from({length:n},(_,i)=>`<button id="gl-${i}" data-glas="${i}" aria-pressed="${i<voll}" aria-label="Glas ${i+1}">${GLASB}</button>`).join('')}</div>
 ${ml>=z.ziel+1500?'<p class="soft">Das ist viel mehr als dein Ziel. Trink nicht zu viel auf einmal.</p>':'<p class="soft">Ein Glas sind 250 ml. Wasser, Tee und Kaffee zählen mit.</p>'}
 ${z.eigen?'':`<div class="seg zseg" role="group" aria-label="Wetter">${WETTER.map(([t],i)=>`<button id="wt-${i}" data-wt="${i}" aria-pressed="${i===wt}">${t}</button>`).join('')}</div>`}`;
}
/* Sofort anzeigen, dann speichern. Klappt es nicht, gilt wieder der alte Stand */
async function trinkSetzen(x){
 const tag=key(add(T,eat)),alt=real.days[tag],f=document.activeElement?.id;real.days={...real.days,[tag]:mix(alt,{d:tag,...x})};trinkKarte(tag);if(f)$(f)?.focus({preventScroll:true});
 if(!await put('days',tag,{d:tag,...x})&&H.db){const o={...real.days};if(alt)o[tag]=alt;else delete o[tag];real.days=o;draw()}
}
function trinkSheet(s){
 const z=trinkZiel(s.tag),zl=(t,m)=>`<li><span class="g">${t}</span><b>${liter(m)}</b></li>`;
 return `<div class="top"><h1>Trinkziel</h1><button class="home" data-close>Schließen</button></div>
 <div class="card"><div class="big" style="margin:0"><span class="num">${de(z.ziel/1000,2)}</span><span>Liter an diesem Tag</span></div>${z.eigen?'<p class="soft">Von dir selbst festgelegt. Training und Wetter ändern es nicht.</p>':`<ul class="rows">${zl(`Für ${de(essGew(s.tag),1)} kg`,z.grund)}${z.sport?zl(`${de(z.st*60)} Minuten Training`,z.sport):''}${z.wetter?zl('Wetter',z.wetter):''}</ul><p class="soft">Auf ganze Gläser gerundet, höchstens 4 Liter.</p>`}</div>
 <div class="card"><p><b>Wichtig:</b> Bei einer Herz- oder Nierenkrankheit oder wenn du Tabletten zum Entwässern nimmst, legt dein Arzt fest, wie viel du trinken sollst. Trag seine Menge dann hier ein.</p></div>
 <form class="card" id="trform" novalidate><label for="trl">Eigenes Trinkziel (Liter)<input id="trl" inputmode="decimal" autocomplete="off" placeholder="z. B. 1,5" value="${z.eigen?str(z.eigen/1000):''}"></label><p class="soft">Leer lassen, dann rechnet die App.</p><p class="err" id="perr" role="alert"></p><button class="cta">Speichern</button></form>
 <details class="quelle"><summary>Wie rechnet die App?</summary><p class="soft">Grundmenge: <a href="https://www.vis.bayern.de/essen_trinken/ernaehrungsformen/doc/richtwerte_fuer_zufuhr_wasser_akt.pdf">Referenzwerte für Wasser</a> nach Gewicht und Alter. Gut die Hälfte davon kommt aus Getränken, der Rest vor allem aus dem Essen. Training: 0,6 Liter je Stunde, empfohlen sind <a href="https://www.dshs-koeln.de/fileadmin/redaktion/Institute/momentum/pdf/2020_fluessigkeitsmanagement_erdogan.pdf">0,4 bis 0,8 Liter</a>.</p><p class="soft">Die Zuschläge für Wärme (0,5 Liter) und Hitze (1 Liter) sind geschätzt. Wie viel du wirklich brauchst, hängt auch davon ab, wie stark du schwitzt.</p></details>`;
}
/* ---------- Ende Trinken ---------- */

/* ---------- Mitlernendes Kalorienziel ---------- */
/* app/lern {seit: Ziel zuletzt selbst berechnet, kor: gelernter Unterschied zum Formelwert in kcal, akt, z: kcal des letzten automatischen Ziels, am: letzte Anpassung, aus,
   log:{Tag:{a,n,e,w,br,t,zur}}}. Verbrauch ohne Sport = gegessen minus Training minus Gewichtstrend mal KCAL_KG. f:2 = Ziel nach den Formeln von 2023 gerechnet, siehe neuRechnen().
   Grenzen: kor höchstens 15 % des Formelwerts, je Schritt höchstens 150 kcal, höchstens alle 14 Tage, erst ab 18. Alle Untergrenzen aus zielRechnung gelten weiter. */
const lern=()=>real.app.lern||{};
const lernKor=()=>lern().f===2&&lern().kor||0;
const lernProfil=x=>({zw:real.prof.zw,akt:real.prof.akt??0,geb:real.prof.geb,zg:real.prof.zg,h:echt('h'),w:real.prof.zgew,sex:real.prof.sex,kf:kfNeu(),kor:lernKor(),korAkt:lern().akt??real.prof.akt??0,...x});
/* Hat die App das Ziel gesetzt oder jemand von Hand? */
const zielAuto=()=>{const l=lern();if(isNum(l.z))return kc(real.prof.ziel)===l.z;return[true,false].some(alt=>{const r=zielRechnung(lernProfil({alt}));return!r.nein&&r.e===kc(real.prof.ziel)})};
function lernStand(){
 const p=real.prof,l=lern();if(!p.zw||!p.ziel)return{art:'kein'};if(l.aus)return{art:'aus'};
 if(!(T.getFullYear()-p.geb>=18))return{art:'kein'};
 if(!zielAuto())return{art:'hand'};
 /* Die erste Woche nach einem neuen Ziel zählt nicht, da schwankt vor allem Wasser */
 let start=add(T,-28);if(l.seit){const s=add(unkey(l.seit),7);if(s>start)start=s}
 const a=key(start),h=key(T),n=Math.round((T-start)/864e5),w0=essGew(h),g=grundumsatz(w0,num(echt('h')),T.getFullYear()-p.geb,p.sex);
 let gw=Object.keys(real.days).filter(d=>d>=a&&d<=h&&isNum(real.days[d].w)).sort().map(d=>[Math.round((unkey(d)-start)/864e5),real.days[d].w]);
 const med=gw.map(x=>x[1]).sort((x,y)=>x-y)[gw.length>>1];gw=gw.filter(x=>Math.abs(x[1]-med)<=med*.05);
 /* Tage, an denen kaum etwas eingetragen ist, wurden wohl nicht vollständig erfasst */
 const es=Object.keys(real.food).filter(d=>d>=a&&d<h&&meals(d).length&&kc(sum(d))>=.6*g),brE=Math.ceil(.8*Math.max(21,n)),s={art:'sammelt',es:es.length,brE,gw:gw.length,brG:8,warte:Math.max(0,21-n)};
 if(l.am){const r=14-Math.round((T-unkey(l.am))/864e5);if(r>0)return{...s,art:'pause',rest:r}}
 if(n<21||es.length<brE||gw.length<8||gw[0][0]>7||gw.at(-1)[0]<n-5)return s;
 const mx=gw.reduce((x,q)=>x+q[0],0)/gw.length,my=gw.reduce((x,q)=>x+q[1],0)/gw.length,st=gw.reduce((x,q)=>x+(q[0]-mx)*(q[1]-my),0)/gw.reduce((x,q)=>x+(q[0]-mx)**2,0),jetzt=my+st*(n-mx);
 const e=es.reduce((x,d)=>x+kc(sum(d)),0)/es.length,v=es.reduce((x,d)=>x+verbrauch(d),0)/es.length,echtV=e-v-st*KCAL_KG,formel=eer(w0,num(echt('h')),T.getFullYear()-p.geb,p.sex,p.akt??0),alt=lernProfil().kor;
 const kor=Math.round((alt+lim(.6*(lim(echtV-formel,-.15*formel,.15*formel)-alt),-150,150))/10)*10,r=zielRechnung(lernProfil({w:r1z(jetzt),kor}));
 if(r.nein)return{art:p.zg&&(p.zw==='auf'?jetzt>=p.zg:jetzt<=p.zg)?'erreicht':'kein'};
 return{...s,art:'bereit',r,kor,jetzt:r1z(jetzt),log:{a:kc(p.ziel),n:r.e,e:Math.round(e/10)*10,w:r1z(st*n),br:r.br,t:n}};
}
/* Beim Öffnen von Essen: anpassen, wenn genug Daten da sind und es mindestens 50 kcal ausmacht */
let lernt=false;
/* Einmalig: ein Ziel nach der alten Formel (bis Dezember 2026) neu rechnen und zeigen, warum. Eigene Ziele und Ausgeschaltetes bleiben */
function neuRechnen(){
 const p=real.prof,l=lern();if(lernt||!p.zw||!p.ziel||l.f===2)return false;
 const a=kc(p.ziel),auto=zielAuto(),w=essGew(key(T)),r=auto&&!l.aus?zielRechnung(lernProfil({w,kor:0})):{nein:1},tag=key(T);
 if(r.nein||Math.abs(r.e-a)<30){put('app','lern',{f:2,kor:0,z:auto?a:0});return false}
 lernt=true;const x={a,n:r.e,br:r.br,neu:true,zur:false},z={p:r.p,k:r.k,f:r.f},vor={ziel:{p:p.ziel.p,k:p.ziel.k,f:p.ziel.f},zgew:p.zgew??null,kor:0};
 (async()=>{if(await put('app','lern',{f:2,kor:0,akt:p.akt??0,z:r.e,vor,log:{[tag]:x}})&&await put('prof',null,{ziel:z,zgew:r1z(w)})&&!main.inert&&page===1)openSheet({kind:'zneu',tag,x,z});lernt=false})();
 return true;
}
function lernen(){
 if(neuRechnen())return true;if(lernt)return false;const s=lernStand();if(s.art!=='bereit'||Math.abs(s.log.n-s.log.a)<50)return false;
 lernt=true;const p=real.prof,vor={ziel:{p:p.ziel.p,k:p.ziel.k,f:p.ziel.f},zgew:p.zgew??null,kor:lernKor()},tag=key(T);
 (async()=>{if(await put('app','lern',{kor:s.kor,akt:p.akt??0,z:s.r.e,am:tag,vor,log:{[tag]:{...s.log,zur:false}}})&&await put('prof',null,{ziel:{p:s.r.p,k:s.r.k,f:s.r.f},zgew:s.jetzt})&&!main.inert&&page===1)openSheet({kind:'zneu',tag,x:s.log,z:{p:s.r.p,k:s.r.k,f:s.r.f}});lernt=false})();
 return true;
}
const lernGrund=x=>x.neu?`Die App rechnet jetzt mit neueren Messdaten. Danach verbrauchst du rund ${de(x.br)} kcal am Tag, ohne Sport.`:`In ${x.t} Tagen hast du im Schnitt ${de(x.e)} kcal am Tag gegessen und ${Math.abs(x.w)<.2?'dein Gewicht gehalten':`${de(Math.abs(x.w),1)} kg ${x.w<0?'abgenommen':'zugenommen'}`}. Damit rechnet die App jetzt mit ${de(x.br)} kcal Verbrauch am Tag, ohne Sport.`;
function zneuFenster(s){
 const x=s.x;
 return `<div class="blatt"><div class="top"><h1>Neues Tagesziel</h1></div><div class="big" style="margin:0"><span class="num">${de(x.n)}</span><span>kcal, vorher ${de(x.a)}</span></div><p>${lernGrund(x)}</p><p class="soft">${makros(s.z)}</p><button class="cta" data-close>Alles klar</button><button class="ghost" style="background:var(--bg)" id="lernzur">Rückgängig machen</button></div>`;
}
function lernKarte(){
 const s=lernStand();if(s.art==='kein')return'';
 const l=Object.entries(lern().log||{}).sort().reverse().slice(0,3),t={aus:'Ausgeschaltet. Dein Ziel bleibt, wie es ist.',hand:'Du hast dein Ziel selbst eingetragen, deshalb ändert die App nichts. Mit „Ziel ändern“ rechnet sie wieder mit.',erreicht:'Du hast dein Zielgewicht erreicht, stark! Wähl mit „Ziel ändern“, wie es weitergeht.',
  bereit:'Dein Ziel passt gerade gut zu deinem Verlauf.',pause:`Zuletzt angepasst. Die nächste Prüfung ist in ${s.rest} ${s.rest===1?'Tag':'Tagen'}.`,
  sammelt:`Die App vergleicht dein Essen mit deinem Gewicht und passt das Ziel daran an. Bisher: ${Math.min(s.es,s.brE)} von ${s.brE} Tagen mit Essen, ${Math.min(s.gw,s.brG)} von ${s.brG} Mal Gewicht.${s.warte?` Frühestens in ${s.warte} ${s.warte===1?'Tag':'Tagen'}.`:''} Trag alles ein, was du isst, und wieg dich zwei- bis dreimal pro Woche.`}[s.art];
 return `<div class="card"><h2>Ziel lernt mit</h2><p class="soft">${t}</p>${l.length?`<ul class="rows">${l.map(([d,x])=>`<li><div class="g"><b>${fmt(unkey(d),{day:'numeric',month:'long'})}: ${de(x.a)} auf ${de(x.n)} kcal${x.zur?', zurückgenommen':''}</b><small>${lernGrund(x)}</small></div></li>`).join('')}</ul>`:''}<button class="ghost edit wide" id="lernan">${s.art==='aus'?'Einschalten':'Ausschalten'}</button></div>`;
}
async function lernZurueck(){
 const l=lern(),v=l.vor,t=H.sheet?.tag;if(!v)return;close();
 if(await put('app','lern',{kor:v.kor,z:kc(v.ziel),am:key(T),log:{[t]:{zur:true}}})&&await put('prof',null,{ziel:v.ziel,zgew:v.zgew}))toast('Dein altes Ziel gilt wieder');
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,tag=key(add(T,eat));
 if(d.glas!==undefined){const i=+d.glas,voll=Math.round((real.days[tag]?.tr||0)/GLAS);trinkSetzen({tr:(i+1===voll?i:i+1)*GLAS})}
 else if(d.wt!==undefined)trinkSetzen({wt:+d.wt});
 else if(b.id==='trinkgo')openSheet({kind:'trink',tag});
 else if(b.id==='lernan')put('app','lern',{aus:!lern().aus});
 else if(b.id==='lernzur')lernZurueck();
});
document.addEventListener('submit',e=>{if(e.target.id!=='trform')return;const t=$('trl').value.trim(),v=num(t);
 if(t&&!(v>=.5&&v<=5)){$('perr').textContent='Trag bitte eine Menge zwischen 0,5 und 5 Litern ein.';$('trl').focus();return}
 commit([[['echt','app','trink'],{ziel:t?Math.round(v*1000):null}]],'Trinkziel gespeichert')});
/* ---------- Ende mitlernendes Kalorienziel ---------- */
/* ---------- Ende Essen ---------- */
/* ---------- Begrüßung und Einstellungen ---------- */
/* N: Name mitten im Satz, C: Name mit Komma davor. Ohne Namen bleiben beide leer. */
const SPRUCH={
 'Brust und Schultern':[(N,C)=>`Na${N}, bereit, heute die Brust zu zerstören?`,(N,C)=>`Bock, heute deinen Trizeps platzen zu lassen${C}?`,(N,C)=>`Die Bank wartet schon auf dich${C}. Lass sie nicht warten!`,(N,C)=>`Heute werden die Schultern so breit, dass die Tür zu schmal wird${C}.`,(N,C)=>`Brusttag${C}! Heute drückst du alles weg.`,(N,C)=>`Na${N}, sprengt heute die Brust das Shirt?`,(N,C)=>`Schultern wie Kanonenkugeln kommen nicht von allein${C}. Los geht's!`],
 'Rücken und Bizeps':[(N,C)=>`Na${N}, bereit, heute den Rücken breit zu ziehen?`,(N,C)=>`Bock, heute deinen Bizeps explodieren zu lassen${C}?`,(N,C)=>`Heute wachsen dir Flügel${C}. Ab an den Latzug!`,(N,C)=>`Rückentag${C}! Heute wird gezogen, bis nichts mehr geht.`,(N,C)=>`Na${N}, passen die Arme nachher noch in die Ärmel?`,(N,C)=>`Ein breiter Rücken kann entzücken${C}. Also ran ans Rudern!`,(N,C)=>`Der Bizeps ruft${C}. Gehst du ran?`],
 'Beine':[(N,C)=>`Na${N}, bereit, heute die Beine brennen zu lassen?`,(N,C)=>`Bock, morgen keine Treppe mehr hochzukommen${C}?`,(N,C)=>`Beintag wird nicht geschwänzt${C}!`,(N,C)=>`Heute werden aus Beinen Baumstämme${C}.`,(N,C)=>`Na${N}, wackeln nachher die Knie? Dann war's richtig.`,(N,C)=>`Die Kniebeugen haben nach dir gefragt${C}.`,(N,C)=>`Heute kriegen die Waden keine Ausrede${C}.`],
 'Ganzkörper':[(N,C)=>`Na${N}, bereit, heute alles auf einmal zu zerstören?`,(N,C)=>`Bock, heute keinen Muskel auszulassen${C}?`,(N,C)=>`Heute kommt jeder dran${C}, von der Wade bis zum Nacken.`,(N,C)=>`Kreuzheben steht an${C}. Heb die Welt aus den Angeln!`,(N,C)=>`Ganzkörpertag${C}! Morgen spürst du alles.`,(N,C)=>`Na${N}, einmal alles mit extra Pump?`,(N,C)=>`Heute gibt's das volle Programm${C}. Zeig, was du hast!`],
 frei:[(N,C)=>`Na${N}, bereit, heute alles rauszuholen?`,(N,C)=>`Bock auf einen richtigen Pump${C}?`,(N,C)=>`Heute bestimmst du den Plan${C}. Gib Gas!`],
 ruhe1:[(N,C,V)=>`${V}wie, heute Ruhetag?`,(N,C)=>`In der Pause wächst der Muskel${C}.`,(N,C)=>`Gestern abgeliefert, heute Füße hoch. Verdient${C}!`,(N,C)=>`Heute wird nicht zerstört, heute wird aufgebaut${C}.`,(N,C)=>`Na${N}, Muskelkater? Dann hat's gewirkt.`],
 ruhe2:[(N,C,V)=>`${V}noch ein Ruhetag? Morgen aber wieder ran!`,(N,C)=>`Pause ist gut${C}. Aber die Hanteln fragen schon nach dir.`,(N,C)=>`Der Muskel ist gewachsen${C}. Zeit, ihn wieder zu ärgern!`,(N,C)=>`Na${N}, juckt es schon wieder in den Fingern?`],
 ruhe4:[(N,C,V,g)=>`${V}${g} Tage ohne Training. Heute wäre ein guter Tag!`,(N,C,V,g)=>`Na${N}, schon ${g} Tage Pause. Wann geht's wieder ins Gym?`,(N,C,V,g)=>`Nach ${g} Tagen ist jeder Muskelkater weg${C}. Keine Ausreden!`,(N,C,V,g)=>`Die Bank hat nach ${g} Tagen Sehnsucht nach dir${C}.`],
 ruhe8:[(N,C,V,g)=>`${V}${g} Tage Pause! Pack die Tasche, heute geht's ins Gym.`,(N,C,V,g)=>`Kennst du den Weg ins Gym noch${C}? ${g} Tage sind genug.`,(N,C,V,g)=>`Na${N}, die Hanteln setzen nach ${g} Tagen Staub an. Hol sie dir zurück!`,(N,C,V,g)=>`${g} Tage Pause${C}. Schon 20 Minuten heute bringen dich zurück.`],
 start:[(N,C)=>`Bereit für dein erstes Training${C}? Plan es im Kalender!`,(N,C)=>`Na${N}, wann geht's los? Dein erstes Training wartet.`,(N,C)=>`Jeder Muskel fängt mal klein an${C}. Heute wäre ein guter Tag!`],
 zurueck:[(N,C,V,g)=>`${V}nach ${g} Tagen Pause heißt es heute: {w}. Hol dir alles zurück!`,(N,C,V,g)=>`Endlich${C}! ${g} Tage gewartet, heute ist {w} dran.`,(N,C,V,g)=>`Na${N}, ausgeruht nach ${g} Tagen? Dann ab: {w}!`],
 fertig:[(N,C)=>`Stark${C}! Training für heute zerstört.`,(N,C)=>`Na${N}, spürst du den Pump noch?`,(N,C)=>`Abgeliefert${C}! Jetzt ist Essen dran.`]};
const RUF='spitzname';
const ruf=()=>{const p=real.prof;if(H.state==='ok')return String(p.sn||p.vn||'').trim();try{return localStorage.getItem(RUF)||''}catch{return''}};
/* Ein Spruch pro Tag, an aufeinanderfolgenden Tagen immer ein anderer */
function spruch(art,name,tag,g=0,w=''){const l=SPRUCH[art]||SPRUCH.frei,nr=Math.round(Date.UTC(tag.getFullYear(),tag.getMonth(),tag.getDate())/864e5),s=l[nr%l.length](name?' '+name:'',name?', '+name:'',name?name+', ':'',g);return(s[0].toUpperCase()+s.slice(1)).replace('{w}',()=>w)}
function hello(){
 const name=ruf();if(H.state==='ok')try{localStorage.setItem(RUF,name)}catch{}
 const w=workout(T),g=pause();
 if(H.state==='load'||H.state==='slow'){$('hi').textContent=name?`Hey ${name}!`:'Hey!';return}
 const von=x=>names.includes(x)?x:'frei',art=S.ses?von(S.ses.name):trainedOn(T)?'fertig':w?(g>=5?'zurueck':von(w)):g===null?'start':g>=8?'ruhe8':g>=4?'ruhe4':g>=2?'ruhe2':'ruhe1';
 $('hi').textContent=spruch(art,name,T,g,w);
}
const NAMEN=[['vn','Vorname','given-name'],['nn','Nachname','family-name'],['sn','Spitzname','nickname']];
const ZIELE=[['p','Eiweiß'],['k','Kohlenh.'],['f','Fett']];
const settings=s=>`<div class="top"><h1>Einstellungen</h1><button class="home" data-close>Schließen</button></div>
 <div class="card profil">${kopf(ich())}<div class="g"><h2>${esc(ruf()||'Dein Profil')}</h2><button type="button" class="ghost edit wide" id="figgo">Aussehen ändern</button><button type="button" class="ghost edit wide" data-erfolge>Erfolge und Preise</button></div></div>
 <form class="card" id="nform" novalidate><h2>Über dich</h2><div role="group" aria-label="Geschlecht"><div class="chips" style="margin:0">${GESCHLECHT.map(([k,t])=>`<button type="button" id="sx-${k}" data-sex="${k}" aria-pressed="${real.prof.sex===k}">${t}</button>`).join('')}</div></div>${NAMEN.map(([k,t,a])=>`<label for="f-${k}">${t}<input id="f-${k}" maxlength="40" autocomplete="${a}" value="${esc(s.vals[k]??real.prof[k]??'')}">${k==='sn'?'<small>So spricht dich die App an, und damit meldest du dich an.</small>':''}</label>`).join('')}<h2>Tagesziele</h2><div class="three">${ZIELE.map(([k,t])=>`<label for="f-z${k}">${t} (g)<input id="f-z${k}" inputmode="numeric" autocomplete="off" value="${esc(s.vals['z'+k]??goal()[k])}"></label>`).join('')}</div><p class="err" id="perr" role="alert"></p><button class="cta">Speichern</button></form>
 <div class="card" id="set-sicht"><h2>Was Freunde sehen</h2><p class="soft">Gesundheitswerte, Essen und Termine zeigt die App deinen Freunden nie. Deine Auswahl gilt sofort.</p>${teilWahl(teilStand())}</div>
 <div class="card" id="set-einladen"><h2>Freunde</h2><p class="soft">${anfragen().length?`${anfragen().length===1?'Eine neue Anfrage wartet':`${anfragen().length} neue Anfragen warten`} auf dich.`:freunde().length?`Du hast ${freunde().length===1?'einen Freund':freunde().length+' Freunde'} hinzugefügt.`:'Such Freunde nach Spitznamen oder lade sie mit einem Link ein.'}</p><button type="button" class="ghost wide" data-freunde>Freunde verwalten</button></div>
 <div class="card" id="set-sich"><h2>Konto und Sicherung</h2><p class="soft">Deine Daten werden automatisch in deinem Konto gespeichert. Sichere sie ab und zu zusätzlich als Datei, denn der Server macht keine eigenen Sicherungen.</p><button type="button" class="ghost wide" data-gb="verwalten">Konto und Passwort</button><button type="button" class="ghost wide" id="sichgo" style="margin-top:8px">Daten sichern</button></div>
 <div class="card" id="set-verb"><h2>Verbindungen</h2><p class="soft">Zeig deine Trainings im Kalender deines Handys${GB_KONFIG.kurzbefehl?' und übernimm Werte aus Apple Health':''}.</p><button type="button" class="ghost wide" data-gb="kalender">Kalender verbinden</button>${GB_KONFIG.kurzbefehl?'<button type="button" class="ghost wide" data-gb="health" style="margin-top:8px">Apple Health verbinden</button>':''}${GB_KONFIG.kurzbefehlKalender?'<button type="button" class="ghost wide" data-gb="termine" style="margin-top:8px">Termine aus dem Apple-Kalender</button>':''}</div>
 <div class="card" id="set-tour"><h2>Einführung</h2><p class="soft">Ein kurzer Rundgang durch alle Bereiche der App.</p><button type="button" class="ghost wide" id="tourgo">Einführung ansehen</button></div>
 <div class="card"><h2>Design</h2><div class="seg" role="group" aria-label="Helles oder dunkles Design">${[['auto','Wie Handy'],['light','Hell'],['dark','Dunkel']].map(([k,t])=>`<button type="button" id="mo-${k}" data-modusw="${k}" aria-pressed="${document.documentElement.dataset.modusw===k}">${t}</button>`).join('')}</div><button type="button" class="ghost wide" id="farbgo">Farben anpassen</button></div>
 <div class="marke"><img src="icon.svg" alt=""><b>Gymbuddy</b></div>`;
const neu=()=>{const d={};for(const [k] of NAMEN){const v=$('f-'+k).value.trim().replace(/\s+/g,' ');if(v!==(real.prof[k]||'')){if(k==='sn'&&nameWeg(v)){$('perr').textContent='Diesen Spitznamen hat schon jemand. Nimm bitte einen anderen.';$('f-sn').focus();return null}d[k]=v}}
 for(const [k,t] of ZIELE){const v=$('f-z'+k).value.trim();if(!/^\d{1,4}$/.test(v)||+v<1){$('perr').textContent=`${t}: Bitte eine ganze Zahl eintragen.`;$('f-z'+k).focus();return null}if(+v!==goal()[k])(d.ziel??={})[k]=+v}
 return d};
async function saveNames(){const d=neu();if(!d)return;if('sn' in d){if(!d.sn){$('perr').textContent='Einen Spitznamen brauchst du zum Anmelden.';$('f-sn').focus();return}if(d.sn!==GBWEB.name()){const f=await GBWEB.umbenennen(d.sn);if(f){$('perr').textContent=f;return}}}if(!Object.keys(d).length){H.sheet=null;close();return}await commit([[['echt','prof'],d]],'Gespeichert')}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='gear')openSheet({kind:'set',vals:{}});
 else if(b.dataset.modusw){document.dispatchEvent(new CustomEvent('farben-modus',{detail:b.dataset.modusw}));for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b)}
 else if(b.id==='farbgo'){await saveNames();if(!H.sheet){go(2,true);document.dispatchEvent(new Event('farben-auf'))}}
});
document.addEventListener('submit',e=>{if(e.target.id==='nform')saveNames()});
/* ---------- Ende Begrüßung und Einstellungen ---------- */
/* ---------- Aussehen, tägliches Fenster und Medikamente ---------- */
const REITER=['Gesicht','Kleidung'];
const lookSvg=l=>figure(koerper(),l);
function lookSheet(s){
 const l=s.look={...LOOK0,...s.look},r=s.reiter||0;
 return `<div class="top"><h1>Deine Figur</h1><button class="home" data-close>Schließen</button></div><div class="prevbox"><svg class="prev" id="prev" viewBox="20 26 160 368" aria-hidden="true">${lookSvg(l)}</svg><div class="seg">${REITER.map((t,i)=>`<button id="lr${i}" data-reiter="${i}" aria-pressed="${i===r}">${t}</button>`).join('')}</div></div>
 ${Object.entries(LOOK).filter(([,x])=>x[2]===r).map(([k,[t,o]])=>`<div><h3>${t}</h3><div class="chips">${o.map((x,i)=>/^#|^app$/.test(x)?`<button class="sw" id="l-${k}${i}" data-look="${k},${i}" aria-pressed="${l[k]===i}" aria-label="${t} ${x==='app'?'wie in der App':i+1}"><i style="background:${x==='app'?`var(--${k==='pants'?'blue':'red'})`:x}">${x==='app'?'App':''}</i></button>`:`<button id="l-${k}${i}" data-look="${k},${i}" aria-pressed="${l[k]===i}">${x}</button>`).join('')}</div></div>`).join('')}
 <p class="err" id="perr" role="alert"></p><button class="cta" id="lsave">Speichern</button><button class="ghost" id="lwuerfel">Zufällige Figur</button>`;
}
const neuSheet=id=>{const y=$('sheet').scrollTop;sheet();$('sheet').scrollTop=y;$(id)?.focus({preventScroll:true})};
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,s=H.sheet;
 if(d.reiter){s.reiter=+d.reiter;neuSheet('lr'+d.reiter)}
 else if(b.id==='lwuerfel'){for(const [k,[,o]] of Object.entries(LOOK))if(k!=='skin'&&!(k==='beard'&&real.prof.sex==='w'))s.look[k]=Math.floor(Math.random()*o.length);neuSheet('lwuerfel')}
 else if(b.id==='figgo'){await saveNames();if(!H.sheet)openSheet({kind:'look',look:{...LOOK0,...(real.prof.sex==='w'?{hair:1}:{}),...cur().prof.look}})}
 else if(d.nimm){const ok=genommen(d.nimm);await put('days',key(T),{d:key(T),med:{[d.nimm]:ok?null:true}});if(!ok&&H.sheet?.kind==='heute'){if(!faelligeMeds().some(([i])=>i!==d.nimm)&&!H.sheet.werte){H.sheet=null;close();toast('Alle Medikamente genommen')}else malMeds()}}
 else if(b.id==='zuwerten'){H.sheet=null;close()}
});
/* Medikamente: pro Tag abhaken, gespeichert beim Tag unter med */
const genommen=id=>!!real.days[key(T)]?.med?.[id];
const tageszeit=m=>{const t=String(m.t||'').toLowerCase(),u=/(\d{1,2})(?:[:.](\d\d))?/.exec(t);if(u&&+u[1]<24)return+u[1]+(+u[2]||0)/60;const i=[['vormittag',10],['nachmittag',15],['früh',7],['morgen',7],['mittag',12],['abend',19],['nacht',22]].find(([w])=>t.includes(w));return i?i[1]:24};
const medListe=(m=real.meds)=>Object.entries(m).sort((a,b)=>tageszeit(a[1])-tageszeit(b[1]));
/* Dran ist ein Medikament ab seiner Tageszeit: morgens, ab 11 Uhr mittags, ab 17 Uhr abends. Ohne Angabe immer. */
const medDran=m=>{const t=tageszeit(m);return t===24||(t<11?0:t<17?1:2)<=phase()},faelligeMeds=()=>offeneMeds().filter(([,m])=>medDran(m));
const offeneMeds=()=>medListe().filter(([id])=>!genommen(id));
const nimmKnopf=([id,m])=>{const ok=genommen(id);return `<button class="ok" id="ni-${esc(id)}" data-nimm="${esc(id)}" aria-pressed="${ok}" aria-label="${esc(m.n)} ${ok?'genommen':'als genommen abhaken'}">✓</button>`};
const medZeilen=()=>medListe().filter(([id,m])=>medDran(m)||genommen(id)).map(x=>`<li><div class="g"><b>${esc(x[1].n)}</b><small>${esc([x[1].m,x[1].t].filter(Boolean).join(', '))}</small></div>${nimmKnopf(x)}</li>`).join('');
/* Medikamente im Fenster vom Kopf, über den Vitalwerten */
const medAlle=()=>(!H.demo&&medListe(cur().meds).length?'<li><small>Haken heißt: heute genommen</small></li>':'')+medListe(cur().meds).map(([id,m])=>`<li><div class="g"><b>${esc(m.n)}</b><small>${esc([m.m,m.t].filter(Boolean).join(', '))}</small></div>${H.demo?'':nimmKnopf([id,m])}<button type="button" class="ghost edit" data-med="${esc(id)}" aria-label="${esc(m.n)} ändern">Ändern</button></li>`).join('')||'<li class="soft">Noch keine Medikamente eingetragen.</li>';
const medBox=()=>`<div id="medbox"><div class="top"><h2>Medikamente</h2><button type="button" class="ghost edit" id="medadd">Hinzufügen</button></div><ul class="rows" id="meds">${medAlle()}</ul></div>`;
const malMeds=()=>{const u=$('hmeds')||$('meds');if(!u)return;const f=document.activeElement?.id;u.innerHTML=u.id==='meds'?medAlle():medZeilen();if(f)$(f)?.focus({preventScroll:true})};
/* Fenster beim Wechsel in den Gesundheitsbereich: Werte einmal am Tag, Medikamente bis alle abgehakt sind */
PARTS.heute=['Heute',['w','sys','dia','bz','kf','mu']];
let besuchT=0;
function besuch(){clearTimeout(besuchT);if(page<2)besuchT=setTimeout(page?essenFenster:fenster,300)}
function fenster(){
 if(page!==0||main.inert||H.demo||H.state!=='ok'||$('farben')?.hidden===false)return;
 const tag=key(T),td=real.days[tag]||{},werte=real.app.gesehen?.tag!==tag&&!['w','sys','bz','sl'].every(k=>isNum(td[k])),meds=faelligeMeds().length>0;
 if(!werte&&!meds)return;
 if(werte)put('app','gesehen',{tag});
 openSheet({kind:'heute',part:'heute',date:tag,vals:{},werte,meds});
}
function heuteSheet(s){
 const name=ruf(),std=new Date().getHours(),gruss=(std<11?'Guten Morgen':std<18?'Hallo':'Guten Abend')+(name?', '+esc(name):''),td=real.days[s.date]||{};
 const feld=k=>`<label for="f-${k}">${HF[k][0].replace('Blutdruck, ','')} (${HF[k][1]})<input id="f-${k}" inputmode="decimal" autocomplete="off" value="${esc(s.vals[k]??str(td[k]))}"></label>`;
 return `<div class="blatt"><div class="top"><h1>${gruss}!</h1><button class="home" data-close>Später</button></div>
 ${s.meds?`<h2>Schon genommen?</h2><ul class="rows" id="hmeds">${medZeilen()}</ul>`:''}
 ${s.werte?`<form id="pform" novalidate><h2>Deine Werte heute</h2>${feld('w')}<h3>Blutdruck</h3><div class="two">${feld('sys')}${feld('dia')}</div>${feld('bz')}<div class="two">${feld('kf')}${feld('mu')}</div><h2>Letzte Nacht</h2>${schlafFelder(s,td)}<p class="soft">Lass frei, was du nicht gemessen hast.</p><p class="err" id="perr" role="alert"></p><button class="cta">Speichern</button></form>`:'<p class="err" id="perr"></p>'}</div>`;
}
/* ---------- Ende Aussehen, tägliches Fenster und Medikamente ---------- */
/* ---------- Schlaf ---------- */
/* Eine Nacht gehört zum Tag des Aufwachens. sl = Stunden, zu/auf = Uhrzeiten, sq = Qualität 1 bis 5, sv = Herkunft ('hand', später z. B. Apple Health). */
HF.sl=['Schlaf','Std.',0,24,1];HF.rp=['Ruhepuls','S/min',25,150,0];HF.hv=['HRV','ms',3,300,0];HF.erh=['Erholungswert','%',0,100,0];
HF.st=['Schritte','',0,200000,0];HF.ak=['Bewegungskalorien','kcal',0,20000,0];VIEWS.splice(1,0,['Schlaf',['sl']],['Ruhepuls',['rp']],['HRV',['hv']],['Erholung',['erh']],...(GB_KONFIG.kurzbefehl?[['Schritte',['st']],['Bewegung',['ak']]]:[]));
/* Werte aus anderen Apps liegen je Quelle getrennt im Tag: ext:{apple:{sl,zu,auf,tief,rem,leicht,wach,rp,hv},whoop:{…,erh}}. tief bis wach in Stunden.
   Von Hand Eingetragenes geht vor, danach die Quellen in dieser Reihenfolge. Es wird nie zusammengezählt, weil dieselbe Nacht in mehreren Apps stehen kann.
   hv ist je nach Quelle anders gemessen (Apple SDNN, WHOOP RMSSD), darum wird sie nur mit derselben Quelle verglichen. */
const QUELLEN={whoop:'WHOOP',apple:'Apple Health',andere:'einer anderen App'},UHR=['rp','hv','erh'];
function mitQuellen(tage){
 const o={};for(const d in tage){const t=tage[d],l=Object.keys(QUELLEN).filter(q=>t.ext?.[q]);if(!l.length){o[d]=t;continue}
  const x={...t,von:{}},s=!isNum(t.sl)&&l.find(q=>isNum(t.ext[q].sl));if(s)Object.assign(x,{sl:t.ext[s].sl,zu:t.ext[s].zu,auf:t.ext[s].auf,sv:s});
  for(const k of [...UHR,'st','ak','w'])if(!isNum(t[k])){const q=l.find(q=>isNum(t.ext[q][k]));if(q){x[k]=t.ext[q][k];x.von[k]=q}}o[d]=x}
 return o;
}
/* Eingang für die spätere iPhone-App: Ereignis „gesundheitsdaten“ mit {quelle, tage:[{d,sl,…}]}. Unpassende Werte werden weggelassen. */
const MESS={sl:[0,24],tief:[0,24],rem:[0,24],leicht:[0,24],wach:[0,24],rp:[25,150],hv:[3,300],erh:[0,100]};
async function uebernimm(quelle,tage){
 if(!Object.hasOwn(QUELLEN,quelle)||!Array.isArray(tage))return 0;let n=0;
 for(const t of tage.slice(0,400)){if(!t||!/^\d{4}-\d\d-\d\d$/.test(t.d)||t.d>key(day0()))continue;const x={};
  for(const k in MESS)if(isNum(t[k])&&t[k]>=MESS[k][0]&&t[k]<=MESS[k][1])x[k]=Math.round(t[k]*100)/100;for(const k of['zu','auf'])if(istZeit(t[k]))x[k]=t[k];
  if(Object.keys(x).length){await store(['echt','days',t.d],{d:t.d,ext:{[quelle]:x}});n++}}
 return n;
}
document.addEventListener('gesundheitsdaten',e=>{uebernimm(e.detail?.quelle,e.detail?.tage).then(n=>{if(n)toast('Daten übernommen')}).catch(()=>toast('Die Daten ließen sich nicht speichern'))});
/* Tagesform: 0 normal, 1 weniger, 2 deutlich weniger erholt, null ohne Werte von heute.
   Bis 6 Stunden gilt als zu wenig (Craven u. a. 2022, PMC9584849). Alle anderen Grenzen und PAUSENFAKTOR sind geschätzt. */
const PAUSENFAKTOR=[1,1.1,1.25],KURZNACHT=6;
function tagesform(ds=real.days){
 const t0=day0(),t=ds[key(t0)]||{},g=[];if(!isNum(t.sl)&&!UHR.some(k=>isNum(t[k])))return null;let s=0;
 if(isNum(t.sl)&&t.sl<=KURZNACHT){const v=[1,2].every(i=>{const x=ds[key(add(t0,-i))]?.sl;return isNum(x)&&x<=KURZNACHT});s=t.sl<=4.5||v?2:1;g.push(`nur ${sText(t.sl)} Schlaf${v?', schon die dritte kurze Nacht':''}`)}
 else if(isNum(t.sl)&&t.sq===1){s=1;g.push('sehr schlecht geschlafen')}
 const ueblich=k=>{const l=[];for(let i=1;i<=30;i++){const x=ds[key(add(t0,-i))];if(isNum(x?.[k])&&x.von?.[k]===t.von?.[k])l.push(x[k])}l.sort((a,b)=>a-b);return l.length>6?l[l.length>>1]:null};
 const rp=isNum(t.rp)?ueblich('rp'):null,hv=isNum(t.hv)?ueblich('hv'):null,a=rp&&t.rp>=rp+Math.max(5,rp*.08),b=hv&&t.hv<=hv*.75;
 if(a)g.push('Ruhepuls höher als sonst');if(b)g.push('HRV niedriger als sonst');if(a||b)s=Math.min(2,s+1);
 if(isNum(t.erh)){if(t.erh<34){s=2;g.push(`Erholungswert nur ${de(t.erh)} %`)}else if(t.erh>=67&&s)s--}
 return{s,g:s?g:[]};
}
const abkl=()=>ABKLANG*PAUSENFAKTOR[H.demo?0:tagesform()?.s||0];
const formText=f=>f?.s?`<p><b>${f.s>1?'Heute deutlich weniger erholt':'Heute etwas weniger erholt'}:</b> ${f.g.join(', ')}. ${f.s>1?'Trainier leicht oder nimm dir einen Ruhetag.':'Steigere heute nicht und mach lieber einen Satz weniger je Übung.'}</p>`:'';
const uhrFeld=(k,s,t)=>`<label for="f-${k}">${HF[k][0]} (${HF[k][1]})<input id="f-${k}" inputmode="decimal" autocomplete="off" value="${esc(s.vals[k]??str(t[k]))}"></label>`;
const uhrFelder=(s,t)=>`<details ${UHR.includes(s.focus)||UHR.some(k=>isNum(t[k])||s.vals[k])?'open':''}><summary>Werte von Uhr oder Armband</summary><p class="soft">Freiwillig. HRV ist die Schwankung zwischen deinen Herzschlägen. Den Erholungswert zeigt zum Beispiel WHOOP an.</p><div style="display:grid;gap:12px;margin-top:12px"><div class="two">${uhrFeld('rp',s,t)}${uhrFeld('hv',s,t)}</div>${uhrFeld('erh',s,t)}</div></details>`;
const SQ=['Sehr schlecht','Schlecht','Mittel','Gut','Sehr gut'],SMIN=7,SZEIT=[['Woche',7],['Monat',30],['Jahr',365]];
const hm=h=>{const m=Math.round(h*60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')},sMin=t=>{const [h,m]=t.split(':').map(Number);return h*60+m},istZeit=t=>/^\d\d:\d\d$/.test(t||'');
const sDauer=(zu,auf)=>((sMin(auf)-sMin(zu)+1440)%1440)/60,sText=h=>{const m=Math.round(h*60),a=Math.floor(m/60),b=m%60;return[a?a+' Std.':'',b||!a?b+' Min.':''].filter(Boolean).join(' ')};
function schlafFelder(s,t){
 const v=k=>s.vals[k]??t[k]??'',q=+v('sq');
 return `<div class="two"><label for="f-zu">Eingeschlafen<input type="time" id="f-zu" value="${esc(v('zu'))}"></label><label for="f-auf">Aufgewacht<input type="time" id="f-auf" value="${esc(v('auf'))}"></label></div><p class="soft" id="sdauer" aria-live="polite">${sHinweis(v('zu'),v('auf'))}</p><div><h3 id="sqt">Wie hast du geschlafen?</h3><div class="chips" role="group" aria-labelledby="sqt">${SQ.map((n,i)=>`<button type="button" data-sq="${i+1}" aria-pressed="${q===i+1}">${n}</button>`).join('')}</div></div>`;
}
const sHinweis=(zu,auf)=>istZeit(zu)&&istZeit(auf)&&zu!==auf?`Das sind ${sText(sDauer(zu,auf))} Schlaf.`:'';
function schlafSheet(s){
 const t=cur().days[s.date]||{};
 return `<div class="top"><h1>Schlaf</h1><button class="home" data-close>Schließen</button></div><form id="sform" novalidate><label>Aufgewacht am<input type="date" id="pdate" value="${s.date}" max="${key(day0())}"></label>${isNum(t.sl)&&!istZeit(t.zu)?`<p class="soft">Eingetragen sind ${sText(t.sl)} ohne Uhrzeiten.</p>`:''}${isNum(t.sl)&&QUELLEN[t.sv]?`<p class="soft">Diese Nacht kommt von ${QUELLEN[t.sv]}. Änderst du sie, gilt deine Angabe.</p>`:''}${schlafFelder(s,t)}${uhrFelder(s,t)}<p class="err" id="perr" role="alert"></p><button class="cta">Speichern</button></form>${isNum(t.sl)&&!QUELLEN[t.sv]?'<button class="ghost" id="sweg">Diese Nacht löschen</button>':''}${H.demo?'<small>Beispielmodus: Diese Eingabe wird nicht gespeichert.</small>':''}`;
}
/* Liefert nur geänderte Felder, {} ohne Änderung, null bei einem Fehler */
function schlafLesen(s){
 const t=cur().days[s.date]||{},zu=$('f-zu').value,auf=$('f-auf').value,sq=+(s.vals.sq??t.sq??0)||null,bad=(k,x)=>{$('perr').textContent=x;$(k)?.focus();return null};
 if(zu===(t.zu??'')&&auf===(t.auf??'')&&(sq===(t.sq??null)||!zu&&!auf&&!isNum(t.sl)&&!s.vals.sq))return{};
 if(!zu&&!auf){if(t.zu)return{sl:null,zu:null,auf:null,sq:null,sv:null};if(isNum(t.sl))return{sq};return bad('f-zu','Trag bitte auch ein, wann du eingeschlafen und aufgewacht bist.')}
 if(!istZeit(zu)||!istZeit(auf))return bad(istZeit(zu)?'f-auf':'f-zu','Für den Schlaf brauche ich beide Uhrzeiten.');
 const sl=sDauer(zu,auf);if(!sl)return bad('f-auf','Einschlafen und Aufwachen können nicht zur gleichen Zeit sein.');
 if(sl>18)return bad('f-auf',`${sText(sl)} Schlaf? Sind die Uhrzeiten vertauscht?`);
 const n=new Date();if(s.date===key(day0())&&sMin(auf)>n.getHours()*60+n.getMinutes())return bad('f-auf','So spät ist es heute noch nicht. Prüf bitte die Aufwachzeit oder den Tag.');
 return{sl:Math.round(sl*100)/100,zu,auf,sq,sv:'hand'};
}
/* Uhrzeiten laufen im Kreis, darum Mittelwert über Winkel: 23:30 und 0:30 ergeben 0:00 */
function sMittel(l){
 const w=l.map(t=>sMin(t)/1440*2*Math.PI),m=Math.atan2(avg(w.map(Math.sin)),avg(w.map(Math.cos)))/2/Math.PI*1440,ab=l.map(t=>Math.abs(((sMin(t)-m)%1440+2160)%1440-720)),r=(Math.round(m/5)*5+1440)%1440;
 return{t:Math.floor(r/60)+':'+String(r%60).padStart(2,'0'),ab:Math.round(avg(ab)/5)*5};
}
const sSchwankt=m=>m<5?'Fast immer gleich':`Schwankt um etwa ${m} Minuten`;
const naechte=(n,vor=0)=>{const ds=cur().days,a=key(add(day0(),1-n*(vor+1))),b=key(add(day0(),-n*vor));return Object.keys(ds).filter(d=>d>=a&&d<=b&&isNum(ds[d].sl)).sort().map(d=>ds[d])};
function schlafKarte(){
 const box=$('schlaf');if(!box)return;const r=H.sr??0,[name,n]=SZEIT[r],heute=cur().days[key(day0())]||{},l=naechte(n),alt=naechte(n,1),f=document.activeElement?.id;
 const li=(t,b,x='')=>`<li><div class="g">${t}${x?`<br><small>${x}</small>`:''}</div><b>${b}</b></li>`;let h='';
 if(l.length){
  const m=avg(l.map(x=>x.sl)),gut=l.filter(x=>x.sl>=SMIN).length,zu=l.map(x=>x.zu).filter(istZeit),auf=l.map(x=>x.auf).filter(istZeit),qs=l.filter(x=>x.sq),Z=zu.length?sMittel(zu):null,A=auf.length?sMittel(auf):null;
  let v='';if(alt.length>2&&l.length>2){const d=Math.round((m-avg(alt.map(x=>x.sl)))*60),z=['in der Woche','im Monat','im Jahr'][r];v=Math.abs(d)<5?`Etwa so viel wie ${z} davor`:`${sText(Math.abs(d)/60)} ${d>0?'mehr':'weniger'} als ${z} davor`}
  h=`<ul class="rows">${li('Durchschnitt pro Nacht',sText(m),v)}${li(`Nächte mit mindestens ${SMIN} Stunden`,`${gut} von ${l.length}`)}${Z?li('Eingeschlafen','gegen '+Z.t,zu.length>2?sSchwankt(Z.ab):''):''}${A?li('Aufgewacht','gegen '+A.t,auf.length>2?sSchwankt(A.ab):''):''}${qs.length?li('Schlafqualität im Schnitt',SQ[Math.round(avg(qs.map(x=>x.sq)))-1]):''}</ul>`;
  let t;if(l.length<3)t='Ab drei eingetragenen Nächten sagt dir die App hier, wie dein Schlaf aussieht.';
  else{
   if(m<SMIN)t=`Im Schnitt fehlen dir ${sText(Math.max(1/60,SMIN-m))} bis zu den ${SMIN} Stunden, die Erwachsenen mindestens empfohlen werden.`;
   else t='Du schläfst im Schnitt lang genug.';
   if(Z&&zu.length>2)t+=Z.ab>45?' Deine Einschlafzeit schwankt stark. Versuch, öfter zur gleichen Zeit ins Bett zu gehen.':' Deine Einschlafzeit ist ziemlich regelmäßig.';
   const g=qs.filter(x=>x.sq>3),s=qs.filter(x=>x.sq<3);if(g.length>2&&s.length>2){const a=avg(g.map(x=>x.sl)),b=avg(s.map(x=>x.sl));if(a-b>=.25)t+=` In guten Nächten schläfst du etwa ${sText(a-b)} länger als in schlechten.`}
  }
  h=`<p style="margin:12px 0 4px">${t}</p>`+h;
 }else h=`<p class="soft">${r?`${['','Im letzten Monat','Im letzten Jahr'][r]} ist`:'In den letzten sieben Tagen ist'} noch kein Schlaf eingetragen.</p>`;
 box.innerHTML=`<h2>Schlaf</h2><p class="read">${isNum(heute.sl)?`<span class="num">${hm(heute.sl)}</span> <span>Stunden letzte Nacht${heute.sq?', '+SQ[heute.sq-1].toLowerCase():''}${QUELLEN[heute.sv]?', von '+QUELLEN[heute.sv]:''}</span>`:'<span class="soft">Für letzte Nacht ist noch nichts eingetragen.</span>'}</p>${formText(tagesform(cur().days))}<button class="${isNum(heute.sl)?'ghost wide':'cta'}" id="sein" style="margin-top:12px" data-part="sl">${isNum(heute.sl)?'Letzte Nacht ändern':'Schlaf eintragen'}</button><div class="seg" role="group" aria-label="Zeitraum der Auswertung">${SZEIT.map(([t],i)=>`<button id="sr${i}" data-srange="${i}" aria-pressed="${i===r}">${t}</button>`).join('')}</div>${h}${l.length?'<button class="ghost" id="sverl">Verlauf ansehen</button>':''}`;
 if(f&&/^(sr\d|sein|sverl)$/.test(f))$(f)?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.srange){H.sr=+d.srange;schlafKarte()}
 else if(d.sq&&H.sheet){const an=b.getAttribute('aria-pressed')!=='true';H.sheet.vals.sq=an?d.sq:'0';for(const x of b.parentNode.children)x.setAttribute('aria-pressed',an&&x===b);$('perr').textContent=''}
 else if(b.id==='sweg')commit([[['','days',H.sheet.date],{sl:null,zu:null,auf:null,sq:null,sv:null,d:H.sheet.date}]],'Nacht gelöscht');
 else if(b.id==='sverl'){H.view=VIEWS.findIndex(v=>v[1][0]==='sl');H.range=H.sr??0;H.off=0;H.pick=null;chart();$('views').closest('.card').scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});$('v'+H.view).focus({preventScroll:true})}
});
document.addEventListener('input',e=>{if(e.target.id==='f-zu'||e.target.id==='f-auf')$('sdauer').textContent=sHinweis($('f-zu').value,$('f-auf').value)});
document.addEventListener('submit',e=>{if(e.target.id!=='sform')return;e.preventDefault();const s=H.sheet;
 if(!/^\d{4}-\d\d-\d\d$/.test(s.date)||s.date>key(day0())){$('perr').textContent='Wähl bitte einen Tag bis heute.';return}
 const x=schlafLesen(s);if(!x)return;for(const k of UHR){const v=zahl(k);if(Number.isNaN(v))return;if(v!==(cur().days[s.date]?.[k]??null))x[k]=v}if(!Object.keys(x).length){$('perr').textContent='Du hast noch nichts geändert.';return}
 commit([[['','days',s.date],{...x,d:s.date}]],'Gespeichert')});
/* ---------- Ende Schlaf ---------- */
/* ---------- Erster Start ---------- */
/* Erscheint, bis ein Geschlecht gespeichert ist. Bereits eingetragene Werte sind vorausgefüllt. */
const GESCHLECHT=[['m','Mann'],['w','Frau']];
const ersterStart=()=>{if(H.state!=='ok'||real.prof.sex||H.sheet||main.inert)return;if(H.demo){H.demo=null;health()}if($('farben'))$('farben').hidden=true;{const n=GBWEB.neu();openSheet({kind:'neu',schritt:1,sex:'',vals:{vn:n.vn||real.prof.vn||'',nn:n.nn||real.prof.nn||'',sn:GBWEB.name()||n.sn||''}})}};
const zahl=k=>{const raw=(H.sheet.vals[k]??$('f-'+k)?.value??'').trim().replace(',','.'),[n,u,a,b]=HF[k];if(!raw)return null;let v=/^\d+(\.\d+)?$/.test(raw)?+raw:NaN;if(k==='h'&&v>1&&v<2.6)v=Math.round(v*100);if(!(v>=a&&v<=b)){$('perr').textContent=`${n}: Bitte eine Zahl zwischen ${a} und ${b} ${u} eintragen.`;$('f-'+k)?.focus();return NaN}return v};
function neuSheetHtml(s){
 const v=k=>esc(s.vals[k]??''),kopf=(t,x)=>`${s.schritt?'':'<div class="marke"><img src="icon.svg" alt=""><b>Gymbuddy</b></div>'}<div><h1>${t}</h1><p class="soft">${x}</p></div>`,ende=t=>`<p class="err" id="perr" role="alert"></p><button class="cta">${t}</button>`;
 if(s.schritt===0)return kopf('Konto erstellen','Schön, dass du da bist! Wie heißt du?')+`<form id="eform" novalidate>${NAMEN.map(([k,t,a])=>`<label for="f-${k}">${t}${k==='sn'?'':' (freiwillig)'}<input id="f-${k}" maxlength="40" autocomplete="${a}" value="${esc(s.vals[k]??real.prof[k]??'')}">${k==='sn'?'<small>So spricht dich die App an, und so finden dich Freunde. Vor- und Nachname sehen sie nicht.</small>':''}</label>`).join('')}${ende('Weiter')}</form><button type="button" class="ghost" id="sichneu">Ich habe schon eine Sicherung</button>`;
 return kopf('Deine Figur','Sie begleitet dich durch die App. Wer bist du?')+`<form id="eform" novalidate><div class="two" role="group" aria-label="Geschlecht">${GESCHLECHT.map(([k,t])=>`<button type="button" class="card wer" id="sx-${k}" data-sex="${k}" aria-pressed="${s.sex===k}"><svg viewBox="20 26 160 368" aria-hidden="true">${figure({...shape(null,null,null,null,k==='w'?1:0),M:0,fem:k==='w'?1:0},real.prof.look)}</svg><b>${t}</b></button>`).join('')}</div>${ende('Los geht’s')}</form><button type="button" class="ghost" id="sichneu">Ich habe schon eine Sicherung</button>`;
}
const schritt=n=>{H.sheet.schritt=n;sheet();$('sheet').scrollTop=0;$('sheet').querySelector('input,[data-sex]')?.focus({preventScroll:true})};
async function weiter(){
 const s=H.sheet,bad=(t,i)=>{$('perr').textContent=t;$(i)?.focus()};
 if(s.schritt===0){for(const [k] of NAMEN)s.vals[k]=$('f-'+k).value.trim().replace(/\s+/g,' ');return!s.vals.sn?bad('Such dir bitte einen Spitznamen aus.','f-sn'):nameWeg(s.vals.sn)?bad('Diesen Spitznamen hat schon jemand. Nimm bitte einen anderen.','f-sn'):schritt(1)}
 if(!s.sex)return bad('Wähl bitte Mann oder Frau aus.');
 go(2,true);G.spaeter.add('heute');s.zur={kind:'tour',i:0};
 await commit([[['echt','prof'],{vn:s.vals.vn,nn:s.vals.nn,sn:s.vals.sn,sex:s.sex,einf:'tour'}]],`Willkommen, ${s.vals.sn}!`);
 if(real.prof.sex||H.sheet?.kind==='tour')GBWEB.fertig();if(H.sheet?.kind==='tour')$('tourvor').focus({preventScroll:true});else if(H.sheet===s)delete s.zur;
}
document.addEventListener('submit',e=>{if(e.target.id==='eform')weiter()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.sex&&H.sheet?.kind==='neu'){H.sheet.sex=b.dataset.sex;for(const x of $('sheet').querySelectorAll('[data-sex]'))x.setAttribute('aria-pressed',x===b);$('perr').textContent=''}
 else if(b.dataset.sex){put('prof',null,{sex:b.dataset.sex});for(const x of $('sheet').querySelectorAll('[data-sex]'))x.setAttribute('aria-pressed',x===b)}
 else if(b.id==='nzur'){for(const i of $('sheet').querySelectorAll('input'))H.sheet.vals[i.id.slice(2)]=i.value;schritt(H.sheet.schritt-1)}
});
/* ---------- Ende Erster Start ---------- */
/* ---------- Einführung ---------- */
/* Nach dem Anlegen des Kontos: Rundgang durch die echte App, dann Werte und Tagesziel, dann was Freunde sehen. Alles lässt sich überspringen.
   prof.einf merkt sich, wo es weitergeht: 'tour', 'werte', 'spaeter' (Erinnerung auf der Startseite, solange etwas fehlt), 'aus'. Ohne Eintrag: Konto von vor der Einführung, es erscheint nichts. */
let einfStand='';
const einf=()=>einfStand||real.prof.einf||'';
const einfSetz=x=>{if(einf()===x)return;einfStand=x;put('prof',null,{einf:x})};
/* [Titel, Text, Seite, hervorgehobener Knopf] */
const TOUR=[
 ['Dein Start','Hier siehst du, was heute ansteht: Training, Termine und offene Aufgaben. Tipp auf einen Tag, um ihn zu planen. Über dein Profilbild oben rechts kommst du zu den Einstellungen.',2,'#gear'],
 ['Gesundheit','Tipp auf deine Figur, um Gewicht, Blutdruck, Umfänge und Medikamente einzutragen. Darunter siehst du den Verlauf. Die Figur verändert sich mit deinen Werten und deinem Training.',0,'nav [data-go="0"]'],
 ['Essen','Trag ein, was du isst: über die Suche oder den Strichcode. Oben siehst du, wie viele Kalorien und Makros du heute schon hast.',1,'nav [data-go="1"]'],
 ['Training','Mit dem großen Plus startest du dein Training und hakst jeden Satz ab. Auf der Startseite wartet außerdem dein eigenes Gym, das du mit Münzen ausbaust.',2,'#plus'],
 ['Challenges','Fordere Freunde heraus, zum Beispiel jeden Tag eine Liegestütze mehr. Das Plus oben links startet eine neue Challenge.',3,'nav [data-go="3"]'],
 ['Freunde','Hier vergleicht ihr euch. Was deine Freunde von dir sehen, entscheidest du selbst. Zwischen den Bereichen kannst du auch einfach wischen.',4,'nav [data-go="4"]']];
const tourZeig=x=>{for(const b of document.querySelectorAll('.tourz'))b.classList.remove('tourz');if(x)document.querySelector(x)?.classList.add('tourz')};
function tourSheet(s){
 const [t,x]=TOUR[s.i],letzt=s.i===TOUR.length-1;
 return `<div class="tourk" role="dialog" aria-labelledby="tourt"><div class="top"><div class="tpkt" role="img" aria-label="${s.i+1} von ${TOUR.length}">${TOUR.map((_,i)=>`<i class="${i===s.i?'an':''}"></i>`).join('')}</div>${letzt?'':'<button type="button" class="ghost edit" id="tourweg">Überspringen</button>'}</div><h1 id="tourt">${t}</h1><p aria-live="polite">${x}</p><div class="${s.i?'tkn':''}">${s.i?'<button type="button" class="ghost" id="tourzur">Zurück</button>':''}<button type="button" class="cta" id="tourvor">${letzt?(s.nur?'Fertig':'Weiter zu deinen Werten'):'Weiter'}</button></div></div>`;
}
function tourGeh(i){const s=H.sheet;s.i=i;go(TOUR[i][2]);main.children[TOUR[i][2]].scrollTop=0;sheet();$('tourvor').focus({preventScroll:true})}
const tourAuf=nur=>{G.spaeter.add('heute');if(H.demo){H.demo=null;health()}go(2,true);main.children[2].scrollTop=0;openSheet({kind:'tour',i:0,nur});$('tourvor').focus({preventScroll:true})};
const tourEnde=()=>{const nur=H.sheet.nur;H.sheet=null;close();go(2,true);if(!nur)werteAuf()};

/* Werte: Größe, Gewicht und Geburtsjahr genügen später auch für das Tagesziel, dort wird nichts noch einmal gefragt */
const EWERTE=['h','w','kf','mu'],gebOk=g=>Number.isInteger(+g)&&+g>=1900&&+g<=T.getFullYear()-5;
const werteAuf=()=>{G.spaeter.add('heute');if(einf()!=='spaeter')einfSetz('werte');openSheet({kind:'werte',vals:{}})};
const wMeds=()=>{const l=medListe();return l.length?`Eingetragen: ${l.map(([,m])=>esc(m.n)).join(', ')}`:'Nimmst du regelmäßig etwas? Die App fragt dich dann im Gesundheitsbereich, ob du es genommen hast.'};
function werteSheet(s){
 const feld=(k,frei)=>`<label for="f-${k}">${HF[k][0]} (${HF[k][1]})${frei?', falls bekannt':''}<input id="f-${k}" inputmode="decimal" autocomplete="off" value="${esc(s.vals[k]??str(echt(k)))}"></label>`;
 return `<div class="top"><small>Schritt 1 von 2</small><button type="button" class="home" id="wspaet">Später</button></div><div><h1>Deine Werte</h1><p class="soft">Daraus entstehen deine Figur und dein Tagesziel. Lass frei, was du nicht weißt. Freunde sehen diese Angaben nicht.</p></div>
 <form class="card" id="wform" novalidate><div class="two">${feld('h')}${feld('w')}</div><label for="f-geb">Geburtsjahr<input id="f-geb" inputmode="numeric" maxlength="4" autocomplete="bday-year" placeholder="z. B. 1998" value="${esc(s.vals.geb??real.prof.geb??'')}"></label><div class="two">${feld('kf',1)}${feld('mu',1)}</div><p class="err" id="perr" role="alert"></p><button class="cta">Weiter</button></form>
 <div class="card offenk"><h2>Medikamente</h2><p class="soft" id="wmedt">${wMeds()}</p><button type="button" class="ghost" id="wmed">Medikament eintragen</button></div>
 <p class="soft">Blutdruck, Blutzucker und Umfänge trägst du jederzeit im Bereich Gesundheit ein.</p>`;
}
/* Nach den Werten das Tagesziel, danach die Frage nach Freunden. Schon bekannte Felder fragt das Ziel nicht noch einmal */
function zielNachWerten(w){
 const z={zw:real.prof.zw||'auf',akt:real.prof.akt??0,geb:w.geb??real.prof.geb??'',zg:str(real.prof.zg),h:str(w.h??echt('h')),w:str(w.w??echt('w')),sex:real.prof.sex,kor:lernKor(),korAkt:lern().akt??real.prof.akt??0,kf:w.kf>=5&&w.kf<=55?w.kf:kfNeu()};
 return{kind:'ziel',erst:true,kurz:!zielRechnung({...z,zw:'halt'}).nein,schritt:true,z,...(G.state==='ok'&&teilStand()===''?{zur:{kind:'frage',wahl:''}}:{})};
}
async function werteSpeichern(){
 const s=H.sheet,w={};for(const k of EWERTE){s.vals[k]=$('f-'+k).value;const v=zahl(k);if(Number.isNaN(v))return;w[k]=v}
 const g=$('f-geb').value.trim();if(g&&!(/^\d{4}$/.test(g)&&gebOk(g))){$('perr').textContent='Geburtsjahr: Bitte vier Ziffern eintragen, zum Beispiel 1998.';$('f-geb').focus();return}
 w.geb=g?+g:null;
 const tag={},prof={};for(const k of['w','kf','mu'])if(w[k]!==null&&w[k]!==(echt(k)??null))tag[k]=w[k];
 for(const k of['h','geb'])if(w[k]!==null&&w[k]!==(real.prof[k]??null))prof[k]=w[k];
 if(einf()!=='spaeter')prof.einf='spaeter';
 const jobs=[];if(Object.keys(tag).length)jobs.push([['echt','days',key(T)],{...tag,d:key(T)}]);if(Object.keys(prof).length)jobs.push([['echt','prof'],prof]);
 /* Das Ziel ist damit einmal gefragt, der Essensbereich fragt nicht gleich wieder */
 jobs.push([['echt','app','gesehen'],{ziel:true}]);
 s.zur=zielNachWerten(w);const vor=einfStand;einfStand='spaeter';
 await commit(jobs,'Gespeichert');if(H.sheet===s){delete s.zur;einfStand=vor}
}
/* Erinnerung auf der Startseite, solange etwas fehlt */
const einfFehlt=()=>[[isNum(echt('h'))&&isNum(echt('w')),'Größe und Gewicht'],[!!real.prof.geb,'Geburtsjahr'],[!!real.prof.zw,'Tagesziel']].filter(x=>!x[0]).map(x=>x[1]);
function einfKarte(){
 if($('wmedt'))$('wmedt').innerHTML=wMeds();
 const l=H.state==='ok'&&real.prof.sex&&einf()==='spaeter'?einfFehlt():[],k=$('offenk');k.hidden=!l.length;if(!l.length)return;
 const h=`<h2>Noch offen</h2><p class="soft">${l.length>1?l.slice(0,-1).join(', ')+' und '+l.at(-1):l[0]}. Damit rechnet die App genauer.</p><button type="button" class="cta" id="offengo">Jetzt eintragen</button><button type="button" class="ghost" id="offenweg">Nicht mehr erinnern</button>`;
 if(k.dataset.h!==h){k.dataset.h=h;k.innerHTML=h}
}
/* Unterbrochen? Beim nächsten Öffnen geht es an derselben Stelle weiter */
function einfWeiter(){if(H.state!=='ok'||!real.prof.sex||H.sheet||main.inert)return;const e=einf();if(e==='tour')tourAuf(false);else if(e==='werte')werteAuf()}
document.addEventListener('submit',e=>{if(e.target.id==='wform')werteSpeichern()});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const s=H.sheet;
 if(b.id==='tourvor')s.i<TOUR.length-1?tourGeh(s.i+1):tourEnde();
 else if(b.id==='tourzur')tourGeh(s.i-1);
 else if(b.id==='tourweg')tourEnde();
 else if(b.id==='tourgo'){await saveNames();if(!H.sheet)tourAuf(true)}
 else if(b.id==='offengo')einfFehlt().every(x=>x==='Tagesziel')?zielAuf(false):werteAuf();
 else if(b.id==='offenweg'){einfSetz('aus');draw();toast('Alles klar. Du findest alles in den Einstellungen und unter Gesundheit.')}
 else if(b.id==='wspaet'){einfSetz('spaeter');G.spaeter.add('frage');H.sheet=null;close();toast('Kein Problem, das geht auch später')}
 else if(b.id==='wmed')openSheet({kind:'med',vals:{},focus:'n',zur:{...s}});
});
/* ---------- Ende Einführung ---------- */
/* ---------- Konto und Datensicherung ---------- */
/* Die Daten liegen je Person unter data/users/<ich> und überstehen neue App-Versionen.
   Sicherungsdatei: {format,v,erstellt,konto,name,profil,listen:{Liste:{Kennung:Eintrag}},uebungen:{eigene},challenges:{Regeln, für einen Umzug}}.
   Gelesen wird frisch aus der Datenbank, nicht aus real: real kennt nur die letzten 1000 Tage und mischt in days fremde Quellen hinein.
   Nie in der Datei: privater Schlüssel, laufendes Training, Merker dieser App. */
const SFORMAT='gymbuddy-sicherung',SDATUM=['days','food','train','plan','termin','ics'],SLISTEN=[...SDATUM,'meds','app','ch','speise','mahlz','supp','vorl'];
const SNIE=['schluessel','ses','gesehen','sicherung'];
/* Hier werden fehlende Felder in vorhandene Einträge ergänzt. Alle anderen Einträge gelten nur als Ganzes */
const sFuell=(k,id)=>['days','food','ch'].includes(k)||k==='app'&&['fav','push','preise','notiz','freunde'].includes(id);
const SNAME={days:['Tag mit Gesundheitswerten','Tage mit Gesundheitswerten'],food:['Tag mit Essen','Tage mit Essen'],train:['Training','Trainings'],plan:['geplanter Tag','geplante Tage'],vorl:['Trainingsplan','Trainingspläne'],termin:['Termin','Termine'],meds:['Medikament','Medikamente'],supp:['Supplement','Supplements'],speise:['eigenes Lebensmittel','eigene Lebensmittel'],mahlz:['eigene Mahlzeit','eigene Mahlzeiten'],ch:['Challenge-Stand','Challenge-Stände'],ics:['Kalendermonat','Kalendermonate'],ueb:['eigene Übung','eigene Übungen']};
const sObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const sWarte=ms=>new Promise(r=>setTimeout(r,ms));
async function sGeduld(f){for(let i=0;;i++)try{return await f()}catch(e){if(i>4||!['unavailable','resource_exhausted'].includes(e?.code))throw e;await sWarte(500*2**i+Math.random()*300)}}
/* Nur bestätigte Antworten zählen, sonst wäre die Sicherung unbemerkt unvollständig. Sehr große Listen meldet die Datenbank immer als unbestätigt */
const sLies=q=>sGeduld(async()=>{const s=await q.get();if(s.metadata?.fromCache&&!(s.docs?.length>=1000))throw{code:'unavailable'};return s});
async function sListe(k){
 const c=H.db.collection(`data/users/${H.uid}/lists/${k}`),o={};
 if(!SDATUM.includes(k)){for(const x of(await sLies(c)).docs)o[x.id]=x.data();return o}
 for(let bis=null;;){const s=await sLies((bis===null?c:c.where('d','<=',bis)).orderBy('d','desc').limit(1000));let neu=0;
  for(const x of s.docs)if(!Object.hasOwn(o,x.id)){o[x.id]=x.data();neu++}
  if(s.docs.length<1000||!neu)return o;bis=s.docs.at(-1).data().d;if(typeof bis!=='string')return o}
}
async function sSammle(){
 await verbunden;if(!H.db||H.state!=='ok')throw new Error('offline');if(sesT)await sendSes();await letzte;
 const listen={};for(const k of SLISTEN)listen[k]=await sListe(k);for(const n of SNIE)delete listen.app[n];
 const p=await sLies(H.db.doc(`data/users/${H.uid}/profile`)),u=await sLies(H.db.collection('uebungen').where('uid','==',H.uid));
 return{format:SFORMAT,v:1,erstellt:new Date().toISOString(),konto:linkId(H.uid),name:ruf(),profil:p.exists?p.data():{},listen,uebungen:Object.fromEntries(u.docs.map(x=>[x.id,x.data()])),challenges:Object.fromEntries(Object.entries(G.defs).filter(([id])=>listen.ch[id]))};
}
/* Einlesen: nur bekannte Listen, gültige Kennungen und einfache Werte. Aus Text wird nie HTML */
const sText0=s=>s.replace(/<(?=[a-z!\/?])/gi,'‹');
const sRein=(x,t=0)=>{if(t>30)return null;if(typeof x==='string')return sText0(x);if(Array.isArray(x))return x.map(y=>sRein(y,t+1));if(!sObj(x))return x;const o={};for(const k of Object.keys(x))if(k!=='__proto__')o[sText0(k)]=sRein(x[k],t+1);return o};
const sId=id=>/^[\w\-.~:@+]{1,150}$/.test(id)&&!/^\.{1,2}$|^__proto__$/.test(id);
const sEintr=x=>Object.fromEntries(Object.entries(sObj(x)?x:{}).filter(([id,v])=>sId(id)&&sObj(v)).map(([id,v])=>[id,sRein(v)]));
function sPruef(text){
 let x;try{x=JSON.parse(text.replace(/^\uFEFF/,'').trim())}catch{return{fehler:'Das ist keine vollständige Sicherung. Wähl bitte die Datei, die du hier heruntergeladen hast.'}}
 if(!sObj(x)||x.format!==SFORMAT||!sObj(x.listen))return{fehler:'Diese Datei stammt nicht aus der Datensicherung dieser App.'};
 if(x.v!==1)return{fehler:'Diese Sicherung stammt aus einer neueren Version der App. Lade die App neu und versuch es noch einmal.'};
 const listen={};for(const k of SLISTEN)listen[k]=sEintr(x.listen[k]);for(const n of SNIE)delete listen.app[n];
 for(const k of SDATUM)for(const id in listen[k])if(!/^\d{4}-\d\d/.test(listen[k][id].d))delete listen[k][id];
 const am=new Date(x.erstellt);return{am:isNaN(am)?null:am,konto:String(x.konto||''),name:typeof x.name==='string'?x.name.slice(0,40):'',profil:sObj(x.profil)?sRein(x.profil):{},listen,uebungen:sEintr(x.uebungen)};
}
const sLeer=v=>v===null||v===undefined;
const sNorm=x=>Array.isArray(x)?x.map(sNorm):sObj(x)?Object.fromEntries(Object.keys(x).filter(k=>!sLeer(x[k])).sort().map(k=>[k,sNorm(x[k])])):x;
const sGleich=(a,b)=>JSON.stringify(sNorm(a))===JSON.stringify(sNorm(b));
/* Was in b steht und in a ganz fehlt. Ein null in a heißt gelöscht und bleibt so */
function sFehlt(a,b,tief=true){const o={};for(const k in b){if(sLeer(b[k]))continue;if(!Object.hasOwn(a,k)||a[k]===undefined)o[k]=b[k];else if(tief&&sObj(a[k])&&sObj(b[k])){const x=sFehlt(a[k],b[k]);if(Object.keys(x).length)o[k]=x}}return o}
/* Vergleicht Datei und Konto. art: neu, plus (Fehlendes ergänzen), alt (Stand der Datei). weg = [Art des Schreibens, Pfad, Daten] */
async function sPlan(x){
 const ist=await sSammle(),base=`data/users/${H.uid}`,l=[],eigen=x.konto===linkId(H.uid),da=(k,pfad,a,b,fuell,tief=true)=>{
  if(!a)return l.push({k,art:'neu',weg:['set',pfad,b]});
  a=sRein(a); /* wie die Datei behandeln, sonst gilt ein „<“ als Unterschied */
  const f=fuell?sFehlt(a,b,tief):{};if(Object.keys(f).length)l.push({k,art:'plus',weg:['update',pfad,f]});
  if(fuell?!sGleich(mix(mix(a,f),b),mix(a,f)):!sGleich(a,b))l.push({k,art:'alt',weg:fuell?['update',pfad,b]:['set',pfad,b]})};
 /* Was Freunde sehen, stellt eine Sicherung nie um, und entfernte Freunde bleiben entfernt */
 const prof={...x.profil};delete prof.sn;if(!ist.profil.sn)prof.sn=GBWEB.name();for(const k of['teilen','werte'])if(k in ist.profil||!eigen)delete prof[k];
 if(Object.keys(prof).length)da('prof',base+'/profile',Object.keys(ist.profil).length?ist.profil:null,prof,true,false);
 for(const k of SLISTEN)for(const [id,b] of Object.entries(x.listen[k])){const pfad=`${base}/lists/${k}/${id}`,a=ist.listen[k][id];
  if(k==='app'&&id==='freunde'){if(!eigen)continue;const f=a?sFehlt(a,b):b;if(Object.keys(f).length)l.push({k,art:a?'plus':'neu',weg:[a?'update':'set',pfad,f]});continue}
  da(k,pfad,a,b,sFuell(k,id))}
 for(const [id,b] of Object.entries(x.uebungen))if(uebOk(id,b)&&!G.ueb[id]&&!ist.uebungen[id]&&!eintragVon(b.n))l.push({k:'ueb',art:'neu',weg:['set','uebungen/'+id,{...b,uid:H.uid}]});
 return l;
}
let sBusy=false;
const sZahl=l=>{const n={};for(const x of l)n[x.k]=(n[x.k]||0)+1;const t=Object.entries(SNAME).filter(([k])=>n[k]).map(([k,[e,m]])=>`${de(n[k])} ${n[k]===1?e:m}`);if(n.prof||n.app)t.push('Profil und Einstellungen');return t};
const sMal=(s,id)=>{if(H.sheet===s&&!$('sheet').hidden)neuSheet(id)};
const sAlt=l=>l.filter(x=>x.art==='alt'),sNeu=l=>l.filter(x=>x.art!=='alt');
function sichSheet(s){
 const am=real.app.sicherung?.am,aus=s.neu?'':`<div class="card" style="display:grid;gap:8px"><h2>Dein Konto</h2><p>Du bist als „${esc(GBWEB.name())}“ angemeldet.</p><p class="soft">Alles, was du einträgst, wird automatisch auf dem Server gespeichert und ist auf jedem Handy da, auf dem du dich anmeldest.</p><button type="button" class="ghost wide" data-gb="verwalten">Konto und Passwort</button></div>
 <div class="card" style="display:grid;gap:8px"><h2>Sicherung herunterladen</h2><p class="soft">Eine Datei mit all deinen Daten: Training, Essen, Gesundheit, Pläne, Termine und Einstellungen. Die Datei ist nicht verschlüsselt, also gib sie nicht weiter.</p><p class="soft">${am&&/^\d{4}-\d\d-\d\d$/.test(am)?`Letzte Sicherung: ${when(am)}.`:'Du hast noch keine Sicherung gemacht.'}</p><button class="cta" id="sholen" ${s.laeuft?'disabled':''}>${s.laeuft==='holen'?'Wird zusammengestellt …':'Datei herunterladen'}</button>${s.text?'<button class="ghost wide" id="skopie">Stattdessen als Text kopieren</button>':''}<p class="soft" id="sinfo" role="status" ${s.info?"":"hidden"}>${esc(s.info||'')}</p></div>`;
 let ein;
 if(s.plan){const n=sNeu(s.plan),a=sAlt(s.plan),z=sZahl(n),x=s.datei;
  ein=`<p><b>Sicherung ${x.am?'vom '+fmt(x.am,{day:'numeric',month:'long',year:'numeric'}):''}${x.name?` von ${esc(x.name)}`:''}</b></p>${x.konto!==linkId(H.uid)?'<p class="err">Diese Sicherung stammt aus einem anderen Konto, zum Beispiel aus der bisherigen App. Spiel sie nur ein, wenn es deine eigene ist.</p>':''}
  ${n.length?`<p>Das kommt dazu:</p><ul class="rows">${z.map(t=>`<li>${t}</li>`).join('')}</ul><p class="soft">Einträge, die du seit der Sicherung gelöscht hast, kommen dabei zurück.</p>`:a.length?'<p>Es fehlt nichts.</p>':'<p>Alles aus dieser Sicherung ist schon in der App. Du musst nichts tun.</p>'}
  ${a.length?`<p>${a.length===1?'Ein Eintrag ist':`${de(a.length)} Einträge sind`} in der App anders als in der Sicherung:</p><div class="sicht" role="group" aria-label="Bei Unterschieden">${[['','App behalten','Deine jetzigen Einträge bleiben, wie sie sind.'],['1','Sicherung nehmen','Diese Einträge werden mit dem Stand aus der Datei überschrieben.']].map(([v,t,u])=>`<button type="button" id="sw${v}" data-swahl="${v}" aria-pressed="${(s.alt||'')===v}" ${s.laeuft?'disabled':''}><b>${t}</b><small>${u}</small></button>`).join('')}</div>`:''}
  ${n.length||a.length?`<button class="cta" id="srein" ${s.laeuft||!n.length&&!s.alt?'disabled':''}>${s.laeuft==='rein'?'Wird eingespielt …':'Einspielen'}</button>`:''}<button class="ghost wide" id="sweg0" ${s.laeuft?'disabled':''}>Andere Datei</button>`}
 else ein=`<p class="soft">Wähl eine Datei aus, die du hier heruntergeladen hast. Du siehst zuerst, was dazukommt. Überschrieben wird nur, wenn du es willst.</p><label class="cta datei">${s.laeuft==='lesen'?'Wird geprüft …':'Datei auswählen'}<input type="file" id="sfile" accept=".json,application/json,text/plain" ${s.laeuft?'disabled':''}></label>${s.feld?`<label>Kopierter Text<textarea id="stext" rows="4" style="width:100%;font:inherit;color:inherit;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px" autocomplete="off" spellcheck="false"></textarea></label><button class="ghost edit wide" id="stextok">Text prüfen</button>`:'<button class="ghost edit wide" id="sfeld">Text einfügen</button>'}`;
 return `<div class="top"><h1>${s.neu?'Daten einspielen':'Konto und Sicherung'}</h1><button class="home" data-close>${s.neu?'Zurück':'Schließen'}</button></div>${aus}<div class="card" style="display:grid;gap:12px"><h2>Sicherung einspielen</h2>${ein}<p class="err" id="perr" role="alert">${esc(s.fehler||'')}</p><p class="soft" id="slauf" role="status">${esc(s.fertig||'')}</p></div>`;
}
const SZU='Deine Daten sind gerade nicht vollständig erreichbar. Versuch es bitte gleich noch einmal.';
async function sHolen(s){
 if(sBusy)return;sBusy=true;s.laeuft='holen';s.info='';s.text='';sMal(s,'sholen');
 let t='';try{t=JSON.stringify(await sSammle())}catch{s.info=SZU}
 if(t){const am=key(day0());
  try{const d=await window.claude?.use?.('downloads').catch(()=>null);if(!d)throw{code:'unavailable'};await d.save({filename:`gymbuddy-sicherung-${am}.json`,data:t});s.info='Fertig. Heb die Datei gut auf, zum Beispiel in iCloud Drive.';await put('app','sicherung',{am})}
  catch(e){if(e?.code==='declined')s.info='Du hast das Herunterladen abgebrochen.';else if(e?.code==='rate_limited')s.info='Es ist noch eine Abfrage zum Herunterladen offen. Versuch es gleich noch einmal.';else{s.text=t;s.info='Herunterladen geht hier nicht. Kopier die Sicherung als Text und füg sie in eine Notiz ein.'}}}
 s.laeuft='';sBusy=false;sMal(s,'sholen');
}
async function sLesen(s,text){
 if(sBusy)return;s.fehler=s.fertig='';const x=sPruef(text);if(x.fehler){s.fehler=x.fehler;return sMal(s)}
 if(H.state!=='ok'){s.fehler=SZU;return sMal(s)}
 sBusy=true;s.laeuft='lesen';sMal(s);try{s.plan=await sPlan(x);s.datei=x;s.alt=''}catch{s.fehler=SZU}
 s.laeuft='';sBusy=false;sMal(s,'srein');
}
async function sRein2(s){
 if(sBusy||!s.plan)return;sBusy=true;s.laeuft='rein';s.fehler='';sMal(s);
 let n=0,aus=0;const mal=()=>{if(H.sheet===s&&$('slauf'))$('slauf').textContent=`${de(n)} Einträge gespeichert …`};
 try{
  /* Neu vergleichen: Zwischen Vorschau und Einspielen kann etwas dazugekommen sein */
  const l=await sPlan(s.datei),t=[...sNeu(l),...(s.alt?sAlt(l):[])].sort((a,b)=>(a.k==='prof')-(b.k==='prof'));
  for(const {weg:[art,pfad,d]} of t){try{await sGeduld(()=>H.db.doc(pfad)[art](d));n++}catch(e){if(e?.code!=='invalid_argument')throw e;aus++}if(n%5===0)mal()}
  s.plan=null;s.fertig=`Fertig: ${n===1?'Ein Eintrag':`${de(n)} Einträge`} eingespielt.${aus?` ${aus===1?'Ein Eintrag war':`${de(aus)} Einträge waren`} nicht lesbar und wurde${aus===1?'':'n'} ausgelassen.`:''}`;
  if(H.sheet!==s)toast('Sicherung eingespielt');
 }catch(e){s.fehler=e?.code==='quota_exceeded'?'Der Speicher der App ist voll. Es ist nicht alles eingespielt.':`Die Verbindung ist abgebrochen, ${de(n)} Einträge sind schon gespeichert. Tipp noch einmal auf Einspielen, dann geht es dort weiter.`;if(H.sheet!==s)toast('Sicherung nicht ganz eingespielt')}
 s.laeuft='';sBusy=false;
 if(s.neu&&!s.plan){for(let i=0;i<20&&!real.prof.sex;i++)await sWarte(150);if(real.prof.sex&&H.sheet===s){delete s.zur;H.sheet=null;close();go(2,true);toast(`Willkommen zurück${ruf()?', '+ruf():''}!`);return}}
 sMal(s);
}
/* Spitznamen schon vergeben? Nur eine Hilfe gegen Verwechslung, keine Sperre auf dem Server */
const nameWeg=n=>{const x=n.trim().toLowerCase();return!!x&&Object.values(G.leute).some(p=>p.id!==H.uid&&p.n.trim().toLowerCase()===x)};
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const s=H.sheet;
 if(b.id==='sichgo'){await saveNames();if(!H.sheet)openSheet({kind:'sich'});return}
 if(b.id==='sichneu'){openSheet({kind:'sich',neu:true,zur:{kind:'neu',schritt:1,sex:s.sex,vals:s.vals}});return}
 if(s?.kind!=='sich')return;
 if(b.id==='sholen')sHolen(s);
 else if(b.id==='skopie')try{await navigator.clipboard.writeText(s.text);s.info='Kopiert. Füg den Text jetzt in eine Notiz ein.';put('app','sicherung',{am:key(day0())});sMal(s,'skopie')}catch{toast('Kopieren geht hier nicht')}
 else if(b.id==='sfeld'){s.feld=true;sMal(s,'stext')}
 else if(b.id==='stextok')sLesen(s,$('stext').value);
 else if('swahl' in b.dataset){s.alt=b.dataset.swahl;sMal(s,b.id)}
 else if(b.id==='sweg0'){s.plan=s.datei=null;s.fehler='';sMal(s)}
 else if(b.id==='srein')sRein2(s);
});
document.addEventListener('change',async e=>{if(e.target.id!=='sfile')return;const f=e.target.files[0],s=H.sheet;if(!f)return;
 if(f.size>6e7){s.fehler='Diese Datei ist zu groß für eine Sicherung.';return sMal(s)}
 let t;try{t=await f.text()}catch{s.fehler='Die Datei ließ sich nicht öffnen.';return sMal(s)}sLesen(s,t)});
/* ---------- Ende Konto und Datensicherung ---------- */
let from;
const open=id=>{if(!toast.z)$('toast').hidden=true;from=document.activeElement;main.inert=$('nav').inert=true;$(id).hidden=false;$(id).scrollTop=0;($(id).querySelector('[data-close]')||$(id).querySelector('button'))?.focus({preventScroll:true})};
const close=()=>{const zuS=H.sheet;if(zuS?.kind==='anfrage')G.spaeter.add(zuS.link?'link':'fr'+zuS.id);if(zuS?.kind==='einladung'&&zuS.id)G.spaeter.add(zuS.id);if(zuS?.kind==='frage')G.spaeter.add('frage');if(zuS?.kind==='feier')gesehen(zuS.liste);$('cal').hidden=$('train').hidden=$('sheet').hidden=$('gym').hidden=true;tourZeig();Y.wahl=null;Y.besuch='';H.sheet=null;TV={v:''};main.inert=$('nav').inert=false;clearInterval(tick);draw();if(from&&from.isConnected)from.focus({preventScroll:true});if(zuS?.zur)openSheet(zuS.zur)};

function month(){
 $('mname').textContent=fmt(view,{month:'long',year:'numeric'});
 const a=add(view,-((view.getDay()+6)%7)),last=new Date(view.getFullYear(),view.getMonth()+1,0),off=(view.getDay()+6)%7;
 $('month').innerHTML=['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<small>${x}</small>`).join('')+'<span></span>'.repeat(off)+Array.from({length:last.getDate()},(_,i)=>{const d=add(a,off+i),st=state(d),tl=termine(d),fe=tl.filter(t=>t.f),tz=tl.length-fe.length;return `<button class="${st} ${diff(d)?'':'now'}${fe.length?' fei':''}${tz?' ter':''}" data-sel="${diff(d)}" aria-pressed="${diff(d)===diff(sel)}" aria-label="${fmt(d,{day:'numeric',month:'long'})}${st==='done'?', trainiert':st?', geplant':''}${fe.map(t=>', '+t.n).join('')}${tz?`, ${tz===1?'ein Termin':tz+' Termine'}`:''}">${d.getDate()}<i></i></button>`}).join('');
 dayCard();termCard();icsCard();
}
const openCal=o=>{sel=add(T,o);view=new Date(sel.getFullYear(),sel.getMonth(),1);month();open('cal')};

const ausZeile=(e,q,i,j)=>`<div class="set zt"><select aria-label="Strecke ${j+1}" data-f="${i},${j},m">${AUS[e.c].m.map(m=>`<option value="${m}" ${+q.m===m?'selected':''}>${strecke(m)}</option>`).join('')}<option value="x" ${q.m==='x'?'selected':''}>Andere</option></select><input inputmode="numeric" placeholder="Min." aria-label="Minuten, Strecke ${j+1}" data-f="${i},${j},min" value="${esc(q.min??'')}"><input inputmode="numeric" placeholder="Sek." aria-label="Sekunden, Strecke ${j+1}" data-f="${i},${j},s" value="${esc(q.s??'')}"><button class="ok" data-ok="${i},${j}" aria-pressed="${q.ok}" aria-label="Strecke ${j+1} geschafft">✓</button>${q.m==='x'?`<input class="frei" inputmode="decimal" placeholder="Strecke in km" aria-label="Eigene Strecke in Kilometern" data-f="${i},${j},x" value="${esc(q.x??'')}">`:''}</div>`;
/* ---------- Training ---------- */
/* TV: offene Ansicht im Trainingsfenster. Leer heißt laufendes Training oder Auswahl.
   Satz: {a:'w' Aufwärmen, 'D' Dropsatz, 'd' weiterer Dropsatz, sonst Arbeitssatz; dazu die Felder aus UE.UTYP; ok} */
let DR=null,dranE=null,TV={v:''},satzAuf='',uebAuf='',pauseAuf=false,doppelt='';
const FELD={kg:['kg','Kilogramm'],wh:['Wdh.','Wiederholungen'],ab:['− kg','Abgenommenes Gewicht in Kilogramm'],min:['Min.','Minuten'],s:['Sek.','Sekunden'],km:['km','Kilometer'],mt:['Meter','Meter'],et:['Etagen','Etagen'],sf:['Stufen','Stufen']};
const ART={w:['W','Aufwärmsatz'],'':['1','Arbeitssatz'],D:['D','Dropsatz'],d:['d','Weiterer Dropsatz']};
const felder=e=>UTYP[typVon(e)][1];
const aktEx=()=>TV.v==='plan'?TV.ex:S.ses?.ex||[];
const merken=()=>{if(toast.tr)toastWeg();if(TV.v!=='plan')keepSes()};
/* Vor dem Löschen im Training oder Plan aufrufen, das Ergebnis danach. Die nächste Änderung beendet die Möglichkeit */
const rueckTr=()=>{const plan=TV.v==='plan',tv=TV,t=S.ses?.t,alt=JSON.stringify(aktEx());return text=>{toast(text,()=>{if(plan?TV!==tv:TV.v||S.ses?.t!==t)return;const ex=aktEx();ex.splice(0,ex.length,...JSON.parse(alt));merken();trNeuMal()});toast.tr=true}};
const pauseStd=()=>({an:false,s:90,...real.prof.pause});
const pauseText=p=>p?.an?`Satzpause ${de(p.s)} Sekunden, mit Signal`:'Ohne Satzpausen';
/* Bilder erst zeichnen, wenn sie in die Nähe des Bildschirms kommen */
let bildLook='',bildMerk=new Map;
function aussehen(){
 const l={...LOOK0,...(real.prof.sex==='w'?{hair:1}:{}),...lookOk(real.prof.look)},w=(k,i)=>LOOK[k][1][i],p=w('pants',l.pants);
 const L={skin:w('skin',l.skin),hair:w('color',l.color),frisur:l.hair,pants:p==='app'?'#1c45bf':p,shoe:w('shoe',l.shoe),bart:l.beard,brille:l.glass,kopf:l.kopf,band:w('band',l.band),lang:l.hose===1},j=JSON.stringify(L);
 if(j!==bildLook){bildLook=j;bildMerk=new Map}return L;
}
const uebBild=(k,f)=>UE.bild(k,aussehen(),f);
const eintragOder=n=>eintragVon(n)||(ausVon(n)?AUSK[ausVon(n)]:null)||{n,p:muskelnVon({n})[0]||'',s:[],h:'zeigen',g:''};
const icon=n=>`<svg class="ubild" data-ub="${esc(n)}" viewBox="-12 -30 224 224" aria-hidden="true"></svg>`;
const malBild=x=>{const n=x.dataset.ub,L=aussehen();if(!bildMerk.has(n)){const k=eintragOder(n);bildMerk.set(n,UE.bild(k,L,k.p==='brm'||k.p==='bro'?.8:UE.pose(k)))}x.innerHTML=bildMerk.get(n)};
const seher=new IntersectionObserver(l=>{for(const x of l)if(x.isIntersecting){seher.unobserve(x.target);malBild(x.target)}},{rootMargin:'400px'});
const bilder=()=>{for(const x of $('train').querySelectorAll('.ubild:empty'))seher.observe(x)};
const mus=m=>MUS[m]?.[0]||'';
const muskelText=k=>[mus(k.p),(k.s||[]).map(mus).join(', ')].filter(Boolean).join(', dazu ');

/* Letztes Mal mit derselben Übung, nur geschaffte Sätze */
function letzteUeb(n){
 const k=uebKey(n);for(const [,s] of trSort())for(const e of s.ex||[])if(uebKey(e.n)===k){const sets=e.sets.filter(q=>q.ok);if(sets.length)return{d:s.d,e:{...e,sets}}}
 return null;
}
const leer=t=>({...Object.fromEntries(UTYP[t][1].map(f=>[f,''])),ok:false});
const kopie=(q,t)=>{const o=leer(t);for(const f of UTYP[t][1])if(q[f]!==undefined)o[f]=q[f];if(q.a)o.a=q.a;return o};
function neuUeb(n,anz=1){
 const c=ausVon(n);if(c&&!eintragVon(n))return{n:AUS[c].n,c,sets:[ausSatz(c)]};
 const k=eintragVon(n),l=letzteUeb(n),t=l?typVon(l.e):k?.t||'kgw';
 return{n:k?.n||n,t,...(k?.id?{m:[k.p,...k.s]}:{}),sets:l&&!l.e.c?l.e.sets.map(q=>kopie(q,t)):Array.from({length:anz},()=>leer(t))};
}
/* Gewichte vom letzten Mal in einen Plan übernehmen, Satz für Satz nach Satzart */
function mitLetztem(e){
 if(e.c)return{...e,sets:e.sets.map(q=>({...q,min:'',s:'',ok:false}))};
 const t=typVon(e),l=letzteUeb(e.n),da=l&&typVon(l.e)===t?l.e.sets:[],nr={};
 return{...e,t,sets:e.sets.map(q=>{const a=q.a||'',i=nr[a]=(nr[a]??-1)+1,v=da.filter(x=>(x.a||'')===a)[i],o=kopie(q,t);if(v)for(const f of UTYP[t][1])if(v[f]!==''&&v[f]!==undefined)o[f]=v[f];return o})};
}
const planMit=n=>Object.entries(real.vorl).map(([id,p])=>({id,...p})).find(p=>p.n===n);
const plaene=()=>Object.entries(real.vorl).map(([id,p])=>({id,...p})).sort((a,b)=>a.n.localeCompare(b.n,'de'));
function starte(name,ex,pa){
 S.ses={name,t:Date.now(),ex:JSON.parse(JSON.stringify(ex)),pa:{an:!!pa.an,s:pa.s}};TV={v:''};satzAuf=uebAuf='';pauseAuf=false;sendSes();train();$('train').scrollTop=0;
}

/* Satzpause: läuft auch weiter, wenn das Training minimiert ist */
let ruheT,ton,wach;
const tonAn=()=>{try{if(navigator.audioSession)navigator.audioSession.type='transient';ton??=new(window.AudioContext||window.webkitAudioContext)();if(ton.state!=='running')ton.resume()}catch{}};
function signal(){
 try{for(const i of[0,.22,.44]){const o=ton.createOscillator(),g=ton.createGain(),t=ton.currentTime+i;o.frequency.value=i>.4?1175:880;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+(i>.4?.45:.16));o.connect(g).connect(ton.destination);o.start(t);o.stop(t+.5)}}catch{}
 try{navigator.vibrate?.([200,100,200])}catch{}
}
const wachAn=async()=>{try{wach??=await navigator.wakeLock?.request('screen');if(!S.ses?.rest)wachAus()}catch{}},wachAus=()=>{try{wach?.release()}catch{}wach=null};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.ses?.rest){wach=null;wachAn()}ruheMal()});
function ruheStart(s){S.ses.rest={bis:Date.now()+s*1000,s};wachAn();ruheAn()}
function ruheAn(){clearInterval(ruheT);if(S.ses?.rest)ruheT=setInterval(ruheMal,250);ruheMal()}
function ruheMal(){
 const r=S.ses?.rest,b=$('ruhe');if(!r){if(!b.dataset.ende){b.hidden=true;$('train').classList.remove('mitruhe')}clearInterval(ruheT);return}
 const rest=(r.bis-Date.now())/1000;
 if(rest<=0){S.ses.rest=null;clearInterval(ruheT);wachAus();if(rest>-3)signal();b.dataset.ende='1';b.classList.add('ende');$('ruhez').textContent='Weiter!';$('ruheb').style.width='0';clearTimeout(ruheMal.t);ruheMal.t=setTimeout(()=>{delete b.dataset.ende;ruheMal()},4000);keepSes();return}
 clearTimeout(ruheMal.t);delete b.dataset.ende;b.classList.remove('ende');b.hidden=false;$('train').classList.add('mitruhe');
 const x=Math.ceil(rest);$('ruhez').textContent=`${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`;$('ruheb').style.width=Math.min(100,rest/r.s*100)+'%';
}

/* Vorschlag für den nächsten Satz. Steigern, wenn letztes Mal alle Sätze mit dem Gewicht gleichmäßig geschafft waren, um 2 bis 10 Prozent
   (Bereich aus dem ACSM-Papier von 2009, pubmed 19204579), sonst erst die Wiederholungen angleichen. Schrittweite, Pausenregel und die Grenze beim Anpassen im Training sind geschätzt */
const SCHRITT={Kurzhantel:2,Kettlebell:4,Maschine:5},komma=x=>String(Math.round(x*100)/100).replace('.',','),offeneSaetze=e=>e.sets.filter(q=>!q.ok&&!q.a);
function vorschlag(e){
 const k=eintragVon(e.n),t=typVon(e),F=felder(e);if(e.c||k?.gr==='Cardio'||!offeneSaetze(e).length||!['kgw','w','zus','hilf','zeit','kgz'].includes(t))return null;
 const uk=uebKey(e.n);let l=null;for(const [,s] of trSort()){for(const x of s.ex||[])if(uebKey(x.n)===uk&&typVon(x)===t){const a=x.sets.filter(q=>q.ok&&!q.a&&satzDa(q));if(a.length){l={d:s.d,a};break}}if(l)break}
 if(!l)return null;
 const zeit=!F.includes('wh'),gf=t==='hilf'?'ab':F.includes('kg')?'kg':'',mass=q=>zeit?sekunden(q):num(q.wh),gw=q=>gf?num(q[gf]):0,gr=new Map;for(const q of l.a)gr.set(gw(q),[...(gr.get(gw(q))||[]),mass(q)]);
 const [G0,r]=[...gr].sort((a,b)=>b[1].length-a[1].length||(gf==='ab'?a[0]-b[0]:b[0]-a[0]))[0],max=Math.max(...r),min=Math.min(...r);
 const roh=k?geraet(k):'',st=SCHRITT[roh]&&(roh!=='Maschine'||G0>=50)?SCHRITT[roh]:2.5,koerper=t==='zus'||t==='hilf'?gewAm(l.d):0,basis=t==='zus'?koerper+G0:t==='hilf'?Math.max(0,koerper-G0):G0,plus=basis?Math.max(1,Math.ceil(basis*.02/st))*st:st;
 const mach=(g,m)=>({...(gf?{[gf]:g||gf==='ab'||G0?komma(g):''}:{}),...(zeit?{min:m>=60?String(Math.floor(m/60)):'',s:String(m%60)}:{wh:String(m)})}),gleich=min>=max-(zeit?3:1),mehr=zeit?max+Math.max(5,Math.round(max*.05/5)*5):max+1;
 const tage=-diff(unkey(l.d)),p=muskelnVon(e)[0],satt=p?belastung(Date.now())[p]>=7:false;let g=G0,m=max,warum;
 if(tage>=21){warum=`Nach ${tage} Tagen Pause lieber etwas leichter anfangen.`;if(gf==='kg'&&G0&&t!=='zus')g=Math.max(st,Math.floor(G0*.9/st)*st);else if(gf!=='ab')m=Math.max(1,Math.round(max*.9))}
 else if(satt)warum=`${mus(p)}: wohl noch stark belastet. Heute lieber nicht steigern.`;
 else if(tagesform()?.s)warum='Heute bist du weniger erholt als sonst. Lieber nicht steigern.';
 else if(!gleich)warum=zeit?'Halte erst in jedem Satz gleich lang durch.':'Schaff erst in jedem Satz gleich viele Wiederholungen.';
 else if(!zeit&&max<=2)warum='Bei so schweren Sätzen erst eine Wiederholung mehr sammeln.',m=max+1;
 else if(!zeit&&t==='hilf'&&G0&&!/band/i.test(e.n)&&st<=basis*.1){g=Math.max(0,G0-st);warum='Letztes Mal hast du alle Sätze geschafft. Nimm etwas weniger Hilfe.'}
 else if(!zeit&&gf==='kg'&&basis&&(G0||max>=12)&&(plus<=basis*.1||max>=15)){g=Math.floor((G0+plus)/st)*st;if(g<=G0)g=G0+plus;warum='Letztes Mal hast du alle Sätze gleichmäßig geschafft.'}
 else{m=mehr;warum='Letztes Mal hast du alle Sätze geschafft.'}
 const c=e.sets.filter(q=>q.ok&&!q.a&&satzDa(q)).at(-1);let kopfT='Vorschlag für heute';
 if(c){if(gf!=='kg'||zeit||!num(c.kg))return null;kopfT='Nächster Satz';const cg=num(c.kg),d=cg===g?num(c.wh)-m:0;g=cg;
  if(d<=-3){g=Math.max(st,Math.min(cg-st,Math.round(cg*.95/st)*st));warum='Der letzte Satz war schwer, also etwas weniger Gewicht.'}else if(d>=3&&plus<=(t==='zus'?koerper+cg:cg)*.1){g=cg+plus;warum='Der letzte Satz ging leicht, also etwas mehr Gewicht.'}else{m=num(c.wh);warum='Gleiches Gewicht wie eben.'}}
 const q=mach(g,m);return{q,kopfT,warum,da:offeneSaetze(e).every(x=>Object.keys(q).every(f=>num(x[f])===num(q[f])))};
}
const vorHTML=(e,i)=>{const v=vorschlag(e);return v?`<div class="g"><b>${v.kopfT}: <span class="nw">${esc(satzText({...e,a:''},v.q))}</span></b><small>${esc(v.warum)}</small></div>${v.da?'':`<button class="ghost edit" id="vb${i}" data-vorn="${i}">Eintragen</button>`}`:''};
$('train').addEventListener('click',e=>{const i=e.target.closest('[data-vorn]')?.dataset.vorn;if(i===undefined||!S.ses)return;const x=S.ses.ex[i],v=x&&vorschlag(x);if(!v)return;for(const q of offeneSaetze(x))Object.assign(q,v.q);keepSes();trNeuMal();toast('Vorschlag eingetragen')});
/* Eine Übung mit ihren Sätzen, im Training und im Plan gleich */
const nummer=(e,j)=>{const q=e.sets[j];return q.a?ART[q.a][0]:String(e.sets.slice(0,j+1).filter(x=>!x.a).length)};
/* Platz jedes Satzes: Aufwärmsatz 1, Arbeitssatz 2, zweiter Zusatz im ersten Dropsatz. Bei Ausdauer je Strecke gezählt */
const satzPlatz=e=>{const n={};let D=0,d=0;return e.sets.map(q=>{if(e.c){const k=q.m==='x'?'x':+q.m;return k+':'+(n[k]=(n[k]||0)+1)}if(q.a==='d')return`d${D}:${++d}`;const k=q.a||'n';n[k]=(n[k]||0)+1;if(k==='D'){D=n.D;d=0}return k+':'+n[k]})};
/* Zu jedem Satz der passende vom letzten Mal, dazu die ohne Gegenstück */
function letzteSaetze(e,l){
 if(!l||!!l.e.c!==!!e.c)return{je:[],rest:[]};
 const m=new Map(satzPlatz(l.e).map((k,j)=>[k,l.e.sets[j]])),je=satzPlatz(e).map(k=>{const q=m.get(k);m.delete(k);return q});
 return{je,rest:[...m.values()]};
}
const letztHTML=(l,q)=>q?`<div class="letzt">Letztes Mal <b>${esc(l.e.c&&sekunden(q)&&q.m!=='x'?uhrzeit(sekunden(q)):satzText(l.e,{...q,a:''}))}</b></div>`:'';
/* Übungen in Reihenfolge, ein Supersatz als Paar */
const einheiten=ex=>{const u=[];for(let i=0;i<ex.length;i++)if(ex[i+1]?.ss){u.push([i,i+1]);i++}else u.push([i]);return u};
const supPaar=(ex,i)=>einheiten(ex).find(p=>p.length>1&&p.includes(i));
const exText=(ex,f)=>einheiten(ex).map(p=>p.map(i=>f(ex[i])).join(' + ')).join(', ');
/* Runden: Aufwärmsätze zuerst, dann die übrigen. Ein Dropsatz bleibt mit seinen Stufen zusammen */
function paarRunden(ex,p){
 const B=p.map(i=>{const w=[],n=[];let z;ex[i].sets.forEach((q,j)=>{if(q.a==='d'&&z)z.push(j);else(q.a==='w'?w:n).push(z=[j])});return[w,n]});
 return[0,1].flatMap(k=>Array.from({length:Math.max(...B.map(b=>b[k].length))},(_,r)=>({w:!k,nr:r+1,s:p.flatMap((i,x)=>(B[x][k][r]||[]).map(j=>[i,j]))})));
}
/* Der nächste offene Satz nach dem zuletzt geschafften, sonst der erste offene */
function paarDran(ex,p){const l=paarRunden(ex,p).flatMap(R=>R.s),zu=y=>!ex[y[0]].sets[y[1]].ok,k=l.findLastIndex(y=>!zu(y));return l.slice(k+1).find(zu)||l.find(zu)||null}
const satzDazu=x=>{const a=x.sets;if(x.c)a.push(ausSatz(x.c));else{const v=a.filter(q=>q.a!=='d').at(-1),o=v?kopie(v,typVon(x)):leer(typVon(x));if(o.a!=='w')delete o.a;a.push(o)}};
/* Übung i und die danach verbinden und auf gleich viele Runden bringen */
function verbinde(ex,i){
 const P=[ex[i],ex[i+1]],anz=x=>x.sets.filter(q=>q.a!=='w'&&q.a!=='d').length;delete P[0].ss;P[1].ss=true;if(P.some(x=>x.c))return;
 const m=Math.max(...P.map(anz));for(const x of P)for(let k=anz(x);k<m;k++){satzDazu(x);delete x.sets.at(-1).a}
}
/* Notiz je Übung unter app/notiz. Was gerade getippt wird, gilt sofort */
const notizId=n=>'u'+[...uebKey(eintragVon(n)?.n||n)].map(c=>/[a-z0-9]/.test(c)?c:'_'+c.codePointAt(0).toString(36)).join('');
let notizNeu={},notizT;
const notizVon=n=>{const k=notizId(n),t=k in notizNeu?notizNeu[k]:real.app.notiz?.m?.[k]?.t;return typeof t==='string'?t:''};
async function notizSichern(){clearTimeout(notizT);const l={...notizNeu},m=Object.fromEntries(Object.entries(l).filter(([k,t])=>t.trim()!==(real.app.notiz?.m?.[k]?.t||'')).map(([k,t])=>[k,{t:t.trim()}]));if(!Object.keys(m).length)return;
 if(await put('app','notiz',{m}))for(const k in m){real.app={...real.app,notiz:mix(real.app.notiz,{m:{[k]:m[k]}})};if(notizNeu[k]===l[k])delete notizNeu[k]}}
const notizHoch=x=>{x.style.height='auto';x.style.height=x.scrollHeight+2+'px'},notizenHoch=()=>{for(const x of $('train').querySelectorAll('.notz'))notizHoch(x)};
$('train').addEventListener('input',e=>{const x=e.target;if(!x.matches('.notz'))return;notizNeu[notizId(x.dataset.notiz)]=x.value;notizHoch(x);clearTimeout(notizT);notizT=setTimeout(notizSichern,700)});
$('train').addEventListener('change',e=>{const x=e.target;if(x.matches('.notz')){notizSichern();const s=$('ns'+x.id.slice(2));if(s)s.textContent=x.value.trim()}});
/* Der Satz, der als Nächstes dran ist: erst in der zuletzt benutzten Übung, dann in den folgenden */
function dran(){
 const ex=S.ses.ex,U=einheiten(ex),offen=p=>{if(p.length>1)return paarDran(ex,p);const s=ex[p[0]].sets,l=s.findLastIndex(q=>q.ok),k=s.findIndex((q,j)=>!q.ok&&j>l),m=k<0?s.findIndex(q=>!q.ok):k;return m<0?null:[p[0],m]};
 let a=U.findIndex(p=>p.some(i=>ex[i]===dranE));if(a<0)a=Math.max(0,U.findLastIndex(p=>p.some(i=>ex[i].sets.some(q=>q.ok))));
 for(let n=0;n<U.length;n++){const x=offen(U[(a+n)%U.length]);if(x)return x}return null;
}
const istDran=(i,j)=>!!DR&&DR[0]===i&&DR[1]===j;
/* Schritt je Tipp und Startwert, wenn das Feld noch leer ist */
const tastSchritt=(e,f)=>f==='kg'||f==='ab'?{Kurzhantel:2,Kettlebell:4}[eintragVon(e.n)?geraet(eintragVon(e.n)):'']||2.5:{wh:1,min:1,s:5,km:.5,mt:typVon(e)==='kgm'?5:50,et:1,sf:10}[f];
const tastStart=(e,f)=>f==='kg'?eintragVon(e.n)&&geraet(eintragVon(e.n))==='Langhantel'?20:10:{ab:10,wh:10,min:1,s:30,km:1,mt:typVon(e)==='kgm'?20:500,et:5,sf:50}[f];
function satzGross(e,i,j,nr,l,alt){
 const q=e.sets[j],F=felder(e),id=`${i},${j}`;
 return `<div class="dran" id="dran"><div class="dkopf"><button class="sart a${q.a||'n'}" id="sa${i}-${j}" data-sart="${id}" aria-expanded="${satzAuf===id}" aria-label="${ART[q.a||''][1]}${q.a?'':' '+nr}, Satzart ändern">${nr}</button><div class="g"><b>${q.a?ART[q.a][1]:'Satz '+nr}</b>${alt?`<small>Letztes Mal ${esc(satzText(l.e,{...alt,a:''}))}</small>`:''}</div></div>
 ${F.map(f=>{const st=komma(tastSchritt(e,f));return `<div class="dz"><button data-st="${id},${f},-1" aria-label="${st} weniger, ${FELD[f][1]}">−${st}</button><label><input inputmode="${f==='kg'||f==='ab'||f==='km'?'decimal':'numeric'}" autocomplete="off" aria-label="${FELD[f][1]}, Satz ${j+1}" data-f="${id},${f}" value="${esc(q[f]??'')}" placeholder="–"><span>${f==='kg'&&typVon(e)==='zus'?'+ kg':FELD[f][0]}</span></label><button data-st="${id},${f},1" aria-label="${st} mehr, ${FELD[f][1]}">+${st}</button></div>`}).join('')}
 <button class="cta dok" id="ok${i}-${j}" data-ok="${id}" aria-pressed="false">Satz geschafft</button></div>`;
}
$('train').addEventListener('click',e=>{const b=e.target.closest('button'),d=b?.dataset;if(!d||!S.ses||TV.v)return;
 if(d.dran!==undefined){dranE=S.ses.ex[d.dran];trNeuMal();$('dran')?.scrollIntoView({block:'nearest'});return}
 if(!d.st)return;const [i,j,f,r]=d.st.split(','),x=S.ses.ex[i],q=x?.sets[j];if(!q)return;const F=felder(x),st=tastSchritt(x,f)*+r,vor=q[f]??'';
 const setz=(k,g,v)=>{x.sets[k][g]=v;const t=$('train').querySelector(`[data-f="${i},${k},${g}"]`);if(t)t.value=v};
 if(f==='s'&&F.includes('min')){const v=sekunden(q)?Math.max(0,sekunden(q)+st):tastStart(x,f);setz(j,'min',v>=60?String(Math.floor(v/60)):'');setz(j,'s',String(v%60))}
 else{const v=komma(String(vor).trim()===''?tastStart(x,f):Math.max(0,num(vor)+st));
  /* Gewicht gilt gleich für die folgenden offenen Sätze mit, wenn dort dasselbe stand */
  if(f==='kg'||f==='ab')x.sets.forEach((z,k)=>{if(k>j&&!z.ok&&(z.a||'')===(q.a||'')&&String(z[f]??'')===String(vor))setz(k,f,v)});setz(j,f,v)}
 merken();if($('vs'+i))$('vs'+i).innerHTML=vorHTML(x,i)});
/* Getipptes Gewicht gilt genauso für die folgenden offenen Sätze mit */
$('train').addEventListener('focusin',e=>{if(e.target.dataset.f)e.target.dataset.vor=e.target.value});
$('train').addEventListener('change',e=>{const t=e.target,vor=t.dataset.vor;if(!t.dataset.f||vor===undefined||!S.ses||TV.v||!t.closest('#dran'))return;const [i,j,f]=t.dataset.f.split(','),x=S.ses.ex[i],q=x?.sets[j];if(!q||f!=='kg'&&f!=='ab')return;
 x.sets.forEach((z,k)=>{if(k>j&&!z.ok&&(z.a||'')===(q.a||'')&&String(z[f]??'')===vor){z[f]=t.value;const o=$('train').querySelector(`[data-f="${i},${k},${f}"]`);if(o)o.value=t.value}});
 t.dataset.vor=t.value;merken()});
/* Bausteine einer Übung: Kopf mit Menü, Spaltennamen, einzelne Sätze und der Rest vom letzten Mal */
function uebTeile(e,i,plan){
 const F=e.c?[]:felder(e),l=plan?null:letzteUeb(e.n),k=e.c?AUSK[e.c]:{p:muskelnVon(e)[0],s:muskelnVon(e).slice(1)},auf=uebAuf===String(i),E=aktEx(),u=einheiten(E),x=u.findIndex(p=>p.includes(i)),paar=u[x].length>1,W=paar?'Supersatz nach':'Nach',alt=letzteSaetze(e,l);
 return{kopf:`<div class="ukopf"><button class="ub" data-uinfo="${esc(e.n)}" aria-label="${esc(e.n)}, Übersicht öffnen">${icon(e.n)}</button><div class="g"><h2>${esc(nameVon(e))}</h2><small>${esc(muskelText(k))}</small></div><button class="x" id="um${i}" data-umenu="${i}" aria-expanded="${auf}" aria-label="${esc(e.n)} ändern">⋯</button></div>
 ${auf?`<div class="umenu">${e.c?'':`<label>Was willst du erfassen?<select id="ut${i}" data-utyp="${i}">${Object.entries(UTYP).map(([t,x])=>`<option value="${t}" ${typVon(e)===t?'selected':''}>${x[0]}</option>`).join('')}</select></label>`}<div class="chips">${paar?`<button data-utausch="${i}">Reihenfolge tauschen</button><button data-uloes="${i}">Supersatz auflösen</button>`:`<button data-usup="${i}">Supersatz mit neuer Übung</button>${u[x+1]?.length===1?`<button data-uverb="${i}">Supersatz mit nächster Übung</button>`:''}`}${x?`<button data-uhoch="${i}">${W} oben</button>`:''}${x<u.length-1?`<button data-urunter="${i}">${W} unten</button>`:''}<button data-uweg="${i}">${paar?'Übung entfernen':'Entfernen'}</button></div></div>`:''}
 ${!e.c&&!muskelnVon(e).length?`<label class="bereich">Welcher Bereich wird hier trainiert?<select id="exg${i}" data-exg="${i}"><option value="">Bitte wählen</option>${Object.entries(BEREICH).map(([k,t])=>`<option value="${k}" ${e.g===k?'selected':''}>${t}</option>`).join('')}</select></label>`:''}
 ${l?`<p class="soft">Zuletzt gemacht: ${when(l.d)}</p>`:''}
 ${plan||e.c?'':`<div class="vor" id="vs${i}">${vorHTML(e,i)}</div>`}
 <textarea class="notz" id="nt${i}" rows="1" maxlength="300" data-notiz="${esc(e.n)}" aria-label="Notiz zu ${esc(nameVon(e))}" placeholder="Notiz hinzufügen">${esc(notizVon(e.n))}</textarea>`,
 spalten:e.c?'':`<div class="satz kopfz" style="--n:${F.length}"><small>Satz</small>${F.map(f=>`<small>${f==='kg'&&typVon(e)==='zus'?'+ kg':FELD[f][0]}</small>`).join('')}<small></small></div>`,
 satz:j=>{const q=e.sets[j];if(e.c)return ausZeile(e,q,i,j)+letztHTML(l,alt.je[j]);const id=`${i},${j}`,nr=nummer(e,j),gross=!plan&&istDran(i,j);return `${gross?satzGross(e,i,j,nr,l,alt.je[j]):`<div class="satz" style="--n:${F.length}"><button class="sart a${q.a||'n'}" id="sa${i}-${j}" data-sart="${id}" aria-expanded="${satzAuf===id}" aria-label="${ART[q.a||''][1]}${q.a?'':' '+nr}, Satzart ändern">${nr}</button>${F.map(f=>`<input inputmode="${f==='kg'||f==='ab'||f==='km'?'decimal':'numeric'}" autocomplete="off" aria-label="${FELD[f][1]}, Satz ${j+1}" data-f="${id},${f}" value="${esc(q[f]??'')}">`).join('')}<button class="ok" id="ok${i}-${j}" data-ok="${id}" aria-pressed="${!!q.ok}" aria-label="Satz ${j+1} geschafft">✓</button></div>${letztHTML(l,alt.je[j])}`}${satzAuf===id?`<div class="chips swahl" role="group" aria-label="Satzart">${q.a==='d'?`<button data-setz="${id},+">Noch ein Dropsatz (d)</button>`:['w','','D'].map(a=>`<button data-setz="${id},${a}" aria-pressed="${(q.a||'')===a}">${ART[a][0]} ${ART[a][1]}</button>`).join('')}${e.sets.length>1?`<button data-setz="${id},x">Satz löschen</button>`:''}</div>`:''}`},
 rest:`${alt.rest.length?`<p class="letzt auss">Letztes Mal außerdem: <b>${alt.rest.map(q=>`<span class="nw">${esc(satzText(l.e,q))}</span>`).join(', ')}</b></p>`:''}`};
}
/* Spaltennamen erst vor der ersten kleinen Zeile */
const zeilen=(t,i,js,plan)=>{let k=false;return js.map(j=>{const gross=!plan&&istDran(i,j),kopf=gross||k?'':t.spalten;if(!gross)k=true;return kopf+t.satz(j)}).join('')};
const hier=(p,plan)=>!plan&&DR&&!p.includes(DR[0])&&p.some(i=>aktEx()[i].sets.some(q=>!q.ok))?`<button data-dran="${p[0]}">Hier weitermachen</button>`:'';
function uebKarte(e,i,plan){
 const t=uebTeile(e,i,plan);
 return `<div class="card uk" id="uk${i}">${t.kopf}${zeilen(t,i,e.sets.map((q,j)=>j),plan)}${t.rest}
 <div class="chips"><button data-more="${i}">${e.c?'Strecke':'Satz'} hinzufügen</button>${hier([i],plan)}</div></div>`;
}
/* Supersatz: beide Übungen in einer Karte, Runde für Runde in der Reihenfolge, in der man sie macht */
function paarKarte(p,plan){
 const ex=aktEx(),T2=p.map(i=>uebTeile(ex[i],i,plan)),jetzt=!plan&&DR&&p.includes(DR[0])?DR:null;
 return `<div class="card uk" id="uk${p[0]}"><div class="supk"><b>Supersatz</b><small>Beide Übungen direkt nacheinander, Pause erst nach der Runde</small></div>
 ${T2.map(t=>`<div class="supue">${t.kopf}</div>`).join('')}
 ${paarRunden(ex,p).map(R=>`<div class="runde"><h3>${R.w?R.nr>1?'Aufwärmen '+R.nr:'Aufwärmen':'Runde '+R.nr}</h3>${p.map((i,x)=>{const l=R.s.filter(y=>y[0]===i);if(!l.length)return'';const da=jetzt&&l.some(y=>y[1]===jetzt[1])&&jetzt[0]===i;return `<div ${da?'id="supdran"':''}><div class="supn"><b>${esc(nameVon(ex[i]))}</b>${da?'<span>Jetzt dran</span>':''}</div>${da?`<p class="soft nots" id="ns${i}">${esc(notizVon(ex[i].n))}</p>`:''}${zeilen(T2[x],i,l.map(y=>y[1]),plan)}</div>`}).join('')}</div>`).join('')}
 ${T2.map((t,x)=>t.rest&&`<div><small>${esc(nameVon(ex[p[x]]))}</small>${t.rest}</div>`).join('')}
 <div class="chips"><button data-mrunde="${p[0]}">Runde hinzufügen</button>${hier(p,plan)}</div></div>`;
}
const uebListe=plan=>{const ex=aktEx();return einheiten(ex).map(p=>p.length>1?paarKarte(p,plan):uebKarte(ex[p[0]],p[0],plan)).join('')};
const pauseWahl=(p,id)=>`<div class="seg" role="group" aria-label="Satzpausen">${[[true,'Ansagen'],[false,'Keine Pausen']].map(([w,t])=>`<button type="button" id="${id}-${w?'an':'aus'}" data-pan="${w?1:0}" aria-pressed="${!!p.an===w}">${t}</button>`).join('')}</div>${p.an?`<div class="chips" role="group" aria-label="Länge der Pause">${[60,90,120,180].map(x=>`<button type="button" id="${id}-${x}" data-psek="${x}" aria-pressed="${+p.s===x}">${x} Sek.</button>`).join('')}</div><label>Oder eigene Länge in Sekunden<input id="psek" inputmode="numeric" autocomplete="off" value="${esc(p.s)}"></label><p class="soft">Sobald du einen Satz abhakst, läuft die Pause. Am Ende kommt ein kurzes Signal, wenn der Bildschirm an ist und das iPhone nicht stumm ist.</p>`:''}`;
const pauseZiel=()=>TV.v==='neu'||TV.v==='plan'?TV.pa:S.ses.pa??=pauseStd();
const pauseOk=p=>{const n=Number(p.s);return !p.an||Number.isInteger(n)&&n>=5&&n<=900};

function train(){
 clearInterval(tick);const s=S.ses,o=$('train');
 const ANSICHT={neu:trNeu,plan:trPlan,wahl:trWahl,info:trInfo,eigen:trEigen,fremd:trFremd};
 if(ANSICHT[TV.v]){ANSICHT[TV.v](o);bilder();notizenHoch();return}
 if(!s){trMenue(o);bilder();return}
 s.pa??={an:false,s:pauseStd().s};DR=dran();
 o.innerHTML=`<div class="top"><div><h1 class="lang">${esc(s.name)}</h1><span class="soft" id="clock"></span></div><button class="home" data-close>Minimieren</button></div>
 <div class="card"><button class="head" id="pauf" aria-expanded="${pauseAuf}"><span>${pauseText(s.pa)}</span><span>${pauseAuf?'Fertig':'Ändern'}</span></button>${pauseAuf?pauseWahl(s.pa,'sp'):''}</div>
 ${s.ex.length?uebListe():`<div class="card">${leerBild('Bereit, wenn du es bist','Such dir unten deine erste Übung aus.')}</div>`}
 ${s.ex.some(e=>!e.c)?'<small>Tipp vorne auf die Satznummer für Aufwärmsatz (W) oder Dropsatz (D). Änderst du das Gewicht mit den großen Tasten, gilt es auch für die nächsten Sätze.</small>':''}
 <button class="${s.ex.length?'ghost':'cta'}" id="uebplus">Übung hinzufügen</button>
 ${s.ex.length?'<button class="cta" id="finish">Training beenden</button>':''}<button class="ghost" id="cancel">Verwerfen</button>`;
 const c=()=>{const t=Math.max(0,Math.floor((Date.now()-s.t)/1e3)),a=s.ex.flatMap(e=>e.sets);$('clock').textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')} Min., ${a.filter(q=>q.ok).length} von ${a.length} Sätzen`};
 c();tick=setInterval(c,1000);bilder();notizenHoch();
}
/* Neu zeichnen, ohne dass die Seite springt */
const trNeuMal=id=>{const y=$('train').scrollTop;train();$('train').scrollTop=y;if(id)$(id)?.focus({preventScroll:true})};
const trAuf=t=>{TV={...t,zur:{...TV,y:$('train').scrollTop}};train();$('train').scrollTop=0;$('train').querySelector('button')?.focus({preventScroll:true})};
const trZur=()=>{const z=TV.zur||{v:''};TV=z;train();$('train').scrollTop=z.y||0};
const zurKopf=(t,x='Zurück')=>`<div class="top"><h1 class="lang">${t}</h1><button class="home" id="trzur">${x}</button></div>`;

/* ---- Tagesplan: jeden Tag neu aus Muskelbelastung und Wochenmenge ----
   Ein Muskel kommt nur dran, wenn er unter BEREIT liegt und am Vortag keine 2 harten Sätze hatte. Unter 3 Übungen ist Ruhetag. Vorrang hat, was in sieben Tagen am weitesten unter WOCHENZIEL harten Sätzen blieb.
   WOCHENZIEL nach Schoenfeld u. a. 2017 (pubmed 27433992), Aufteilung und Reihenfolge sind geschätzt */
const WOCHENZIEL=10,TPB={beine:[['qu','be','ge','wa'],3],ruecken:[['lat','or'],2],brust:[['brm','bro'],2],schultern:[['ss','sv','sh'],2],arme:[['bi','tri'],2],bauch:[['ba'],1]};
const TPORT={studio:'Studio',hantel:'Kurzhanteln',koerper:'Ohne Geräte'},TPGERAET={hantel:['Kurzhantel','Körpergewicht','Eigene'],koerper:['Körpergewicht','Eigene']};
const TPUEB={
 studio:{qu:['Beinpresse (Maschine)','Squat (Langhantel)','Beinstrecken (Maschine)'],be:['Beinbeugen sitzend (Maschine)','Rumänisches Kreuzheben (Langhantel)','Liegendes Beinbeugen (Maschine)'],ge:['Hip Thrust (Maschine)','Hip Thrust (Langhantel)','Kickbacks am Kabelzug'],wa:['Wadenheben stehend (Maschine)','Wadenheben sitzend','Wadenpressen (Maschine)'],lat:['Latzug (Kabelzug)','Latzug - Enger Griff (Kabelzug)','Klimmzug (Unterstützt)'],or:['Sitzendes Rudern - V-Griff (Kabelzug)','Rudern sitzend (Maschine)','Vorgebeugtes Rudern (Langhantel)'],brm:['Bankdrücken (Langhantel)','Brustpresse (Maschine)','Butterfly'],bro:['Schrägbankdrücken (Kurzhantel)','Schräge Brustpresse (Maschine)','Tiefe Cable Crossovers'],ss:['Seitheben (Kurzhantel)','Seitheben (Kabelzug)','Seitheben (Maschine)'],sv:['Schulterpresse sitzend (Maschine)','Schulterdrücken sitzend (Kurzhantel)','Schulterdrücken (Langhantel)'],sh:['Face Pull','Reverse Fliegende (Maschine)','Vorgebeugte Reverse Fliegende (Kurzhantel)'],bi:['Bizepscurl (Kurzhantel)','Bizepscurl (Kabelzug)','Hammer Curl (Kurzhantel)'],tri:['Trizeps-Pushdown (Kabelzug)','Trizeps-Pushdown mit Seil (Kabelzug)','Trizepsdrücken (Maschine)'],ba:['Crunch am Kabelzug','Hängendes Knieheben','Plank']},
 hantel:{qu:['Goblet Squat','Bulgarian Split Squat (Kurzhantel)','Reverse Lunge (Kurzhantel)'],be:['Rumänisches Kreuzheben (Kurzhantel)','Einbeiniges Rumänisches Kreuzheben (Kurzhantel)'],ge:['Hip Thrust (Kurzhantel)','Frog Pumps (Kurzhantel)','Einbeiniger Hip Thrust (Kurzhantel)'],wa:['Wadenheben stehend (Kurzhantel)','Einbeiniges Wadenheben stehend (Kurzhantel)'],lat:['Kurzhantelrudern','Pullover (Kurzhantel)'],or:['Vorgebeugtes Rudern (Kurzhantel)','Renegade Row (Kurzhantel)','Rudern auf der Schrägbank (Kurzhantel)'],brm:['Bankdrücken (Kurzhantel)','Floor Press (Kurzhantel)','Fliegende (Kurzhantel)'],bro:['Schrägbankdrücken (Kurzhantel)','Fliegende auf der Schrägbank (Kurzhantel)','Negativer Liegestütz'],ss:['Seitheben (Kurzhantel)','Seitheben sitzend (Kurzhantel)'],sv:['Schulterdrücken sitzend (Kurzhantel)','Arnold Press (Kurzhantel)','Frontheben (Kurzhantel)'],sh:['Vorgebeugte Reverse Fliegende (Kurzhantel)','Brustgestützte Reverse Fliegende (Kurzhantel)'],bi:['Bizepscurl (Kurzhantel)','Hammer Curl (Kurzhantel)','Konzentrationscurl'],tri:['Trizepsdrücken (Kurzhantel)','Trizeps-Kickback (Kurzhantel)','Stirndrücken (Kurzhantel)'],ba:['Crunch','Plank','Dead Bug']},
 koerper:{qu:['Squat (Körpergewicht)','Reverse Lunge','Gehender Ausfallschritt'],be:[],ge:['Beckenheben','Einbeiniges Beckenheben','Hip Thrust'],wa:['Wadenheben stehend','Einbeiniges Wadenheben stehend'],lat:['Klimmzug','Chin Up','Negativer Klimmzug'],or:['Invertiertes Rudern'],brm:['Liegestütz','Liegestütze kniend'],bro:['Negativer Liegestütz'],ss:[],sv:['Pike-Liegestütze','Shoulder Taps'],sh:[],bi:[],tri:['Dips an der Bank','Diamant-Liegestütz'],ba:['Plank','Crunch','Dead Bug','Reverse Crunch']}};
const tpOrt=()=>Object.hasOwn(TPORT,real.prof.tport)?real.prof.tport:'studio';
let tpTausch={},tpJetzt=null;
/* Zur Wahl: eigene Übungen der letzten 90 Tage, häufigste zuerst, dann die Liste oben */
function tpWahl(m,o){
 const ort=tpOrt(),ab=key(add(T,-90)),z=new Map,darf=k=>k&&k.p===m&&k.gr!=='Cardio'&&k.t!=='dist'&&(ort==='studio'||TPGERAET[ort].includes(geraet(k)));
 for(const s of Object.values(real.train))if(s.d>=ab&&s.d<=key(T))for(const e of s.ex||[]){const k=e.c?null:eintragVon(e.n);if(darf(k)&&e.sets.some(q=>q.ok))z.set(k.n,(z.get(k.n)||0)+1)}
 const eigen=[...z].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'de')).slice(0,3).map(x=>x[0]);
 return[...new Set([...eigen,...TPUEB[ort][m]])].map(eintragVon).filter(k=>k&&(k.s||[]).every(x=>!(o[x]>=7))).map(k=>k.n);
}
function tpUebung(n,m,anz){
 const e=neuUeb(n,anz),v0=eintragVon(n)?.t||e.t;if(!letzteUeb(n))e.t=v0;const F=UTYP[e.t][1],std=()=>({...leer(e.t),...(F.includes('wh')?{wh:/^(ss|sh|bi|tri|wa|ba)$/.test(m)?'12':'10'}:F.includes('s')?{s:'30'}:{})});
 e.sets=Array.from({length:anz},std);const v=vorschlag(e);if(v)for(const q of e.sets)Object.assign(q,v.q);return e;
}
function tagesplan(){
 const kraft=sessions(key(T)).some(s=>!s.ex?.length&&muskelnVon({n:s.name}).length&&!ausVon(s.name)||(s.ex||[]).some(e=>!e.c&&eintragVon(e.n)?.gr!=='Cardio'&&e.sets.some(q=>q.ok))),tag=kraft?add(T,1):T,wann=kraft?+tag+8*36e5:0,o=belastung(wann),tk=key(tag),nr=Math.round(Date.UTC(tag.getFullYear(),tag.getMonth(),tag.getDate())/864e5);
 const ab=key(add(tag,-6)),gestern=key(add(tag,-1)),eben=new Set,da={};for(const s of lastTrainings())if(s.d>=ab)for(const m in s.mu){da[m]=(da[m]||0)+s.mu[m];if(s.d>=gestern&&s.mu[m]>=2)eben.add(m)}
 const offen=m=>Math.max(0,1-(da[m]||0)/WOCHENZIEL),frei=m=>!eben.has(m)&&o[m]<BEREIT&&offen(m)>.05,wert=m=>offen(m)*(1-o[m]/BEREIT/2),B=Object.keys(TPB),dreh=[...B.slice(nr%B.length),...B.slice(0,nr%B.length)];
 const L=dreh.map(b=>{const [M,n]=TPB[b],w=M.filter(m=>frei(m)&&tpWahl(m,o).length).map((m,i)=>[m,wert(m)-i*.01]).sort((x,y)=>y[1]-x[1]).slice(0,n);return{b,m:w.map(x=>x[0]).sort((x,y)=>M.indexOf(x)-M.indexOf(y)),w:w.reduce((a,x)=>a+x[1],0)/n}}).filter(x=>x.m.some(m=>m!=='wa')).sort((x,y)=>Math.abs(y.w-x.w)>.03?y.w-x.w:0);
 const g=[];let z=0;for(const x of L)if(z<5&&z+x.m.length<=7){g.push(x);z+=x.m.length}
 if(z<3)g.length=0;
 g.sort((x,y)=>B.indexOf(x.b)-B.indexOf(y.b));
 if(tpTausch.tag!==tk)tpTausch={tag:tk};
 const form=kraft?0:tagesform()?.s||0,anz=form?2:3,mu=g.flatMap(x=>x.m),ex=mu.map(m=>{const l=tpWahl(m,o);return tpUebung(l[(nr+(tpTausch[m]||0))%l.length],m,anz)});
 return{morgen:kraft,ex,mu,form,name:TPN+': '+g.map(x=>BEREICH[x.b]).join(', '),titel:liste3(g.map(x=>BEREICH[x.b])),muede:Object.keys(REGION).map(k=>[BEREICH[k],Math.max(...REGION[k].map(m=>o[m]))]).filter(x=>x[1]>=BEREIT).sort((a,b)=>b[1]-a[1])};
}
const tpSatz=e=>{const q=e.sets[0],n=e.sets.length,kg=num(q.kg);return `${n} Sätze, ${e.t==='kgw'&&!kg?`je ${num(q.wh)} Wdh.`:e.t==='hilf'&&!num(q.ab)||e.t==='zus'&&!kg||e.t==='w'?`je ${num(q.wh)} Wdh.`:satzText(e,q)}`};
/* Liegt schon ein anderer Plan für heute oben, startet die Liste zugeklappt */
let tpAuf;$('train').addEventListener('click',e=>{if(e.target.closest('#tplist>summary'))tpAuf=!$('tplist').open});
function tplanKarte(geplant,hot){
 const p=tpJetzt=tagesplan(),pause=p.muede.length?`<p><b>Braucht noch Pause:</b> ${p.muede.map(([n,x])=>`${n} (${wartet(x)})`).join(', ')}</p>`:'',wann=p.morgen?'morgen':'heute',ort=tpOrt();
 return `<div class="card tplan" id="tplan"><div><small>${p.morgen?'Dein Plan für morgen':'Dein Plan für heute'}${geplant?', im Kalender eingeplant':''}</small><h2>${p.ex.length?esc(p.titel):'Ruhetag'}</h2></div>
 ${p.morgen?`<p class="soft">${p.ex.length?'Heute hast du schon trainiert. So geht es morgen weiter, wenn du heute nichts mehr machst.':'Heute hast du schon trainiert.'}</p>`:''}
 ${p.ex.length&&!p.morgen?'<button class="cta" id="tpstart">Training starten</button>':''}
 <details id="tplist" ${tpAuf??!hot?'open':''}><summary>${p.ex.length?`${p.ex.length} Übungen ansehen`:'Geräte wählen'}</summary>${p.ex.length?`<ul class="rows">${p.ex.map((e,i)=>`<li><button class="ub" data-uinfo="${esc(e.n)}" aria-label="${esc(e.n)}, Übersicht öffnen">${icon(e.n)}</button><div class="g"><b>${esc(nameVon(e))}</b><small>${mus(p.mu[i])}<br>${esc(tpSatz(e))}</small></div><button class="tw" id="tw-${p.mu[i]}" data-tptausch="${p.mu[i]}" aria-label="${esc(e.n)} gegen eine andere Übung tauschen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg></button></li>`).join('')}</ul>`:`<p>Deine Muskeln brauchen ${wann} noch Pause oder hatten diese Woche schon genug zu tun. Ein Spaziergang passt gut.</p>`}
 ${pause}${p.form?`<p class="soft">Du bist heute weniger erholt, darum hat jede Übung einen Satz weniger.</p>`:''}
 ${ort==='koerper'&&p.mu.some(m=>/^(lat|or)$/.test(m))?'<p class="soft">Für die Zugübungen brauchst du eine Klimmzugstange.</p>':''}
 <div><small>Womit trainierst du?</small><div class="seg" role="group" aria-label="Womit trainierst du?">${Object.entries(TPORT).map(([k,t])=>`<button id="tpo-${k}" data-tport="${k}" aria-pressed="${ort===k}">${t}</button>`).join('')}</div></div></details>
 <details id="tpinfo"><summary>So entsteht der Plan</summary><p class="soft">Die App plant jeden Tag neu. Es kommen nur Muskeln dran, die nach deinen letzten Trainings wohl erholt sind und nicht schon am Tag davor trainiert wurden. Vorrang haben die, die in den letzten 7 Tagen am wenigsten gearbeitet haben. Ziel sind etwa ${WOCHENZIEL} harte Sätze je Muskel und Woche, weil mehr Sätze in Studien im Schnitt mehr Muskelaufbau brachten (<a href="https://pubmed.ncbi.nlm.nih.gov/27433992/" target="_blank" rel="noopener">Auswertung</a>). Übungen, die du schon machst, werden bevorzugt, mit einem Gewicht nach deinem letzten Mal. Wo kein Gewicht steht, fang leicht an.</p><p class="soft" style="margin-top:10px">Die Erholung ist geschätzt. Bei Schmerzen oder starkem Muskelkater lass die Übung weg.</p></details></div>`;
}
$('train').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id==='tpstart'){const p=tpJetzt;if(p?.ex.length)starte(p.name,p.ex,pauseStd())}
 else if(d.tptausch){tpTausch[d.tptausch]=(tpTausch[d.tptausch]||0)+1;const vor=tpJetzt.ex[tpJetzt.mu.indexOf(d.tptausch)]?.n;trNeuMal(b.id);if(tpJetzt.ex[tpJetzt.mu.indexOf(d.tptausch)]?.n===vor)toast('Dafür gibt es gerade keine andere passende Übung')}
 else if(d.tport){real.prof={...real.prof,tport:d.tport};put('prof',null,{tport:d.tport});trNeuMal(b.id)}});
function trMenue(o){
 const w=trainedOn(T)?null:workout(T),P=plaene(),pk=(x,hot)=>`<button class="card pick ${hot?'hot':''}" data-start="${esc(x)}"><span class="g">${hot?'<small>Heute geplant</small>':''}<h3>${esc(x)}</h3><small>${esc(inhalt(x))}</small></span>${hot?'<b>Los</b>':''}</button>`;
 const alt=alle().filter(x=>x!==w&&x!==TPN&&!names.includes(x)&&!P.some(p=>p.n===x)&&!ausVon(x)&&(!fertigVon(x)||Object.values(real.train).some(s=>s.name===x))&&vorlage(x).length).slice(0,5);
 o.innerHTML=`<div class="top"><h1>Training</h1><button class="home" data-close>Schließen</button></div>
 ${w&&w!==TPN?pk(w,true):''}${tplanKarte(w===TPN,!!w&&w!==TPN)}<button class="card pick" id="leerstart"><span class="g"><h3>Leeres Workout starten</h3><small>Name und Satzpausen festlegen, Übungen selbst wählen</small></span></button>
 <h2>Meine Trainingspläne</h2>${P.map(p=>`<div class="card planz"><button class="zl g" data-start="${esc(p.n)}"><b>${esc(p.n)}</b><small>${esc(exText(p.ex||[],e=>e.n)||'Noch keine Übungen')}</small><small>${pauseText(p.pa)}${p.frei?', mit Freunden geteilt':''}</small></button><button class="ghost edit" data-planaend="${esc(p.id)}" aria-label="${esc(p.n)} ändern">Ändern</button></div>`).join('')||`<div class="card">${leerBild('Noch kein eigener Plan','Stell dir einen aus der Übungsliste zusammen. Du kannst ihn danach auch im Kalender einplanen.')}</div>`}
 <button class="ghost" id="planneu">Neuen Plan erstellen</button>
 ${(l=>l.length?`<h2>Pläne von Freunden</h2>${l.map(([f,p])=>`<button class="card pick" data-fplan="${esc(f.id)}" data-fpid="${esc(p.id)}"><span class="g"><h3>${esc(p.n)}</h3><small>Von ${esc(f.n)}: ${esc(exText(p.ex,nameVon))}</small></span><b>Ansehen</b></button>`).join('')}`:'')(freundePlaene())}
 ${alt.length?`<h2>Zuletzt trainiert</h2>${alt.map(x=>pk(x)).join('')}`:''}
 <h2>Ausdauer</h2><div class="chips" style="margin:0">${Object.values(AUS).map(a=>`<button data-start="${a.n}">${a.n}</button>`).join('')}</div>
 <button class="ghost" id="katalog">Alle Übungen ansehen</button>`;
}
const freundePlaene=()=>G.demo?[]:andere().flatMap(f=>(f.pl||[]).map(p=>[f,p]));
/* Plan eines Freundes: ansehen und als eigenen Plan übernehmen */
function trFremd(o){
 const x=freundePlaene().find(([f,p])=>f.id===TV.f&&p.id===TV.p);if(!x){o.innerHTML=`${zurKopf('Plan')}<p class="soft">Dieser Plan wird nicht mehr geteilt.</p>`;return}const [f,p]=x;
 o.innerHTML=`${zurKopf(esc(p.n))}<p class="soft">Von ${esc(f.n)}, ${esc(pauseText(p.pa))}</p><ul class="rows card ul">${p.ex.map((e,i)=>`<li><button class="ub" data-uinfo="${esc(e.n)}" aria-label="${esc(e.n)}, Übersicht öffnen">${icon(e.n)}</button><div class="g"><b>${esc(nameVon(e))}</b><small>${e.sets.length} ${e.c?e.sets.length===1?'Strecke':'Strecken':e.sets.length===1?'Satz':'Sätze'}${supPaar(p.ex,i)?' im Supersatz':''}${(w=>w.length?`, ${[...new Set(w)].join(' / ')} Wiederholungen`:'')(e.sets.filter(q=>num(q.wh)).map(q=>num(q.wh)))}</small></div></li>`).join('')}</ul>
 <p class="soft">Du bekommst eine eigene Kopie, die du ändern kannst. Deine Gewichte kommen aus deinen letzten Trainings.</p><button class="cta" id="fplannimm">In meine Pläne übernehmen</button>`;
}
$('train').addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.pfrei){TV.frei=d.pfrei==='1';trNeuMal('pf-'+(TV.frei?'an':'aus'))}
 else if(d.fplan)trAuf({v:'fremd',f:d.fplan,p:d.fpid});
 else if(b.id==='fplannimm'){const x=freundePlaene().find(([f,p])=>f.id===TV.f&&p.id===TV.p);if(!x)return;const [f,p]=x,da=n=>n===TPN||!!planMit(n);b.disabled=true;let n=p.n;if(da(n))n=`${p.n.slice(0,24)} (${f.n.slice(0,10)})`;for(let i=2;da(n);i++)n=`${p.n.slice(0,30)} ${i}`;
  if(await put('vorl','p'+Date.now().toString(36),{n,pa:p.pa,ex:p.ex})){toast('Plan übernommen');if(TV.v==='fremd')trZur()}else b.disabled=false}
});
function trNeu(o){
 o.innerHTML=`${zurKopf('Leeres Workout')}<form class="card" id="neuform" novalidate><label>Name<input id="trn" maxlength="40" autocomplete="off" placeholder="z. B. Push-Tag" value="${esc(TV.n)}"></label><div><h3>Satzpausen</h3>${pauseWahl(TV.pa,'np')}</div><p class="err" id="trerr" role="alert"></p><button class="cta">Workout starten</button></form>`;
}
function trPlan(o){
 o.innerHTML=`${zurKopf(TV.id?'Plan ändern':'Neuer Plan','Abbrechen')}<div class="card plank"><label>Name<input id="trn" maxlength="40" autocomplete="off" placeholder="z. B. Oberkörper A" value="${esc(TV.n)}"></label><div><h3>Satzpausen</h3>${pauseWahl(TV.pa,'pp')}</div><div><h3>Mit Freunden teilen</h3><div class="seg" role="group" aria-label="Mit Freunden teilen">${[[true,'Teilen'],[false,'Nur für mich']].map(([w,t])=>`<button type="button" id="pf-${w?'an':'aus'}" data-pfrei="${w?1:0}" aria-pressed="${!!TV.frei===w}">${t}</button>`).join('')}</div>${TV.frei?`<p class="soft">Freunde sehen Name, Übungen, Sätze und Wiederholungen, aber keine Gewichte.${real.prof.teilen?'':' Bisher sehen Freunde nichts von dir. Beim Speichern werden auch dein Spitzname, dein Profilbild und deine Trainingstage für sie sichtbar.'}</p>`:''}</div></div>
 <div class="stapel planex">${uebListe(true)}</div>
 <button class="ghost" id="uebplus">Übung hinzufügen</button><p class="err" id="trerr" role="alert"></p><button class="cta" id="plansp">Plan speichern</button>${TV.id?'<button class="ghost" id="planweg">Plan löschen</button>':''}`;
}
/* Übungsauswahl */
const geraet=k=>{const n=k.n,g=k.g||'';return k.id?'Eigene':/Langhantel|SZ-Stange/.test(n)||/\b(lh|lhr|sz|lm|lmf)\b/.test(g)&&!/\bm\b|mp/.test(g)?'Langhantel':/Kurzhantel/.test(n)||/\bkh1?\b/.test(g)?'Kurzhantel':/Multipresse|Smith/.test(n)||/\bmp:/.test(g)?'Multipresse':/Maschine/.test(n)||/\bmx?\b/.test(g)?'Maschine':/Kabel/.test(n)||/\bk[1xc]?:/.test(g)?'Kabelzug':/Band/.test(n)||/\bg[gfk]?\b/.test(g)?'Band':/Kettlebell/.test(n)?'Kettlebell':/Suspension|Ring/.test(n)?'Schlingen und Ringe':/scheibe|Svend/i.test(n)||g==='sch'?'Hantelscheibe':/\b(ball|sack|zug|tau|sprung|roller|ski|knie)\b/.test(g)||/^schlp|^box$/.test(k.h)?'Andere':'Körpergewicht'};
const GERAETE=['Langhantel','Kurzhantel','Maschine','Kabelzug','Körpergewicht','Band','Kettlebell','Multipresse','Hantelscheibe','Schlingen und Ringe','Andere','Eigene'];
const gruppe=k=>k.gr||MUS[k.p][1],suchText=k=>norm([k.n,k.alt||'',/squat/i.test(k.n)?'Kniebeuge':/kniebeuge/i.test(k.n)?'Squat':/lunge/i.test(k.n)?'Ausfallschritt':/hampel/i.test(k.n)?'Jumping Jack':'',gruppe(k),mus(k.p),...k.s.map(mus)].join(' '));
const eigeneUeb=()=>Object.values(G.ueb),alleUeb=()=>[...UE.KAT,...Object.values(AUSK),...eigeneUeb()];
function trefferUeb(){
 const q=norm(TV.q||'').split(' ').filter(Boolean),l=alleUeb().filter(k=>(!TV.g||gruppe(k)===TV.g)&&(!TV.ger||geraet(k)===TV.ger)&&(!q.length||(x=>q.every(w=>x.includes(w)))(suchText(k))));
 const zeileU=k=>{const da=TV.sel.includes(k.n);return `<li><button class="ub" data-uinfo="${esc(k.n)}" aria-label="${esc(k.n)}, Übersicht öffnen">${icon(k.n)}</button><button class="zl g" ${TV.ziel?`data-uwahl="${esc(k.n)}" aria-pressed="${da}"`:`data-uinfo="${esc(k.n)}"`}><b>${esc(k.n)}</b><small>${esc(muskelText(k))}${k.id&&k.uid!==H.uid?`, von ${esc(vonWem(k))}`:''}</small></button>${TV.ziel?`<span class="ok" aria-hidden="true" data-an="${da?1:0}">✓</span>`:''}</li>`};
 let o='';if(!q.length&&!TV.g&&!TV.ger){const z=[];for(const [,s] of trSort()){for(const e of s.ex||[]){const k=e.c?AUSK[e.c]:eintragVon(e.n);if(k&&!z.includes(k))z.push(k)}if(z.length>5)break}if(z.length)o+=`<h2>Zuletzt verwendet</h2><ul class="rows ul">${z.slice(0,6).map(zeileU).join('')}</ul>`}
 for(const g of UE.GRUPPE){const a=l.filter(k=>gruppe(k)===g).sort((a,b)=>a.p===b.p||a.gr?a.n.localeCompare(b.n,'de'):Object.keys(MUS).indexOf(a.p)-Object.keys(MUS).indexOf(b.p));if(a.length){o+=`<h2>${g} <small>${a.length}</small></h2><ul class="rows ul">${a.map(zeileU).join('')}</ul>`}}
 $('ulist').innerHTML=o||leerBild('Nichts gefunden','Probier ein anderes Wort oder leg sie unten als eigene Übung an.');bilder();
}
const supMax=()=>TV.mit===undefined?2:1;
const wahlKnopf=()=>{const b=$('uebrein');if(b&&TV.sup){const n=TV.sel.length,m=supMax();b.disabled=n<m;b.textContent=n>=m?'Supersatz hinzufügen':m===2&&!n?'Erste Übung antippen':'Zweite Übung antippen';$('supw').textContent=[TV.mitn,...TV.sel].filter(Boolean).join(' + ')}else if(b){b.disabled=!TV.sel.length;b.textContent=TV.sel.length?`${TV.sel.length} ${TV.sel.length===1?'Übung':'Übungen'} hinzufügen`:'Übungen antippen'}};
function trWahl(o){
 o.innerHTML=`${zurKopf(TV.mit!==undefined?'Zweite Übung wählen':TV.ziel?'Übung hinzufügen':'Alle Übungen')}${TV.ziel&&TV.mit===undefined?`<div class="seg wmod" role="group" aria-label="Einzeln oder als Supersatz">${[[0,'Einzeln'],[1,'Supersatz']].map(([w,t])=>`<button id="wm${w}" data-wmod="${w}" aria-pressed="${!!TV.sup===!!w}">${t}</button>`).join('')}</div>`:''}${TV.sup&&TV.mit===undefined?'<p class="soft">Wähle zwei Übungen. Du machst sie im Wechsel und pausierst erst nach beiden.</p>':''}<input id="uq" type="search" autocomplete="off" aria-label="Übung suchen" placeholder="Übung oder Muskel suchen" value="${esc(TV.q||'')}">
 <div class="two"><label>Muskelgruppe<select id="ugr"><option value="">Alle</option>${UE.GRUPPE.filter(g=>alleUeb().some(k=>gruppe(k)===g)).map(g=>`<option ${TV.g===g?'selected':''}>${g}</option>`).join('')}</select></label><label>Gerät<select id="uger"><option value="">Alle</option>${GERAETE.map(g=>`<option ${TV.ger===g?'selected':''}>${g}</option>`).join('')}</select></label></div>
 <div id="ulist"></div><button class="ghost" id="eigenneu">Eigene Übung anlegen</button>${TV.ziel?'<div class="unten"><p id="supw"></p><button class="cta" id="uebrein"></button></div>':''}`;
 if(TV.sup)TV.sel.splice(supMax());trefferUeb();wahlKnopf();
}
/* Eigene Übung, liegt für alle Freunde lesbar unter uebungen/<id> */
const uebOk=(id,x)=>x&&typeof x.n==='string'&&x.n.trim()&&MUS[x.p]&&UTYP[x.t]?{id,n:x.n.trim().slice(0,60),p:x.p,s:Array.isArray(x.s)?x.s.filter(m=>MUS[m]&&m!==x.p).slice(0,8):[],t:x.t,uid:typeof x.uid==='string'?x.uid:'',h:/^(lat|or|tra|ur|sh|tri|ge|gm|be|wa)$/.test(x.p)?'zeigenr':'zeigen',g:''}:null;
function trEigen(o){
 o.innerHTML=`${zurKopf('Eigene Übung')}<form class="card" id="eigform" novalidate><label>Name<input id="trn" maxlength="60" autocomplete="off" value="${esc(TV.n)}"></label>
 <label>Wichtigster Muskel<select id="eigp"><option value="">Bitte wählen</option>${UE.GRUPPE.filter(g=>Object.values(MUS).some(m=>m[1]===g)).map(g=>`<optgroup label="${g}">${Object.entries(MUS).filter(([,m])=>m[1]===g).map(([k,m])=>`<option value="${k}" ${TV.p===k?'selected':''}>${m[0]}</option>`).join('')}</optgroup>`).join('')}</select></label>
 <div><h3>Arbeitet auch mit</h3><div class="chips">${Object.entries(MUS).filter(([k])=>k!==TV.p).map(([k,m])=>`<button type="button" id="es-${k}" data-eigs="${k}" aria-pressed="${TV.s.includes(k)}">${m[0]}</button>`).join('')}</div></div>
 <label>Was wird erfasst?<select id="eigt">${Object.entries(UTYP).map(([t,x])=>`<option value="${t}" ${TV.t===t?'selected':''}>${x[0]}</option>`).join('')}</select></label>
 <p class="soft">Die Übung erscheint mit deinem Spitznamen auch bei deinen Freunden. Deine Trainingswerte gehören nicht dazu.</p><p class="err" id="trerr" role="alert"></p><button class="cta">Übung speichern</button></form>`;
}
async function eigenSpeichern(b){
 const n=$('trn').value.trim().replace(/\s+/g,' '),bad=(t,i)=>{$('trerr').textContent=t;$(i)?.focus()};TV.n=n;
 if(n.length<2)return bad('Trag bitte einen Namen ein.','trn');if(eintragVon(n)||ausVon(n))return bad('Eine Übung mit diesem Namen gibt es schon.','trn');if(!TV.p)return bad('Wähl bitte den wichtigsten Muskel.','eigp');
 if(!H.db||H.state!=='ok')return bad('Speichern geht hier gerade nicht.');b.disabled=true;
 const id='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),x={n,p:TV.p,s:TV.s.filter(m=>m!==TV.p),t:TV.t,uid:H.uid,d:key(T)},hier=TV;
 try{await H.db.doc('uebungen/'+id).set(x);G.ueb={...G.ueb,[id]:uebOk(id,x)};toast('Übung gespeichert');if(TV!==hier)return;const z=TV.zur;if(z?.sel){z.sel.push(n);z.q=''}trZur()}
 catch{b.disabled=false;if(TV===hier)bad('Das hat nicht geklappt. Versuch es bitte noch einmal.')}
}

/* ---- Übersicht einer Übung: Skizze, Muskeln und Verlauf ---- */
function verlauf(n){ /* je Tag die besten Werte */
 const k=uebKey(n),o={};
 for(const s of Object.values(real.train))for(const e of s.ex||[]){if(uebKey(e.n)!==k||s.d>heuteK())continue;const g=gewAm(s.d);
  for(const q of e.sets){if(!zaehlt(q))continue;const x=o[s.d]??={};
   if(e.c){const m=meter(q),t=sekunden(q);if(m&&t>=10)x['c'+m]=Math.min(x['c'+m]||1/0,t);if(m)x.km=Math.max(x.km||0,m/1000);continue}
   const t=typVon(e),wh=num(q.wh),kg=bewegt(e,q,g),sek=sekunden(q);const km=kmVon(q);if(km)x.km=Math.max(x.km||0,km);if(km&&sek)x.v=Math.max(x.v||0,km/sek*3600);for(const f of['et','sf'])if(num(q[f]))x[f]=Math.max(x[f]||0,num(q[f]));if(sek)x.z=Math.max(x.z||0,sek);
   if((t==='kgz'||t==='kgm')&&kg)x.a1=Math.max(x.a1||0,kg);
   if(!wh)continue;if(t!=='hilf'||!num(q.ab))x.w=Math.max(x.w||0,wh);if(!kg)continue;
   if(wh===1){if(!x.a1||x.n1){x.a1=0;delete x.n1}x.a1=Math.max(x.a1,kg)}else if((!x.a1||x.n1)&&(kg>(x.a1||0)||kg===x.a1&&wh<x.n1)){x.a1=kg;x.n1=wh}
   if(wh===10)x.a10=Math.max(x.a10||0,kg);if(g){if(x.a1)x.r1=x.a1/g;if(x.a10)x.r10=x.a10/g}}}
 return o;
}
function infoWahl(){ /* verfügbare Ansichten und die gewählte */
 const D=verlauf(TV.n),t=Object.values(D),c=ausVon(TV.n)&&!eintragVon(TV.n)?ausVon(TV.n):'',typ=eintragVon(TV.n)?.t,hat=f=>t.some(x=>x[f]);
 const A=c?[['c','Zeit'],['km','Distanz']]:[['g','Gewicht',hat('a1')||['kgw','zus','hilf','kgz','kgm'].includes(typ)],['w','Wiederholungen',hat('w')||['w','zus','kgw','hilf'].includes(typ)],['z','Zeit',hat('z')||['zeit','kgz','dz','mz','et','stf'].includes(typ)],['km','Distanz',hat('km')||['dist','dz','mz','kgm'].includes(typ)],['v','Tempo',hat('v')],['et','Etagen',hat('et')||typ==='et'],['sf','Stufen',hat('sf')||typ==='stf']].filter(x=>x[2]).sort((a,b)=>(a[0]==='z')-(b[0]==='z')||0);
 const a=A.some(x=>x[0]===TV.art)?TV.art:A[0]?.[0]||'w',str=c?AUS[c].m.includes(TV.str)?TV.str:AUS[c].m.find(m=>hat('c'+m))||AUS[c].std:0;
 const f=a==='c'?'c'+str:a==='g'?(TV.rel?'r':'a')+(TV.wdh===10?10:1):a;
 return{D,A,a,c,str,f,min:a==='c'};
}
const infoZahl=(w,v)=>w.a==='c'||w.a==='z'?uhrzeit(Math.round(v)):w.a==='km'?strecke(Math.round(v*1000)):w.a==='v'?`${de(v,1)} km/h`:w.a==='et'||w.a==='sf'?anzahl(w.a,v):w.a==='w'?`${de(v)} ${v===1?'Wiederholung':'Wiederholungen'}`:TV.rel?`${de(v,2)}-faches Körpergewicht`:`${de(v,2)} kg`;
function trInfo(o){
 const k=eintragOder(TV.n),w=infoWahl(),e=eintragVon(TV.n);
 o.innerHTML=`${zurKopf(esc(TV.n))}<div class="card skizze"><svg id="skizze" viewBox="-12 -30 224 226" role="img" aria-label="Skizze: ${esc(TV.n)}"></svg><svg id="skizze2" viewBox="-12 -30 224 226" aria-hidden="true" hidden></svg></div>
 <div class="card"><h2>Muskeln</h2><p class="mleg"><i style="background:${UE.ROT}"></i><b>Vor allem:</b> ${esc(mus(k.p)||'nicht festgelegt')}</p>${k.s.length?`<p class="mleg"><i style="background:${UE.ORA}"></i><b>Hilft mit:</b> ${esc(k.s.map(mus).join(', '))}</p>`:''}</div>
 <div class="card"><h2>Verlauf</h2>${w.A.length>1?wahlT('Anzeige',w.A.map(([x,t])=>['art-'+x,t,w.a===x])):''}${w.a==='g'?wahlT('Wiederholungen',[['wdh-1','1 Wiederholung',TV.wdh!==10],['wdh-10','10 Wiederholungen',TV.wdh===10]])+wahlT('Gewicht',[['rel-0','Absolut',!TV.rel],['rel-1','Relativ',!!TV.rel]]):''}${w.a==='c'?wahlT('Strecke',AUS[w.c].m.map(m=>['str-'+m,strecke(m),w.str===m])):''}
 ${wahlT('Zeitraum',['Woche','Monat','Jahr'].map((t,i)=>['zr-'+i,t,TV.zr===i]))}
 <div class="top"><button class="x" id="ifrueh" aria-label="Früher">‹</button><small id="ispan"></small><button class="x" id="ispaet" aria-label="Später">›</button></div><p class="read" id="iread" aria-live="polite"></p><svg id="iplot" height="200" role="img"></svg><p class="soft" id="ihin"></p><details id="ilist"><summary>Alle Werte als Liste</summary><ul class="rows" id="itbl"></ul></details></div>
 ${e?.id&&e.uid===H.uid?'<button class="ghost" id="eigweg">Eigene Übung löschen</button>':''}`;
 skizzeLos(k);infoPlot();
}
const wahlT=(name,l)=>`<div class="seg" role="group" aria-label="${name}">${l.map(([id,t,an])=>`<button type="button" id="i-${id}" data-iw="${id}" aria-pressed="${an}">${t}</button>`).join('')}</div>`;
let skT=0;
function skizzeLos(k){
 cancelAnimationFrame(skT);const a=$('skizze'),b=$('skizze2'),L=aussehen();
 if(calm.matches){a.innerHTML=UE.bild(k,L,0,false);b.innerHTML=UE.bild(k,L,1,false);b.removeAttribute('hidden');a.parentNode.classList.add('zwei');return}
 let alt=-99;const t0=performance.now(),m=t=>{if(!a.isConnected||$('train').hidden)return;if(t-alt>33){alt=t;const x=((t-t0)/3200)%1,p=x<.4?x/.4:x<.5?1:x<.9?1-(x-.5)/.4:0;a.innerHTML=UE.bild(k,L,p*p*(3-2*p),false)}skT=requestAnimationFrame(m)};
 skT=requestAnimationFrame(m);
}
function infoSlots(w){
 const o=[],best=a=>a.length?(w.min?Math.min:Math.max)(...a):null,tag=d=>{const x=w.D[key(d)];return x?.[w.f]??null};
 if(TV.zr===2)for(let i=11;i>=0;i--){const m=new Date(T.getFullYear(),T.getMonth()-i-12*TV.off,1),pre=key(m).slice(0,7),v=best(Object.keys(w.D).filter(d=>d.startsWith(pre)&&w.D[d][w.f]).map(d=>w.D[d][w.f])),wo=Object.keys(w.D).find(d=>d.startsWith(pre)&&w.D[d][w.f]===v);o.push({d:m,v,x:v===null?null:w.D[wo]})}
 else{const n=TV.zr?30:7;for(let i=n-1;i>=0;i--){const d=add(T,-i-n*TV.off);o.push({d,v:tag(d),x:w.D[key(d)]})}}
 return o;
}
function infoPlot(){
 const svg=$('iplot');if(!svg)return;const w=infoWahl(),L1=infoSlots(w),has=L1.filter(s=>s.v!==null),J=TV.zr===2,W=svg.clientWidth||310,HH=200,name=s=>J?fmt(s.d,{month:'long',year:'numeric'}):fmt(s.d,{weekday:'short',day:'numeric',month:'long'}),mitN=s=>w.f==='a1'&&s.x?.n1?`, mit ${s.x.n1} Wiederholungen`:'';
 $('ispan').textContent=`${fmt(L1[0].d,J?{month:'short',year:'numeric'}:{day:'numeric',month:'short'})} bis ${fmt(L1.at(-1).d,J?{month:'short',year:'numeric'}:{day:'numeric',month:'short',year:'numeric'})}`;$('ispaet').disabled=TV.off===0;
 const pick=has.includes(L1[TV.pick])?L1[TV.pick]:has.at(-1),alleT=Object.keys(w.D).filter(d=>w.D[d][w.f]).sort();
 $('iread').innerHTML=pick?`<span class="num">${esc(w.a==='g'&&TV.rel?de(pick.v,2)+' ×':infoZahl(w,pick.v))}</span> <span>${w.a==='g'&&TV.rel?'Körpergewicht, ':''}${name(pick)}${J?' (Bestwert)':''}${mitN(pick)}</span>`:`<span class="soft">${alleT.length?`In diesem Zeitraum gibt es keinen Wert. Zuletzt ${when(alleT.at(-1))}: ${infoZahl(w,w.D[alleT.at(-1)][w.f])}.`:'Noch kein Wert. Er erscheint, sobald du passende Sätze abhakst.'}</span>`;
 const t=eintragVon(TV.n)?.t;$('ihin').textContent=[w.a==='g'?(t==='zus'||t==='hilf'?`Dein Körpergewicht zählt mit${t==='hilf'?', das abgenommene Gewicht ist abgezogen':''}.`:'')+(TV.wdh===10?' Es zählt der schwerste Satz mit genau 10 Wiederholungen.':' Es zählt der schwerste Satz mit genau 1 Wiederholung. Gibt es an dem Tag keinen, zählt dein höchstes Gewicht.')+(TV.rel?' Geteilt durch dein Körpergewicht.':''):w.a==='c'?'Weniger Zeit ist besser.':w.a==='z'?'Es zählt deine längste Zeit.':w.a==='v'?'Es zählt dein höchstes Tempo.':'Es zählt dein bester Satz.','Aufwärmsätze zählen nicht.'].join(' ').trim();
 $('itbl').innerHTML=has.slice().reverse().map(s=>`<li><div class="g">${name(s)}</div><b>${esc(infoZahl(w,s.v))}</b></li>`).join('');$('ilist').hidden=!has.length;svg.style.display=has.length?'block':'none';if(!has.length)return;
 svg.setAttribute('viewBox',`0 0 ${W} ${HH}`);svg.setAttribute('aria-label',`${TV.n} im Verlauf, ${has.length} Werte, zuletzt ${infoZahl(w,has.at(-1).v)}`);
 const zeitA=w.a==='c'||w.a==='z';let lo=Math.min(...has.map(s=>s.v)),hi=Math.max(...has.map(s=>s.v));const mind=TV.rel&&w.a==='g'?.2:w.a==='w'?3:zeitA?6:w.a==='km'?hi<1?.1:1:5;if(hi-lo<mind){const m=(hi+lo)/2;lo=Math.max(0,m-mind/2);hi=lo+mind}
 const raw=(hi-lo)/3,p=10**Math.floor(Math.log10(raw)),stp=zeitA?[5,10,15,30,60,120,300,600,1200,1800,3600].find(x=>x>=raw)||7200:Math.max(['w','et','sf'].includes(w.a)?1:0,[1,2,5,10].map(x=>x*p).find(x=>x>=raw*.999));lo=Math.floor(lo/stp+1e-9)*stp;hi=Math.ceil(hi/stp-1e-9)*stp;
 const ax=v=>zeitA?uhrzeit(Math.round(v)).replace(/ .*/,''):de(v,2),L=zeitA?50:40,R=10,T0=12,B=26,X=i=>L+8+(W-L-R-16)*i/(L1.length-1),Y=v=>T0+(HH-T0-B)*(1-(v-lo)/(hi-lo));
 let o='';for(let v=lo;v<=hi+stp/2;v+=stp)o+=`<line x1="${L}" x2="${W-R}" y1="${r1(Y(v))}" y2="${r1(Y(v))}" stroke="var(--line)"/><text x="${L-7}" y="${r1(Y(v)+4)}" text-anchor="end">${ax(v)}</text>`;
 L1.forEach((s,i)=>{if(TV.zr===0||(TV.zr===1?(L1.length-1-i)%7===1:i%2===1))o+=`<text x="${r1(X(i))}" y="${HH-6}" text-anchor="middle">${TV.zr===0?fmt(s.d,{weekday:'short'}):TV.zr===1?fmt(s.d,{day:'numeric',month:'numeric'}):fmt(s.d,{month:'short'}).replace('.','')}</text>`});
 const pi=L1.indexOf(pick),pts=L1.map((s,i)=>s.v===null?null:[X(i),Y(s.v),i]).filter(Boolean);
 svg.innerHTML=o+`<line x1="${r1(X(pi))}" x2="${r1(X(pi))}" y1="${T0}" y2="${HH-B}" stroke="var(--soft)"/><path d="M${pts.map(q=>r1(q[0])+' '+r1(q[1])).join('L')}" fill="none" stroke="var(--s0)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`+pts.map(q=>`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${q[2]===pi?6:4}" fill="var(--s0)" stroke="var(--card)" stroke-width="2"/>`).join('');
}
const infoAuf=n=>trAuf({v:'info',n:eintragVon(n)?.n||n,wdh:1,rel:false,zr:1,off:0,pick:null});

/* Bedienung im Trainingsfenster */
$('train').addEventListener('click',e=>{
 if(e.target.closest('#iplot')){const l=infoSlots(infoWahl()),r=$('iplot').getBoundingClientRect(),x=(e.clientX-r.left-48)/(r.width-66)*(l.length-1);let b=null;l.forEach((s,i)=>{if(s.v!==null&&(b===null||Math.abs(i-x)<Math.abs(b-x)))b=i});TV.pick=b;infoPlot();return}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset,ex=aktEx();
 if(doppelt&&b.id!==doppelt)doppelt='';
 const sicherB=t=>{if(doppelt===b.id){doppelt='';return true}doppelt=b.id;b.textContent=t;return false};
 if('start' in d){const p=planMit(d.start);starte(d.start||'Workout',vorlage(d.start),p?.pa||pauseStd())}
 else if(b.id==='leerstart')trAuf({v:'neu',n:'',pa:pauseStd()});
 else if(b.id==='planneu')trAuf({v:'plan',n:'',pa:pauseStd(),ex:[]});
 else if(d.planaend){const p=real.vorl[d.planaend];if(p){satzAuf=uebAuf='';trAuf({v:'plan',id:d.planaend,n:p.n,alt:p.n,frei:p.frei===true,pa:{an:false,s:90,...p.pa},ex:JSON.parse(JSON.stringify(p.ex||[]))})}}
 else if(b.id==='katalog')trAuf({v:'wahl',ziel:'',sel:[]});
 else if(b.id==='uebplus')trAuf({v:'wahl',ziel:TV.v==='plan'?'plan':'ses',sel:[]});
 else if(b.id==='trzur'){satzAuf=uebAuf='';trZur()}
 else if(b.id==='eigenneu')trAuf({v:'eigen',n:TV.q||'',p:Object.keys(MUS).find(m=>MUS[m][1]===TV.g)||'',s:[],t:'kgw'});
 else if(d.uinfo)infoAuf(d.uinfo);
 else if(d.wmod){TV.sup=d.wmod==='1';trNeuMal(b.id)}
 else if(d.uwahl){const i=TV.sel.indexOf(d.uwahl);if(i<0&&TV.sup&&(d.uwahl===TV.mitn||TV.sel.length>=supMax())){toast(d.uwahl===TV.mitn?'Wähle eine andere Übung als die erste':TV.mitn?'Tippe erst die gewählte Übung an, um sie abzuwählen':'Ein Supersatz hat zwei Übungen. Tippe eine an, um sie abzuwählen');return}if(i<0)TV.sel.push(d.uwahl);else TV.sel.splice(i,1);for(const x of $('train').querySelectorAll('[data-uwahl]'))if(x.dataset.uwahl===d.uwahl){x.setAttribute('aria-pressed',i<0);const h=x.parentNode.querySelector('.ok');if(h&&x.classList.contains('zl'))h.dataset.an=i<0?1:0}wahlKnopf();if(i<0&&TV.sup&&TV.sel.length<supMax()&&TV.q){TV.q=$('uq').value='';trefferUeb();$('train').scrollTop=0}}
 else if(b.id==='uebrein'){const {sel,sup,mit,ziel}=TV,plan=ziel==='plan';trZur();const E=aktEx(),neu=sel.map(n=>neuUeb(n,plan||sup?3:1));let i=E.length;
  if(sup&&mit!==undefined&&E[mit]&&!supPaar(E,mit)){i=mit;E.splice(mit+1,0,...neu);verbinde(E,mit)}else{E.push(...neu);if(sup&&neu.length===2)verbinde(E,i)}
  uebAuf=satzAuf='';merken();train();$('uk'+i)?.scrollIntoView({block:'start'})}
 else if(d.usup)trAuf({v:'wahl',ziel:TV.v==='plan'?'plan':'ses',sel:[],sup:true,mit:+d.usup,mitn:ex[d.usup].n});
 else if(d.uverb){verbinde(ex,+d.uverb);uebAuf=satzAuf='';merken();trNeuMal('um'+d.uverb);$('uk'+d.uverb)?.scrollIntoView({block:'nearest'})}
 else if(d.uloes){for(const k of supPaar(ex,+d.uloes)||[])delete ex[k].ss;uebAuf=satzAuf='';merken();trNeuMal('um'+d.uloes)}
 else if(d.utausch){const p=supPaar(ex,+d.utausch);if(p){const [x,y]=p.map(k=>ex[k]);delete y.ss;x.ss=true;ex[p[0]]=y;ex[p[1]]=x;uebAuf=satzAuf='';merken();trNeuMal('um'+p[0])}}
 else if(d.mrunde){const p=supPaar(ex,+d.mrunde);if(p){for(const k of p)satzDazu(ex[k]);merken();trNeuMal()}}
 else if(b.id==='pauf'){pauseAuf=!pauseAuf;trNeuMal('pauf')}
 else if(d.pan){tonAn();pauseZiel().an=d.pan==='1';if(!TV.v){keepSes();if(d.pan==='0'){S.ses.rest=null;ruheMal();wachAus()}}trNeuMal(b.id)}
 else if(d.psek){pauseZiel().s=+d.psek;if(!TV.v)keepSes();trNeuMal(b.id)}
 else if(d.umenu){uebAuf=uebAuf===d.umenu?'':d.umenu;trNeuMal(b.id)}
 else if(d.uweg){const z=rueckTr();for(const k of supPaar(ex,+d.uweg)||[])delete ex[k].ss;ex.splice(+d.uweg,1);uebAuf=satzAuf='';merken();trNeuMal();z('Übung entfernt')}
 else if(d.uhoch||d.urunter){const u=einheiten(ex),x=ex[+(d.uhoch||d.urunter)],k=u.findIndex(p=>p.some(m=>ex[m]===x)),m=k+(d.uhoch?-1:1);if(!u[m])return;[u[k],u[m]]=[u[m],u[k]];ex.splice(0,ex.length,...u.flat().map(n=>ex[n]));const j=ex.indexOf(x);uebAuf=String(j);satzAuf='';merken();trNeuMal('um'+j)}
 else if(d.sart){satzAuf=satzAuf===d.sart?'':d.sart;trNeuMal(b.id)}
 else if(d.setz!==undefined){const z=rueckTr(),[i,j,a]=d.setz.split(','),l=ex[i].sets,q=l[+j],t=typVon(ex[i]),drop=v=>{const o=kopie(v,t);o.a='d';if(num(o.kg))o.kg=String(Math.round(num(o.kg)*.8/2.5)*2.5).replace('.',',');if(o.wh!==undefined)o.wh='';return o};
  const weg=()=>{let n=0;while(l[+j+1+n]?.a==='d')n++;l.splice(+j+1,n)};
  if(a==='x'){if(q.a==='D')weg();l.splice(+j,1);if(!l.length)l.push(leer(t))}
  else if(a==='+')l.splice(+j+1,0,drop(q));
  else{if(q.a==='D'&&a!=='D')weg();if(a==='D'&&q.a!=='D')l.splice(+j+1,0,drop(q));if(a)q.a=a;else delete q.a}
  satzAuf='';merken();trNeuMal(`sa${i}-${j}`);if(a==='x')z('Satz gelöscht')}
 else if(d.ok){const [i,j]=d.ok.split(',').map(Number),x=ex[i],q=x.sets[j];if(b.classList.contains('dok')&&!satzDa(q)){const F=felder(x),w=F.includes('wh')?'wh':F.find(f=>f!=='kg'&&f!=='ab');toast(`Trag erst ${F.includes('wh')?'die Wiederholungen':FELD[w][1]} ein`);return}q.ok=!q.ok;dranE=x;b.setAttribute('aria-pressed',q.ok);merken();const sp=supPaar(ex,i),rund=sp&&paarRunden(ex,sp).find(R=>R.s.some(y=>y[0]===i&&y[1]===j)),fertig=!rund||rund.s.every(y=>ex[y[0]].sets[y[1]].ok);
  trNeuMal(b.id);if(q.ok){$('dran')?.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'});if(satzDa(q)&&neuRekord(x,q))jubel('Neue Bestleistung!',`${nameVon(x)}: ${satzText(x,{...q,a:''})}`)}
  if(q.ok){tonAn();if(x.c){if(!(sekunden(q)&&meter(q)))toast(meter(q)?'Trag noch deine Zeit ein, dann stimmen Bestwert und Kalorien':'Trag noch die Strecke ein')}else if(!satzDa(q))toast(`Trag noch ${felder(x).includes('wh')?'die Wiederholungen':felder(x).includes('et')?'die Etagen oder die Zeit':felder(x).includes('sf')?'die Stufen oder die Zeit':felder(x).includes('km')||felder(x).includes('mt')?'die Strecke'+(felder(x).includes('s')?' oder die Zeit':''):'die Zeit'} ein, sonst zählt der Satz nicht`);
   const nochWas=ex.some(y=>y.sets.some(z=>!z.ok));if(S.ses.pa?.an&&pauseOk(S.ses.pa)&&(sp?fertig:x.sets[j+1]?.a!=='d')&&nochWas)ruheStart(+S.ses.pa.s);else if(!fertig&&S.ses.rest){S.ses.rest=null;ruheMal();wachAus()}}
  else if(S.ses.rest){S.ses.rest=null;ruheMal();wachAus()}}
 else if(d.more){satzDazu(ex[d.more]);merken();trNeuMal()}
 else if(b.id==='plansp')planSpeichern();
 else if(b.id==='planweg'){if(sicherB('Wirklich löschen? Nochmal tippen')){const z=rueck('vorl',TV.id);put('vorl',TV.id,null);trZur();toast('Plan gelöscht',z)}}
 else if(b.id==='eigweg'){if(sicherB('Bei allen löschen? Nochmal tippen')){const id=eintragVon(TV.n)?.id;if(id)H.db.doc('uebungen/'+id).delete().then(()=>{toast('Übung gelöscht');const g={...G.ueb};delete g[id];G.ueb=g;if(TV.v==='info'){if(TV.zur?.sel)TV.zur.sel=TV.zur.sel.filter(n=>eintragVon(n)||ausVon(n));trZur()}},()=>toast('Das hat nicht geklappt'))}}
 else if(d.iw){const [k,v]=d.iw.split('-');if(k==='art')TV.art=v;if(k==='wdh')TV.wdh=+v;if(k==='rel')TV.rel=v==='1';if(k==='str')TV.str=+v;if(k==='zr'){TV.zr=+v;TV.off=0}TV.pick=null;trNeuMal(b.id)}
 else if(b.id==='ifrueh'||b.id==='ispaet'){TV.off=Math.max(0,TV.off+(b.id==='ifrueh'?1:-1));TV.pick=null;infoPlot()}
 else if(b.id==='finish'){const s=S.ses;if(!s.ex.some(x=>x.sets.some(q=>q.ok))&&!sicherB('Noch nichts abgehakt. Trotzdem beenden?'))return;
  const id='t'+s.t.toString(36),neu={d:key(new Date(s.t)),name:s.name,min:Math.min(600,Math.round((Date.now()-s.t)/6e4)),ex:s.ex},lob=aufstieg(id,neu);S.ses=null;ruheMal();wachAus();put('train',id,neu);sendSes();close();go(2,true);toast(lob)}
 else if(b.id==='cancel'){if(!S.ses.ex.some(x=>x.sets.some(q=>q.ok))||sicherB('Wirklich verwerfen? Nochmal tippen')){const alt=S.ses,leerS=!alt.ex.length;S.ses=null;ruheMal();wachAus();sendSes();close();if(!leerS)toast('Training verworfen',()=>{if(S.ses)return;S.ses=alt;alt.rest=null;sendSes();draw();TV={v:''};train();open('train')})}}
});
async function planSpeichern(){
 const n=TV.n.trim().replace(/\s+/g,' '),bad=(t,i)=>{$('trerr').textContent=t;$(i)?.focus()};
 if(!n)return bad('Gib dem Plan bitte einen Namen.','trn');if(plaene().some(p=>p.n===n&&p.id!==TV.id)||n===TPN)return bad('Diesen Namen gibt es schon.','trn');
 if(!pauseOk(TV.pa))return bad('Satzpause: Bitte 5 bis 900 Sekunden eintragen.','psek');if(!TV.ex.length)return bad('Füge mindestens eine Übung hinzu.','uebplus');
 const alt=TV.alt,p={n,...(TV.frei?{frei:true}:TV.id?{frei:null}:{}),pa:{an:!!TV.pa.an,s:+TV.pa.s||90},ex:TV.ex.map(e=>({...e,sets:e.sets.map(q=>({...q,ok:false}))}))};
 if(!await put('vorl',TV.id||'p'+Date.now().toString(36),p))return;if(p.frei&&!real.prof.teilen)await teilenAn();
 /* Geplante Tage behalten den Plan, auch wenn er jetzt anders heißt */
 if(alt&&alt!==n){for(const [d,x] of Object.entries(real.plan))if(x.name===alt&&d>=key(T))put('plan',d,{d,name:n,t:x.t||''});const w=Object.fromEntries(Object.entries(real.prof.woche||{}).filter(([,x])=>x?.name===alt).map(([k,x])=>[k,{...x,name:n}]));if(Object.keys(w).length)put('prof',null,{woche:w})}
 toast('Plan gespeichert');if(TV.v==='plan'){satzAuf=uebAuf='';trZur()}
}
$('train').addEventListener('input',e=>{const t=e.target,f=t.dataset.f;
 if(f){const [i,j,k]=f.split(',');aktEx()[i].sets[j][k]=t.value;merken()}
 else if(t.id==='uq'){TV.q=t.value;trefferUeb()}
 else if(t.id==='trn'){TV.n=t.value;$('trerr').textContent=''}
 else if(t.id==='psek'){const p=pauseZiel();p.s=t.value.trim();for(const x of $('train').querySelectorAll('[data-psek]'))x.setAttribute('aria-pressed',x.dataset.psek===p.s);if(!TV.v)keepSes()}
});
$('train').addEventListener('change',e=>{const t=e.target,d=t.dataset;
 if(d.exg!==undefined){aktEx()[d.exg].g=t.value;merken()}
 else if(d.utyp!==undefined){const x=aktEx()[d.utyp],alt=x.sets;x.t=t.value;x.sets=alt.map(q=>({...kopie(q,x.t),ok:q.ok}));merken();trNeuMal(t.id)}
 else if(t.id==='ugr'){TV.g=t.value;trefferUeb()}else if(t.id==='uger'){TV.ger=t.value;trefferUeb()}
 else if(t.id==='eigp'){TV.p=t.value;TV.s=TV.s.filter(m=>m!==TV.p);trNeuMal('eigp')}else if(t.id==='eigt')TV.t=t.value;
 else if(t.id==='psek'&&!TV.v&&!pauseOk(S.ses.pa)){S.ses.pa.s=90;toast('Bitte 5 bis 900 Sekunden');keepSes();trNeuMal()}
 else if(t.matches('.set.zt select'))trNeuMal();
});
$('train').addEventListener('click',e=>{const m=e.target.closest('[data-eigs]')?.dataset.eigs;if(m){TV.s=TV.s.includes(m)?TV.s.filter(x=>x!==m):[...TV.s,m];$('es-'+m).setAttribute('aria-pressed',TV.s.includes(m))}});
$('train').addEventListener('submit',e=>{
 if(e.target.id==='neuform'){const n=TV.n.trim().replace(/\s+/g,' '),bad=(t,i)=>{$('trerr').textContent=t;$(i)?.focus()};if(!n)return bad('Gib dem Workout bitte einen Namen.','trn');if(!pauseOk(TV.pa))return bad('Bitte 5 bis 900 Sekunden eintragen.','psek');
  tonAn();const pa={an:!!TV.pa.an,s:+TV.pa.s||90};if(JSON.stringify(pa)!==JSON.stringify(pauseStd()))put('prof',null,{pause:pa});starte(n,[],pa)}
 if(e.target.id==='eigform')eigenSpeichern(e.target.querySelector('.cta'));
});
$('ruhe').addEventListener('click',e=>{const x=e.target.closest('button')?.dataset.ruhe,r=S.ses?.rest;if(!x||!r)return;if(x==='0'){S.ses.rest=null;wachAus();ruheMal()}else{r.bis+=+x*1000;r.s=Math.max(r.s,(r.bis-Date.now())/1000);ruheMal()}keepSes()});
new ResizeObserver(()=>{if(TV.v==='info')infoPlot()}).observe($('train'));

/* ---- Muskelbelastung ---- */
/* Belastung in harten Sätzen: Grundwert je Satz mal Anstrengung, Hauptmuskel ganz, Nebenmuskel halb (Pelland u. a.), Aufwärmsatz 0,
   weiterer Dropsatz halb. Anstrengung: wie viele Wiederholungen mit diesem Gewicht nach dem eigenen Bestwert der letzten 90 Tage noch
   gegangen wären. Dann klingt es ab. 30 Stunden Abklingzeit ergeben rund 1,5 Tage nach 3, 2,5 nach 8 und 3 Tage nach 11 harten Sätzen.
   Das passt zu den verlinkten Studien, ist aber selbst keine gemessene Kurve. Ebenso geschätzt: ANSTRENGUNG, Cardio und Gewöhnung. */
const NAH={bro:['brm'],bru:['brm'],brm:['bro','bru']},ABKLANG=30,LAST=[[1,'Erholt',''],[3,'Leicht belastet','#ffc766'],[7,'Gut belastet','#f58a1f'],[11,'Stark belastet','#e0262f'],[1/0,'Überlastet','#7f0b14']];
const ANSTRENGUNG=[[0,1.25],[3,1],[6,.75],[10,.4]];
/* Cardio: eine Stunde bei 9 MET zählt wie gut 6 Sätze, ein Sprint mindestens wie ein halber */
const ausLast=(h,met)=>h*met*.7,cardioLast=(e,q)=>{const a=cardio(e,q);return Math.max(eintragVon(e.n)?.n==='Sprinten'?.5:0,ausLast(a.h,a.met))};
const hoechst=(e,q,g)=>{const kg=bewegt(e,q,g),wh=num(q.wh);return kg&&wh?['k',kg*(1+Math.min(30,wh)/30)]:wh?['w',wh]:sekunden(q)&&!num(q.kg)?['z',sekunden(q)]:null};
function anstrengung(e,q,g,ref){ /* ref: Bestwerte und Zahl der Trainings bis zu diesem Tag */
 const x=hoechst(e,q,g);if(!x||!ref||ref.mal<2||!ref[x[0]])return 1;
 const wh=num(q.wh),max=x[0]==='k'?30*(ref.k/bewegt(e,q,g)-1):ref[x[0]],ist=x[0]==='z'?x[1]:Math.min(x[0]==='k'?30:1e4,wh);
 return zwischen(ANSTRENGUNG,x[0]==='z'?10*(1-ist/max):Math.max(0,max-ist)*10/Math.max(10,max));
}
let lastAlt=[],lastRoh=[];
/* Je Training: Ende und harte Sätze je Muskel, ohne Abklingen */
function lastTrainings(){
 const neu=[real.train,real.days,G.ueb,key(T)];if(lastAlt.length&&neu.every((x,i)=>x===lastAlt[i]))return lastRoh;
 const ab=key(add(T,-150)),l=Object.entries(real.train).filter(([,s])=>s.d>=ab&&s.d<=key(T)).sort((a,b)=>a[1].d+a[0]<b[1].d+b[0]?-1:1),best={},out=[];
 for(const [id,s] of l){const g=gewAm(s.d),mu={},von={};
  for(const e of s.ex||[]){if(e.c)continue;const b=best[uebKey(e.n)]??=[],x={d:s.d};for(const q of e.sets)if(zaehlt(q)){const h=hoechst(e,q,g);if(h)x[h[0]]=Math.max(x[h[0]]||0,h[1])}if(x.k||x.w||x.z)b.push(x)}
  const plus=(li,n,name)=>{if(!(n>0))return;const w={};li.forEach((m,i)=>w[m]=i?.5:1);for(const m of NAH[li[0]]||[])w[m]=Math.max(w[m]||0,.5);for(const m in w)if(MUS[m]){mu[m]=(mu[m]||0)+w[m]*n;(von[m]??={})[name]=(von[m][name]||0)+w[m]*n}};
  if(!s.ex?.length)plus(muskelnVon({n:s.name}),4,s.name);
  for(const e of s.ex||[]){const li=muskelnVon(e);if(!li.length)continue;const n=nameVon(e);
   if(e.c){plus(li,Math.min(8,e.sets.filter(q=>q.ok).reduce((a,q)=>{const x=ausdauer(e.c,q);return a+ausLast(x.h,x.met)},0)),n);continue}
   const ok=e.sets.filter(q=>zaehlt(q)&&satzDa(q));if(eintragVon(e.n)?.gr==='Cardio'){plus(li,Math.min(8,ok.reduce((a,q)=>a+cardioLast(e,q),0)),n);continue}
   const seit=key(add(unkey(s.d),-90)),b=(best[uebKey(e.n)]||[]).filter(x=>x.d>=seit),ref={mal:b.length};for(const x of b)for(const f of['k','w','z'])if(x[f])ref[f]=Math.max(ref[f]||0,x[f]);
   plus(li,ok.reduce((a,q)=>a+(q.a==='d'?.5:anstrengung(e,q,g,ref)),0),n)}
  const st=parseInt(id.slice(1),36),pass=isFinite(st)&&key(new Date(st))===s.d&&s.min!==undefined;out.push({d:s.d,ende:pass?st+(s.min||0)*6e4:+unkey(s.d)+18*36e5,mu,von})}
 lastAlt=neu;return lastRoh=out;
}
let lastVon={};
function belastung(wann){
 const o=Object.fromEntries(Object.keys(MUS).map(m=>[m,0])),jetzt=wann||Date.now(),A=abkl(),vor={},lastVonNeu={};if(!wann)lastVon=lastVonNeu;
 if(H.demo){for(const [m,x] of Object.entries(MUS))if(H.demo.fort?.[x[2]])o[m]=9;return o}
 for(const s of lastTrainings()){const h=Math.max(0,jetzt-s.ende)/36e5,f=Math.exp(-h/A);
  if(h>72&&h<56*24)for(const m in s.mu)if(s.mu[m]>=1)(vor[m]??=[]).push(s.mu[m]);
  if(h<240)for(const m in s.mu){o[m]+=s.mu[m]*f;for(const n in s.von[m]){const v=(lastVonNeu[m]??={})[n]??={w:0,d:s.d};v.w+=s.von[m][n]*f;if(s.d>v.d)v.d=s.d}}}
 /* Gewöhnung: ab vier Trainings in acht Wochen zählt die übliche Menge, 6 Sätze je Training sind neutral */
 for(const m in vor)if(vor[m].length>=4)o[m]/=lim(vor[m].reduce((a,b)=>a+b,0)/vor[m].length/6,.85,1.3);
 return o;
}
/* Trainingstipp: unter 3 harten Sätzen Restbelastung gilt ein Bereich als bereit (Schätzung, siehe oben) */
const BEREIT=3,liste3=l=>l.length>1?l.slice(0,-1).join(', ')+' und '+l.at(-1):l[0]||'';
const wartet=x=>{const h=abkl()*Math.log(x/BEREIT);return h<8?'ein paar Stunden':h<36?'etwa 1 Tag':`etwa ${Math.round(h/24)} Tage`};
const zielMuskeln=n=>[...new Set(vorlage(n).map(e=>muskelnVon(e)[0]).filter(Boolean))];
function trainingsTipp(){
 if(H.demo||H.state!=='ok'||!Object.values(real.train).some(s=>s.d>=key(add(T,-21))&&s.d<=key(T)))return null;
 const fertig=trainedOn(T),tag=fertig?add(T,1):T,o=belastung(fertig?+tag+8*36e5:0),B=Object.keys(BEREICH).map(k=>[BEREICH[k],Math.max(...REGION[k].map(m=>o[m]))]);
 const muede=n=>[...new Set(zielMuskeln(n).filter(m=>o[m]>=BEREIT).map(m=>BEREICH[MUS[m][2]]))],plan=workout(tag),zuletzt=n=>Object.values(real.train).filter(s=>s.name===n).map(s=>s.d).sort().at(-1)||'';
 const gut=plaene().map(p=>p.n).filter((n,i,a)=>a.indexOf(n)===i&&zielMuskeln(n).length&&!muede(n).length),tp=tagesplan(),wahl=tp.ex.length?TPN:gut.sort((a,b)=>zuletzt(a)<zuletzt(b)?-1:1)[0]||'';
 return{fertig,tp:tp.titel,fit:B.filter(x=>x[1]<BEREIT).map(x=>x[0]),rest:B.filter(x=>x[1]>=BEREIT).sort((a,b)=>b[1]-a[1]),plan,muede:plan&&plan!==TPN?muede(plan):[],wahl};
}
function tippMal(){
 const t=trainingsTipp(),b=$('tipp'),auf=!!b.querySelector('details')?.open;b.hidden=!t;if(!t)return;const w=t.fertig?'morgen':'heute',form=tagesform(),fs=t.fertig?0:form?.s||0;
 b.innerHTML=`<h2>${t.fertig?'Tipp für morgen':'Tipp für heute'}</h2>${t.fertig?form?.s?'<p><b>Schlaf:</b> Heute warst du weniger erholt. Geh heute möglichst früh schlafen.</p>':'':formText(form)}
 <p>${t.plan&&t.muede.length?`Geplant ist ${w} „${esc(t.plan)}“. ${liste3(t.muede)} ${t.muede.length>1||/^(Schultern|Arme|Beine)$/.test(t.muede[0])?'sind':'ist'} dafür wohl noch nicht erholt.${t.wahl?` Besser passt ${t.wahl===TPN?`dein Tagesplan im Training: ${esc(t.tp)}`:`„${esc(t.wahl)}“`}.`:' Ein Ruhetag oder ein leichtes Training passt besser.'}`:t.plan?`Geplant ist ${w} „${esc(t.plan)}“. ${fs>1?'Mach es leichter als sonst oder verschieb es.':fs?'Das geht, aber ohne Steigerung.':'Das passt gut.'}`:t.wahl?fs>1?`Wenn du trainierst, passt ${t.wahl===TPN?`dein Tagesplan (${esc(t.tp)})`:`„${esc(t.wahl)}“`} am besten, aber leicht.`:t.wahl===TPN?`Dein Tagesplan im Training für ${w}: ${esc(t.tp)}.`:`Gut passt ${w} das Training „${esc(t.wahl)}“.`:`Ein Ruhetag passt ${w} am besten.`}</p><details id="tippw" ${auf?'open':''}><summary>Warum?</summary>${t.fit.length?`<p><b>Wahrscheinlich fit:</b> ${liste3(t.fit)}</p>`:''}${t.rest.length?`<p><b>Braucht noch Pause:</b> ${t.rest.map(([n,x])=>`${n} (${wartet(x)})`).join(', ')}</p>`:''}<p class="soft">Geschätzt aus deinen letzten Trainings${form?' und deiner Erholung':''}. Hör auch auf dein Körpergefühl.</p></details>`;
}
const lastStufe=x=>LAST.find(l=>x<l[0]);
function lastFarbe(x){
 const P=[[1,'#ffd68a'],[3,'#ffb647'],[5,'#f58a1f'],[8,'#e0262f'],[13,'#7f0b14']];if(x<1)return'';const h=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 for(let i=1;i<P.length;i++)if(x<P[i][0]){const f=(x-P[i-1][0])/(P[i][0]-P[i-1][0]),a=h(P[i-1][1]),b=h(P[i][1]);return`rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*f)).join(',')})`}return P.at(-1)[1];
}
const frisch=x=>{const h=abkl()*Math.log(x);return h<20?`frisch in etwa ${Math.max(1,Math.round(h))} Std.`:`frisch in etwa ${Math.round(h/24)||1} ${Math.round(h/24)<=1?'Tag':'Tagen'}`};
function lastKarte(){
 const o=belastung(),l=Object.entries(o).filter(([,x])=>x>=1).sort((a,b)=>b[1]-a[1]),zeileL=([m,x])=>`<li><button data-mus="${m}"><i class="mpkt" style="background:${lastFarbe(x)}"></i><span class="g"><b>${MUS[m][0]}</b><small>${lastStufe(x)[1]}, ${frisch(x)}</small></span></button></li>`,offen=$('lastrest')?.open;
 /* Der Punkt am Knopf zeigt die stärkste Belastung auf dieser Seite */
 $('seiten').innerHTML=[['Vorn',MVORN],['Hinten',MHINTEN]].map(([t,L],i)=>{const f=lastFarbe(Math.max(...L.map(x=>o[x[0]])));return `<button id="seite${i}" data-seite="${i}" aria-pressed="${seite===!!i}">${t}${f?`<i class="mpkt" style="background:${f}"></i>`:''}</button>`}).join('');
 $('last').innerHTML=`<div class="kleg">${LAST.map(([,t,f])=>`<span><i style="background:${f||'transparent'};border:1px solid var(--soft)"></i>${t}</span>`).join('')}</div>
 ${l.length&&!H.demo&&tagesform()?.s?'<p class="soft" style="margin-top:10px">Weil du heute weniger erholt bist, rechnet die App mit längerer Pause.</p>':''}${l.length?`<details id="lastrest" ${offen?'open':''}><summary>Alle belasteten Muskeln</summary><ul class="rows">${l.map(zeileL).join('')}</ul></details>`:'<p class="soft" style="margin-top:10px">Alle Muskeln sind erholt. Hak im Training Sätze ab, dann färben sie sich hier.</p>'}
 <details><summary>Wie wird die Belastung gerechnet?</summary><p class="soft"><b>Aus deinem Training:</b> Jeder abgehakte Satz zählt, Aufwärmsätze nicht. Wie stark, hängt davon ab, wie nah du mit Gewicht und Wiederholungen an deinem eigenen Bestwert der letzten 90 Tage warst. Beim ersten Mal mit einer Übung gibt es noch keinen Vergleich, dann zählt der Satz normal. Bei Cardio zählen Dauer und Tempo. Was du seit Wochen gewohnt bist, belastet dich etwas weniger.</p>
 <p class="soft" style="margin-top:10px"><b>Aus der Forschung:</b> Mitarbeitende Muskeln zählen halb (<a href="https://sportrxiv.org/index.php/server/preprint/view/460" target="_blank" rel="noopener">Auswertung von 67 Studien</a>). Sätze bis ans Limit ermüden mehr und brauchen länger als Sätze mit Reserve (<a href="https://link.springer.com/article/10.1186/s40798-023-00554-y" target="_blank" rel="noopener">Studie 1</a>, <a href="https://pubmed.ncbi.nlm.nih.gov/28965198/" target="_blank" rel="noopener">Studie 2</a>). Nach 48 Stunden sind viele wieder fit, nach 8 schweren Sätzen mit 10 Wiederholungen fehlte aber auch nach 72 Stunden noch Kraft (<a href="https://digitalcommons.wku.edu/cgi/viewcontent.cgi?article=1653&context=ijes" target="_blank" rel="noopener">Studie 3</a>, <a href="https://core.ac.uk/works/127013177" target="_blank" rel="noopener">Studie 4</a>). Ab etwa 11 Sätzen je Muskel in einem Training war kein klarer Zusatznutzen mehr messbar (<a href="https://sportrxiv.org/index.php/server/preprint/view/537" target="_blank" rel="noopener">Auswertung</a>), dort beginnt Dunkelrot.</p>
 <p class="soft" style="margin-top:10px"><b>Aus deinem Schlaf:</b> Nach höchstens 6 Stunden Schlaf waren Menschen in Studien im Schnitt etwa 8 Prozent weniger leistungsfähig, bei der Kraft etwa 3 Prozent (<a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9584849/" target="_blank" rel="noopener">Auswertung</a>). Darum rät die App dann vom Steigern ab. Ruhepuls, HRV und Erholungswert zählen mit, wenn sie eingetragen sind. Geschätzt ist, dass deine Muskeln dann 10 Prozent länger brauchen, wenn du deutlich weniger erholt bist 25 Prozent.</p>
 <p class="soft" style="margin-top:10px"><b>Geschätzt bleibt:</b> das genaue Tempo der Erholung, die übrigen Farbgrenzen, wie stark Reserve, Gewohnheit und Cardio zählen. Dunkelrot heißt sehr viel auf einmal, nicht verletzt. Stress und Muskelkater fließen nicht ein. Bei Schmerzen geht dein Körpergefühl vor.</p></details>`;
}
/* Übungen der letzten 7 Tage für einen Muskel: primär wie bei der Belastung der erste Muskel, alle anderen sekundär */
function muskelWoche(m){
 const ab=key(add(T,-6)),out={},rein=(name,li,d,n,text)=>{if(!n||!li.length)return;const p=li[0]===m;if(!p&&!li.includes(m)&&!(NAH[li[0]]||[]).includes(m))return;const x=out[name]??={name,p:false,t:[]};x.p||=p;x.t.push({d,n,text})};
 if(H.demo){if(H.demo.fort?.[MUS[m][2]])[[UE.KAT.find(k=>k.p===m),1,4],[UE.KAT.find(k=>k.p!==m&&k.s.includes(m)),3,3]].forEach(([k,o,n])=>k&&rein(k.n,[k.p,...k.s],key(add(T,-o)),n))}
 else for(const s of Object.values(real.train)){if(!(s.d>=ab&&s.d<=key(T)))continue;
  if(!s.ex?.length)rein(s.name,muskelnVon({n:s.name}),s.d,1,'Training ohne einzelne Übungen');
  for(const e of s.ex||[]){const ok=e.sets.filter(q=>e.c?q.ok:zaehlt(q)&&satzDa(q));rein(nameVon(e),muskelnVon(e),s.d,ok.length,e.c||eintragVon(e.n)?.gr==='Cardio'?ok.map(q=>satzText(e,q)).join(', '):'')}}
 const l=Object.values(out);for(const x of l)x.t.sort((a,b)=>a.d<b.d?1:-1);return l.sort((a,b)=>b.p-a.p||(a.t[0].d<b.t[0].d?1:-1));
}
function muskelSheet(s){
 const o=belastung(),x=o[s.m],l=muskelWoche(s.m),b=MUS[s.m][2],satz=n=>`${n} ${n===1?'Satz':'Sätze'}`;
 return `<div class="blatt"><div class="top"><h1>${MUS[s.m][0]}</h1><button class="home" data-close>Schließen</button></div>
 <div class="mstand"><i class="mpkt" style="background:${lastFarbe(x)||'transparent'}"></i><span><b>${lastStufe(x)[1]}</b>${x>=1?', '+frisch(x):''}</span></div><div class="bar mlast"><i style="width:${Math.round(lim(x/13)*100)}%;background:${lastFarbe(x)||'transparent'}"></i></div>
 <div><h2>Letzte 7 Tage</h2>${l.length?`<ul class="rows">${l.map(u=>`<li><div class="g"><b>${esc(u.name)}</b><small>${u.t.map(t=>`${esc(t.text||satz(t.n))} ${when(t.d)}`).join(', ')}</small></div><span class="mrolle">${u.p?'Primär':'Sekundär'}</span></li>`).join('')}</ul>`:`<p class="soft">${H.demo?'Schalte oben im Beispiel einen Bereich ein, dann stehen hier Übungen.':'Den hast du in den letzten 7 Tagen nicht trainiert.'}</p>`}</div>
 <div class="chips mwahl" role="group" aria-label="${BEREICH[b]}">${Object.keys(MUS).filter(m=>MUS[m][2]===b).map(m=>`<button id="mw-${m}" data-mus="${m}" aria-pressed="${m===s.m}">${MUS[m][0]}</button>`).join('')}</div></div>`;
}
/* Knapp daneben getippt: der nächste Muskel zählt */
function nahMuskel(e){let n=null,w=22;for(const p of $('fig').querySelectorAll('[data-mus]')){const r=p.getBoundingClientRect(),a=Math.hypot(Math.max(r.left-e.clientX,0,e.clientX-r.right),Math.max(r.top-e.clientY,0,e.clientY-r.bottom));if(a<w){w=a;n=p.dataset.mus}}return n}
$('fig').addEventListener('click',e=>{if(e.target.closest('[data-part]'))return;const m=e.target.closest('[data-mus]')?.dataset.mus||nahMuskel(e);if(m&&!main.inert)openSheet({kind:'muskel',m})});
$('last').addEventListener('click',e=>{const m=e.target.closest('[data-mus]')?.dataset.mus;if(m)openSheet({kind:'muskel',m})});
$('fortgo').addEventListener('click',()=>openSheet({kind:'fort'}));
$('seiten').addEventListener('click',e=>{const b=e.target.closest('[data-seite]');if(!b)return;seite=b.dataset.seite==='1';health();$(b.id)?.focus({preventScroll:true})});
$('sheet').addEventListener('click',e=>{if(!['muskel','fort'].includes(H.sheet?.kind))return;if(e.target===$('sheet'))return close();const m=e.target.closest('[data-mus]')?.dataset.mus;if(m){H.sheet.m=m;neuSheet('mw-'+m)}});
/* ---------- Ende Training ---------- */
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.go)go(+d.go);
 else if('close' in d)close();
 else if(d.day)openCal(+d.day);
 else if(d.sel){sel=add(T,+d.sel);month()}
 else if(b.id==='opencal')openCal(0);
 else if(b.id==='mprev'||b.id==='mnext'){view=new Date(view.getFullYear(),view.getMonth()+(b.id==='mnext'?1:-1),1);month()}
 else if(b.id==='mnow'){sel=T;view=new Date(T.getFullYear(),T.getMonth(),1);month()}
 else if(b.id==='plus'||b.id==='tgo'){TV={v:''};train();open('train')}
 else if(d.del)essWeg(key(add(T,eat)),d.del);
});
document.addEventListener('change',e=>{if(e.target.id==='uebung'){S.ueb=e.target.value;draw()}});
document.addEventListener('submit',e=>e.preventDefault());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&main.inert&&!['neu','tour','werte'].includes(H.sheet?.kind))close();if(main.inert||e.target.matches('input'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1))}});
/* ---------- Eigenes Gym und Münzen ---------- */
/* Verdient: app/mz-JJJJ-MM {g:{Quelle:Münzen}}, jede Quelle zählt genau einmal, auch wenn der Eintrag später gelöscht und neu angelegt wird.
   Quellen: s Start, t_Tag_Nr Training, k_Tag Kalorienziel, p_Tag_Übung Bestleistung, c_Challenge, a_Abzeichen_Stufe.
   Ausgegeben: app/gym {x:{Stück:{k,x,y,r,p bezahlt,l im Lager}}, gr:{Seitenlänge:bezahlt}, st:{b_ oder w_ Name:bezahlt}, vk:{Stück:Verlust beim Verkauf}, bo, wa}. Der Stand ist immer Verdient minus Ausgegeben. */
const MZ={s:10,t:2,k:1,p:3,c:{w:10,m:100,j:1000},z:{w:2,m:20,j:150},a:[0,5,15,40,100]};
const MUE='<svg class="mue" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 0h4v1h2v1h1v2h1v4h-1v2h-1v1H8v1H4v-1H2v-1H1V8H0V4h1V2h1V1h2z" fill="#8a5a08"/><path d="M4 1h4v1h2v2h1v4h-1v2H8v1H4v-1H2V8H1V4h1V2h2z" fill="#f2b632"/><path d="M4 2h3v1H4v1H3v3H2V4h1V3h1z" fill="#fff1b8"/><path d="M5 4h2v4H5z" fill="#a86f10"/></svg>';
const mzText=n=>`${de(n)} ${Math.abs(n)===1?'Münze':'Münzen'}`,mzPreis=n=>`<span class="pr">${MUE}${de(n)}</span>`;
const mzListe=()=>Object.entries(real.app).filter(([k])=>k.startsWith('mz-')).flatMap(([m,v])=>Object.entries(v.g||{}).filter(([,n])=>isNum(n)).map(([q,n])=>({q,n,m:m.slice(3)})));
const gymRoh=()=>{const g=real.app.gym||{};return{...g,x:g.x||window.PIXELGYM?.START||{}}};
/* Bis 30.12.2026 verlor ein Stück der Anfangsausstattung beim allerersten Umbauen seine Sorte und war weg. Hier kommt es zurück, notfalls ins Lager */
const gymAlle=()=>{const P=window.PIXELGYM,heil=[],l=Object.entries(gymRoh().x).map(([id,v])=>{if(v&&!v.k&&P?.START[id]){heil.push(id);v={...P.START[id],...v}}return[id,v]}).filter(([,v])=>v&&P?.KAT[v.k]).map(([id,v])=>({id,k:v.k,x:+v.x||0,y:+v.y||0,r:v.r?1:0,p:+v.p||0,l:!!v.l}));
 for(const i of l)if(heil.includes(i.id)&&!i.l&&!P.passt(i,l.filter(j=>!j.l),gymGross()))i.l=true;return l};
const gymGross=()=>10+Object.values(real.app.gym?.gr||{}).filter(isNum).length;
const summeW=o=>Object.values(o||{}).reduce((a,v)=>a+(isNum(v)?v:0),0);
const ausgaben=()=>{const g=gymRoh();return gymAlle().reduce((a,i)=>a+i.p,0)+summeW(g.gr)+summeW(g.st)+summeW(g.vk)};
const muenzen=()=>mzListe().reduce((a,x)=>a+x.n,0)-ausgaben();
/* Bestleistungen eines Zeitraums: Tag -> Übungen. Verglichen wird mit allen Tagen davor, beim ersten Mal gibt es noch keinen Vergleich */
/* Woran sich eine Bestleistung misst: [Schlüssel, Wert] eines geschafften Satzes */
function rekWert(e,q,g){
 if(e.c){const m=meter(q),x=sekunden(q);return!q.ok||m<200||x<10?null:[e.c+m,m/x]}
 if(!zaehlt(q))return null;const t=typVon(e),wh=Math.min(1000,num(q.wh)),kg=bewegt(e,q,g),n=uebKey(nameVon(e));
 return t==='zeit'||t==='kgz'?[n+' z',sekunden(q)]:!wh?null:kg&&!nurAnzahl(nameVon(e))?[n+' k',kg*(1+wh/30)]:[n+' w',wh];
}
let bestA=[],bestW={},bestF={};
/* Neue Bestleistung im laufenden Training? Braucht einen früheren Wert und meldet jede Steigerung nur einmal */
function neuRekord(e,q){
 const n=[real.train,real.days,G.ueb];if(!bestA.length||n.some((x,i)=>x!==bestA[i])){bestA=n;bestW={};for(const s of Object.values(real.train))for(const x of s.ex||[])for(const z of x.sets||[]){const w=rekWert(x,z,gewAm(s.d));if(w)bestW[w[0]]=Math.max(bestW[w[0]]||0,w[1])}}
 const g=gewAm(heuteK()),w=rekWert(e,q,g);if(!w||!bestW[w[0]])return false;if(bestF.t!==S.ses.t)bestF={t:S.ses.t};let b=Math.max(bestW[w[0]],bestF[w[0]]||0);
 for(const x of S.ses.ex)for(const z of x.sets)if(z!==q){const y=rekWert(x,z,g);if(y&&y[0]===w[0])b=Math.max(b,y[1])}
 if(w[1]<=b*1.002)return false;bestF[w[0]]=w[1];return true;
}
function jubel(t,x){
 $('jubel')?.remove();const o=document.createElement('div');o.id='jubel';o.setAttribute('role','status');
 o.innerHTML=`<div class="konf" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="left:${(i*37+5)%98}%;background:${['#ffc933','#d3202f','#1c45bf','#1b7f45','#ffc933'][i%5]};animation-delay:${(i*13%10)/14}s"></i>`).join('')}</div><div class="jk"><img src="icon.svg" alt=""><div><b>${esc(t)}</b><span>${esc(x)}</span></div></div>`;
 document.querySelector('.app').append(o);clearTimeout(jubel.t);jubel.t=setTimeout(()=>{o.classList.add('weg');setTimeout(()=>o.remove(),300)},3200);
}
function rekorde(ab){
 const best={},o={},tage={};for(const s of Object.values(real.train))if(s.d<=heuteK())(tage[s.d]??=[]).push(s);
 for(const d of Object.keys(tage).sort()){const h={},g=gewAm(d);
  for(const s of tage[d])for(const e of s.ex||[])for(const q of e.sets||[]){const w=rekWert(e,q,g);if(!w)continue;const [k,v]=w;
   if(v>0)h[k]=Math.max(h[k]||0,v)}
  for(const [k,v] of Object.entries(h)){if(best[k]&&v>best[k]*1.002&&d>=ab)(o[d]??=[]).push(k);best[k]=Math.max(best[k]||0,v)}}
 return o;
}
/* Training und Essen zählen bis 14 Tage zurück */
function neueMuenzen(){
 const hat=new Set(mzListe().map(x=>x.q)),o={},gib=(q,n,m=heuteK())=>{if(!hat.has(q))(o[m.slice(0,7)]??={})[q]=n},ab=key(add(T,-14));
 gib('s',MZ.s);
 for(let i=0;i<=14;i++){const k=key(add(T,-i)),n=sessions(k).filter(s=>!s.ex?.length||s.ex.some(e=>e.sets.some(q=>q.ok))).length;for(let j=1;j<=Math.min(2,n);j++)gib(`t_${k}_${j}`,MZ.t,k);
  if(i&&meals(k).length){const z=kc(tagesZiel(k)),e=kc(sum(k));if(e>=z*.9&&e<=z*1.05)gib('k_'+k,MZ.k,k)}}
 for(const [d,l] of Object.entries(rekorde(ab))){let n=[...hat].filter(q=>q.startsWith(`p_${d}_`)).length;for(const x of new Set(l.map(k=>k.replace(/[^a-z0-9äöüß]+/g,'-').slice(0,50)))){if(n>=3)break;const q=`p_${d}_${x}`;if(!hat.has(q)){gib(q,MZ.p,d);n++}}}
 const p=preise();for(const [id,x] of Object.entries(p.l)){if(!x||!MZ.c[x.s])continue;if(x.g)gib('c_'+id,MZ.c[x.s]);else if(x.v)gib('c_'+id,MZ.z[x.s])}
 for(const a of AB)for(let s=1;s<=abHab(a);s++)gib(`a_${a.id}_${s}`,MZ.a[s]);
 return o;
}
const mzArt=q=>{const [a,b,c]=q.split('_');return a==='s'?'Startgeschenk':a==='t'?'Training':a==='k'?'Kalorienziel erreicht':a==='p'?'Bestleistung':a==='c'?(real.app.preise?.l?.[q.slice(2)]?.t||'Challenge'):a==='a'?`${AB.find(x=>x.id===b)?.n||'Abzeichen'}, ${RANG[+c]||''}`:'Münzen'};
let mzAlt=[],mzBusy=false;
async function pruefMuenzen(){
 if(H.state!=='ok'||mzBusy||!real.prof.sex)return;
 const neu=[real.train,real.food,real.days,real.prof,real.app.preise,G.ueb,heuteK()];if(mzAlt.length&&neu.every((x,i)=>x===mzAlt[i]))return;
 const o=neueMuenzen();mzAlt=neu;if(!Object.keys(o).length)return;mzBusy=true;let ok=true;
 for(const [m,g] of Object.entries(o))ok=await put('app','mz-'+m,{g})&&ok;
 if(ok){const l=Object.values(o).flatMap(g=>Object.entries(g)),n=l.reduce((a,x)=>a+x[1],0),w=[...new Set(l.map(([q])=>({s:'Startgeschenk',t:'Training',k:'Kalorienziel',p:'Bestleistung',c:'Challenge',a:'Abzeichen'})[q[0]]))];GB?.jubel();setTimeout(()=>toast(`+${mzText(n)}: ${w.join(', ')}`),$('toast').hidden?300:2500)}else mzAlt=[];
 setTimeout(()=>{mzBusy=false;if(!ok)return;draw()},ok?300:60000);
}
/* Bühne: eine Figur, gezeigt auf dem Startbildschirm und im großen Gym */
const PG=window.PIXELGYM;
const GB=PG?.buehne(),Y={pan:'',kat:'kraft',wahl:null,neu:false,bau:false,besuch:'',sicher:'',z:1,px:0,py:0};
const farbZahl=v=>{if(/^#[0-9a-f]{6}$/i.test(v))return parseInt(v.slice(1),16);const e=$('gymfarbe');e.style.color='';e.style.color=v;const c=getComputedStyle(e).color,n=(c.match(/[\d.]+/g)||[211,32,47]).map(Number),f=c.startsWith('color')?255:1;return Math.round(n[0]*f)<<16|Math.round(n[1]*f)<<8|Math.round(n[2]*f)};
const lookPix=(look,w,M,F)=>{const l={...LOOK0,...(w?{hair:1}:{}),...look},f=(k,app)=>{const a=LOOK[k][1],v=a[l[k]]||a[0];return farbZahl(v==='app'?`var(${app})`:v)};
 return{skin:f('skin'),hair:f('color'),shirt:f('shirt','--red'),pants:f('pants','--blue'),shoe:f('shoe'),band:f('band'),top:l.top,hose:l.hose,hs:l.hair,kopf:l.kopf,beard:l.beard===1||l.beard===4?1:0,sieg:l.sieg||0,fem:w,M:lim(M||0),F:lim(F||0)}};
const gymOffen=()=>!$('gym').hidden;
const gymLook=()=>{const K=koerper();return lookPix(real.prof.look,real.prof.sex==='w',K.M,K.F)};
/* Freunde im Gym. Nach außen gehen Größe, Gegenstände mit Platz, Boden und Wand, keine Münzen und kein Lager. Muskeln nur, wenn auch die Bestwerte geteilt sind */
function gymOeff(){const g=gymRoh();return{n:gymGross(),i:gymAlle().filter(i=>!i.l).slice(0,400).map(i=>`${i.k},${i.x},${i.y},${i.r}`),bo:g.bo||'gummi',wa:g.wa||'beige',...(real.prof.werte===true?{m:Math.round(lim(koerper().M||0)*10)/10}:{})}}
function gymOk(v){if(!v||typeof v!=='object'||!Array.isArray(v.i)||!PG)return;const n=Number.isInteger(v.n)?Math.max(10,Math.min(20,v.n)):10,items=[];
 for(const [j,t] of v.i.slice(0,400).entries()){const m=/^(\w{1,20}),(\d{1,2}),(\d{1,2}),([01])$/.exec(t);if(!m||!Object.hasOwn(PG.KAT,m[1]))continue;const it={id:'f'+j,k:m[1],x:+m[2],y:+m[3],r:+m[4]};if(PG.passt(it,items,n))items.push(it)}
 return{n,items,bo:Object.hasOwn(PG.BODEN,v.bo)?v.bo:'gummi',wa:Object.hasOwn(PG.TAPETE,v.wa)?v.wa:'beige',m:isNum(v.m)?lim(v.m):0}}
const gymProbe=i=>gymOk([{n:14,i:['bar,9,0,0','fenster,1,0,0','spiegel5,4,0,1','rack,1,6,0','bank,6,5,0','latzug,0,0,0','kabel,5,8,0','laufband,12,7,0','hund,0,0,0','palme,0,12,0','neon,5,0,0','box,12,11,0'],bo:'holz',wa:'ziegel',m:.8},{n:12,i:['bar,7,0,0','fenster,1,0,0','spiegel,4,0,1','bank,3,5,0','matte,1,9,0','matte,3,9,0','ball,6,10,0','rad,9,5,0','pflanze,0,0,0','poster2,5,0,0'],bo:'rasen',wa:'blau',m:.3},{n:11,i:['bar,6,0,0','fenster,1,0,0','spiegel,3,0,1','bank,3,5,0','heben,7,6,0','kh,1,1,0'],bo:'schwarz',wa:'streifen',m:.6}][i]);
/* Zusammen trainiert: beide haben heute ein Training eingetragen oder gerade eins laufen */
const trainiertHeute=()=>sessions(heuteK()).length>0||!!S.ses?.t&&key(new Date(S.ses.t))===heuteK();
const zusammen=p=>trainiertHeute()&&(p.da===heuteK()||p.tr.includes(heuteK()));
const gymGast=p=>({id:p.id,n:p.n,look:lookPix(lookOk(p.look),!!p.fem,p.gym?.m,.15)});
const gymFreunde=()=>andere().sort((a,b)=>zusammen(b)-zusammen(a)||!!b.gym-!!a.gym||a.n.localeCompare(b.n,'de'));
const beiWem=()=>Y.besuch?andere().find(p=>p.id===Y.besuch&&p.gym):null;
function gymSetze(){if(!GB)return;const g=gymRoh(),p=gymOffen()&&beiWem();if(Y.besuch&&!p)Y.besuch='';if(p)GB.setze({n:p.gym.n,items:p.gym.items,boden:p.gym.bo,wand:p.gym.wa,look:gymLook(),gaeste:[gymGast(p)]});else GB.setze({n:gymGross(),items:gymAlle().filter(i=>!i.l),boden:g.bo,wand:g.wa,wahl:Y.wahl&&{...Y.wahl},look:gymLook(),gaeste:gymFreunde().filter(zusammen).slice(0,5).map(gymGast)});$('gymt').textContent=p?`Bei ${p.n}`:'Dein Gym';$('gymm').hidden=!!p;GB.ruhe(calm.matches)}
function gymMal(){
 const da=!!GB;$('gymgo').hidden=!da;if(!da)return;const ok=H.state==='ok'||H.state==='off';
 for(const e of document.querySelectorAll('[data-mz]'))e.innerHTML=MUE+(ok?de(muenzen()):'…');
 gymSetze();if(gymOffen())gymPanel();gymBild();
}
function gymBild(){if(!GB)return;const o=gymOffen();GB.zeichne([(o?$('gymc'):$('gymv')).getContext('2d')]);if(o)gymLage()}
let gymZeit=0;const gymLauf=t=>{requestAnimationFrame(gymLauf);if(document.hidden||!GB||!(gymOffen()||page===2&&!main.inert))return;if(t-gymZeit<(calm.matches?900:90))return;const dt=Math.min(.2,(t-gymZeit)/1000);gymZeit=t;GB.tick(dt);gymBild()};
/* Lage im großen Gym: ganz zu sehen, vergrößert verschiebbar */
function gymLage(){const b=$('gymb'),c=$('gymc'),w=b.clientWidth,h=b.clientHeight,s=Math.min(w/c.width,h/c.height)*Y.z,W=c.width*s,K=c.height*s,g=(p,a,x)=>x<=a?(a-x)/2:Math.min(0,Math.max(a-x,(a-x)/2+p)),x=g(Y.px,w,W),y=g(Y.py,h,K);if(W>w)Y.px=x-(w-W)/2;else Y.px=0;if(K>h)Y.py=y-(h-K)/2;else Y.py=0;Y.s=s;Y.x=x;Y.y=y;c.style.width=W+'px';c.style.height=K+'px';c.style.transform=`translate(${x}px,${y}px)`;
 const k=GB.koepfe(),N=$('gymn');while(N.children.length>k.length)N.lastChild.remove();k.forEach((o,i)=>{const e=N.children[i]||N.appendChild(document.createElement('span'));if(e.textContent!==o.n)e.textContent=o.n;e.style.transform=`translate(${x+o.x*s}px,${y+o.y*s-2}px) translate(-50%,-100%)`})}
const gymPunkt=e=>{const r=$('gymb').getBoundingClientRect();return GB.treffer((e.clientX-r.left-Y.x)/Y.s,(e.clientY-r.top-Y.y)/Y.s)};
const GRUPPEN=[['kraft','Hanteln und Körper'],['geraet','Maschinen'],['cardio','Ausdauer'],['deko','Einrichtung'],['wand','Wände'],['stil','Boden und Farbe'],['gross','Vergrößern']];
const feldText=k=>k.wand?`${k.w} breit, an die Wand`:k.tier?'läuft frei herum':`${k.w} × ${k.d} Felder`;
const farbMuster=(f,w)=>{const p=[];for(let y=0;y<14;y++)for(let x=0;x<22;x++){const c=typeof f==='function'?w?f(x/7,2.1-y/7):f(x/7,y/7):f;p.push(`<path fill="#${c.toString(16).padStart(6,'0')}" d="M${x} ${y}h1.05v1.05h-1.05z"/>`)}return `<svg viewBox="0 0 22 14" class="muster" aria-hidden="true">${p.join('')}</svg>`};
function shopHtml(){
 const geld=muenzen(),g=gymRoh(),n=gymGross(),da={};for(const i of gymAlle())da[i.k]=(da[i.k]||0)+1;let h;
 if(Y.kat==='gross'){const p=PG.GROSS[n+1];h=p?`<div class="gross"><h2>${n+1} × ${n+1} Felder</h2><p class="soft">Jetzt hast du ${n} × ${n}. Deine Sachen bleiben stehen, vorne kommt Platz dazu.</p><button class="cta" id="gmehr" ${geld<p?'disabled':''}>${geld<p?`Dir fehlen ${mzText(p-geld)}`:`Vergrößern für ${mzText(p)}`}</button><p class="soft">Danach: ${[2,3,4].filter(i=>PG.GROSS[n+i]).map(i=>`${n+i} × ${n+i} für ${PG.GROSS[n+i]}`).join(', ')||'Mehr geht nicht'}.</p></div>`:`<p>Dein Gym hat die volle Größe von ${n} × ${n} Feldern.</p>`}
 else if(Y.kat==='stil')h=[['b','Boden',PG.BODEN,g.bo||'gummi'],['w','Wandfarbe',PG.TAPETE,g.wa||'beige']].map(([a,t,l,ist])=>`<h3>${t}</h3><div class="ware">${Object.entries(l).map(([k,[name,p,f]])=>{const hab=!p||isNum(g.st?.[a+'_'+k]);return `<button id="gs-${a}${k}" data-stil="${a},${k}" aria-pressed="${ist===k}" ${!hab&&geld<p?'class="teuer"':''}>${farbMuster(f,a==='w')}<b>${name}</b>${hab?`<small>${ist===k?'Ist drin':'Gehört dir'}</small>`:mzPreis(p)}</button>`}).join('')}</div>`).join('');
 else h=`<div class="ware">${PG.LISTE.filter(k=>k.g===Y.kat).sort((a,b)=>a.p-b.p).map(k=>{const b=PG.bild(k.k);return `<button id="gk-${k.k}" data-ware="${k.k}" ${geld<k.p?'class="teuer"':''}><img src="${b.src}" alt="" style="width:${Math.min(96,b.w*1.5)}px"><b>${k.n}</b><small>${feldText(k)}${da[k.k]?`, hast du${da[k.k]>1?` ${da[k.k]}×`:''}`:''}</small>${mzPreis(k.p)}</button>`}).join('')}</div>`;
 return `<div class="top"><h2>Shop</h2><button class="home" data-gp="">Schließen</button></div><div class="chips line" id="gkat">${GRUPPEN.map(([k,t])=>`<button id="gg-${k}" data-gkat="${k}" aria-pressed="${Y.kat===k}">${t}</button>`).join('')}</div><div class="gscroll" id="gscroll">${h}</div>`;
}
function geldHtml(){
 const l=mzListe().map(x=>({...x,d:/^[tkp]_/.test(x.q)?x.q.slice(2,12):x.q[0]==='c'?real.app.preise?.l?.[x.q.slice(2)]?.d||x.m+'-32':x.m+'-00'})).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
 const z=(t,n,x)=>`<li><div class="g"><b>${t}</b>${x?`<small>${x}</small>`:''}</div><span class="pr">${MUE}${n}</span></li>`;
 return `<div class="top"><h2>${mzText(muenzen())}</h2><button class="home" data-gp="">Schließen</button></div><div class="gscroll"><h3>So verdienst du Münzen</h3><ul class="rows">${z('Training',MZ.t,'Höchstens zwei am Tag')}${z('Kalorienziel erreicht',MZ.k,'90 bis 105 % vom Tagesziel, gutgeschrieben am nächsten Tag')}${z('Bestleistung',MZ.p,'Neuer Rekord bei einer Übung, höchstens drei am Tag')}${z('Challenge gewonnen',`${MZ.c.w} / ${MZ.c.m} / ${de(MZ.c.j)}`,'Woche, Monat, Jahr')}${z('Challenge ganz geschafft, ohne Sieg',`${MZ.z.w} / ${MZ.z.m} / ${MZ.z.j}`,'Zählt auch, wenn du allein antrittst')}${z('Abzeichen',MZ.a.slice(1).join(' / '),'Bronze, Silber, Gold, Legende')}</ul><p class="soft">Training und Essen kannst du bis zu 14 Tage nachtragen.</p>${l.length?`<h3>Zuletzt verdient</h3><ul class="rows">${l.slice(0,15).map(x=>`<li><div class="g"><b>${esc(mzArt(x.q))}</b>${/^[tkp]_/.test(x.q)?`<small>${esc(when(x.d))}</small>`:''}</div><span class="pr">${MUE}+${de(x.n)}</span></li>`).join('')}</ul>`:''}</div>`;
}
function besuchHtml(){
 const l=gymFreunde();return `<div class="top"><h2>Freunde besuchen</h2><button class="home" data-gp="">Schließen</button></div><div class="gscroll">${l.length?`<ul class="rows">${l.map(p=>`<li>${kopf(p)}<div class="g"><b>${esc(p.n)}</b><small>${zusammen(p)?'Ihr trainiert heute zusammen':p.gym?`${p.gym.n} × ${p.gym.n} Felder, ${p.gym.items.length===1?"1 Sache":p.gym.items.length+" Sachen"}`:'Hat noch kein Gym gezeigt'}</small></div>${p.gym?`<button class="ghost edit" id="be-${esc(p.id)}" data-besuch="${esc(p.id)}" ${Y.besuch===p.id?'disabled':''}>${Y.besuch===p.id?'Hier':'Besuchen'}</button>`:''}</li>`).join('')}</ul>`:'<p>Du hast hier noch keine Freunde. Sobald ihr in der App befreundet seid, kannst du ihr Gym besuchen.</p>'}<p class="soft">${G.demo||real.prof.teilen?'Trainiert ihr am selben Tag, steht die Figur deines Freundes auch in deinem Gym und deine in seinem.':'Damit Freunde auch dich besuchen können, erlaub in den Einstellungen, dass sie dein Training sehen.'}</p></div>`}
function besuche(id){if(!GB)return;if(!gymOffen()){close();$('gymgo').click()}Object.assign(Y,{besuch:id,pan:'',wahl:null,neu:false,sicher:'',z:1,px:0,py:0});$('gymz').textContent='+';gymNeu();GB.jubel()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-besuch]');if(b&&!b.disabled)besuche(b.dataset.besuch)});
function gymPanel(){
 const u=$('gymu'),f=document.activeElement?.id,sc=$('gscroll')?.scrollTop||0,ks=$('gkat')?.scrollLeft||0,alt=u.dataset.p;let h,art=Y.wahl?'wahl':Y.pan;
 if(Y.pan==='freunde'&&!Y.wahl)h=besuchHtml();
 else if(Y.wahl){const it=Y.wahl,k=PG.KAT[it.k],alle=gymAlle().filter(i=>!i.l),gut=PG.passt(it,alle,gymGross()),fehlt=Y.neu?k.p-muenzen():0;
  h=`<div class="top"><div class="g"><h2>${k.n}</h2><small>${gut?feldText(k):'Hier ist kein Platz'}</small></div>${Y.neu?mzPreis(k.p):''}</div>${k.tier?'':`<p class="soft">Zieh es an seinen Platz oder tipp auf ein Feld.</p>`}<div class="gkn">${k.tier?'':`<button class="ghost" id="gdreh">${k.wand?'Andere Wand':'Drehen'}</button>`}<button class="cta" id="gok" ${!gut||fehlt>0?'disabled':''}>${Y.neu?fehlt>0?`Dir fehlen ${mzText(fehlt)}`:'Kaufen':'Hier hinstellen'}</button></div><div class="gkn">${Y.neu||Y.lager?'':`<button class="ghost" id="glager">Ins Lager</button>`}${!Y.neu&&it.p?`<button class="ghost" id="gweg">${Y.sicher===it.id?'Wirklich verkaufen?':`Verkaufen für ${Math.floor(it.p/2)}`}</button>`:''}<button class="ghost" id="gab">Abbrechen</button></div>`}
 else if(Y.besuch){const p=beiWem();h=`<p class="soft gtipp">${p&&zusammen(p)?`Du und ${esc(p.n)} trainiert heute zusammen.`:'Tipp auf ein Gerät und trainier mit.'}</p><div class="gkn"><button class="cta" id="gheim">Zurück in dein Gym</button><button class="ghost" data-gp="freunde" id="gfreu">Andere Freunde</button></div>`}
 else if(Y.pan==='shop')h=shopHtml();
 else if(Y.pan==='geld')h=geldHtml();
 else if(Y.pan==='bau'){const l=gymAlle().filter(i=>i.l||PG.KAT[i.k].tier);h=`<div class="top"><h2>Umbauen</h2><button class="home" data-gp="">Fertig</button></div><p class="soft">Tipp im Gym auf das, was du verschieben, drehen, einlagern oder verkaufen willst.</p>${l.length?`<h3>Im Lager und Tiere</h3><div class="chips gscroll">${l.map(i=>`<button id="gl-${esc(i.id)}" data-gl="${esc(i.id)}">${PG.KAT[i.k].n}</button>`).join('')}</div>`:''}`}
 else h=`${(l=>l.length?`<p class="soft gtipp">Heute trainiert ihr zusammen: ${esc(l.map(p=>p.n).join(', '))}</p>`:'<p class="soft gtipp">Tipp auf ein Gerät, dann trainiert deine Figur dort.</p>')(gymFreunde().filter(zusammen))}<div class="gkn"><button class="cta" data-gp="shop" id="gshop">Shop</button><button class="ghost" data-gp="bau" id="gbau">Umbauen</button><button class="ghost" data-gp="freunde" id="gfreu">Freunde</button></div>`;
 u.dataset.p=art;u.innerHTML=h;if(alt===art&&$('gscroll'))$('gscroll').scrollTop=sc;if($('gkat')){$('gkat').scrollLeft=ks;if(alt!==art)$('gkat').querySelector('[aria-pressed=true]')?.scrollIntoView({inline:'center',block:'nearest'})}if(f&&$(f)&&u.contains($(f)))$(f).focus({preventScroll:true});
}
const gymNeu=()=>{gymSetze();gymPanel();gymBild()};
/* Beim ersten Speichern kommt die Anfangsausstattung mit ins Konto */
let gymBusy=false;
async function gymPut(d){if(gymBusy)return false;gymBusy=true;const x=real.app.gym?.x?d.x:mix(PG.START,d.x||{});const ok=await put('app','gym',{...d,...(x?{x}:{})});if(ok&&H.db)real.app={...real.app,gym:mix(real.app.gym||{},{...d,...(x?{x}:{})})};gymBusy=false;return ok}
function gymRueck(d){const it=Y.wahl,k=PG.KAT[it.k],n=gymGross(),[w,h]=k.wand?[k.w,1]:PG.mass(it),z=(v,m)=>Math.max(0,Math.min(n-m,v));Object.assign(it,d);if(!k.wand){const [a,b]=PG.mass(it);it.x=z(it.x,a);it.y=z(it.y,b)}else{it.x=z(it.x,w);it.y=0}Y.sicher='';gymNeu()}
async function gymKlick(b,d){
 if('gp'in d){Y.pan=d.gp;Y.sicher='';gymPanel();gymBild();if(b.closest('#gymu'))($('gymu').querySelector('button:not(:disabled)'))?.focus({preventScroll:true})}
 else if(d.gkat){Y.kat=d.gkat;gymPanel();$('gscroll').scrollTop=0}
 else if(d.ware){const k=PG.KAT[d.ware],alle=gymAlle().filter(i=>!i.l);if(k.tier&&gymAlle().some(i=>i.k===d.ware))return toast('Den hast du schon');const p=k.tier?{id:'neu',k:d.ware,x:0,y:0,r:0}:PG.platz(d.ware,alle,gymGross());if(!p)return toast('Dafür ist kein Platz mehr. Vergrößere dein Gym oder räum etwas weg');Y.wahl={...p,p:k.p};Y.neu=true;Y.lager=false;gymNeu()}
 else if(d.gl){const i=gymAlle().find(x=>x.id===d.gl);if(!i)return;const p=PG.KAT[i.k].tier?i:PG.platz(i.k,gymAlle().filter(x=>!x.l),gymGross());if(!p)return toast('Dafür ist gerade kein Platz');Y.wahl={...i,x:p.x,y:p.y,r:p.r};Y.neu=false;Y.lager=i.l;gymNeu()}
 else if(b.id==='gheim'){Y.besuch='';Y.pan='';gymNeu()}
 else if(b.id==='gab'){Y.wahl=null;Y.sicher='';gymNeu()}
 else if(b.id==='gdreh')gymRueck({r:Y.wahl.r?0:1});
 else if(b.id==='gok'){const w=Y.wahl,neu=Y.neu,k=PG.KAT[w.k];if(!PG.passt(w,gymAlle().filter(i=>!i.l),gymGross())||neu&&muenzen()<k.p)return;b.disabled=true;
  if(await gymPut({x:{[neu?neuId():w.id]:neu?{k:w.k,x:w.x,y:w.y,r:w.r,p:k.p}:{x:w.x,y:w.y,r:w.r,l:false}}})){Y.wahl=null;gymNeu();if(neu){GB.jubel();toast(`${k.n} gehört jetzt dir`)}}else gymPanel()}
 else if(b.id==='glager'){if(await gymPut({x:{[Y.wahl.id]:{l:true}}})){Y.wahl=null;gymNeu();toast('Liegt jetzt im Lager unter „Umbauen“')}}
 else if(b.id==='gweg'){const w=Y.wahl;if(Y.sicher!==w.id){Y.sicher=w.id;return gymPanel()}if(await gymPut({x:{[w.id]:null},vk:{[w.id]:w.p-Math.floor(w.p/2)}})){Y.wahl=null;Y.sicher='';gymNeu();toast(`Verkauft, +${mzText(Math.floor(w.p/2))}`)}}
 else if(b.id==='gmehr'){const n=gymGross()+1,p=PG.GROSS[n];if(!p||muenzen()<p)return;b.disabled=true;if(await gymPut({gr:{[n]:p}})){gymNeu();GB.jubel();toast(`Dein Gym hat jetzt ${n} × ${n} Felder`)}else gymPanel()}
 else if(d.stil){const [a,k]=d.stil.split(','),g=gymRoh(),p=(a==='b'?PG.BODEN:PG.TAPETE)[k][1],hab=!p||isNum(g.st?.[a+'_'+k]);if(!hab){if(muenzen()<p)return toast(`Dir fehlen ${mzText(p-muenzen())}`);if(Y.sicher!==d.stil){Y.sicher=d.stil;return toast(`Tipp noch einmal, um für ${mzText(p)} zu kaufen`)}}Y.sicher='';if(await gymPut({...(hab?{}:{st:{[a+'_'+k]:p}}),[a==='b'?'bo':'wa']:k}))gymNeu()}
 else if(b.id==='gymz'){Y.z=Y.z>1?1:2;Y.px=Y.py=0;b.setAttribute('aria-pressed',Y.z>1);b.textContent=Y.z>1?'−':'+';gymBild()}
}
document.addEventListener('click',e=>{if(e.target.closest('[data-mehrheute]')){$('agenda').dataset.auf=1;draw()}});
$('gym').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!('close'in b.dataset))gymKlick(b,b.dataset)});
$('gymgo').addEventListener('click',()=>{if(!GB)return;Object.assign(Y,{pan:'',besuch:'',wahl:null,neu:false,sicher:'',z:1,px:0,py:0});$('gymz').textContent='+';$('gymz').setAttribute('aria-pressed','false');open('gym');gymNeu()});
/* Finger: antippen, ziehen, mit zwei Fingern vergrößern */
{const f=new Map;let weg=0,zieh=null,weit=0;const b=$('gymb');
 b.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;b.setPointerCapture(e.pointerId);f.set(e.pointerId,[e.clientX,e.clientY]);if(f.size===1){weg=0;const t=gymPunkt(e);zieh=Y.wahl&&!PG.KAT[Y.wahl.k].tier&&(t.it?.id===Y.wahl.id||!PG.KAT[Y.wahl.k].wand&&PG.felder(Y.wahl).some(([x,y])=>x===t.x&&y===t.y))?{dx:Y.wahl.x-(PG.KAT[Y.wahl.k].wand?t.w:t.x),dy:Y.wahl.y-t.y,x:t.x,y:t.y}:null}else{weg=99;zieh=null;const [p,q]=[...f.values()];weit=Math.hypot(p[0]-q[0],p[1]-q[1])/Y.z}});
 b.addEventListener('pointermove',e=>{const p=f.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(f.size===2){f.set(e.pointerId,[e.clientX,e.clientY]);const [a,c]=[...f.values()];Y.z=Math.max(1,Math.min(4,Math.hypot(a[0]-c[0],a[1]-c[1])/weit));Y.px+=dx/2;Y.py+=dy/2;$('gymz').textContent=Y.z>1?'−':'+';gymLage();return}
  weg+=Math.abs(dx)+Math.abs(dy);f.set(e.pointerId,[e.clientX,e.clientY]);if(weg<8)return;
  if(zieh){const t=gymPunkt(e),w=Y.wahl,wand=PG.KAT[w.k].wand;if(t.x===undefined)return;const d=wand?{r:t.wand,x:t.w+(t.wand===w.r?zieh.dx:0)}:{x:t.x+zieh.dx,y:t.y+zieh.dy};if(d.x!==w.x||!wand&&d.y!==w.y||wand&&d.r!==w.r)gymRueck(d)}else{Y.px+=dx;Y.py+=dy;gymLage()}});
 const los=e=>{if(!f.delete(e.pointerId)||f.size)return;if(e.type==='pointercancel'||weg>=8){zieh=null;return}const t=gymPunkt(e);if(t.x===undefined)return;
  if(Y.wahl){const k=PG.KAT[Y.wahl.k];if(k.tier)return;if(k.wand)gymRueck({r:t.wand,x:t.w-Math.floor(k.w/2)});else{const [w,h]=PG.mass(Y.wahl);gymRueck({x:t.x-Math.floor(w/2),y:t.y-Math.floor(h/2)})}return}
  if(Y.pan==='bau'){if(t.it){Y.wahl={...gymAlle().find(i=>i.id===t.it.id)};Y.neu=false;Y.lager=false;gymNeu()}return}
  if(t.it&&PG.KAT[t.it.k].u){if(!GB.geh(t.it))toast('Da kommt deine Figur gerade nicht hin')}else GB.gehZu(t.x,t.y)};
 b.addEventListener('pointerup',los);b.addEventListener('pointercancel',los);
 $('gymc').addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||!Y.wahl)return;e.preventDefault();gymRueck({x:Y.wahl.x+d[0],y:Y.wahl.y+d[1]})});
 new ResizeObserver(()=>{if(gymOffen()&&Y.s)gymLage()}).observe(b)}
requestAnimationFrame(gymLauf);
/* ---------- Ende Gym und Münzen ---------- */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({S,page,h:{view:H.view,range:H.range,off:H.off,sheet:H.sheet},frdemo:G.demo}));
/* Startbildschirm: mindestens 0,7 s, höchstens 3,5 s, Tippen überspringt; beim Neuladen einer neuen Version gar nicht. marke.css blendet ihn notfalls allein aus */
const splashWeg=()=>{const l=$('splash');if(!l||l.className)return;l.className='weg';setTimeout(()=>l.remove(),350)};
const splash=d=>{if(d?.S)return $('splash')?.remove();$('splash')?.addEventListener('click',splashWeg);const t0=performance.now(),i=setInterval(()=>{const t=performance.now()-t0;if(t>3500||t>700&&H.state!=='load'){clearInterval(i);splashWeg()}},100)};
const boot=d=>{splash(d);if(d?.S){S={...S,...d.S};page=d.page??2;if(d.h){const {sheet:o,demo:_,...x}=d.h;Object.assign(H,x);G.demo=!!d.frdemo;if(o)setTimeout(()=>openSheet({...o,focus:''}))}}draw();connect();mark();ro.observe(main)};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
