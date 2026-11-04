/* Eigenbeitraege (origin:'own') und Animationen (t:'anim').
   Eigenbeitraege sind von uns verfasst, nicht IFA- oder Foliensatztext,
   und tragen bis zur fachlichen Freigabe ein sichtbares Badge. */
const {JSDOM}=require('jsdom'); const fs=require('fs'); const path=require('path');
const DIR=path.resolve(__dirname,'..');
let pass=0,fail=0; const ok=(c,m)=>{c?pass++:fail++;console.log((c?'  PASS ':'  FAIL ')+m);};

function app(){
  const mem={};
  const dom=new JSDOM(fs.readFileSync(DIR+'/index.html','utf8'),{runScripts:'outside-only',url:'https://x/'});
  const w=dom.window;
  Object.defineProperty(w,'localStorage',{value:{getItem:k=>mem[k]??null,setItem:(k,v)=>mem[k]=v,removeItem:k=>delete mem[k]}});
  w.confirm=()=>true; w.scrollTo=()=>{}; w.print=()=>{};
  ['i18n','data-content','data-questions'].forEach(f=>w.eval(fs.readFileSync(DIR+'/assets/js/'+f+'.js','utf8')));
  return w;
}
const start=w=>w.eval(fs.readFileSync(DIR+'/assets/js/app.js','utf8'));
const clk=(w,s)=>{const n=w.document.querySelector(s); if(!n) throw new Error('nicht gefunden: '+s); n.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));};

console.log('\n== Darstellung ==');
{
  const w=app();
  w.IFA_CONTENT.find(c=>c.id===3).blocks.unshift(
    {t:'note',origin:'own',k:'test-note',h:{de:'Testnotiz',en:'Test note'},x:{de:'Text',en:'Text'}},
    {t:'anim',origin:'own',k:'test-anim',src:'anim/test',h:{de:'Testanimation',en:'Test animation'},
     x:{de:'Unterzeile',en:'Subline'},steps:{de:['Erster','Zweiter'],en:['First','Second']}},
    {t:'video',origin:'own',k:'test-video',src:'video/test',slow:4,h:{de:'Testvideo',en:'Test video'},
     steps:{de:['A','B'],en:['A','B']},at:[0,1]});
  start(w);
  const d=w.document;
  clk(w,'[data-go="level:R"]'); clk(w,'[data-go="chapter:R:3"]');
  const own=d.querySelectorAll('.badge.own');
  ok(own.length===3,'Notiz, Animation und Video tragen das Eigenbeitrag-Badge, ist: '+own.length);
  ok(/Eigenbeitrag/.test(own[0].textContent),'Badge-Text deutsch');
  ok(own[0].title.length>20,'Badge erklaert sich im Tooltip');
  const fig=d.querySelector('.figure.anim');
  ok(!!fig,'Animation als eigene Abbildung');
  ok(fig&&fig.querySelector('img').getAttribute('src')==='assets/img/anim/test.svg','SVG-Pfad aus src');
  const li=fig?[...fig.querySelectorAll('.anim-steps li')].map(l=>l.textContent):[];
  ok(li.join('|')==='Erster|Zweiter','Schrittliste deutsch, ist: '+li.join('|'));
  clk(w,'[data-lang="en"]');
  const fig2=d.querySelector('.figure.anim');
  ok(/Own content/.test(d.querySelector('.badge.own').textContent),'Badge-Text englisch');
  ok([...fig2.querySelectorAll('.anim-steps li')].map(l=>l.textContent).join('|')==='First|Second','Schrittliste englisch');
  ok(/Test animation/.test(fig2.textContent),'Titel englisch');
  /* Video */
  const vf=d.querySelector('.figure.vid'); const v=vf&&vf.querySelector('video');
  ok(!!v,'Video als eigene Abbildung');
  ok(v&&v.hasAttribute('muted')&&v.hasAttribute('playsinline')&&v.hasAttribute('loop'),'Video: muted, playsinline, loop');
  ok(v&&v.getAttribute('src')==='assets/video/test.mp4'&&v.getAttribute('poster')==='assets/video/test.jpg','Video: src und poster');
  const bt=[...vf.querySelectorAll('.vid-speed button')].map(b=>b.textContent).join('|');
  ok(bt==='Real speed|Slow motion','Tastenbeschriftung englisch, ist: '+bt);
  clk(w,'[data-lang="de"]');
  const vf2=d.querySelector('.figure.vid'); const v2=vf2.querySelector('video');
  ok([...vf2.querySelectorAll('.vid-speed button')].map(b=>b.textContent).join('|')==='Normal|Zeitlupe','Tastenbeschriftung deutsch');
  /* Standard ist echte Geschwindigkeit: Normal vorgewaehlt, und beim Laden
     (Browser setzen playbackRate dann zurueck) wird die Rate erneut gesetzt */
  ok(vf2.querySelector('[data-speed="real"]').classList.contains('on')&&!vf2.querySelector('[data-speed="slow"]').classList.contains('on'),'Normal ist vorgewaehlt');
  v2.playbackRate=1; v2.dispatchEvent(new w.Event('loadedmetadata'));
  ok(v2.playbackRate===4,'nach dem Laden echte Geschwindigkeit, ist: '+v2.playbackRate);
  vf2.querySelector('[data-speed="real"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  ok(v2.playbackRate===4,'Normal: playbackRate 4, ist: '+v2.playbackRate);
  ok(vf2.querySelector('[data-speed="real"]').classList.contains('on')&&!vf2.querySelector('[data-speed="slow"]').classList.contains('on'),'Normal markiert');
  vf2.querySelector('[data-speed="slow"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
  ok(v2.playbackRate===1,'Zeitlupe: playbackRate 1');
  v2.dispatchEvent(new w.Event('play'));
  ok(v2.playbackRate===1,'gewaehlte Zeitlupe bleibt beim erneuten Abspielen');
  Object.defineProperty(v2,'currentTime',{value:1.2,configurable:true});
  v2.dispatchEvent(new w.Event('timeupdate'));
  const vl=[...vf2.querySelectorAll('.anim-steps li')];
  ok(!vl[0].classList.contains('on')&&vl[1].classList.contains('on'),'Schrittliste folgt der Videozeit');
}

console.log('\n== Inhalte im Datenbestand ==');
{
  const w={}; new Function('window',fs.readFileSync(DIR+'/assets/js/data-content.js','utf8'))(w);
  const C=w.IFA_CONTENT;
  const ch=n=>C.find(c=>c.id===n).blocks;
  const own=C.flatMap(c=>c.blocks).filter(b=>b.origin==='own');
  const keys=['sr-grundposition','sr-angabe','anim-sprungangabe','video-angabe-verdeckt','sr-rueckschlag',
              'video-pfosten','video-sr-pfosten-1','video-sr-pfosten-2',
              'anim-blick-angabe','video-blick-rueckschlag','video-blick-block'];
  ok(own.map(b=>b.k).sort().join()===keys.slice().sort().join(),'genau die elf Eigenbeitraege, ist: '+own.map(b=>b.k));
  ok(own.every(b=>b.h&&b.h.de&&b.h.en),'jeder Eigenbeitrag hat zweisprachige Ueberschrift');
  ok(own.filter(b=>b.t==='note').every(b=>b.x.de&&b.x.en),'jede eigene Erlaeuterung ist zweisprachig');
  ok(own.filter(b=>b.steps).every(b=>b.steps.de.length&&b.steps.de.length===b.steps.en.length),
     'jede Animation hat gleich viele Schritte in beiden Sprachen');
  const nachKey=(blocks,k)=>blocks[blocks.findIndex(b=>b.k===k)-1];
  const i924=ch(9).findIndex(b=>b.n==='9.2.4');
  ok(ch(9).slice(i924+1,i924+9).map(b=>b.k).join()==='sr-grundposition,sr-angabe,anim-sprungangabe,video-angabe-verdeckt,sr-rueckschlag,video-pfosten,video-sr-pfosten-1,video-sr-pfosten-2',
     'Kap. 9: acht Bloecke direkt nach Regel 9.2.4');
  ok(!C.find(c=>c.id===9).slots.some(s=>s.de==='Positionierung des Schiedsrichters am Pfosten'),'Kap. 9: Platzhalter Pfosten entfernt');
  ok(nachKey(ch(6),'anim-blick-angabe').h.de==='Standort je nach Angabetyp','Kap. 6: Blickfolge nach „Standort je nach Angabetyp“');
  ok(nachKey(ch(7),'video-blick-rueckschlag').h.de==='Standort beim Rückschlag','Kap. 7: Blickfolge nach „Standort beim Rückschlag“');
  ok(nachKey(ch(7),'video-blick-block').h.de==='Blickfolge beim Block','Kap. 7: Animation nach „Blickfolge beim Block“');
  const sr=own.filter(b=>b.k==='sr-angabe'||b.k==='sr-rueckschlag');
  ok(sr.every(b=>/beide sind valide/.test(b.x.de)&&/both are valid/.test(b.x.en)),
     'Angabe und Rueckschlag nennen beide Standorte als valide');
  ok(/Schiedsrichterzone/.test(own.find(b=>b.k==='sr-grundposition').x.de),'Grundposition verweist auf die Schiedsrichterzone');
  ok(/woanders/.test(own.find(b=>b.k==='video-blick-block').steps.de[3]),'Block: Leine auch nach dem Ball weiter beobachten');
}

console.log('\n== Videodateien ==');
{
  const w={}; new Function('window',fs.readFileSync(DIR+'/assets/js/data-content.js','utf8'))(w);
  const vids=w.IFA_CONTENT.flatMap(c=>c.blocks).filter(b=>b.t==='video');
  vids.forEach(b=>{
    ok(fs.existsSync(DIR+'/assets/'+b.src+'.mp4')&&fs.existsSync(DIR+'/assets/'+b.src+'.jpg'),b.src+': mp4 und jpg vorhanden');
    if(b.at) ok(b.at.length===b.steps.de.length&&b.at.every((t,i)=>i===0||t>b.at[i-1]),b.k+': at passt zu den Schritten und steigt');
  });
}

console.log('\n== Animationsdateien ==');
{
  const w={}; new Function('window',fs.readFileSync(DIR+'/assets/js/data-content.js','utf8'))(w);
  const anims=w.IFA_CONTENT.flatMap(c=>c.blocks).filter(b=>b.t==='anim');
  anims.forEach(b=>{
    const f=DIR+'/assets/img/'+b.src+'.svg';
    if(!fs.existsSync(f)){ ok(false,b.src+'.svg vorhanden'); return; }
    const svg=fs.readFileSync(f,'utf8');
    const stufen=new Set([...svg.matchAll(/data-step="(\d+)"/g)].map(m=>+m[1]));
    ok(stufen.size===b.steps.de.length&&Math.max(...stufen)===b.steps.de.length,
       b.src+': '+b.steps.de.length+' Schritte im SVG, ist: '+[...stufen]);
    ok(!/<script|href="http|xlink:href="http/.test(svg),b.src+': kein Skript, keine externen Verweise');
    ok(/prefers-reduced-motion/.test(svg),b.src+': Standbild bei reduzierter Bewegung');
    ok(!/[A-Z]\d?_[XY]/.test(svg),b.src+': keine Platzhalter-Koordinaten');
    const text=[...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m=>m[1].trim());
    ok(text.every(t=>/^[\d?✓]*$/.test(t)),b.src+': im Bild nur Ziffern und Zeichen, keine Woerter');
  });
}

console.log('\n'+pass+' bestanden, '+fail+' fehlgeschlagen');
process.exit(fail?1:0);
