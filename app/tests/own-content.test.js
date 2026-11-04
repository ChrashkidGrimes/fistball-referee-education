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
     x:{de:'Unterzeile',en:'Subline'},steps:{de:['Erster','Zweiter'],en:['First','Second']}});
  start(w);
  const d=w.document;
  clk(w,'[data-go="level:R"]'); clk(w,'[data-go="chapter:R:3"]');
  const own=d.querySelectorAll('.badge.own');
  ok(own.length===2,'Notiz und Animation tragen das Eigenbeitrag-Badge, ist: '+own.length);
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
}

console.log('\n== Inhalte im Datenbestand ==');
{
  const w={}; new Function('window',fs.readFileSync(DIR+'/assets/js/data-content.js','utf8'))(w);
  const C=w.IFA_CONTENT;
  const ch=n=>C.find(c=>c.id===n).blocks;
  const own=C.flatMap(c=>c.blocks).filter(b=>b.origin==='own');
  const keys=['sr-grundposition','sr-angabe','anim-sprungangabe','sr-rueckschlag',
              'anim-blick-angabe','anim-blick-rueckschlag','anim-blick-block'];
  ok(own.map(b=>b.k).sort().join()===keys.slice().sort().join(),'genau die sieben Eigenbeitraege, ist: '+own.map(b=>b.k));
  ok(own.every(b=>b.h&&b.h.de&&b.h.en),'jeder Eigenbeitrag hat zweisprachige Ueberschrift');
  ok(own.filter(b=>b.t==='note').every(b=>b.x.de&&b.x.en),'jede eigene Erlaeuterung ist zweisprachig');
  ok(own.filter(b=>b.t==='anim').every(b=>b.steps.de.length&&b.steps.de.length===b.steps.en.length),
     'jede Animation hat gleich viele Schritte in beiden Sprachen');
  const nachKey=(blocks,k)=>blocks[blocks.findIndex(b=>b.k===k)-1];
  const i924=ch(9).findIndex(b=>b.n==='9.2.4');
  ok(ch(9).slice(i924+1,i924+5).map(b=>b.k).join()==='sr-grundposition,sr-angabe,anim-sprungangabe,sr-rueckschlag',
     'Kap. 9: vier Bloecke direkt nach Regel 9.2.4');
  ok(nachKey(ch(6),'anim-blick-angabe').h.de==='Standort je nach Angabetyp','Kap. 6: Blickfolge nach „Standort je nach Angabetyp“');
  ok(nachKey(ch(7),'anim-blick-rueckschlag').h.de==='Standort beim Rückschlag','Kap. 7: Blickfolge nach „Standort beim Rückschlag“');
  ok(nachKey(ch(7),'anim-blick-block').h.de==='Blickfolge beim Block','Kap. 7: Animation nach „Blickfolge beim Block“');
  const sr=own.filter(b=>b.k==='sr-angabe'||b.k==='sr-rueckschlag');
  ok(sr.every(b=>/beide sind valide/.test(b.x.de)&&/both are valid/.test(b.x.en)),
     'Angabe und Rueckschlag nennen beide Standorte als valide');
  ok(/Schiedsrichterzone/.test(own.find(b=>b.k==='sr-grundposition').x.de),'Grundposition verweist auf die Schiedsrichterzone');
  ok(/woanders/.test(own.find(b=>b.k==='anim-blick-block').steps.de[3]),'Block: Leine auch nach dem Ball weiter beobachten');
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
