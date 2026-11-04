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

console.log('\n'+pass+' bestanden, '+fail+' fehlgeschlagen');
process.exit(fail?1:0);
