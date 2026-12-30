/* Übungen: Muskeln, Katalog und Zeichnungen. Alles selbst gezeichnet, keine Bilder von anderen Apps.
   window.UEBUNG = {MUS, GRUPPE, TYP, KAT, ALIAS, bild(eintrag, aussehen, frau, phase)} */
window.UEBUNG=(()=>{
/* Muskel: [Name, Gruppe in der Liste, Bereich der Figur] */
const MUS={ba:['Bauch','Bauch','bauch'],bs:['Seitlicher Bauch','Bauch','bauch'],hb:['Hüftbeuger','Hüftbeuger','beine'],bro:['Obere Brust','Brust','brust'],brm:['Mittlere Brust','Brust','brust'],bru:['Untere Brust','Brust','brust'],na:['Nacken','Nacken','ruecken'],sv:['Vordere Schulter','Schultern','schultern'],ss:['Seitliche Schulter','Schultern','schultern'],sh:['Hintere Schulter','Schultern','schultern'],tri:['Trizeps','Trizeps','arme'],bi:['Bizeps','Bizeps','arme'],ua:['Unterarme','Unterarme','arme'],lat:['Latissimus','Latissimus','ruecken'],or:['Oberer Rücken','Oberer Rücken','ruecken'],tra:['Trapez','Trapez','ruecken'],ur:['Unterer Rücken','Unterer Rücken','ruecken'],ge:['Gesäß','Gesäß','beine'],qu:['Vorderer Oberschenkel','Quadrizeps','beine'],be:['Hinterer Oberschenkel','Beinbizeps','beine'],ad:['Innerer Oberschenkel','Adduktoren','beine'],gm:['Seitliche Hüfte','Abduktoren','beine'],wa:['Waden','Waden','beine']};
const GRUPPE=['Brust','Oberer Rücken','Latissimus','Unterer Rücken','Trapez','Nacken','Schultern','Bizeps','Trizeps','Unterarme','Bauch','Quadrizeps','Beinbizeps','Gesäß','Waden','Abduktoren','Adduktoren','Hüftbeuger','Ganzkörper','Cardio'];
/* Erfassung: [Name, Felder]. ab = Gewicht, das Band oder Maschine abnimmt */
const TYP={kgw:['Gewicht und Wiederholungen',['kg','wh']],w:['Nur Wiederholungen',['wh']],zus:['Wiederholungen mit Zusatzgewicht',['kg','wh']],hilf:['Wiederholungen mit Band oder Hilfe',['ab','wh']],zeit:['Zeit',['min','s']],kgz:['Gewicht und Zeit',['kg','min','s']],dist:['Distanz',['km']],dz:['Distanz und Zeit',['km','min','s']],mz:['Meter und Zeit',['mt','min','s']],kgm:['Gewicht und Meter',['kg','mt']],et:['Etagen und Zeit',['et','min','s']],stf:['Stufen und Zeit',['sf','min','s']]};

/* ---- Haltungen. Seitenansicht (s) schaut nach rechts, f von vorn, r von hinten.
   p Hüfte, t Neigung des Oberkörpers in Grad, H/H2 Hände, F/F2 Füße, k Kopf, z Schultern hoch, e Ellenbogen. B ergänzt A. ---- */
const st={v:'s',p:[95,100],t:0,F:[95,180],F2:[89,180]},vf={v:'f',p:[100,100],t:0,F:[111,180]},vr={...vf,v:'r'},
 sitz={v:'s',p:[70,142],t:0,F:[108,180]},vs={v:'f',p:[100,128],t:0,F:[116,180]},rs={...vs,v:'r'},
 rl={v:'s',p:[112,170],t:-90,F:[150,178],F2:[155,178]},bl={v:'s',p:[118,122],t:-90,F:[150,180],F2:[146,180]},
 kn={v:'s',p:[62,138],t:0,F:[24,178]};
const BANK='pad:38,138,130,138',LEHNE='pad:52,80,54,148 pad:52,156,92,156',SITZF='pad:80,140,120,140',HOCKER='pad:46,156,92,156';
const T={
 /* Unterkörper */
 sqf:[st,{H:[107,56]},{p:[72,142],t:24,H:[106,98]}],gob:[st,{H:[108,70]},{p:[72,142],t:22,H:[108,108]}],sqb:[st,{H:[147,54]},{p:[70,142],t:32,H:[147,92]}],sqs:[st,{H:[97,99]},{p:[70,142],t:32,H:[98,148]}],sqbox:[st,{H:[82,50],e:-1},{p:[62,142],t:36,H:[84,98],e:-1},'box:34,152,46,34'],sqz:[st,{H:[110,76]},{p:[72,142],t:24,H:[108,116]}],sqo:[st,{H:[97,-2]},{p:[72,142],t:22,H:[94,43]}],
 hack:[{v:'s'},{p:[92,108],t:-26,F:[132,172],F2:[128,172],H:[88,72]},{p:[106,140],t:-26,F:[132,172],F2:[128,172],H:[102,104]},'lin:30,24,112,184 lin:112,182,152,182 pad:120,180,150,176'],pend:[{v:'s'},{p:[88,106],t:-8,F:[116,178],H:[102,72]},{p:[78,142],t:-2,F:[116,178],H:[98,106]},'lin:30,-6,30,186 lin:30,-6,96,-6 pad:102,184,136,184'],
 gurt:[st,{p:[92,102],t:8,H:[138,82]},{p:[72,142],t:22,H:[138,104]},'lin:140,76,140,186'],sissy:[{v:'s',F:[72,178],F2:[67,178]},{p:[72,99],t:0,H:[84,64]},{p:[86,132],t:-36,H:[74,104]}],sqsus:[st,{p:[84,102],t:-8,H:[122,68]},{p:[60,142],t:16,H:[120,98]}],jump:[st,{p:[72,142],t:36,H:[58,118]},{p:[96,82],t:0,F:[93,162],F2:[88,162],H:[90,80]}],wall:[{v:'s',F:[108,180],F2:[104,180]},{p:[70,141],t:0,H:[104,110]},{p:[70,142],t:0,H:[104,111]},'lin:54,10,54,186'],
 pist:[{...st,F2:[116,172]},{H:[147,54]},{p:[72,146],t:34,H:[150,104],F2:[150,150]}],pisth:[{...st,F2:[116,172]},{H:[134,82]},{p:[72,146],t:26,H:[134,98],F2:[150,150]},'lin:136,0,136,186'],
 bulg:[{v:'s',F:[114,180],F2:[46,140]},{p:[94,104],t:6,H:[100,103]},{p:[88,140],t:12,H:[99,140]},'pad:22,150,58,150'],bulgl:[{v:'s',F:[114,180],F2:[46,140]},{p:[94,104],t:6,H:[87,54],e:-1},{p:[88,140],t:12,H:[88,90],e:-1},'pad:22,150,58,150'],
 aus:[st,{H:[96,98]},{p:[92,138],F:[124,180],F2:[54,176],H:[93,137]}],ausk:[st,{H:[112,82]},{p:[92,138],F:[124,180],F2:[54,176],H:[108,118]}],ausl:[st,{H:[82,50],e:-1},{p:[92,138],t:4,F:[124,180],F2:[54,176],H:[83,88],e:-1}],auso:[st,{H:[98,-2]},{p:[92,138],F:[124,180],F2:[54,176],H:[95,36]}],
 rueck:[{v:'s',F:[116,180],F2:[111,180]},{p:[116,100],H:[132,82]},{p:[86,138],t:4,F2:[48,176],H:[104,118]}],rueckk:[{v:'s',F:[116,180],F2:[111,180]},{p:[116,100],H:[117,98]},{p:[86,138],t:4,F2:[48,176],H:[91,137]}],rueckl:[{v:'s',F:[116,180],F2:[111,180]},{p:[116,100],H:[103,50],e:-1},{p:[86,138],t:4,F2:[48,176],H:[77,88],e:-1}],
 split:[{v:'s',F:[124,180],F2:[56,176]},{p:[91,110],H:[92,109]},{p:[91,139],H:[92,138]}],jlun:[{v:'s'},{p:[92,138],F:[124,180],F2:[54,176],H:[112,112],H2:[70,118]},{p:[94,90],F:[110,166],F2:[74,164],H:[70,70],H2:[118,64]}],sack:[st,{H:[108,58]},{p:[92,138],F:[124,180],F2:[54,176],H:[105,96]}],
 curt:[vf,{H:[122,98],F2:[89,180]},{p:[96,134],F:[84,180],F2:[132,172],H:[118,133]}],seitl:[vf,{H:[106,74],H2:[94,74],F2:[89,180]},{p:[122,138],F:[138,180],F2:[56,180],H:[128,112],H2:[116,112]}],latsq:[vf,{p:[100,112],F:[142,180],F2:[58,180],H:[106,86],H2:[94,86]},{p:[124,140],F:[142,180],F2:[58,180],H:[130,114],H2:[118,114]}],
 sumo:[{...vf,F:[138,180]},{p:[100,110],H:[106,86],H2:[94,86]},{p:[100,142],H:[106,118],H2:[94,118]}],sumol:[{...vf,F:[138,180]},{p:[100,110],H:[134,64],e:'u'},{p:[100,142],H:[134,96],e:'u'}],sumok:[{...vf,F:[138,180]},{p:[100,110],H:[104,109],H2:[96,109]},{p:[100,142],H:[104,140],H2:[96,140]}],sumokh:[{...vf,F:[142,180]},{p:[100,148],H:[110,150]},{p:[100,111],H:[110,112]}],
 bandw:[{...vf,p:[100,108],H:[106,82],H2:[94,82]},{F:[112,180],F2:[80,180],p:[98,108]},{F:[142,180],F2:[80,180],p:[110,112],H:[116,86],H2:[104,86]}],
 boxj:[st,{p:[52,140],t:42,F:[72,180],F2:[67,180],H:[44,130]},{p:[124,92],t:28,F:[142,136],F2:[137,136],H:[190,72]},'box:112,142,62,44'],boxs:[{v:'f'},{p:[60,116],F:[70,180],F2:[50,180],H:[84,106],H2:[36,106]},{p:[142,84],F:[152,144],F2:[132,144],H:[170,62],H2:[114,62]},'box:114,150,58,36'],frosch:[{...vf},{p:[100,148],F:[128,180],H:[104,146],H2:[96,146]},{p:[100,86],F:[110,166],H:[122,-8]}],
 step:[{v:'s'},{p:[94,102],F:[128,146],F2:[90,180],H:[96,101]},{p:[124,66],F:[128,146],F2:[122,146],H:[125,65]},'box:104,152,54,34'],
 kreuzkh:[st,{p:[70,132],t:52,H:[110,150]},{p:[95,100],t:0,H:[102,98]}],trap:[st,{p:[72,134],t:42,H:[96,146]},{p:[95,100],t:0,H:[96,99]}],rdl:[st,{p:[76,106],t:74,H:[122,142]},{p:[95,100],t:0,H:[102,98]}],gestrk:[st,{p:[80,104],t:82,H:[120,148]},{p:[95,100],t:0,H:[102,98]}],rdl1:[{...st,F2:[89,180]},{p:[88,102],t:80,F2:[14,92],H:[132,144]},{p:[95,100],t:0,F2:[89,180],H:[102,98]}],sumodl:[{...vf,F:[142,180]},{p:[100,148],H:[112,150]},{p:[100,111],H:[112,112]}],gmorn:[st,{H:[82,50],e:-1},{p:[78,104],t:68,H:[118,76],e:-1}],
 thrust:[{v:'s',F:[136,180],F2:[131,180]},{p:[92,158],t:-57,H:[96,146]},{p:[100,127],t:-90,H:[100,116]},'pad:24,138,58,138'],thrust1:[{v:'s',F:[136,180]},{p:[92,158],t:-57,H:[70,178],F2:[160,142]},{p:[100,127],t:-90,H:[70,176],F2:[176,112]},'pad:24,138,58,138'],
 bruecke:[rl,{H:[104,178]},{p:[106,144],t:-121,k:31,H:[104,178]}],brueckh:[rl,{H:[112,160]},{p:[106,144],t:-121,k:31,H:[104,134]}],brueckt:[rl,{p:[110,158],t:-105,k:15,H:[108,148]},{p:[106,144],t:-121,k:31,H:[104,134]}],bruecke1:[rl,{H:[104,178],F2:[180,132]},{p:[106,144],t:-121,k:31,H:[104,178],F2:[176,108]}],frog:[{...rl,F:[142,178],F2:[138,178]},{H:[112,160]},{p:[106,146],t:-119,k:29,H:[104,136]}],
 vier:[{v:'s',p:[78,138],t:78,F2:[38,178],H:[128,178]},{F:[38,178]},{F:[16,102]}],hydr:[{v:'s',p:[78,138],t:78,F2:[38,178],H:[128,178]},{F:[38,178]},{F:[36,124],t:76}],bird:[{v:'s',p:[82,138],t:78,F2:[42,178],H:[132,178]},{F:[42,178],H2:[132,178]},{F:[6,124],H2:[182,118]}],
 kickh:[{...st,F2:[95,180]},{p:[92,102],t:26,H:[150,86],F:[96,180]},{p:[92,102],t:34,H:[150,86],F:[30,138]},'lin:152,46,152,186'],kickm:[{v:'s',F2:[92,180]},{p:[86,108],t:62,H:[146,120],F:[96,180]},{p:[86,108],t:64,H:[146,120],F:[14,78]},'pad:100,118,138,108 lin:148,96,148,186'],revhyp:[{v:'s',p:[90,112],t:90,H:[148,142]},{F:[84,184],F2:[80,184]},{F:[12,104],F2:[12,108]},'pad:94,126,152,126 lin:146,126,146,186'],pullth:[{...vf,v:'s',F:[95,180],F2:[89,180]},{p:[74,110],t:62,H:[80,132]},{p:[95,100],t:0,H:[100,98]}],
 abdk:[{...vf,p:[98,101],F2:[88,180]},{F:[106,180],H:[112,96]},{F:[156,156],H:[114,96],t:-4}],addk:[{...vf,p:[98,101],F2:[88,180]},{F:[156,160],H:[112,96]},{F:[84,178],H:[112,96]}],abdm:[vs,{F:[108,180],H:[118,132]},{F:[148,172],H:[118,132]},'pad:76,146,124,146'],addm:[vs,{F:[148,172],H:[118,132]},{F:[108,180],H:[118,132]},'pad:76,146,124,146'],clam:[{v:'f',p:[100,160],t:80,H:[172,172],H2:[112,142]},{F:[32,172],F2:[30,166]},{F:[32,172],F2:[52,164]}],
 bstreck:[{v:'s',p:[70,142],t:-8,F2:[104,180],H:[80,142]},{F:[102,180]},{F:[148,136]},'pad:52,80,54,148 pad:52,156,98,156'],bstreck2:[{v:'s',p:[70,142],t:-8,H:[80,142]},{F:[102,180],F2:[98,180]},{F:[148,136],F2:[146,140]},'pad:52,80,54,148 pad:52,156,98,156'],bbs:[{v:'s',p:[70,142],t:-8,H:[80,142]},{F:[148,142],F2:[146,146]},{F:[94,180],F2:[90,180]},'pad:52,80,54,148 pad:52,156,98,156'],bbl:[{v:'s',p:[106,120],t:90,H:[172,146]},{F:[28,122],F2:[28,126]},{F:[78,76],F2:[74,78]},'pad:66,134,168,134'],bbst:[{...st,t:6,F2:[95,180],H:[132,82]},{F:[93,180]},{F:[58,136]},'lin:134,50,134,186 pad:112,122,114,142'],
 nordic:[{v:'s',F:[24,178],F2:[24,178]},{p:[62,138],t:0,H:[84,100]},{p:[90,150],t:54,H:[150,158]},'pad:12,164,32,164'],ghr:[{v:'s',F:[30,146],F2:[30,150]},{p:[98,122],t:92,H:'b'},{p:[80,98],t:4,H:'b'},'pad:78,140,108,140 lin:92,140,92,186 pad:22,160,38,160'],
 pressw:[{v:'s',p:[66,146],t:-14,H:[78,150]},{F:[112,138],F2:[112,142]},{F:[140,138],F2:[140,142]},'pad:44,82,54,152 pad:50,160,86,160'],presse1:[{v:'s',p:[70,152],t:-42,H:[84,160],F2:[106,178]},{F:[122,120]},{F:[140,112]},'pad:18,106,54,164'],
 wadep:[{v:'s',p:[70,152],t:-42,H:[84,160]},{F:[136,114],F2:[138,118]},{F:[142,108],F2:[144,112]},'pad:18,106,54,164'],wades:[{v:'s',p:[62,146],t:-8,H:[74,146]},{F:[134,144],F2:[134,148]},{F:[141,144],F2:[141,148]},'pad:44,82,48,152 pad:46,160,84,160'],wadesi:[{...sitz,F2:[104,180]},{H:[104,132]},{F:[108,170],F2:[104,170],H:[104,124]},HOCKER+' pad:102,184,124,184'],wadel:[st,{H:[82,50],e:-1},{p:[95,90],F:[95,170],F2:[89,170],H:[82,40],e:-1}],wadef:[st,{H:[112,56]},{p:[95,90],F:[95,170],F2:[89,170],H:[112,46]}],wade1:[{...st,F2:[70,152]},{H:[128,70]},{p:[95,90],F:[95,170],F2:[70,142],H:[128,60]},'lin:132,0,132,186'],wade1k:[{...st,F2:[70,152]},{H:[97,99]},{p:[95,90],F:[95,170],F2:[70,142],H:[97,89]}],wade1l:[{...st,F2:[70,152]},{H:[82,50],e:-1},{p:[95,90],F:[95,170],F2:[70,142],H:[82,40],e:-1}],wade1f:[{...st,F2:[70,152]},{H:[112,56]},{p:[95,90],F:[95,170],F2:[70,142],H:[112,46]}],
 /* Ganzkörper */
 slam:[st,{H:[100,-2]},{p:[72,132],t:46,H:[122,146]}],baer:[{v:'s',p:[80,128],t:82},{F:[52,176],F2:[30,170],H:[128,174],H2:[152,170]},{F:[30,170],F2:[52,176],H:[152,170],H2:[128,174]}],burp:[{v:'s'},{p:[99,146],t:69,F:[25,174],F2:[25,174],H:[151,178]},{p:[95,84],t:0,F:[93,164],F2:[88,164],H:[100,-18]}],burpw:[{v:'s'},{p:[88,146],t:69,F:[14,174],F2:[14,174],H:[140,178]},{p:[118,90],t:22,F:[84,160],F2:[78,158],H:[168,2]}],burps:[{v:'s'},{p:[99,146],t:69,F:[25,174],F2:[25,174],H:[151,178]},{p:[118,84],t:10,F:[126,148],F2:[118,146],H:[140,40]},'kreis:172,172,12'],
 umsetz:[st,{p:[72,130],t:52,H:[112,162]},{p:[88,112],t:8,H:[104,66]}],anzug:[st,{p:[72,130],t:52,H:[112,162]},{F:[95,174],F2:[89,174],p:[95,94],t:0,H:[106,62],z:5}],reiss:[st,{p:[70,134],t:56,H:[112,162]},{p:[95,100],t:0,H:[98,-2]}],hangum:[st,{p:[82,108],t:42,H:[112,122]},{p:[88,112],t:8,H:[104,66]}],hangre:[st,{p:[82,108],t:42,H:[112,122]},{p:[95,100],t:0,H:[98,-2]}],stoss:[{v:'s'},{p:[92,108],F:[95,180],F2:[89,180],H:[106,62]},{p:[92,122],F:[126,180],F2:[56,176],H:[94,20]}],unter:[st,{H:[104,40]},{p:[72,142],t:20,H:[92,42]}],jshrug:[st,{p:[82,108],t:36,H:[104,122]},{p:[96,88],t:0,F:[94,168],F2:[88,168],H:[101,84],z:6}],
 rkh:[{...vf,F:[122,180],H2:[70,104]},{p:[100,138],H:[104,150],H2:[64,120]},{p:[100,104],H:[118,2],H2:[64,82]}],kb1um:[st,{p:[76,112],t:52,H:[98,128]},{p:[95,100],t:0,H:[108,58]}],kbhoch:[st,{p:[76,112],t:52,H:[98,128]},{p:[95,100],t:0,H:[112,60]}],kbre:[st,{p:[76,112],t:52,H:[84,132]},{p:[95,100],t:0,H:[98,-2]}],swing:[st,{p:[74,112],t:60,H:[78,128]},{p:[95,100],t:0,H:[147,58]}],tgu:[{v:'s'},{p:[112,170],t:-90,F:[150,178],F2:[190,178],H:[62,118],H2:[84,178]},{p:[95,100],t:0,F:[95,180],F2:[89,180],H:[96,-2],H2:[90,99]}],
 hund:[{v:'s',F:[38,176],F2:[34,176]},{p:[92,146],t:72,H:[142,178]},{p:[88,104],t:128,H:[160,170]}],geh:[{v:'s',t:3},{p:[95,103],F:[120,176],F2:[70,174],H:[80,98],H2:[112,96]},{p:[95,103],F:[70,174],F2:[120,176],H:[112,96],H2:[80,98]}],trag:[{v:'s',t:0},{p:[95,103],F:[120,176],F2:[70,174],H:[97,102]},{p:[95,103],F:[70,174],F2:[120,176],H:[97,102]}],
 waage:[{v:'s'},{p:[112,38],t:-90,F:[190,36],F2:[190,40],H:[62,-8]},{p:[112,37],t:-90,F:[190,35],F2:[190,39],H:[62,-8]},'bar:62,-10'],waager:[{v:'s'},{p:[60,93],t:0,F:[60,172],F2:[56,172],H:[62,-8]},{p:[112,38],t:-90,F:[190,36],F2:[190,40],H:[62,-8]},'bar:62,-10'],handst:[{v:'s',p:[100,76],t:180},{F:[100,-4],F2:[96,-4],H:[102,180]},{F:[103,-4],F2:[99,-4],H:[102,180]}],
 knieho:[{v:'s'},{p:[95,100],F:[114,136],F2:[93,180],H:[74,84],H2:[120,62]},{p:[95,100],F:[93,180],F2:[114,136],H:[120,62],H2:[74,84]}],skip:[{v:'s'},{p:[95,94],F:[114,130],F2:[91,172],H:[74,78],H2:[120,56]},{p:[95,100],F:[93,180],F2:[89,180],H:[92,99],H2:[98,99]}],hampel:[vf,{H:[122,97]},{p:[100,99],F:[137,173],H:[126,-4]}],lsqp:[st,{p:[72,142],t:24,H:[114,92]},{p:[95,100],t:0,H:[128,16]}],kletter:[{v:'s',p:[99,146],t:69,H:[151,178]},{F:[25,174],F2:[112,166]},{F:[112,166],F2:[25,174]}],mup:[vr,{p:[100,150],F:[106,184],F2:[94,184],H:[126,54]},{p:[100,64],F:[106,142],F2:[94,142],H:[126,54]},'fbar:52'],
 schlz:[{v:'s'},{p:[72,132],t:-18,F:[100,180],F2:[72,180],H:[104,92]},{p:[66,128],t:-26,F:[100,180],F2:[72,180],H:[66,98]},'box:158,166,40,18'],schlp:[{v:'s',t:58,H:[140,112]},{p:[72,122],F:[86,176],F2:[14,168]},{p:[72,122],F:[14,168],F2:[86,176]},'lin:142,92,142,176 box:128,172,62,12'],sqrow:[st,{p:[70,142],t:18,H:[136,96]},{p:[88,102],t:-6,H:[96,78]}],thr:[st,{p:[72,142],t:24,H:[106,98]},{p:[95,100],t:0,H:[98,-2]}],wallb:[st,{p:[72,142],t:22,H:[108,102]},{p:[95,100],t:0,H:[116,2]},'box:172,-24,14,210'],warm:[vf,{H:[126,96]},{H:[124,-4]}],yoga:[{...vf,F:[100,180],F2:[70,134]},{H:[104,66],H2:[96,66]},{H:[104,-4],H2:[96,-4]}],
 /* Cardio */
 aero:[{v:'s'},{p:[92,102],F:[124,162],F2:[88,180],H:[74,84],H2:[118,70]},{p:[120,86],F:[124,162],F2:[118,162],H:[140,60],H2:[104,60]},'box:98,168,60,18'],seile:[{v:'s',p:[70,124],t:26,F:[92,180],F2:[60,180]},{H:[128,62],H2:[128,120]},{H:[128,120],H2:[128,62]}],box:[{v:'s',t:8},{p:[84,104],F:[104,180],F2:[62,178],H:[116,60],H2:[148,56]},{p:[88,104],F:[104,180],F2:[62,178],H:[150,56],H2:[112,60]},'lin:172,-28,172,8 pad:172,12,172,92'],
 cross2:[{v:'s',p:[92,96]},{F:[116,166],F2:[70,164],H:[118,58],H2:[142,66]},{F:[70,164],F2:[116,166],H:[142,66],H2:[118,58]},'kreis:162,150,26 lin:56,176,162,176 lin:148,30,150,150'],hseil:[vf,{H:[134,92]},{p:[100,90],F:[108,170],H:[134,82]}],liege:[{v:'s',p:[56,142],t:-18,H:[66,146]},{F:[122,146],F2:[112,122]},{F:[112,122],F2:[122,146]},'pad:32,88,42,150 pad:36,158,74,158 kreis:120,138,24 lin:36,184,146,184'],airb:[{v:'s',p:[68,98],t:10},{F:[96,168],F2:[92,136],H:[110,64],H2:[126,70]},{F:[92,136],F2:[96,168],H:[126,70],H2:[110,64]},'pad:54,110,82,110 lin:68,114,72,176 kreis:142,142,38 lin:118,62,112,160 lin:52,184,176,184'],spin:[{v:'s',p:[70,96],t:34,H:[138,84]},{F:[98,168],F2:[90,138]},{F:[90,138],F2:[98,168]},'pad:56,108,84,108 lin:70,112,80,180 lin:142,78,132,180 lin:142,78,152,70 kreis:128,154,24 lin:56,184,156,184'],
 skaten:[{v:'s',t:44},{p:[88,122],F:[106,172],F2:[30,164],H:[60,100],H2:[140,104]},{p:[88,122],F:[104,172],F2:[72,168],H:[130,120],H2:[74,110]}],skifahr:[{v:'s',F:[96,176],F2:[90,176]},{p:[74,132],t:44,H:[132,112]},{p:[78,122],t:38,H:[132,102]}],sprint:[{v:'s',t:22},{p:[92,102],F:[138,142],F2:[34,156],H:[78,82],H2:[140,68]},{p:[94,98],F:[34,156],F2:[138,142],H:[140,68],H2:[78,82]}],
 treppe:[{v:'s',t:10,H:[140,80]},{p:[92,96],F:[116,144],F2:[90,174]},{p:[92,96],F:[90,174],F2:[116,144]},'box:78,180,28,6 box:104,150,28,36 box:130,126,28,60 lin:144,76,150,130'],schwimm:[{v:'s',t:88,p:[92,110]},{F:[14,104],F2:[14,122],H:[192,104],H2:[128,150]},{F:[14,122],F2:[14,104],H:[128,150],H2:[192,104]},'lin:-10,128,46,124 lin:46,124,100,130 lin:100,130,160,124 lin:160,124,208,128'],
 band2:[{v:'s',t:10},{p:[92,92],F:[126,166],F2:[42,146],H:[68,76],H2:[124,64]},{p:[92,92],F:[42,146],F2:[126,166],H:[124,64],H2:[68,76]},'pad:34,178,140,178 lin:140,176,164,74 lin:150,74,170,66'],
 curl:[st,{H:[99,98]},{H:[117,62]}],curlhin:[st,{H:[82,95]},{H:[112,66]}],drag:[st,{H:[100,98]},{H:[107,66]}],curlvor:[vf,{H:[122,98]},{H:[124,58],e:'u'}],kreuz:[vf,{H:[122,98],H2:[78,98]},{H:[96,64],H2:[78,98],e:'u'}],ohcurl:[vf,{H:[166,40]},{H:[126,28],e:'u'}],konz:[{...sitz,t:35},{H:[112,152]},{H:[110,112]},'pad:40,156,88,156'],
 preach:[{...sitz,t:14},{H:[130,124],e:1},{H:[108,72]},HOCKER+' pad:96,106,128,134'],incurl:[{v:'s',p:[95,142],t:-38,F:[132,180]},{H:[64,152]},{H:[90,100]},'pad:42,94,82,146 pad:78,156,112,156'],spider:[{v:'s',p:[78,118],t:55,F:[48,180]},{H:[126,138]},{H:[146,102]},'pad:82,136,132,100'],suscurl:[{v:'s',p:[92,122],t:-32,F:[140,178]},{H:[112,58]},{H:[78,54],p:[96,118],t:-24}],
 wrist:[{...sitz,t:35},{H:[122,138]},{H:[122,126]},HOCKER],wristh:[st,{H:[84,98]},{H:[80,92]}],roller:[st,{H:[147,54]},{H:[147,54]}],
 bank:[bl,{H:[74,110]},{H:[66,69]},BANK],bankh:[{...bl,F:[152,98],F2:[156,102]},{H:[74,110]},{H:[66,69]},BANK],eng:[bl,{H:[84,112]},{H:[68,69]},BANK],schraeg:[{v:'s',p:[108,140],t:-48,F:[146,180]},{H:[92,92]},{H:[86,54]},'pad:52,106,94,152 pad:92,154,124,154'],neg:[{v:'s',p:[112,106],t:-108,F:[152,148]},{H:[78,112]},{H:[64,70]},'pad:40,142,118,120 pad:134,128,142,124'],boden:[{v:'s',p:[118,170],t:-90,F:[156,178]},{H:[80,158]},{H:[66,117]}],
 fly:[{...vs,p:[100,116]},{H:[168,58]},{H:[107,76]},'pad:100,30,100,124'],flyn:[{...vs,p:[100,110],t:0},{H:[164,48]},{H:[107,62]},'pad:100,30,100,124'],butter:[vs,{H:[158,72]},{H:[108,88]},'pad:100,50,100,140'],cross:[vf,{H:[162,30]},{H:[108,82]}],crosst:[vf,{H:[150,86]},{H:[108,56],e:'u'}],cross1:[vf,{H:[164,40],H2:[80,92]},{H:[96,74],H2:[80,92]}],crossm:[vf,{H:[168,50]},{H:[108,62]}],sfly:[vs,{H:[166,74]},{H:[108,90]},'pad:100,60,100,140'],suslean:[{v:'s',p:[88,122],t:48,F:[38,176]},{H:[146,110]},{H:[150,118],p:[92,114],t:42}],
 press:[sitz,{H:[92,94]},{H:[122,88]},LEHNE],presss:[{...sitz,t:-18},{H:[78,96]},{H:[98,56]},'pad:32,88,50,148 pad:52,156,92,156'],pressn:[sitz,{H:[92,100]},{H:[116,112]},LEHNE],pressband:[st,{H:[108,62]},{H:[147,54]}],plate:[st,{H:[110,62]},{H:[147,52]}],
 dips:[{v:'s',p:[95,98],t:10,F:[78,166]},{H:[100,97]},{p:[90,120],t:28,F:[60,170],H:[100,97]},'lin:70,102,140,102 lin:136,102,136,186'],dipsbank:[{v:'s',p:[95,122],t:0,F:[160,178]},{H:[82,120]},{p:[96,146],H:[82,120]},'pad:34,132,84,132'],dipsbod:[{v:'s',p:[98,150],t:-55,F:[150,178]},{H:[42,172]},{p:[98,166],t:-62,H:[42,172]}],dipsm:[sitz,{H:[96,102]},{H:[92,138]},LEHNE],dipsr:[{v:'f',p:[100,98],F:[106,178]},{H:[126,97]},{p:[100,122],F:[106,198],H:[128,97]}],
 push:[{v:'s',p:[99,146],t:69,F:[25,174]},{H:[151,178]},{p:[104,163],t:83,H:[151,178]}],pushkn:[{v:'s',p:[90,156],t:64,F:[22,160]},{H:[140,178]},{p:[93,168],t:80,H:[142,178]}],pusherh:[{v:'s',p:[84,122],t:48,F:[25,174]},{H:[126,138]},{p:[92,136],t:62,H:[128,138]},'box:112,144,54,42'],pushneg:[{v:'s',p:[104,130],t:86,F:[25,134]},{H:[159,178]},{p:[104,148],t:98,H:[159,178]},'pad:10,156,44,156'],push1:[{v:'s',p:[99,146],t:69,F:[25,174],H2:[96,140]},{H:[151,178]},{p:[104,163],t:83,H:[151,178]}],pushkl:[{v:'s',p:[104,163],t:83,F:[25,174]},{H:[151,178]},{p:[97,138],t:62,H:[152,146]}],pike:[{v:'s',p:[86,106],t:122,F:[44,176]},{H:[152,178]},{p:[96,114],t:138,H:[152,178]}],hand:[{v:'s',p:[100,76],t:180,F:[100,-4]},{H:[102,180]},{p:[100,100],t:180,F:[100,20],H:[108,180]}],
 plank:[{v:'s',p:[102,158],t:79,F:[24,174]},{H:[178,176]},{H:[178,176],p:[102,156]}],plankpush:[{v:'s',p:[102,158],t:79,F:[24,174]},{H:[176,176]},{p:[99,146],t:69,H:[151,178]}],spiderm:[{v:'s',p:[102,158],t:80,F:[24,174]},{H:[176,176]},{H:[176,176],F2:[92,176]}],taps:[{v:'s',p:[99,146],t:69,F:[25,174]},{H:[151,178],H2:[151,178]},{H:[151,178],H2:[152,140]}],reneg:[{v:'s',p:[99,146],t:69,F:[25,174],H2:[157,174]},{H:[151,174]},{H:[138,142]}],umplank:[{v:'s',p:[101,164],t:-66,F:[172,174]},{H:[42,178]},{p:[100,144],t:-70,H:[46,178]}],seitpl:[{v:'f',p:[104,160],t:80,F:[18,178],F2:[18,162]},{H:[176,178],H2:[116,140]},{p:[104,150],t:74,H:[176,178],H2:[116,132]}],
 crunch:[rl,{H:'k'},{t:-58,H:'k'}],crunchg:[rl,{H:'b'},{t:-58,H:'b'}],crunchb:[{...rl,F:[158,136],F2:[154,132]},{H:'k'},{t:-60,H:'k'}],situp:[rl,{H:'k'},{t:-16,H:'k'}],situpg:[rl,{H:'b'},{t:-16,H:'b'}],bike:[{...rl,t:-62,H:'k'},{F:[188,156],F2:[134,130]},{F:[134,130],F2:[188,156]}],flutter:[{...rl,t:-86,H:[104,178]},{F:[190,140],F2:[191,166]},{F:[191,166],F2:[190,140]}],schere:[{...rl,t:-82,H:[104,178]},{F:[178,122],F2:[191,168]},{F:[191,168],F2:[178,122]}],beinlieg:[{...rl,H:[104,178]},{F:[191,170],F2:[191,170]},{F:[114,92],F2:[118,92]}],knielieg:[{...rl,H:[104,178]},{F:[186,160],F2:[186,160]},{F:[146,136],F2:[150,136]}],revcr:[{...rl,H:[104,178]},{F:[152,134],F2:[156,134]},{p:[106,154],t:-72,F:[92,110],F2:[96,108]}],zehen:[{...rl,F:[116,91],F2:[120,92]},{H:[72,120]},{t:-52,H:[112,106]}],deadbug:[{...rl,F2:[150,134],H2:[60,120]},{F:[150,134],H:[60,120]},{F:[190,164],H:[8,160]}],hollow:[{...rl,p:[106,174]},{t:-76,F:[182,152],F2:[182,152],H:[4,130]},{t:-66,F:[184,166],F2:[184,166],H:[14,112]}],vup:[{...rl,p:[106,172]},{F:[186,170],F2:[186,170],H:[6,164]},{t:-42,F:[152,106],F2:[154,108],H:[122,112]}],klapp:[{...rl,p:[106,172]},{F:[186,166],F2:[186,166],H:[6,164]},{t:-26,F:[146,150],F2:[150,150],H:[134,138]}],heel:[rl,{t:-66,H:[104,166]},{t:-62,H:[134,172]}],twist:[{v:'s',p:[92,168],t:-30,F:[150,160]},{H:[112,134]},{H:[84,156]}],super:[{v:'s',p:[90,172],t:90},{F:[10,176],H:[198,176]},{t:76,F:[12,158],H:[192,146]}],
 negcr:[{v:'s',p:[108,112],t:-112,F:[150,150]},{H:'k'},{t:-76,H:'k'},'pad:40,150,118,128 pad:132,132,142,126'],negcrg:[{v:'s',p:[108,112],t:-112,F:[150,150]},{H:'b'},{t:-76,H:'b'},'pad:40,150,118,128 pad:132,132,142,126'],drag2:[{v:'s'},{p:[106,112],t:-98,F:[186,104],H:[22,124]},{p:[93,82],t:-136,F:[150,26],H:[22,124]},'pad:20,136,112,136'],dragf:[{v:'s'},{p:[106,112],t:-98,F:[186,104],H:[22,124]},{p:[104,98],t:-112,F:[180,72],H:[22,124]},'pad:20,136,112,136'],
 abw:[kn,{t:42,H:[116,172]},{p:[84,158],t:78,H:[186,170]}],kabcr:[kn,{t:8,H:'k'},{t:78,H:'k'}],pallof:[vf,{H:[104,66],H2:[96,66],e:'o'},{H:[104,52],H2:[96,52],e:'u'}],twu:[vf,{H:[58,104],H2:[52,100]},{H:[142,20],H2:[136,16]}],two:[vf,{H:[64,20],H2:[58,16]},{H:[148,100],H2:[142,104]}],land:[vf,{H:[62,82],H2:[56,76]},{H:[144,76],H2:[138,82]}],sbend:[{...vf,H2:[86,24]},{t:18,H:[136,94]},{t:-10,H:[118,96]}],sbank:[{v:'f',p:[96,120],F:[54,176],F2:[46,166]},{t:62,H:'k'},{t:20,H:'k'},'pad:100,136,124,122'],schief:[rl,{H:'k'},{t:-56,H:'k',F2:[158,140]}],jacks:[{v:'s'},{p:[102,146],t:70,F:[26,148],H:[152,178]},{p:[108,128],t:96,F:[92,158],F2:[88,158],H:[156,178]}],rot:[vs,{H:[92,82],H2:[52,82]},{H:[148,82],H2:[108,82]},'pad:70,150,130,150'],
 kniebar:[{v:'s',p:[95,104],F2:[92,182]},{F:[95,184],H:[122,84]},{F:[128,134],F2:[124,134],H:[122,84]},'pad:78,50,78,110 lin:78,90,130,90 lin:78,50,78,186'],beinbar:[{v:'s',p:[95,104],F2:[92,182]},{F:[95,184],H:[122,84]},{F:[174,100],F2:[174,104],H:[122,84]},'pad:78,50,78,110 lin:78,90,130,90 lin:78,50,78,186'],lsit:[{v:'s',p:[90,104],F:[170,104],F2:[170,108]},{H:[98,103]},{H:[98,103],p:[90,102]},'lin:60,108,130,108 lin:66,108,66,186 lin:124,108,124,186'],hknie:[{v:'s',p:[95,99]},{F:[95,179],F2:[91,179],H:[97,-8]},{F:[126,136],F2:[122,136],H:[97,-8]},'bar:97,-10'],hbein:[{v:'s',p:[95,99]},{F:[95,179],F2:[91,179],H:[97,-8]},{F:[172,90],F2:[172,94],H:[97,-8]},'bar:97,-10'],ttb:[{v:'s',p:[95,99],t:0},{F:[95,179],F2:[91,179],H:[97,-8]},{p:[92,92],t:-14,F:[114,16],F2:[118,18],H:[97,-8]},'bar:97,-10'],
 nackv:[{...bl,H:[108,116]},{k:-28},{k:26},'pad:58,138,130,138'],nackh:[{v:'s',p:[76,122],t:90,F:[30,176],H:[134,170]},{k:34},{k:-26},'pad:64,138,128,138'],
 ohp:[vf,{H:[126,42],e:'u'},{H:[122,-6]}],ohps:[vs,{H:[126,70],e:'u'},{H:[122,20]},'pad:100,60,100,142'],pushp:[vf,{p:[100,110],H:[126,50],e:'u'},{p:[100,100],H:[122,-6]}],arnold:[vs,{H:[108,64],e:'u'},{H:[122,20]},'pad:76,144,124,144'],land1:[st,{H:[108,48]},{H:[134,10]}],kb1:[{...vf,H2:[80,98]},{H:[126,42],e:'u'},{H:[122,-6]}],
 seit:[vf,{H:[123,98]},{H:[170,46]}],seits:[vs,{H:[124,124]},{H:[170,74]},'pad:76,144,124,144'],seit1:[{...vf,H2:[80,98]},{H:[116,98]},{H:[170,46]}],front:[st,{H:[100,98]},{H:[148,46]}],fronthoch:[st,{H:[104,97]},{H:[112,-6]}],frontsus:[{v:'s',p:[96,118],t:-28,F:[140,178]},{H:[118,48]},{p:[96,106],t:-14,F:[124,178],H:[84,0]}],
 revb:[{v:'s',p:[78,106],t:66,F:[92,180]},{H:[130,136]},{H:[100,62]}],revi:[{v:'s',p:[78,118],t:52,F:[48,180]},{H:[124,136]},{H:[90,72]},'pad:82,136,132,98'],yi:[{v:'s',p:[78,118],t:52,F:[48,180]},{H:[124,136]},{H:[166,54]},'pad:82,136,132,98'],revk:[vr,{H:[112,56],e:'u'},{H:[170,46]}],revk1:[{...vr,H2:[80,98]},{H:[92,54],e:'u'},{H:[170,46]}],revm:[rs,{H:[112,82],e:'u'},{H:[168,74]},'pad:76,146,124,146'],pulla:[vf,{H:[112,52],e:'u'},{H:[170,46]}],face:[st,{H:[147,38]},{H:[112,30],e:-1}],halo:[vf,{H:[104,2],H2:[96,2]},{H:[126,22],H2:[118,16]}],atw:[vf,{H:[104,94],H2:[96,94]},{H:[136,84],H2:[80,96]}],aufr:[vf,{H:[108,99]},{H:[110,64]}],yk:[vr,{H:[122,92]},{H:[148,4]}],aussen:[{...vf,H2:[80,98]},{H:[98,74],e:'u'},{H:[146,72],e:'u'}],shrug:[vf,{H:[122,99]},{H:[122,92],z:8}],shrugs:[st,{H:[99,99]},{H:[99,92],z:8}],
 down:[st,{t:8,H:[126,62]},{t:8,H:[112,98]}],ueber:[st,{H:[76,34]},{H:[100,-6]}],uebers:[{...sitz},{H:[52,74]},{H:[76,34]},HOCKER],uebk:[{v:'s',p:[88,104],t:22,F:[104,180],F2:[66,178]},{H:[96,28]},{H:[156,24]}],kick:[{v:'s',p:[76,108],t:62,F:[90,180]},{H:[108,122]},{H:[74,96]}],stirn:[bl,{H:[36,104]},{H:[58,70]},BANK],weitell:[bl,{H:[70,106]},{H:[60,70]},BANK],sustri:[{v:'s',p:[86,120],t:44,F:[38,176]},{H:[142,60]},{p:[80,118],t:32,H:[150,104]}],
 hyper:[{v:'s',p:[92,108],F:[44,166]},{t:128,H:'b'},{t:46,H:'b'},'pad:92,124,110,112 lin:100,120,100,186 pad:36,150,46,158'],mcr:[sitz,{t:-6,H:'b'},{t:42,H:'b'},'pad:52,84,54,148 pad:52,156,92,156'],rstreck:[sitz,{t:42,H:'b'},{t:-14,H:'b'},'pad:52,156,92,156 pad:38,96,44,120'],
 klimm:[vr,{p:[100,99],F:[106,178],H:[132,-6]},{p:[100,70],F:[106,148],H:[132,-6]},'fbar:-8'],klimmw:[vr,{p:[100,95],F:[106,174],H:[142,-6]},{p:[100,70],F:[106,148],H:[142,-6]},'fbar:-8'],chin:[vr,{p:[100,99],F:[106,178],H:[114,-6]},{p:[100,70],F:[106,148],H:[114,-6]},'fbar:-8'],klimmr:[vr,{p:[100,99],F:[106,178],H:[120,-4]},{p:[100,72],F:[106,150],H:[122,2]}],kipp:[{v:'s'},{p:[84,92],t:8,F:[50,162],H:[97,-8]},{p:[104,72],t:-20,F:[148,138],H:[97,-8]},'bar:97,-10'],sternum:[{v:'s',t:0},{p:[96,98],F:[110,176],H:[97,-8]},{p:[116,60],t:-52,F:[150,130],H:[97,-8]},'bar:97,-10'],negk:[vr,{p:[100,70],F:[106,148],H:[132,-6]},{p:[100,99],F:[106,178],H:[132,-6]},'fbar:-8 box:76,184,48,8'],scap:[vr,{p:[100,99],F:[106,178],H:[128,-6],z:6},{p:[100,93],F:[106,172],H:[128,-6]},'fbar:-8'],hang:[vr,{p:[100,99],F:[106,178],H:[124,-6]},{p:[100,98],F:[106,178],H:[124,-6]},'fbar:-8'],
 lat:[rs,{H:[138,28]},{H:[132,66],e:'u'},'pad:76,146,124,146'],late:[rs,{H:[110,22]},{H:[108,72]},'pad:76,146,124,146'],lat1:[{...rs,H2:[80,124]},{H:[122,20]},{H:[122,70],e:'u'},'pad:76,146,124,146'],latkn:[{...vr,p:[100,130],F:[112,176]},{H:[128,30]},{H:[128,68],e:'u'}],latm:[rs,{H:[138,30]},{H:[128,68],e:'u'},'pad:76,146,124,146'],gestr:[{v:'s',p:[82,102],t:20,F:[90,180]},{H:[150,28]},{H:[112,100]}],pullo:[bl,{H:[16,102]},{H:[62,70]},BANK],pullom:[sitz,{H:[62,34]},{H:[116,112]},LEHNE],
 row:[{v:'s',p:[74,108],t:58,F:[92,180]},{H:[122,132]},{H:[100,104]}],row1:[{v:'s',p:[74,108],t:68,F:[86,180],H2:[134,130]},{H:[122,138]},{H:[96,104]},'pad:96,140,166,140'],seal:[{v:'s',p:[82,104],t:90,F:[4,106]},{H:[138,156]},{H:[120,122]},'pad:58,121,150,121'],rowi:[{v:'s',p:[78,118],t:52,F:[48,180]},{H:[124,138]},{H:[100,112]},'pad:82,136,132,98'],
 kabr:[{v:'s',p:[58,152],F:[132,156]},{t:16,H:[126,116]},{t:-6,H:[78,120]},'pad:36,166,84,166 lin:134,140,134,176'],rowm:[sitz,{H:[122,94]},{H:[88,104]},HOCKER+' pad:92,92,92,126'],rowo:[sitz,{H:[104,42]},{H:[88,92]},HOCKER+' pad:92,96,92,126'],rowt:[sitz,{H:[120,112]},{H:[84,116]},HOCKER+' pad:92,86,92,112'],rowk1:[{v:'s',p:[88,108],t:8,F:[112,180],F2:[60,176]},{H:[146,64]},{H:[102,82]}],inv:[{v:'s',F:[176,176]},{p:[98,158],t:-75,H:[50,94]},{p:[106,136],t:-60,H:[56,94]},'bar:50,92 lin:50,92,50,186'],sus:[{v:'s',p:[92,122],t:-32,F:[140,178]},{H:[112,62]},{p:[98,112],t:-18,H:[98,84]}],rack:[st,{p:[80,112],t:46,H:[116,122]},{p:[95,100],t:0,H:[102,98]},'lin:88,132,150,132 lin:146,132,146,186'],
 kreuzh:[st,{p:[72,130],t:52,H:[112,162]},{p:[95,100],t:0,H:[102,98]}],knieb:[st,{H:[82,50],e:-1},{p:[70,140],t:36,H:[92,96],e:-1}],presse:[{v:'s',p:[70,152],t:-42,H:[84,160]},{F:[122,120],F2:[124,124]},{F:[140,112],F2:[142,116]},'pad:18,106,54,164'],wade:[st,{H:[100,98]},{p:[95,92],F:[95,172],F2:[89,172],H:[100,90]}],
 laufen:[{v:'s',t:12},{p:[96,100],F:[134,170],F2:[42,150],H:[72,84],H2:[128,70]},{p:[96,98],F:[42,150],F2:[134,170],H:[128,70],H2:[72,84]}],rad:[{v:'s',p:[70,96],t:42,H:[146,92],H2:[146,92]},{F:[100,168],F2:[92,136]},{F:[92,136],F2:[100,168]},'lin:58,108,78,108 lin:68,108,96,152 lin:96,152,140,104 lin:140,104,150,96 lin:50,152,96,152 lin:140,104,152,152 kreis:48,154,30 kreis:154,154,30'],
 zeigen:[vf,{H:[128,92]},{H:[130,90]}],zeigenr:[vr,{H:[128,92]},{H:[130,90]}]
};
/* ---- Katalog: Name | Hauptmuskel | Nebenmuskeln | Erfassung | Haltung | Gerät ----
   Gerät: lh Langhantel, sz SZ-Stange, kh Kurzhantel, kb Kettlebell, sch Scheibe, gr Griff, seil Seil, rg Ringe, gw Zusatzgewicht,
   k:x,y Kabel, g:x,y Band, u:x,y Schlingen, t:x Turm, m Maschine, mp Multipresse */
const KAT=`Bankdrücken (Langhantel)|brm|tri,sv|kgw|bank|lh
Bankdrücken - Weiter Griff (Langhantel)|brm|sv,tri|kgw|bank|lh
Bankdrücken (Kurzhantel)|brm|tri,sv|kgw|bank|kh
Bankdrücken (Kabelzug)|brm|tri,sv|kgw|bank|gr k:20,180
Bankdrücken (Multipresse)|brm|tri,sv|kgw|bank|lh mp:66
Bankdrücken mit angehobenen Füßen (Langhantel)|brm|tri,sv,ba|kgw|bankh|lh
Schrägbankdrücken (Langhantel)|bro|sv,tri|kgw|schraeg|lh
Schrägbankdrücken (Kurzhantel)|bro|sv,tri|kgw|schraeg|kh
Schrägbankdrücken (Multipresse)|bro|sv,tri|kgw|schraeg|lh mp:88
Negatives Bankdrücken (Langhantel)|bru|tri,sv|kgw|neg|lh
Negatives Bankdrücken (Kurzhantel)|bru|tri,sv|kgw|neg|kh
Negatives Bankdrücken (Maschine)|bru|tri,sv|kgw|pressn|gr m
Negatives Bankdrücken (Multipresse)|bru|tri,sv|kgw|neg|lh mp:68
Floor Press (Langhantel)|brm|tri,sv|kgw|boden|lh
Floor Press (Kurzhantel)|brm|tri,sv|kgw|boden|kh
Hex Press (Kurzhantel)|brm|tri,sv|kgw|eng|kh
Squeeze Press (Kurzhantel)|brm|tri,sv|kgw|eng|kh
Around The World|brm|sv|kgw|fly|kh
Butterfly|brm|sv|kgw|butter|gr m
Cable Crossovers|brm|sv|kgw|cross|gr k:192,-14
Tiefe Cable Crossovers|bro|sv|kgw|crosst|gr k:192,176
Einarmiger Cable Crossover|brm|sv,bs|kgw|cross1|gr k1:192,20
Brust-Dips|bru|tri,sv|w|dips|
Brust-Dips (Unterstützt)|bru|tri,sv|hilf|dips|m hilfe
Brust-Dips (Gewichtet)|bru|tri,sv|zus|dips|gw
Dips an Ringen|bru|tri,sv,ba|w|dipsr|rg
Fliegende (Band)|brm|sv|kgw|crossm|g:194,50
Fliegende (Kurzhantel)|brm|sv|kgw|fly|kh
Fliegende (Maschine)|brm|sv|kgw|butter|gr m
Fliegende (Suspension)|brm|sv,ba|w|suslean|u:172,-14
Fliegende auf der Schrägbank (Kurzhantel)|bro|sv|kgw|flyn|kh
Fliegende sitzend (Kabelzug)|brm|sv|kgw|sfly|gr k:192,74
Negative Fliegende (Kurzhantel)|bru|sv|kgw|flyn|kh
Brustpresse (Band)|brm|tri,sv|kgw|pressband|gr g:8,62
Brustpresse (Maschine)|brm|tri,sv|kgw|press|gr m
Schräge Brustpresse (Maschine)|bro|sv,tri|kgw|presss|gr m
Iso-Laterale Brustpresse (Maschine)|brm|tri,sv|kgw|press|gr lh m
Liegestütz|brm|tri,sv,ba|w|push|
Liegestütz - Enger Griff|brm|tri,sv,ba|w|push|
Liegestütz (Gewichtet)|brm|tri,sv,ba|zus|push|gw
Liegestütz an den Ringen|brm|tri,sv,ba|w|push|rg
Liegestütze mit Klatschen|brm|tri,sv,ba|w|pushkl|
Liegestütze mit Erhöhung|bru|tri,sv|w|pusherh|
Liegestütze kniend|brm|tri,sv|w|pushkn|
Negativer Liegestütz|bro|sv,tri,ba|w|pushneg|
Einarmiger Liegestütz|brm|tri,sv,bs|w|push1|
Plank-Liegestütz|brm|tri,ba,sv|w|plankpush|
Plate Press (Hantelscheibe)|brm|sv,tri|kgw|plate|sch
Plate Squeeze (Svend Press)|brm|sv|kgw|plate|sch
Liegende Nackenbeugen|na||w|nackv|
Nackenbeugen im Liegen (mit Gewicht)|na||zus|nackv|gwk
Nackenstreckung im Liegen|na|tra|w|nackh|
Nackenstreckung im Liegen (mit Gewicht)|na|tra|zus|nackh|gwk
Arnold Press (Kurzhantel)|sv|ss,tri|kgw|arnold|kh
Außen Rotatoren|sh||kgw|aussen|gr k1:8,74
Band Pullaparts|sh|or|w|pulla|gg
Brustgestützte Reverse Fliegende (Kurzhantel)|sh|or|kgw|revi|kh
Brustgestützte Y-Raise (Kurzhantel)|sh|tra,ss|kgw|yi|kh
Face Pull|sh|or,tra|kgw|face|seil k:182,34
Frontheben (Band)|sv|ss|kgw|front|g:100,184
Frontheben (Langhantel)|sv|ss,bro|kgw|front|lh
Frontheben (Kabelzug)|sv|ss|kgw|front|gr k:20,178
Frontheben (Kurzhantel)|sv|ss|kgw|front|kh
Frontheben (Suspension)|sv|ba|w|frontsus|u:172,-14
Frontheben mit Hantelscheibe|sv|ss|kgw|front|sch
Überkopfheben mit Hantelscheibe|sv|ss,tra|kgw|fronthoch|sch
Handstand-Liegestütz|sv|tri,ss|w|hand|
Kettlebell Around the World|ss|ba,ua|kgw|atw|kbm
Kettlebell-Halo|ss|sv,tri|kgw|halo|kbm
Kettlebell Schulterdrücken|sv|ss,tri|kgw|kb1|kb
Seitheben (Band)|ss|tra|kgw|seit|g:104,184
Seitheben (Kabelzug)|ss|tra|kgw|seit|gr kx:192,176
Seitheben (Kurzhantel)|ss|tra|kgw|seit|kh
Seitheben (Maschine)|ss|tra|kgw|seits|gr m
Seitheben sitzend (Kurzhantel)|ss|tra|kgw|seits|kh
Einarmiges Seitheben (Kabelzug)|ss|tra|kgw|seit1|gr k1:8,176
Schulterdrücken (Langhantel)|sv|ss,tri|kgw|ohp|lh
Schulterdrücken (Kurzhantel)|sv|ss,tri|kgw|ohp|kh
Schulterdrücken (Multipresse)|sv|ss,tri|kgw|ohp|lh mp:0
Schulterdrücken (Maschine mit Hantelscheiben)|sv|ss,tri|kgw|ohps|lh m
Schulterdrücken sitzend (Kurzhantel)|sv|ss,tri|kgw|ohps|kh
Schulterpresse (Kurzhantel)|sv|ss,tri|kgw|ohps|kh
Schulterpresse sitzend (Maschine)|sv|ss,tri|kgw|ohps|gr m
Sitzendes Schulterdrücken (Langhantel)|sv|ss,tri|kgw|ohps|lh
Military Press stehend (Langhantel)|sv|ss,tri,ba|kgw|ohp|lh
Push Press|sv|tri,qu,ss|kgw|pushp|lh
Landmine Press einarmig (Langhantel)|sv|bro,tri|kgw|land1|lm:196,182
Pike-Liegestütze|sv|tri,ss|w|pike|
Shoulder Taps|sv|ba,tri|w|taps|
Reverse Fliegende (Kabelzug)|sh|or|kgw|revk|gr kx:192,40
Reverse Fliegende (Maschine)|sh|or|kgw|revm|gr m
Einarmige Reverse Fliegende (Kabelzug)|sh|or|kgw|revk1|gr k1:8,44
Vorgebeugte Reverse Fliegende (Kurzhantel)|sh|or|kgw|revb|kh
Y-Raise stehend (Kabelzug)|sh|ss,tra|kgw|yk|gr kx:192,176
Aufrechtes Rudern (Langhantel)|ss|tra,bi|kgw|aufr|lh
Aufrechtes Rudern (Kabel)|ss|tra,bi|kgw|aufr|stange kc:100,182
Aufrechtes Rudern (Kurzhantel)|ss|tra,bi|kgw|aufr|kh
Bankdrücken - Enger Griff (Langhantel)|tri|brm,sv|kgw|eng|lh
Diamant-Liegestütz|tri|brm,sv|w|push|
Dips an der Bank|tri|sv,bru|w|dipsbank|
Dips auf dem Boden|tri|sv|w|dipsbod|
Dip-Maschine sitzend|tri|bru,sv|kgw|dipsm|gr m
JM-Press (Langhantel)|tri|brm|kgw|weitell|lh
Stirndrücken (Langhantel)|tri||kgw|stirn|sz
Stirndrücken (Kurzhantel)|tri||kgw|stirn|kh
Trizeps-Dips|tri|bru,sv|w|dips|
Trizeps-Dips (Unterstützt)|tri|bru,sv|hilf|dips|m hilfe
Trizeps-Dips (Gewichtet)|tri|bru,sv|zus|dips|gw
Trizepsdrücken (Langhantel)|tri||kgw|uebers|sz
Trizepsdrücken (Kabelzug)|tri||kgw|ueber|gr k:18,178
Trizepsdrücken (Kurzhantel)|tri||kgw|ueber|kh
Trizepsdrücken (Maschine)|tri||kgw|dipsm|gr m
Trizepsdrücken (Suspension)|tri|ba|w|sustri|u:172,-14
Trizepsdrücken sitzend (Maschine)|tri|bru|kgw|dipsm|gr m
Trizepsdrücken mit weitem Ellbogen (Kurzhantel)|tri|brm|kgw|weitell|kh
Einarmiges Trizepsdrücken (Kurzhantel)|tri||kgw|uebers|kh
Einarmiges Trizepsdrücken (Kabelzug)|tri||kgw|down|gr k:152,-14
Trizeps-Kickback (Kabelzug)|tri|sh|kgw|kick|gr k:182,150
Trizeps-Kickback (Kurzhantel)|tri|sh|kgw|kick|kh
Trizeps-Pressdown (Kabelzug)|tri||kgw|down|stange k:152,-14
Trizeps-Pushdown (Kabelzug)|tri||kgw|down|stange k:152,-14
Trizeps-Pushdown im Untergriff (Kabelzug)|tri|ua|kgw|down|stange k:152,-14
Trizeps-Pushdown mit Seil (Kabelzug)|tri||kgw|down|seil k:152,-14
Überkopf-Trizepsstrecken (Kabelzug)|tri||kgw|uebk|seil k:12,30
Hyperextension|ur|ge,be|w|hyper|
Hyperextension (Gewichtet)|ur|ge,be|zus|hyper|gw
Rückenstrecken (Maschine)|ur|ge|kgw|rstreck|m
Superman|ur|ge,sh|w|super|
21er Bizepscurl (Langhantel)|bi|ua|kgw|curl|lh
Bizepscurl (Langhantel)|bi|ua|kgw|curl|lh
Bizepscurl (SZ-Stange)|bi|ua|kgw|curl|sz
Bizepscurl (Kabelzug)|bi|ua|kgw|curl|stange k:178,178
Bizepscurl (Kurzhantel)|bi|ua|kgw|curl|kh
Bizepscurl (Maschine)|bi|ua|kgw|preach|gr m
Bizepscurl (Suspension)|bi|ua,or|w|suscurl|u:172,-14
Bizepscurl mit Seil (Kabelzug)|bi|ua|kgw|curl|seil k:178,178
Bizepscurl im Obergriff (Langhantel)|bi|ua|kgw|curl|lh
Bizepscurl im Obergriff (Kabelzug)|bi|ua|kgw|curl|stange k:178,178
Bizepscurl im Obergriff (Kurzhantel)|bi|ua|kgw|curl|kh
Einarmiger Bizepscurl (Kabelzug)|bi|ua|kgw|curl|gr k:178,178
Curl hinter dem Rücken (Kabelzug)|bi|ua|kgw|curlhin|gr k:18,178
Curl mit Hantelscheibe|bi|ua|kgw|curl|sch
Cross-Body Hammer Curl (Kurzhantel)|bi|ua|kgw|kreuz|kh
Pinwheel Curl (Kurzhantel)|bi|ua|kgw|kreuz|kh
Drag Curl|bi|ua|kgw|drag|lh
Hammer Curl (Band)|bi|ua|kgw|curl|g:100,184
Hammer Curl (Kabelzug)|bi|ua|kgw|curl|seil k:178,178
Hammer Curl (Kurzhantel)|bi|ua|kgw|curl|kh
Hammer Curl sitzend auf der Schrägbank (Kurzhantel)|bi|ua|kgw|incurl|kh
Incline Curl sitzend (Kurzhantel)|bi|ua|kgw|incurl|kh
Kellner-Curl (Kurzhantel)|bi|ua|kgw|curlvor|khm
Kettlebell Curl|bi|ua|kgw|curl|kb
Konzentrationscurl|bi|ua|kgw|konz|kh
Konzentrationscurl im Obergriff (Kurzhantel)|bi|ua|kgw|konz|kh
Overhead Curl (Kabelzug)|bi|ua|kgw|ohcurl|gr k:194,34
Preacher Curl (Langhantel)|bi|ua|kgw|preach|sz
Preacher Curl (Kurzhantel)|bi|ua|kgw|preach|kh
Preacher Curl (Maschine)|bi|ua|kgw|preach|gr m
Spider-Curl (Langhantel)|bi|ua|kgw|spider|lh
Spider-Curl (Kurzhantel)|bi|ua|kgw|spider|kh
Zottman Curl (Kurzhantel)|bi|ua|kgw|curlvor|kh
Chin Up|lat|bi,or|w|chin|
Chin Up (Unterstützt)|lat|bi,or|hilf|chin|hilfe
Chin Up (Gewichtet)|lat|bi,or|zus|chin|gw
Klimmzug|lat|bi,or|w|klimm|
Klimmzug (Unterstützt)|lat|bi,or|hilf|klimm|hilfe
Klimmzug (Band)|lat|bi,or|hilf|klimm|gf
Klimmzug (Gewichtet)|lat|bi,or|zus|klimm|gw
Klimmzug an Ringen|lat|bi,or|w|klimmr|rg
Klimmzug im weiten Griff|lat|or,bi|w|klimmw|
Kipping Klimmzug|lat|bi,or,ba|w|kipp|
Negativer Klimmzug|lat|bi,or|w|negk|
Sternum-Klimmzug|lat|or,bi|w|sternum|
Kurzhantelrudern|lat|or,bi,sh|kgw|row1|kh
Iso-Laterales Rudern von oben (Maschine)|lat|or,bi|kgw|rowo|gr m
Pulldown kniend (Band)|lat|bi,or|kgw|latkn|g:112,-20
Latzug (Kabelzug)|lat|bi,or|kgw|lat|stange kc:100,-24
Latzug - Enger Griff (Kabelzug)|lat|bi,or|kgw|late|stange kc:100,-24
Latzug im Untergriff (Kabelzug)|lat|bi,or|kgw|late|stange kc:100,-24
Latzug (Band)|lat|bi,or|kgw|lat|g:108,-22
Latzug (Maschine)|lat|bi,or|kgw|latm|gr m
Vertikale Traktion (Maschine)|lat|bi,or|kgw|latm|gr m
Einarmiger Latzug|lat|bi,or|kgw|lat1|gr k1:126,-24
Pullover (Kurzhantel)|lat|brm,tri|kgw|pullo|kh
Pullover (Maschine)|lat|brm,tri|kgw|pullom|gr m
Pulldown mit gestreckten Armen (Kabelzug)|lat|tri,sh|kgw|gestr|stange k:178,-10
Pulldown mit gestreckten Armen am Seil (Kabelzug)|lat|tri,sh|kgw|gestr|seil k:178,-10
Vorgebeugtes Rudern (Langhantel)|or|lat,bi,ur|kgw|row|lh
Vorgebeugtes Rudern (Kurzhantel)|or|lat,bi,ur|kgw|row|kh
Vorgebeugtes Rudern (Band)|or|lat,bi|kgw|row|g:96,184
Vorgebeugtes Rudern (Multipresse)|or|lat,bi,ur|kgw|row|lh mp:112
Rudern auf der Schrägbank (Kurzhantel)|or|lat,bi,sh|kgw|rowi|kh
Brustgestütztes T-Bar Rudern|or|lat,bi|kgw|rowi|lh m
T-Bar Rudern|or|lat,bi,ur|kgw|row|lm:16,182
Landminen-Rudern (Langhantel)|or|lat,bi,ur|kgw|row|lm:16,182
Meadows Rudern (Langhantel)|or|lat,bi|kgw|row|lm:196,184
Pendlay Row (Langhantel)|or|lat,bi,ur|kgw|row|lh
Gorilla-Rudern (Kettlebell)|or|lat,bi|kgw|row|kb
Seal Row (Langhantel)|or|lat,bi|kgw|seal|lh
Seal Row (Kurzhantel)|or|lat,bi|kgw|seal|kh
Renegade Row (Kurzhantel)|or|lat,ba,bi|kgw|reneg|kh
Invertiertes Rudern|or|lat,bi|w|inv|
Tiefes Rudern (Suspension)|or|lat,bi|w|sus|u:172,-14
Iso-Laterales Rudern (Maschine)|or|lat,bi|kgw|rowm|gr m
Iso-Laterales Rudern tief (Maschine)|or|lat,bi|kgw|rowt|gr m
Rudern sitzend (Maschine)|or|lat,bi|kgw|rowm|gr m
Sitzendes Rudern - Stangengriff (Kabelzug)|or|lat,bi|kgw|kabr|stange k:186,118
Sitzendes Rudern - Weiter Stangengriff (Kabelzug)|or|sh,lat,bi|kgw|kabr|stange k:186,118
Sitzendes Rudern - V-Griff (Kabelzug)|or|lat,bi|kgw|kabr|gr k:186,118
Einarmiges Rudern (Kabelzug)|or|lat,bi|kgw|rowk1|gr k:186,64
Rack Pull|or|ur,ge,tra|kgw|rack|lh
Scapular Pull Ups|or|lat,tra|w|scap|
Dead Hang|or|ua,lat|zeit|hang|
Schulterheben (Langhantel)|tra|ua|kgw|shrug|lh
Schulterheben (Kabelzug)|tra|ua|kgw|shrugs|stange k:178,178
Schulterheben (Kurzhantel)|tra|ua|kgw|shrug|kh
Schulterheben (Maschine)|tra|ua|kgw|shrugs|gr m
Schulterheben (Multipresse)|tra|ua|kgw|shrug|lh mp:0
Unterarm-Curls hinter dem Rücken (Langhantel)|ua||kgw|wristh|lh
Handgelenkstrecken (Kurzhantel)|ua||kgw|wrist|kh
Handgelenkscurl sitzend im Untergriff (Kurzhantel)|ua||kgw|wrist|kh
Handgelenkscurl sitzend (Langhantel)|ua||kgw|wrist|lh
Handgelenkstrecken sitzend (Langhantel)|ua||kgw|wrist|lh
Wrist Roller|ua|sv|kgw|roller|roll
Crunch|ba||w|crunch|
Crunch (Maschine)|ba||kgw|mcr|m
Crunch (Gewichtet)|ba||zus|crunchg|gw
Crunch am Kabelzug|ba|bs|kgw|kabcr|k:160,-14
Bicycle Crunch|ba|bs,hb|w|bike|
Bicycle Crunch mit angehobenen Beinen|ba|bs,hb|w|bike|
Seitlicher Crunch|bs|ba|w|schief|
Negativer Crunch|ba|hb|w|negcr|
Negativer Crunch (Gewichtet)|ba|hb|zus|negcrg|gw
Reverse Crunch|ba|hb|w|revcr|
Sit-up|ba|hb|w|situp|
Sit-up (Gewichtet)|ba|hb|zus|situpg|gw
Jackknife Sit Up|ba|hb|w|klapp|
Jack Knife (Suspension)|ba|hb,sv|w|jacks|uf:30,-14
V Up|ba|hb|w|vup|
Zehenspitzen berühren|ba|bs|w|zehen|
Heel Taps|bs|ba|w|heel|
Ellenbogen zum Knie|ba|bs,hb|w|schief|
Hollow Rock|ba|hb|w|hollow|
Dead Bug|ba|hb|w|deadbug|
Dragon Flag|ba|hb,lat|w|drag2|
Dragonfly|ba|hb,lat|w|dragf|
Flutter Kicks|ba|hb|w|flutter|
Beinschere|ba|hb|w|schere|
Liegendes Beinheben|ba|hb|w|beinlieg|
Knieheben liegend|ba|hb|w|knielieg|
Knieheben am Barren|ba|hb|w|kniebar|
Beinheben am Barren|ba|hb|w|beinbar|
Hängendes Knieheben|ba|hb,ua|w|hknie|
Beinheben hängend|ba|hb,ua|w|hbein|
Toes to Bar|ba|hb,lat|w|ttb|
L-Sit Hold|ba|hb,tri|zeit|lsit|
Plank|ba|bs,sv|zeit|plank|
Seitlicher Plank|bs|ba,ss|zeit|seitpl|
Umgekehrter Plank|ge|ur,be,ba|zeit|umplank|
Spiderman|ba|bs,hb|w|spiderm|
Ab Wheel|ba|lat,sv|w|abw|rad
Russian Twist (Körpergewicht)|bs|ba|w|twist|
Russian Twist (Gewichtet)|bs|ba|zus|twist|sch
Rumpfrotation (Maschine)|bs|ba|kgw|rot|gr m
Landmine 180|bs|ba,sv|kgw|land|lmf
Pallof Press (Kabelzug)|bs|ba|kgw|pallof|k1:8,66
Cable Twist (Von unten nach oben)|bs|ba,sv|kgw|twu|k1:8,176
Cable Twist (Von oben nach unten)|bs|ba|kgw|two|k1:8,-14
Side Bend|bs|ur|w|sbank|
Side Bend (Kurzhantel)|bs|ur|kgw|sbend|kh1
Pistol Squat (Unterstützt)|qu|ge,ad|w|pisth|
Pistol Squat|qu|ge,ad,ba|w|pist|
Gürtelkniebeuge (Maschine)|qu|ge,ad|kgw|gurt|gurt mx
Box Jump|qu|ge,wa,be|w|boxj|
Laterale Box Jumps|qu|ge,wa,gm|w|boxs|
Box Squat (Langhantel)|qu|ge,ad,ur|kgw|sqbox|lhr
Bulgarian Split Squat (Langhantel)|qu|ge,ad,be|kgw|bulgl|lhr
Bulgarian Split Squat (Kurzhantel)|qu|ge,ad,be|kgw|bulg|kh
Curtsy Lunge (Kurzhantel)|qu|ge,gm,ad|kgw|curt|kh
Step Up|qu|ge,be|w|step|
Step-Up mit Kurzhantel|qu|ge,be|kgw|step|kh
Frog Jumps|qu|ge,ad,wa|w|frosch|
Front Squat|qu|ge,ad,or|kgw|sqf|lh
Full Squat|qu|ge,ad,ur|kgw|knieb|lhr
Goblet Squat|qu|ge,ad|kgw|gob|khm
Kettlebell Goblet Squat|qu|ge,ad|kgw|gob|kb
Hackenschmidt Squat|qu|ge,ur|kgw|trap|lh
Hackenschmidt Squat (Maschine)|qu|ge,ad|kgw|hack|rp mx
Jump Squat|qu|ge,wa|w|jump|
Jumping Lunge|qu|ge,be,wa|w|jlun|
Seitlicher Ausfallschritt|qu|ad,ge|w|seitl|
Lateraler Squat|qu|ad,ge|w|latsq|
Beinstrecken (Maschine)|qu||kgw|bstreck2|m roll2
Einbeiniges Beinstrecken|qu||kgw|bstreck|m roll2
Beinpresse (Maschine)|qu|ge,ad|kgw|presse|platte m
Beinpresse sitzend|qu|ge,ad|kgw|pressw|platte m
Einbeinige Beinpresse (Maschine)|qu|ge,ad|kgw|presse1|platte m
Ausfallschritt|qu|ge,be,ad|w|ausk|
Ausfallschritt (Langhantel)|qu|ge,be,ad|kgw|ausl|lhr
Ausfallschritt (Kurzhantel)|qu|ge,be,ad|kgw|aus|kh
Überkopf-Ausfallschritt (Kurzhantel)|qu|ge,sv,ba|kgw|auso|kh
Gehender Ausfallschritt|qu|ge,be,ad|w|ausk|
Gehender Ausfallschritt (Kurzhantel)|qu|ge,be,ad|kgw|aus|kh
Gehender Ausfallschritt (Sandsack)|qu|ge,be,ba|kgw|sack|sack
Reverse Lunge|qu|ge,be,ad|w|rueck|
Reverse Lunge (Langhantel)|qu|ge,be,ad|kgw|rueckl|lhr
Reverse Lunge (Kurzhantel)|qu|ge,be,ad|kgw|rueckk|kh
Split Squat (Kurzhantel)|qu|ge,ad|kgw|split|kh
Pause-Kniebeuge (Langhantel)|qu|ge,ad,ur|kgw|knieb|lhr
Pendulum-Kniebeuge (Maschine)|qu|ge,ad|kgw|pend|rp mx
Sissy Squat (Gewichtet)|qu|hb|zus|sissy|sch
Squat (Band)|qu|ge,ad|kgw|sqf|g:95,184
Squat (Langhantel)|qu|ge,ad,ur|kgw|knieb|lhr
Squat (Körpergewicht)|qu|ge,ad|w|sqb|
Squat (Kurzhantel)|qu|ge,ad|kgw|sqs|kh
Squat (Maschine)|qu|ge,ad|kgw|hack|rp mx
Squat (Smith Machine)|qu|ge,ad|kgw|knieb|lhr mp:92
Squat (Suspension)|qu|ge|w|sqsus|u:172,-14
Sumo-Kniebeuge|qu|ad,ge|w|sumo|
Sumo-Kniebeuge (Langhantel)|qu|ad,ge|kgw|sumol|lh
Sumo-Kniebeuge (Kurzhantel)|qu|ad,ge|kgw|sumok|khm
Sumo-Kniebeuge (Kettlebell)|qu|ad,ge|kgw|sumok|kbm
Wall Sit|qu|ge,ad|zeit|wall|
Zercher Squat|qu|ge,ad,or|kgw|sqz|lh
Glute Ham Raise|be|ge,ur,wa|w|ghr|
Good Morning (Langhantel)|be|ge,ur|kgw|gmorn|lhr
Liegendes Beinbeugen (Maschine)|be|wa|kgw|bbl|mx roll2h
Beinbeugen sitzend (Maschine)|be|wa|kgw|bbs|m roll2h
Beinbeugen stehend|be|wa|kgw|bbst|mx roll2h
Nordic Hamstrings Curls|be|ge,wa|w|nordic|
Rumänisches Kreuzheben (Langhantel)|be|ge,ur|kgw|rdl|lh
Rumänisches Kreuzheben (Kurzhantel)|be|ge,ur|kgw|rdl|kh
Rumänisches Kreuzheben (Multipresse)|be|ge,ur|kgw|rdl|lh mp:112
Einbeiniges Rumänisches Kreuzheben (Langhantel)|be|ge,ur,gm|kgw|rdl1|lh
Einbeiniges Rumänisches Kreuzheben (Kurzhantel)|be|ge,ur,gm|kgw|rdl1|kh
Kreuzheben mit gestreckten Beinen|be|ge,ur|kgw|gestrk|lh
Bird Dog|ge|ur,ba,sh|w|bird|
Cable Pull Through|ge|be,ur|kgw|pullth|seil k:14,170
Clamshell|ge|gm|w|clam|gk
Kreuzheben (Band)|ge|be,ur,qu|kgw|kreuzkh|g:95,184
Kreuzheben (Langhantel)|ge|be,ur,qu,tra|kgw|kreuzh|lh
Kreuzheben (Kurzhantel)|ge|be,ur,qu|kgw|kreuzkh|kh
Kreuzheben (Multipresse)|ge|be,ur,qu,tra|kgw|kreuzh|lh mp:107
Kreuzheben (Trap Bar)|ge|qu,be,ur,tra|kgw|trap|lh
Sumo Kreuzheben|ge|qu,ad,be,ur|kgw|sumodl|lh
Feuerhydrant-Kicks|ge|gm|w|hydr|
Frog Pumps (Kurzhantel)|ge|ad|kgw|frog|kh
Beckenheben|ge|be|w|bruecke|
Beckenheben (Langhantel)|ge|be|kgw|brueckh|lh
Einbeiniges Beckenheben|ge|be,gm|w|bruecke1|
Partielle Glute-Bridge (Langhantel)|ge|be|kgw|brueckt|lh
Glute Kickback (Maschine)|ge|be|kgw|kickh|mx roll2h
Glute Kickback am Boden|ge|be|w|vier|
Kickbacks am Kabelzug|ge|be|kgw|kickh|kf:190,172
Kick nach hinten (Maschine)|ge|be|kgw|kickm|mx roll2h
Umgekehrtes Rückenstrecken|ge|be,ur|w|revhyp|
Hip Thrust|ge|be|w|thrust|
Hip Thrust (Langhantel)|ge|be,qu|kgw|thrust|lh
Hip Thrust (Kurzhantel)|ge|be|kgw|thrust|kh
Hip Thrust (Maschine)|ge|be,qu|kgw|thrust|gr m
Hip Thrust (Multipresse)|ge|be,qu|kgw|thrust|lh mp:98
Einbeiniger Hip Thrust|ge|be,gm|w|thrust1|
Einbeiniger Hip Thrust (Kurzhantel)|ge|be,gm|kgw|thrust1|khh
Lateral Band Walks|ge|gm|w|bandw|gk
Laterales Beinheben|ge|gm|w|abdk|
Hüftabduktion (Kabelzug)|gm|ge|kgw|abdk|kf:8,172
Hüftabduktion (Maschine)|gm|ge|kgw|abdm|m roll2
Hüftadduktion (Kabelzug)|ad||kgw|addk|kf:192,172
Hüftadduktion (Maschine)|ad||kgw|addm|m roll2
Wadenheben (Maschine)|wa||kgw|wades|platte m
Wadenpressen (Maschine)|wa||kgw|wadep|platte m
Wadenheben sitzend|wa||kgw|wadesi|knie
Wadenheben stehend|wa||w|wade|
Wadenheben stehend (Langhantel)|wa||kgw|wadel|lhr
Wadenheben stehend (Kurzhantel)|wa||kgw|wade|kh
Wadenheben stehend (Maschine)|wa||kgw|wadef|gr m
Wadenheben stehend (Multipresse)|wa||kgw|wadel|lhr mp:86
Einbeiniges Wadenheben stehend|wa||w|wade1|
Einbeiniges Wadenheben stehend (Langhantel)|wa||kgw|wade1l|lhr
Einbeiniges Wadenheben stehend (Kurzhantel)|wa||kgw|wade1k|kh
Einbeiniges Wadenheben stehend (Maschine)|wa||kgw|wade1f|gr m
Ball Slams|ba|lat,sv,ge,qu|kgw|slam|ball|Ganzkörper|7.5
Bear Crawl|ba|sv,qu,tri|mz|baer||Ganzkörper|7.5
Burpee|qu|brm,sv,tri,ge,ba|w|burp||Ganzkörper|7.5
Burpee mit Weitsprung|qu|ge,brm,sv,tri,wa|w|burpw||Ganzkörper|7.5
Burpee über die Stange|qu|brm,sv,tri,ge,wa|w|burps||Ganzkörper|7.5
Clean|qu|ge,be,tra,ur,sv|kgw|umsetz|lh|Ganzkörper|6
Clean and Jerk|qu|ge,be,tra,sv,tri|kgw|reiss|lh|Ganzkörper|6
Clean and Press|sv|qu,ge,tra,tri,ur|kgw|reiss|lh|Ganzkörper|6
Clean Pull|ge|qu,be,tra,ur|kgw|anzug|lh|Ganzkörper|6
Kreuzheben High Pull|ge|be,tra,ss,ur,qu|kgw|anzug|lh|Ganzkörper|6
Downward Dog|sv|be,wa,lat|zeit|hund||Ganzkörper|2.3
Snatch (Kurzhantel)|ge|qu,sv,tra,be|kgw|rkh|kh1|Ganzkörper|6
Farmers Walk|ua|tra,ba,ge,qu|kgm|trag|kh|Ganzkörper|6
Suitcase Carry (Kurzhantel)|bs|ua,tra,ge|kgm|trag|kh1|Ganzkörper|6
Front Lever Hold|lat|ba,or,sh|zeit|waage||Ganzkörper|3.8
Front Lever Raise|lat|ba,or,sh|w|waager||Ganzkörper|3.8
Handstand Hold|sv|tri,tra,ba|zeit|handst||Ganzkörper|3.8
Hang Clean|qu|ge,be,tra,sv|kgw|hangum|lh|Ganzkörper|6
Hang Snatch|ge|qu,be,tra,sv|kgw|hangre|lh|Ganzkörper|6
High Knee Skips|qu|hb,wa,ba|zeit|skip||Ganzkörper|7.5
High Knees|qu|hb,wa,ba|zeit|knieho||Ganzkörper|7.5
Jump Shrug|tra|qu,ge,wa|kgw|jshrug|lh|Ganzkörper|6
Hampelmann|wa|qu,ss,gm|w|hampel||Ganzkörper|7.5
Kettlebell Clean|ge|be,ur,sv,bi|kgw|kb1um|kb|Ganzkörper|7.5
Kettlebell High Pull|ge|be,tra,ss|kgw|kbhoch|kb|Ganzkörper|7.5
Kettlebell Snatch|ge|be,sv,tra,ur|kgw|kbre|kb|Ganzkörper|7.5
Kettlebell Swing|ge|be,ur,ba|kgw|swing|kb|Ganzkörper|9.8
Kettlebell Turkish Get Up|sv|ba,ge,qu,tri|kgw|tgu|kb|Ganzkörper|6
Landmine Squat and Press|qu|sv,ge,tri|kgw|lsqp|lm:196,182|Ganzkörper|6
Mountain Climber|ba|hb,sv,qu|w|kletter||Ganzkörper|11
Muscle Up|lat|bru,tri,bi,or|w|mup||Ganzkörper|7.5
Overhead Squat|qu|ge,sv,ba,ur|kgw|sqo|lh|Ganzkörper|6
Pilates|ba|bs,hb,ge|zeit|vup||Ganzkörper|2.8
Power Clean|ge|qu,be,tra,ur|kgw|umsetz|lh|Ganzkörper|6
Power Snatch|ge|qu,be,tra,sv|kgw|reiss|lh|Ganzkörper|6
Press Under|qu|sv,tri,ge|kgw|unter|lh|Ganzkörper|6
Sled Pull|or|lat,bi,qu,be|kgm|schlz|zug|Ganzkörper|7.5
Sled Push|qu|ge,wa,brm,tri|kgm|schlp||Ganzkörper|7.5
Snatch|ge|qu,be,tra,sv,ur|kgw|reiss|lh|Ganzkörper|6
Split Jerk|sv|qu,ge,tri|kgw|stoss|lh|Ganzkörper|6
Squat Row|or|qu,ge,lat,bi|kgw|sqrow|gr k:186,92|Ganzkörper|5
Thruster (Langhantel)|qu|sv,ge,tri|kgw|thr|lh|Ganzkörper|7.5
Thruster (Kettlebell)|qu|sv,ge,tri|kgw|thr|kb|Ganzkörper|7.5
Wall Ball|qu|sv,ge,tri|kgw|wallb|ball|Ganzkörper|7.5
Aufwärmen|ss||zeit|warm||Ganzkörper|2.3
Yoga|ba|ge,ad,be|zeit|yoga||Ganzkörper|2.3
Aerobic|qu|ge,wa|zeit|aero||Cardio|7.3
Air Bike|qu|ge,sv,tri|dz|airb|mx|Cardio|7.5
Battle Ropes|sv|ua,ba,bi|zeit|seile|tau|Cardio|7.5
Boxen|sv|tri,ba,bs|zeit|box||Cardio|5.8
Crosstrainer|qu|ge,be,wa|dz|cross2|mx|Cardio|5
HIIT|qu|ge,wa,ba|zeit|jump||Cardio|7
Wandern|qu|ge,wa,be|dz|geh|ruck|Cardio|6
Seilspringen|wa|qu,ua|zeit|hseil|sprung|Cardio|8.3
Liegeergometer|qu|ge,wa|dz|liege|mx|Cardio|5
Skaten|qu|ge,gm,ad|dz|skaten|roller|Cardio|7.5
Skifahren|qu|ge,ad|dz|skifahr|ski|Cardio|6.3
Spinning|qu|ge,wa|dz|spin|mx|Cardio|8.5
Sprinten|be|qu,ge,wa|mz|sprint||Cardio|14.8
Treppensteigen (Etagen)|qu|ge,wa|et|treppe|mx|Cardio|9.3
Treppensteigen (Stufen)|qu|ge,wa|stf|treppe|mx|Cardio|9.3
Schwimmen|lat|sv,tri,ba|mz|schwimm||Cardio|5.8
Laufband|qu|be,wa,ge|dz|band2|mx|Cardio|0
Gehen|wa|qu,ge|dz|geh||Cardio|3.8`.split('\n').map(z=>{const [n,p,s,t,h,g,gr,met]=z.split('|');return{n,p,s:s?s.split(','):[],t,h,g,...(gr?{gr,met:+met}:{})}});
const ALIAS={'bankdrücken':'Bankdrücken (Langhantel)','schulterdrücken':'Schulterdrücken (Langhantel)','trizepsdrücken':'Trizeps-Pushdown (Kabelzug)','latzug':'Latzug (Kabelzug)','rudern':'Vorgebeugtes Rudern (Langhantel)','bizepscurls':'Bizepscurl (Kurzhantel)','bizepscurl':'Bizepscurl (Kurzhantel)','liegestütze':'Liegestütz','klimmzüge':'Klimmzug','dips':'Trizeps-Dips','sit ups':'Sit-up','crunches':'Crunch','kniebeuge':'Squat (Langhantel)','kniebeugen':'Squat (Langhantel)','beinpresse':'Beinpresse (Maschine)','kreuzheben':'Kreuzheben (Langhantel)','wadenheben':'Wadenheben stehend (Maschine)','laufen':'Joggen','ruderergometer':'Rudermaschine','ski-ergometer':'Ski Erg'};

/* ---- Zeichnen ---- */
const INK='#15171c',G1='#8b919e',G2='#3b404b',ROT='#e8202c',ORA='#ff9d3b',r=n=>Math.round(n*10)/10,rad=d=>d*Math.PI/180;
const ikL=(S,Z,a,b)=>{const dx=Z[0]-S[0],dy=Z[1]-S[1],l=Math.hypot(dx,dy)||.01,d=Math.min(a+b-.05,Math.max(l,Math.abs(a-b)+1)),u=[dx/l,dy/l],w=Math.acos((a*a+d*d-b*b)/(2*a*d)),k=q=>[S[0]+a*(u[0]*Math.cos(w)-q*u[1]*Math.sin(w)),S[1]+a*(q*u[0]*Math.sin(w)+u[1]*Math.cos(w))];return{E:[S[0]+u[0]*d,S[1]+u[1]*d],k}};
const pfad=(...p)=>'M'+p.map(q=>r(q[0])+' '+r(q[1])).join('L');
const strich=(d,w,c,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const glied=(p,w,c)=>strich(pfad(...p),w+4,INK)+strich(pfad(...p),w,c);
const auf=(P,Q,f)=>[P[0]+(Q[0]-P[0])*f,P[1]+(Q[1]-P[1])*f];
/* Fleck auf einem Glied von f1 bis f2, seitlich um o versetzt (plus = Vorderseite) */
const fleck=(P,Q,f1,f2,o,w,c)=>{const l=Math.hypot(Q[0]-P[0],Q[1]-P[1])||1,n=[(Q[1]-P[1])/l*o,-(Q[0]-P[0])/l*o],a=auf(P,Q,f1),b=auf(P,Q,f2);return strich(pfad([a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]]),w,c)};
const weich=p=>{const n=p.length,g=i=>p[(i+n)%n];let s='M'+r(p[0][0])+' '+r(p[0][1]);for(let i=0;i<n;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);s+=`C${r(b[0]+(c[0]-a[0])/6)} ${r(b[1]+(c[1]-a[1])/6)} ${r(c[0]-(d[0]-b[0])/6)} ${r(c[1]-(d[1]-b[1])/6)} ${r(c[0])} ${r(c[1])}`}return s+'Z'};
/* Werte aus der Mitte von zwei Haltungen */
const misch=(a,b,f)=>typeof a==='number'&&typeof b==='number'?a+(b-a)*f:Array.isArray(a)&&Array.isArray(b)?a.map((x,i)=>x+(b[i]-x)*f):f<.5?(a??b):(b??a);
/* L: {skin,hair,frisur,pants,shoe,eye,bart,brille,kopf,band} */
function kopf(v,x,y,w,L){
 const lang=[1,7].includes(L.frisur),st='stroke="'+INK+'" stroke-width="2" stroke-linejoin="round"',h=`fill="${L.hair}" ${st}`,glatz=L.frisur===3,band=L.kopf===1?`<path d="M-14-6Q0-10 14-6" fill="none" stroke="${INK}" stroke-width="6.500"/><path d="M-14-6Q0-10 14-6" fill="none" stroke="${L.band}" stroke-width="4"/>`:'';
 const cap=L.kopf===2,locken=L.frisur===2?[-11,-5,2,8].map(q=>`<circle cx="${q}" cy="${-11+Math.abs(q)*.25}" r="5.500" ${h}/>`).join(''):'';
 const zopf=L.frisur===8?`<path d="M-11-9Q-25-10-22 9Q-15 6-11-1Z" ${h}/>`:L.frisur===6?`<circle cx="${v==='s'?-10:0}" cy="-17" r="6" ${h}/>`:'';
 let o='';
 if(v==='s')o=`${lang?`<path d="M-9-10Q-20 2-15 ${L.frisur===1?18:11}Q-7 ${L.frisur===1?18:12}-3 6Z" ${h}/>`:''}${zopf}<circle r="14" fill="${L.skin}" ${st}/>${L.bart===1||L.bart===4?`<path d="M2 13.800A14 14 0 0 0 13.500 4Q7 6 ${L.bart===4?6:-1} 7Z" ${h}/>`:''}${glatz||cap?'':L.frisur===4?`<path d="M11-9A14 14 0 1 0-12 8Q-6-3 11-9Z" fill="${L.hair}" opacity=".55"/>`:`<path d="M12.500-7A14.500 14.500 0 1 0-12 8.500Q-7 5-6-2Q4-4 12.500-7Z" ${h}/>`}${glatz||cap?'':locken}<circle cx="-3" cy="2" r="2.800" fill="${L.skin}" stroke="${INK}" stroke-width="1.500"/><circle cx="7.500" cy="-1" r="1.900" fill="${INK}"/>${L.brille?`<path d="M3-4h9v7h-9zM3-1h-6" fill="${L.brille===2?INK:'none'}" stroke="${INK}" stroke-width="1.600"/>`:''}<path d="M7 7q3 .500 5-1.500" fill="none" stroke="${INK}" stroke-width="1.800" stroke-linecap="round"/>${band}${cap?`<path d="M-14-3Q-14-17 0-17T13-6L22-4Q22-1 13-2Z" fill="${L.band}" ${st}/>`:''}`;
 else if(v==='f')o=`${lang?`<path d="M-14-6Q-20 8-15 ${L.frisur===1?18:11}H15Q20 8 14-6Z" ${h}/>`:''}${zopf}<circle r="14" fill="${L.skin}" ${st}/>${L.bart===1?`<path d="M-13 4Q0 9 13 4Q12 15 0 15T-13 4Z" ${h}/>`:''}${glatz||cap?'':`<path d="M-14 0Q-16-16 0-16T14 0Q8-8-2-8T-14 0Z" ${h}/>`}${glatz||cap?'':locken}<circle cx="-5" cy="0" r="1.900" fill="${INK}"/><circle cx="5" cy="0" r="1.900" fill="${INK}"/>${L.brille?`<path d="M-10-3h8v6h-8zM2-3h8v6h-8zM-2-1h4" fill="${L.brille===2?INK:'none'}" stroke="${INK}" stroke-width="1.500"/>`:''}<path d="M-4 7q4 3 8 0" fill="none" stroke="${INK}" stroke-width="1.800" stroke-linecap="round"/>${band}${cap?`<path d="M-15-4Q-14-18 0-18T15-4Q0-9-15-4Z" fill="${L.band}" ${st}/>`:''}`;
 else o=`<circle r="14" fill="${L.skin}" ${st}/>${glatz||cap?'':`<path d="M-14.500 0Q-16-16 0-16T14.500 0Q13 ${lang?22:9} 0 ${lang?20:8}T-14.500 0Z" ${h} ${L.frisur===4?'fill-opacity=".6"':''}/>`}${glatz||cap?'':locken}${L.frisur===8?`<path d="M-5-4Q-7 18 0 22Q7 18 5-4Z" ${h}/>`:L.frisur===6?`<circle cy="-15" r="6" ${h}/>`:''}${band}${cap?`<path d="M-15 0Q-15-18 0-18T15 0Q0 4-15 0Z" fill="${L.band}" ${st}/>`:''}`;
 return `<g transform="translate(${r(x)} ${r(y)}) rotate(${r(w)})">${o}</g>`;
}
const zahlen=s=>s.split(',').map(Number);
function moebel(d){return (d||'').split(' ').filter(Boolean).map(z=>{const [a,b]=z.split(':'),n=zahlen(b||'');
 if(a==='pad'){const m=[(n[0]+n[2])/2,(n[1]+n[3])/2],steil=Math.abs(n[3]-n[1])>Math.abs(n[2]-n[0])*1.5;return(steil?'':strich(pfad(m,[m[0],186]),4,G1))+strich(pfad([n[0],n[1]],[n[2],n[3]]),10,INK)+strich(pfad([n[0],n[1]],[n[2],n[3]]),6.500,G2)}
 if(a==='lin')return strich(pfad([n[0],n[1]],[n[2],n[3]]),5,G1);
 if(a==='kreis')return `<circle cx="${n[0]}" cy="${n[1]}" r="${n[2]}" fill="none" stroke="${G2}" stroke-width="5"/>`;
 if(a==='bar')return `<circle cx="${n[0]}" cy="${n[1]}" r="4.500" fill="${G1}" stroke="${INK}" stroke-width="2"/>`;
 if(a==='fbar')return strich(pfad([42,n[0]],[158,n[0]]),5,G1);
 if(a==='box')return `<rect x="${n[0]}" y="${n[1]}" width="${n[2]}" height="${n[3]}" rx="3" fill="${G1}" stroke="${INK}" stroke-width="2"/>`;return''}).join('')}
const turm=(x,h=-20)=>`<rect x="${r(Math.min(186,Math.max(-2,x-8)))}" y="${h}" width="16" height="${186-h}" rx="3" fill="#c3c8d2" stroke="${G1}" stroke-width="2"/><rect x="${r(Math.min(188,Math.max(0,x-6)))}" y="126" width="12" height="52" fill="${G2}"/>`;
function bild(e,L,f=1,rahmen=true){
 const [basis,a,b,d]=T[e.h]||T.zeigen,A={...basis,...a},B={...A,...b},P={};for(const k of new Set([...Object.keys(A),...Object.keys(B)]))P[k]=misch(A[k],B[k],f);
 const v=P.v,t=P.t||0,s=v==='s',ger=(e.g||'').split(' ').filter(Boolean),hat=x=>ger.includes(x),mit=x=>{const q=ger.find(y=>y.startsWith(x+':'));return q&&zahlen(q.slice(x.length+1))};
 const M={};for(const m of e.s||[])M[m]=ORA;M[e.p]=ROT;const mu=(k,...x)=>M[k]?fleck(...x,M[k]):'';
 const skin=L.skin,fern=`color-mix(in srgb,${skin} 80%,#000)`,hose=L.pants,hoseF=`color-mix(in srgb,${hose} 75%,#000)`,top='#f2f3f6';
 const up=[Math.sin(rad(t)),-Math.cos(rad(t))],vor=[Math.cos(rad(t)),Math.sin(rad(t))],p=P.p,at=(l,q=0)=>[p[0]+up[0]*l+vor[0]*q,p[1]+up[1]*l+vor[1]*q],hals=at(54),z=P.z||0,kd=t+(P.k||0),kp=[hals[0]+Math.sin(rad(kd))*20,hals[1]-Math.cos(rad(kd))*20];
 const hand=(H,q)=>H==='k'?(s?[kp[0]-vor[0]*4+up[0]*8,kp[1]-vor[1]*4+up[1]*8]:[kp[0]+vor[0]*17*q,kp[1]+vor[1]*17*q]):H==='b'?at(38,18):H;
 const S1=s?at(50+z,0):at(50+z,17),S2=s?at(50+z,0):at(50+z,-17),U1=s?p:at(-1,8),U2=s?p:at(-1,-8),spiegel=Q=>Array.isArray(Q)?[200-Q[0],Q[1]]:Q;
 const H1=hand(P.H||[S1[0],S1[1]+50],1),Hz=P.H2?hand(P.H2,-1):s?H1:hand(spiegel(P.H),-1),F1=P.F||[p[0],180],F2=P.F2||(s?F1:spiegel(F1));
 const gelenk=(S,Z,l1,l2,q,art)=>{const i=ikL(S,Z,l1,l2);let K;if(s)K=i.k(art==='arm'?(P.e===-1?-1:1):-1);else{const c=[i.k(1),i.k(-1)],w=art==='arm'?P.e:0,m=w==='u'?x=>x[1]:w==='o'?x=>-x[1]:x=>q*(x[0]*vor[0]+x[1]*vor[1]);K=m(c[0])>m(c[1])?c[0]:c[1]}return[S,K,i.E]};
 const a1=gelenk(S1,H1,27,26,1,'arm'),a2=gelenk(S2,Hz,27,26,-1,'arm'),b1=gelenk(U1,F1,40,40,1,'bein'),b2=gelenk(U2,F2,40,40,-1,'bein');
 const arm=(g,c,nah,q)=>`${glied(g,10,c)}${nah?`${s?mu('bi',g[0],g[1],.35,.85,2.500,5)+mu('tri',g[0],g[1],.3,.85,-2.500,5)+mu('ua',g[1],g[2],.15,.65,0,6):mu(v==='f'?'bi':'tri',g[0],g[1],.4,.85,0,6)+mu(v==='f'?'tri':'bi',g[0],g[1],.4,.85,q*3.200,3.500)+mu('ua',g[1],g[2],.15,.65,0,6)}${['ss',s||v==='f'?'sv':'sh',s?'sh':v==='f'?'sh':'sv'].map((k,i)=>M[k]?`<circle cx="${r(g[0][0]+(s?vor[0]*[0,3,-3][i]:vor[0]*q*[2,-1,2][i]))}" cy="${r(g[0][1]+(s?vor[1]*[0,3,-3][i]:vor[1]*q*[2,-1,2][i])+(i?1:0))}" r="${i?4.200:5}" fill="${M[k]}"/>`:'').reverse().join('')}`:''}<circle cx="${r(g[2][0])}" cy="${r(g[2][1])}" r="5.500" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
 const bein=(g,c,h,nah,q)=>{const l=Math.hypot(g[2][0]-g[1][0],g[2][1]-g[1][1])||1,ri=[(g[2][0]-g[1][0])/l,(g[2][1]-g[1][1])/l],fu=s?[ri[1],-ri[0]]:[q*.45,.35],an=g[2];
  return `${strich(pfad(an,[an[0]+fu[0]*10,an[1]+fu[1]*10]),13,INK)}${strich(pfad(an,[an[0]+fu[0]*10,an[1]+fu[1]*10]),9,L.shoe)}${strich(pfad(g[1],an),14,INK)}${strich(pfad(g[0],g[1]),20,INK)}${strich(pfad(g[1],an),10,c)}${strich(pfad(g[0],g[1]),16,c)}${strich(pfad(g[1],auf(g[1],an,.4)),10,c)}${strich(pfad(g[0],auf(g[0],g[1],L.lang?.95:.5)),16,h)}${L.lang?strich(pfad(g[1],auf(g[1],an,.75)),10,h):''}${nah?(s?mu('qu',g[0],g[1],.4,.9,4,6)+mu('be',g[0],g[1],.4,.9,-4,6)+mu('wa',g[1],an,.12,.5,-2.500,5):mu(v==='f'?'qu':'be',g[0],g[1],.45,.9,0,8)+mu('ad',g[0],g[1],.35,.75,-q*4,4)+(v==='f'?mu('wa',g[1],an,.15,.55,q*3,4):'')+(v==='r'?mu('wa',g[1],an,.12,.55,0,6):'')):''}`};
 /* Rumpf */
 const breit=s?[[0,-11,11],[14,-9.500,10],[30,-10.500,12],[44,-11,12.500],[53,-6,6]]:[[-3,-15,15],[14,-13.500,13.500],[34,-17,17],[49+z*.6,-17,17],[55,-7,7]],um=[...breit.map(([l,x])=>at(l,x)),...breit.map(([l,,x])=>at(l,x)).reverse()];
 const punkt=(k,l,q,rx,ry)=>M[k]?`<ellipse cx="${r(at(l,q)[0])}" cy="${r(at(l,q)[1])}" rx="${rx}" ry="${ry}" fill="${M[k]}" transform="rotate(${r(t)} ${r(at(l,q)[0])} ${r(at(l,q)[1])})"/>`:'',paar=(...x)=>punkt(...x)+punkt(x[0],x[1],-x[2],x[3],x[4]);
 const rumpf=`<path d="${weich(um)}" fill="${top}" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round"/>${s?
  punkt('brm',39,7,4.500,7)+punkt('bro',43,6,4.500,4)+punkt('bru',34,7,4.500,4)+punkt('ba',18,6,3.800,10)+punkt('bs',19,0,4,8)+punkt('lat',30,-6,4.200,9)+punkt('or',42,-7,4,6.500)+punkt('tra',50,-5,4,4.500)+punkt('ur',13,-6,3.500,7)
  :v==='f'?paar('brm',38,7,6.500,5.500)+paar('bro',43,7,6.500,3.500)+paar('bru',33,7,6.500,3.500)+punkt('ba',17,0,5,12)+paar('bs',17,9.500,3,9)+paar('lat',29,14,2.500,7)+paar('tra',53+z*.4,8,5,3)+paar('or',44,13,2,3)
  :paar('lat',28,9,5.500,10)+paar('or',42,7,6,5.500)+punkt('tra',50,0,9,5)+paar('ur',11,5,3.500,7)+paar('bs',16,11.500,2.500,7)}`;
 const huefte=`<circle cx="${r(p[0])}" cy="${r(p[1])}" r="${s?9:12}" fill="${hose}"/>${s?punkt('ge',-1,-6,5,7)+punkt('hb',-1,6,4,5.500)+punkt('gm',4,-1,4,5):v==='r'?paar('ge',-3,6.500,5.500,5.500)+paar('gm',3,11,3.500,5):paar('hb',-1,7,4,5)+paar('gm',2,11.500,3.500,6)+(M.ge&&v==='f'?paar('ge',-5,12.500,2.500,5):'')}`;
 const nack=glied([at(50),[hals[0]+Math.sin(rad(kd))*8,hals[1]-Math.cos(rad(kd))*8]],9,skin)+(M.na?strich(pfad(hals,[hals[0]+Math.sin(rad(kd))*7,hals[1]-Math.cos(rad(kd))*7]),8,M.na):'');
 /* Geräte */
 const h=a1[2],h2=a2[2],mitte=[(h[0]+h2[0])/2,(h[1]+h2[1])/2],scheibe=(x,y,q=14)=>`<circle cx="${r(x)}" cy="${r(y)}" r="${q}" fill="${G2}" stroke="${INK}" stroke-width="2"/><circle cx="${r(x)}" cy="${r(y)}" r="${r(q*.28)}" fill="${G1}"/>`;
 const seilZu=(H,Z,c='#4b515e',w=2.200)=>strich(pfad(H,Z),w,c),hinten=[],vorn=[];
 const haende=s?[h]:[h,h2];
 if(hat('m'))hinten.push(s?turm(kp[0]<100&&t>-60?12:180):turm(8)+turm(192)+strich(pfad([8,-18],[192,-18]),5,G1));
 let q;if(q=mit('mp')){for(const x of s?[q[0]]:[30,170])hinten.push(strich(pfad([x,-22],[x,186]),4,G1))}
 if(q=mit('k')){for(const [x,H] of s?[[q[0],h]]:[[q[0],h],[200-q[0],h2]]){if(s||q[0]>150)hinten.push(turm(x<100?x-6:x+6));hinten.push(seilZu(H,[x,q[1]]))}}
 if(q=mit('kx')){hinten.push(turm(q[0]+4),turm(196-q[0]),seilZu(h,[200-q[0],q[1]]),seilZu(h2,q))}
 if(q=mit('k1')){hinten.push(q[1]<-20?strich(pfad([60,-24],[190,-24]),5,G1):turm(q[0]));hinten.push(seilZu(h,q))}
 if(q=mit('kc')){hinten.push(q[1]<0?strich(pfad([40,-24],[160,-24]),5,G1):'');hinten.push(seilZu(mitte,q))}
 if(q=mit('g')){for(const [x,H] of s?[[q[0],h]]:[[q[0],h],[200-q[0],h2]])(s?vorn:hinten).push(seilZu(H,[x,q[1]],'#1f9d63',4))}
 if(hat('gg'))vorn.push(seilZu(h,h2,'#1f9d63',4));
 if(hat('gf')){hinten.push(seilZu([92,-8],[94,b1[2][1]+4],'#1f9d63',4),seilZu([108,-8],[106,b1[2][1]+4],'#1f9d63',4));vorn.push(seilZu([92,b1[2][1]+7],[108,b1[2][1]+7],'#1f9d63',5))}
 if(hat('hilfe')){const y=Math.max(b1[2][1],b2[2][1])+10;hinten.push(turm(s?180:180),strich(pfad([s?56:78,y],[178,y]),9,INK),strich(pfad([s?56:78,y],[178,y]),5.500,'#1f9d63'))}
 if(q=mit('u')){hinten.push(seilZu(h,q,'#e3a400',3.500))}
 if(q=mit('uf')){hinten.push(seilZu(b1[2],q,'#e3a400',3.500))}
 if(hat('rg')){for(const H of haende){hinten.push(s?'':seilZu(H,[H[0],-24],'#e3a400',3.500));if(s)hinten.push(seilZu(H,[H[0],-24],'#e3a400',3));vorn.push(`<circle cx="${r(H[0])}" cy="${r(H[1])}" r="8" fill="none" stroke="#a9743c" stroke-width="3.500"/>`)}}
 if(hat('lh')||hat('sz')||hat('lhr')){const H=hat('lhr')?[S1[0]-vor[0]*9+up[0]*4,S1[1]-vor[1]*9+up[1]*4]:h,gr=hat('sz')?10:15;if(s)hinten.push(''),vorn.push(['n',scheibe(H[0],H[1],gr)]);else vorn.push(strich(pfad([26,h2[1]],[174,h[1]]),4.500,INK)+strich(pfad([26,h2[1]],[174,h[1]]),2,G1)+[[34,h2[1]],[166,h[1]]].map(([x,y])=>`<rect x="${x-4}" y="${r(y-15)}" width="8" height="30" rx="2.500" fill="${G2}" stroke="${INK}" stroke-width="2"/>`).join(''))}
 const kh=(H,w=0)=>`<g transform="translate(${r(H[0])} ${r(H[1])}) rotate(${w})"><path d="M-9 0H9" stroke="${G1}" stroke-width="4"/><rect x="-14" y="-7" width="8" height="14" rx="2.500" fill="${G2}" stroke="${INK}" stroke-width="2"/><rect x="6" y="-7" width="8" height="14" rx="2.500" fill="${G2}" stroke="${INK}" stroke-width="2"/></g>`;
 if(hat('kh'))for(const H of haende)vorn.push(kh(H));if(hat('kh1'))vorn.push(kh(h));if(hat('khm'))vorn.push(kh(mitte,90));
 const kb=H=>`<path d="M${r(H[0]-6)} ${r(H[1]+9)}Q${r(H[0]-8)} ${r(H[1]-4)} ${r(H[0])} ${r(H[1]-4)}T${r(H[0]+6)} ${r(H[1]+9)}" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="${r(H[0])}" cy="${r(H[1]+15)}" r="9.500" fill="${G2}" stroke="${INK}" stroke-width="2"/>`;
 if(hat('kb'))for(const H of P.H2&&!s?[h]:haende)vorn.push(kb(H));if(hat('kbm'))vorn.push(kb(e.h==='atw'?h:mitte));
 if(hat('sch'))vorn.push(['n',scheibe(s?h[0]+2:mitte[0],h[1],13)]);
 if(hat('stange')){if(s)vorn.push(`<circle cx="${r(h[0])}" cy="${r(h[1])}" r="4" fill="${G1}" stroke="${INK}" stroke-width="2"/>`);else vorn.push(strich(pfad([h2[0]-10,h2[1]],[h[0]+10,h[1]]),5,INK)+strich(pfad([h2[0]-10,h2[1]],[h[0]+10,h[1]]),2,G1))}
 if(hat('gr'))for(const H of P.H2&&!s&&e.h!=='rot'?[h]:haende)vorn.push(strich(pfad([H[0],H[1]-6],[H[0],H[1]+6]),5.500,INK)+strich(pfad([H[0],H[1]-6],[H[0],H[1]+6]),2,G1));
 if(hat('seil'))vorn.push(strich(pfad([h[0],h[1]-3],[h[0]-2,h[1]+10]),5,'#a9743c'));
 if(hat('roll')){const y=h[1]+30+70*(1-f);vorn.push(seilZu(h,[h[0],y]),scheibe(h[0],y+10,11),strich(pfad([h[0]-1,h[1]-7],[h[0]+1,h[1]+7]),7,G1))}
 if(hat('rad'))vorn.push(['n',scheibe(h[0],h[1]+2,12)]);
 if(q=mit('lm')){hinten.push(strich(pfad(h,q),5,INK)+strich(pfad(h,q),2.500,G1));const k=auf(h,q,q[0]<100?-.12:.12);vorn.push(['n',scheibe(...k,11)])}
 if(hat('lmf'))hinten.push(strich(pfad(mitte,[100,184]),5,INK)+strich(pfad(mitte,[100,184]),2.500,G1)+scheibe(...auf(mitte,[100,184],.14),10));
 if(hat('khh'))vorn.push(kh(at(2,16)));
 if(hat('rp'))vorn.push(['h',strich(pfad(at(2,-15),at(54,-15)),11,INK)+strich(pfad(at(2,-15),at(54,-15)),7,G2)]);
 if(hat('gurt'))vorn.push(seilZu(at(2,8),[p[0]+10,p[1]+22]),scheibe(p[0]+10,p[1]+30,11));
 if(q=mit('kf')){hinten.push(turm(q[0]));vorn.push(seilZu(b1[2],q),strich(pfad([b1[2][0]-5,b1[2][1]],[b1[2][0]+5,b1[2][1]]),6,INK))}
 if(hat('roll2')||hat('roll2h')){for(const [g,z] of s?[[b1,1]]:[[b1,1],[b2,-1]]){const F=s?auf(g[1],g[2],.86):g[1],l=Math.hypot(g[2][0]-g[1][0],g[2][1]-g[1][1])||1,o=hat('roll2h')?-1:1,n=s?[(g[2][1]-g[1][1])/l*11*o,-(g[2][0]-g[1][0])/l*11*o]:[z*(e.h==='addm'?-11:11),0];vorn.push(`<circle cx="${r(F[0]+n[0])}" cy="${r(F[1]+n[1])}" r="7" fill="${G2}" stroke="${INK}" stroke-width="2"/>`)}}
 if(hat('gk'))vorn.push(seilZu(auf(b1[0],b1[1],.85),auf(b2[0],b2[1],.85),'#1f9d63',4.500));
 if(hat('knie'))vorn.push(scheibe(b1[1][0]-2,b1[1][1]-15,11));
 if(hat('sack'))vorn.push(['n',strich(pfad(at(56,14),at(38,17)),20,INK)+strich(pfad(at(56,14),at(38,17)),16,'#a9743c')]);
 if(hat('ball'))vorn.push(`<circle cx="${r(h[0]+8)}" cy="${r(h[1]+(f>.5&&e.h==='wallb'?-8:4))}" r="11" fill="#a9743c" stroke="${INK}" stroke-width="2"/>`);
 if(hat('zug')){vorn.push(seilZu(h,[160,172],'#a9743c',4))}
 if(hat('tau'))for(const [H,c,z] of [[h,'#7a4f22',1],[h2,'#a9743c',-1]]){const w=(H[1]-91)*.5;vorn.push(`<path d="M${r(H[0])} ${r(H[1])}C146 ${r(H[1]-w)} 150 ${r(136+w)} 166 150T200 184" fill="none" stroke="${c}" stroke-width="4.500" stroke-linecap="round"/>`)}
 if(hat('sprung')){const y=f<.5?-24:188;(f<.5?hinten:vorn).push(`<path d="M${r(h2[0])} ${r(h2[1])}C${f<.5?`6 ${y-20} 194 ${y-20}`:`40 ${y+14} 160 ${y+14}`} ${r(h[0])} ${r(h[1])}" fill="none" stroke="#e3a400" stroke-width="3"/>`)}
 if(hat('ruck'))vorn.push(['h',strich(pfad(at(18,-17),at(44,-17)),17,INK)+strich(pfad(at(18,-17),at(44,-17)),13,'#1f7a4d')]);
 if(hat('roller'))for(const g of [b2,b1])vorn.push(['n',[-3,4,11].map(x=>`<circle cx="${r(g[2][0]+x)}" cy="${r(g[2][1]+9)}" r="3.200" fill="${G1}" stroke="${INK}" stroke-width="1.500"/>`).join('')]);
 if(hat('ski')){hinten.push(strich('M40 188H150Q160 188 164 180',5,'#1c45bf'));vorn.push(strich(pfad([h[0]+3,h[1]-6],[h[0]-34,h[1]+66]),3,G1))}
 if(hat('platte')){const x=auf(b1[1],b1[2],1.18);hinten.push(strich(pfad([x[0]-14,x[1]-26],[x[0]+12,x[1]+18]),9,G2))}
 if(hat('gw')){if(['dips','klimm','chin'].includes(e.h)){hinten.push('');vorn.push(seilZu([p[0]+(s?4:0),p[1]+6],[p[0]+(s?4:0),p[1]+36]),scheibe(p[0]+(s?4:0),p[1]+44,11))}else if(e.h==='push')hinten.push(scheibe(...at(36,-19),11));else vorn.push(['n',scheibe(...at(36,17),11)])}
 if(hat('gwk'))vorn.push(scheibe(kp[0]+Math.cos(rad(kd))*(e.h==='nackv'?15:-15),kp[1]+Math.sin(rad(kd))*(e.h==='nackv'?15:-15),10));
 const vh=vorn.filter(x=>x[0]==='n').map(x=>x[1]).join(''),vr=vorn.filter(x=>x[0]==='h').map(x=>x[1]).join(''),vv=vorn.filter(x=>!Array.isArray(x)).join('');
 const fig=s?`${vr}${arm(a2,fern,false,-1)}${bein(b2,fern,hoseF,false,-1)}${nack}${rumpf}${bein(b1,skin,hose,true,1)}${huefte}${kopf(v,...kp,kd,L)}${vh}${arm(a1,skin,true,1)}`
  :v==='r'?`${bein(b1,skin,hose,true,1)}${bein(b2,skin,hose,true,-1)}${nack}${rumpf}${huefte}${arm(a1,skin,true,1)}${arm(a2,skin,true,-1)}${kopf(v,...kp,kd,L)}${vh}`
  :`${bein(b1,skin,hose,true,1)}${bein(b2,skin,hose,true,-1)}${nack}${rumpf}${huefte}${kopf(v,...kp,kd,L)}${vh}${arm(a1,skin,true,1)}${arm(a2,skin,true,-1)}`;
 return `${rahmen?'<circle cx="100" cy="86" r="128" fill="#e6e9ef"/>':''}<ellipse cx="100" cy="190" rx="88" ry="5" fill="${INK}" opacity=".12"/>${hinten.join('')}${moebel(d)}${fig}${vv}`;
}
/* Phase für das kleine Bild: die Haltung, an der man die Übung erkennt, nicht das bloße Stehen */
const pose=e=>{const [b,A,B]=T[e.h]||T.zeigen,a={...b,...A},c={...a,...B},still=!a.F||!c.F||Math.abs(a.p[1]-c.p[1])>8;return(e.gr||/^(ge|be|qu)$/.test(e.p))&&still&&a.p&&c.p&&a.p[1]>c.p[1]+2&&Math.abs(c.t||0)<=10&&!/^(box[js]|step|ghr|aero|stoss|treppe)$/.test(e.h)?0:1};
return{MUS,GRUPPE,TYP,KAT,ALIAS,T,pose,bild,kopf,blob:weich,ROT,ORA};
})();
