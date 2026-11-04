# Standort und Blickfolge des Schiedsrichters – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Drei Erläuterungen zum Standort des Schiedsrichters in Kap. 9 und vier SVG-Animationen (Standort bei der Sprungangabe, Blickfolge bei Angabe, Rückschlag und Block), gekennzeichnet als Eigenbeitrag.

**Architecture:** Neue Inhalte stehen in einem eigenen Generator-Modul `app/tools/generate/sr_standort.py`, das sie an Ankerblöcken in `data-content.js` einfügt – direkt als Patch und künftig aus `gen_content.py`. Die App bekommt einen Blocktyp `anim` (SVG mit CSS-Animation als `<img>`, Schrittliste in der Bildunterschrift) und ein Badge für `origin: "own"`.

**Tech Stack:** statisches HTML/JS ohne Build, SVG + CSS-Keyframes, Python 3 (Generator), Node + jsdom (Tests).

Spec: `docs/superpowers/specs/2026-11-04-sr-standort-spielgang-design.md`

---

## Dateien

| Datei | Änderung |
|---|---|
| `app/assets/js/app.js` | `ownMark()`, Blocktyp `anim` in `blockHtml()` |
| `app/assets/js/i18n.js` | Schlüssel `ownBadge`, `ownTitle` (de/en) |
| `app/assets/css/app.css` | `.badge.own`, `.figure.anim`, `.anim-steps` |
| `app/tools/generate/sr_standort.py` | **neu** – Texte, Anker, `apply()`, CLI-Patch |
| `app/tools/generate/gen_content.py` | ruft `sr_standort.apply(out)` vor dem Schreiben |
| `app/assets/js/data-content.js` | erzeugt durch `sr_standort.py` |
| `app/assets/img/anim/sprungangabe.svg` | **neu** – Animation A |
| `app/assets/img/anim/blick-angabe.svg` | **neu** – Animation B |
| `app/assets/img/anim/blick-rueckschlag.svg` | **neu** – Animation C |
| `app/assets/img/anim/blick-block.svg` | **neu** – Animation D |
| `app/tests/own-content.test.js` | **neu** |
| `app/tests/package.json` | neue Testdatei im `test`-Script |
| `app/tests/i18n.test.js`, `app/tests/manual-abgleich.test.js` | `own` wie `ppt` behandeln |
| `README.md`, `README.de.md`, `app/README.md`, `app/README.de.md` | Testliste, Kennzahlen, Herkunftstabelle |
| `OFFENE-PUNKTE.md` | Eintrag in Abschnitt C |

Tests laufen aus `app/tests` mit `npm test`. Ausgangsstand: alle Dateien grün.

---

### Task 1: Badge für Eigenbeiträge und Blocktyp `anim`

**Files:**
- Create: `app/tests/own-content.test.js`
- Modify: `app/tests/package.json`, `app/assets/js/app.js` (`blockHtml`, nach `fbMark` ~Z. 159), `app/assets/js/i18n.js` (bei `transPpt`, de ~Z. 161, en ~Z. 312), `app/assets/css/app.css` (bei `.figure` Z. 137 und `.badge.de` Z. 210)

- [ ] **Step 1: Failing test schreiben** – `app/tests/own-content.test.js`. Der erste Teil spritzt Testblöcke in Kap. 3 ein – ein Kapitel ohne echte Eigenbeiträge –, damit die Darstellung unabhängig von den Inhalten aus Task 2 geprüft wird.

```js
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
```

In `app/tests/package.json` am Ende des `test`-Scripts ` && node own-content.test.js` anhängen.

- [ ] **Step 2: Test laufen lassen, muss scheitern**

Run: `cd app/tests && node own-content.test.js`
Expected: FAIL „Notiz und Animation tragen das Eigenbeitrag-Badge, ist: 0“ und weitere FAILs.

- [ ] **Step 3: i18n-Schlüssel** – in `i18n.js` im deutschen Block hinter `transPpt`:

```js
    ownBadge: "Eigenbeitrag",
    ownTitle: "Eigenbeitrag – fachlich noch nicht freigegeben. Eine Empfehlung aus der Praxis, keine IFA-Vorgabe.",
```

im englischen Block hinter `transPpt`:

```js
    ownBadge: "Own content",
    ownTitle: "Own content – not yet approved. A recommendation from practice, not an IFA rule.",
```

- [ ] **Step 4: Rendering in `app.js`** – hinter `fbMark`:

```js
/* Eigenbeitraege (origin "own") tragen bis zur fachlichen Freigabe ein Badge */
function ownMark(b) {
  return b.origin === "own"
    ? ' <span class="badge own" title="' + esc(t("ownTitle")) + '">' + esc(t("ownBadge")) + "</span>"
    : "";
}
```

In `blockHtml` die Zeile `var mark = fbMark(b.x, b.origin === "ppt");` ersetzen durch:

```js
  var mark = fbMark(b.x, b.origin === "ppt") + ownMark(b);
```

und vor `if (b.t === "table")` einfügen:

```js
  if (b.t === "anim") {
    /* SVG mit eingebetteter CSS-Animation; ohne Text im Bild, die
       Schritte stehen zweisprachig in der Bildunterschrift */
    var steps = (localized(b.steps) || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    return '<figure class="blk figure anim"><img src="assets/img/' + esc(b.src) + '.svg" alt="' +
      esc(h) + '" loading="lazy">' +
      "<figcaption><b>" + esc(h) + "</b>" + mark + (b.x ? " " + x : "") +
      (steps ? '<ol class="anim-steps">' + steps + "</ol>" : "") + "</figcaption></figure>";
  }
```

- [ ] **Step 5: CSS** – hinter `.figure figcaption{…}`:

```css
.figure.anim img{width:100%;max-height:none}
.anim-steps{margin:8px 0 0;padding-left:22px}
.anim-steps li{margin:2px 0}
```

hinter `.badge.de{…}`:

```css
.badge.own{background:var(--warn-bg);color:var(--warn);font-size:10px;cursor:help}
```

- [ ] **Step 6: Tests laufen lassen**

Run: `cd app/tests && node own-content.test.js && npm test`
Expected: own-content alle PASS; `npm test` komplett grün (`bilingual.test.js` prüft die Schlüsselgleichheit der Sprachdateien).

- [ ] **Step 7: Commit**

```bash
git add app/assets/js/app.js app/assets/js/i18n.js app/assets/css/app.css app/tests/own-content.test.js app/tests/package.json
git commit -m "Blocktyp anim und Kennzeichnung von Eigenbeitraegen"
```

---

### Task 2: Inhaltsmodul `sr_standort.py` und Einfügen in `data-content.js`

**Files:**
- Create: `app/tools/generate/sr_standort.py`
- Modify: `app/tools/generate/gen_content.py` (vor `with io.open(APP+'/assets/js/data-content.js'…`), `app/assets/js/data-content.js` (erzeugt), `app/tests/own-content.test.js`

- [ ] **Step 1: Failing test ergänzen** – in `own-content.test.js` vor der Schlusszeile:

```js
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
```

- [ ] **Step 2: Test laufen lassen, muss scheitern**

Run: `cd app/tests && node own-content.test.js`
Expected: FAIL „genau die sieben Eigenbeitraege, ist: “.

- [ ] **Step 3: Modul schreiben** – `app/tools/generate/sr_standort.py`:

```python
# -*- coding: utf-8 -*-
"""Eigenbeiträge zum Standort und zur Blickfolge des Schiedsrichters.

   Von uns verfasst, keine IFA- oder Foliensatztexte: origin 'own', in der App
   mit Badge, bis zur fachlichen Freigabe (OFFENE-PUNKTE.md, Abschnitt C).
   Spec: docs/superpowers/specs/2026-11-04-sr-standort-spielgang-design.md

   Aufruf ohne Argumente fügt die Blöcke in assets/js/data-content.js ein.
   Mehrfaches Ausführen ist unschädlich: vorhandene Blöcke mit denselben
   Schlüsseln (k) werden vorher entfernt. gen_content.py ruft apply() auf."""
import io, json, os

def B(de, en):
    return {'de': de, 'en': en}

VALIDE = B('Das sind Empfehlungen: Probiere beide Standorte aus, um ihre Vor- und Nachteile '
           'selbst zu erfahren – beide sind valide.',
           'These are recommendations: try out both positions to experience their advantages '
           'and drawbacks yourself – both are valid.')

def note(k, h, x):
    return {'t': 'note', 'origin': 'own', 'k': k, 'h': h, 'x': x}

def anim(k, src, h, steps, x=None):
    b = {'t': 'anim', 'origin': 'own', 'k': k, 'src': 'anim/' + src, 'h': h, 'steps': steps}
    if x: b['x'] = x
    return b

GRUNDPOSITION = note('sr-grundposition',
  B('Grundposition des Schiedsrichters', 'Base position of the referee'),
  B('Der Schiedsrichter steht an der Seitenlinie gegenüber den Linienrichtern und hält sich in der '
    'Regel in der Schiedsrichterzone auf (siehe Kapitel 1, Erläuterung Schiedsrichterzone). Je nach '
    'Spielsituation wechselt er den Standort entlang der Seitenlinie – wohin, beschreiben die '
    'folgenden Erläuterungen und die Hinweise in den Kapiteln 6 und 7.',
    'The referee stands at the sideline opposite the linesmen and as a rule stays within the referee '
    'zone (see chapter 1, explanation of referee zone). Depending on the situation the referee moves '
    'along the sideline – where to is described in the following explanations and in the notes in '
    'chapters 6 and 7.'))

ANGABE = note('sr-angabe',
  B('Standort bei der Angabe', 'Position for the service'),
  B('Der Schiedsrichter steht nahe der 3-m-Linie. Von dort blickt er entlang der Linie und sieht '
    'genau, ob der Standfuß die Linie berührt. Das gilt auch für die Sprungangabe: Die Landung beider '
    'Füße ist von hier gut zu erkennen.\n\n'
    'Gegenbeispiel: Steht der Schiedsrichter bei 6 m und landet das hintere Bein nach einer '
    'Sprungangabe knapp auf der Linie, ist das aus dieser Position nicht zu erkennen – er sieht schräg '
    'auf Fuß und Linie.\n\n'
    'Kapitel 6 nennt je nach Angabetyp auch andere Standorte. ' + VALIDE['de'],
    'The referee stands close to the 3 m line. From there the referee looks along the line and can '
    'see exactly whether the standing foot touches it. The same applies to the jump service: the '
    'landing of both feet is easy to see from this position.\n\n'
    'Counter-example: if the referee stands at 6 m and the server’s rear leg lands just on the line '
    'after a jump service, this cannot be seen from there – the referee looks at foot and line at an '
    'angle.\n\n'
    'Chapter 6 also names other positions depending on the type of service. ' + VALIDE['en']))

ANIM_SPRUNG = anim('anim-sprungangabe', 'sprungangabe',
  B('Sprungangabe: Standort an der 3-m-Linie oder bei 6 m', 'Jump service: position at the 3 m line or at 6 m'),
  B(['Von der 3-m-Linie blickt der Schiedsrichter entlang der Linie – die Berührung ist eindeutig.',
     'Von 6 m sieht er schräg auf Fuß und Linie – ob der Fuß die Linie berührt, ist nicht zu erkennen.'],
    ['From the 3 m line the referee looks along the line – the contact is clear.',
     'From 6 m the referee sees foot and line at an angle – whether the foot touches the line cannot be seen.']),
  B('Der Anschläger landet nach der Sprungangabe mit dem hinteren Bein knapp auf der Linie.',
    'After a jump service the server lands with the rear leg just on the line.'))

RUECKSCHLAG = note('sr-rueckschlag',
  B('Wechsel auf die Gegenseite beim Rückschlag', 'Moving to the opposite side for the return'),
  B('Beim Rückschlag bietet es sich an, schon nach dem Zuspiel auf die Gegenseite zu wechseln. Der '
    'Pfosten ist dann nicht im Sichtfeld, und Aktionen über der Leine – Übergreifen und '
    'Leinenberührungen – sind besser zu beobachten.\n\n'
    'Kapitel 7 beschreibt als Normalfall einen Standort auf der Seite, auf der der Angriff läuft. '
    + VALIDE['de'],
    'For the return it is worth moving to the opposite side as soon as the ball has been set. The '
    'post is then out of the line of sight, and actions above the line – reaching over and touching '
    'the line – are easier to observe.\n\n'
    'Chapter 7 describes a position on the side where the attack is played as the normal case. '
    + VALIDE['en']))

ANIM_ANGABE = anim('anim-blick-angabe', 'blick-angabe',
  B('Blickfolge bei der Angabe', 'Sequence of the gaze during the service'),
  B(['Landung: Wo setzt der Fuß nach der Angabe auf?',
     'Leine: Berührt der Ball die Leine?',
     'Feld: Wo landet der Ball, wer berührt ihn zuerst?'],
    ['Landing: where does the foot come down after the service?',
     'Line: does the ball touch the line?',
     'Court: where does the ball land, who touches it first?']))

ANIM_RUECK = anim('anim-blick-rueckschlag', 'blick-rueckschlag',
  B('Blickfolge beim Rückschlag', 'Sequence of the gaze during the return'),
  B(['Leine: Berühren Ball oder Spieler die Leine?',
     'Feld: Wo landet der Ball?'],
    ['Line: does the ball or a player touch the line?',
     'Court: where does the ball land?']))

ANIM_BLOCK = anim('anim-blick-block', 'blick-block',
  B('Blickfolge beim Block – Ablauf', 'Sequence of the gaze during a block – step by step'),
  B(['Füße: Betreten die Blockbeteiligten beim Absprung das Gegenfeld?',
     'Leine: Berührt ein Spieler die Leine?',
     'Ball: Berühren beide Spieler den Ball gleichzeitig? Nur dann ist es ein Block – erhobene Faust.',
     'Leine: weiter beobachten, auch wenn der Ball schon woanders ist – beim Landen können Spieler '
     'die Leine noch berühren. Das ist besonders schwer im Blick zu behalten.'],
    ['Feet: do the players involved in the block enter the opposite court at take-off?',
     'Line: does a player touch the line?',
     'Ball: do both players touch the ball simultaneously? Only then is it a block – raised fist.',
     'Line: keep watching even when the ball is already elsewhere – players can still touch the line '
     'when landing. This is particularly hard to keep in view.']))

# (Kapitel, Anker, Blöcke) – Anker ist eine Regelnummer oder die deutsche Überschrift
EINFUEGEN = [
  (9, {'n': '9.2.4'}, [GRUNDPOSITION, ANGABE, ANIM_SPRUNG, RUECKSCHLAG]),
  (6, {'h': 'Standort je nach Angabetyp'}, [ANIM_ANGABE]),
  (7, {'h': 'Standort beim Rückschlag'}, [ANIM_RUECK]),
  (7, {'h': 'Blickfolge beim Block'}, [ANIM_BLOCK]),
]
KEYS = set(b['k'] for _, _, bl in EINFUEGEN for b in bl)

def _passt(b, anker):
    if 'n' in anker:
        return b.get('t') == 'rule' and b.get('n') == anker['n']
    h = b.get('h')
    return b.get('origin') != 'own' and isinstance(h, dict) and h.get('de') == anker['h']

def apply(out):
    """Fügt die Eigenbeiträge in die Kapitelliste out ein (in place)."""
    for c in out:
        c['blocks'] = [b for b in c['blocks'] if b.get('k') not in KEYS]
    for ch, anker, bl in EINFUEGEN:
        blocks = next(c for c in out if c['id'] == ch)['blocks']
        treffer = [i for i, b in enumerate(blocks) if _passt(b, anker)]
        if len(treffer) != 1:
            raise SystemExit('Anker %r in Kapitel %d: %d Treffer' % (anker, ch, len(treffer)))
        i = treffer[0] + 1
        blocks[i:i] = [dict(b) for b in bl]
    return out

PREFIX = 'window.IFA_CONTENT = '

def main():
    pfad = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'js', 'data-content.js')
    s = io.open(pfad, encoding='utf-8').read()
    i = s.index(PREFIX)
    kopf, rumpf = s[:i], s[i + len(PREFIX):]
    out = apply(json.loads(rumpf.rstrip().rstrip(';')))
    with io.open(pfad, 'w', encoding='utf-8') as f:
        f.write(kopf + PREFIX + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
    print('eingefügt:', ', '.join(sorted(KEYS)))

if __name__ == '__main__':
    main()
```

- [ ] **Step 4: Patch ausführen und Diff prüfen**

Run: `cd app/tools/generate && python3 sr_standort.py && python3 sr_standort.py && git diff --stat ../../assets/js/data-content.js`
Expected: zweimal „eingefügt: …“, Diff nur in `data-content.js`, ausschließlich Einfügungen (keine `-`-Zeilen außer evtl. Komma-Zeilen an den Einfügestellen). Beim zweiten Lauf ändert sich nichts gegenüber dem ersten.

- [ ] **Step 5: Hook in `gen_content.py`** – direkt vor `with io.open(APP+'/assets/js/data-content.js','w',encoding='utf-8') as f:`:

```python
# Eigenbeiträge (origin 'own') – Standort und Blickfolge des Schiedsrichters
import sr_standort
sr_standort.apply(out)
```

- [ ] **Step 6: Tests laufen lassen**

Run: `cd app/tests && node own-content.test.js`
Expected: alle PASS.

Run: `npm test`
Expected: `i18n.test.js` und `manual-abgleich.test.js` können jetzt scheitern (eigene Blöcke gelten dort als „offiziell“) – wird in Task 3 behoben. Alle anderen grün.

- [ ] **Step 7: Commit**

```bash
git add app/tools/generate/sr_standort.py app/tools/generate/gen_content.py app/assets/js/data-content.js app/tests/own-content.test.js
git commit -m "Erlaeuterungen zum Standort des Schiedsrichters als Eigenbeitrag"
```

---

### Task 3: Bestehende Abgleich-Tests um `own` erweitern

**Files:**
- Modify: `app/tests/i18n.test.js:28`, `app/tests/manual-abgleich.test.js:49` und `:127`

- [ ] **Step 1: Fehler reproduzieren**

Run: `cd app/tests && node i18n.test.js; node manual-abgleich.test.js`
Notieren, welche Prüfungen scheitern (erwartet: ggf. Quote „offizielle Textbloecke“ und der Volltextabgleich, falls die PDFs im Ordner liegen).

- [ ] **Step 2: Filter anpassen**

`i18n.test.js` Z. 26–28:

```js
/* Inhalte aus den Schulungsfoliensaetzen (origin:'ppt') und Eigenbeitraege
   (origin:'own') haben keine offizielle englische Fassung. */
const offiziell=blocks.filter(b=>b.origin!=='ppt'&&b.origin!=='own'&&b.t!=='table');
```

`manual-abgleich.test.js` Z. 49:

```js
  ok(notes.filter(n=>n.b.origin!=='ppt').every(n=>n.b.x&&n.b.x.en),
     'jede Erlaeuterung ausserhalb der Foliensaetze hat englischen Text');
```

bleibt unverändert (gilt auch für `own`). Z. 127:

```js
      const pruefen=notes.filter(n=>n.b.origin!=='ppt'&&n.b.origin!=='own'&&!n.b.tr&&
                                    !istIn(EIGENER_TEXT,n.ch,n.i));
```

- [ ] **Step 3: Gesamtlauf**

Run: `cd app/tests && npm test`
Expected: alle Dateien „0 fehlgeschlagen“.

- [ ] **Step 4: Commit**

```bash
git add app/tests/i18n.test.js app/tests/manual-abgleich.test.js
git commit -m "Abgleich mit den offiziellen Ausgaben: Eigenbeitraege ausnehmen"
```

---

### Task 4: SVG-Bauweise festlegen und Animation A als Prototyp

**Files:**
- Create: `app/assets/img/anim/sprungangabe.svg`
- Modify: `app/tests/own-content.test.js`

**Gemeinsame Bauweise aller vier SVGs** (gilt auch für Task 5):
- `viewBox="0 0 800 450"`, kein `width/height`, keine Wörter im Bild, kein `<script>`, keine externen Referenzen. Schriften nur für Ziffern (`font-family: Arial, sans-serif`).
- Farben fest, aus `app.css`: Feld `#e6f4ec` mit Linien `#1c7c46`, Leine `#25276A` (3 px), Spieler `#5c6070`, Schiedsrichter `#25276A` mit weißem Rand, Sichtkegel `#3d40a0` mit `fill-opacity: .18`, aktives Ziel `#9a6b00`, Fehler-/Unklar-Markierung `#b3261e`.
- Draufsicht, Leine (Mittellinie) senkrecht in der Bildmitte bzw. bei A am linken Rand. Maßstab 1 m = 20 px.
- Jeder Schritt ist eine Gruppe `<g class="s" data-step="N">` mit Sichtkegel, Zielring und Ziffernkreis. Alle Schritte laufen über dieselbe Keyframe-Animation mit gestaffeltem `animation-delay`. Zykluslänge = (Schritte + 1) × 1,6 s – der letzte Abschnitt ist die Pause.
- Bei `prefers-reduced-motion: reduce` sind alle Schritte gleichzeitig sichtbar.

Gerüst (Beispiel mit 3 Schritten, Zyklus 6,4 s, je Schritt 25 % Fenster):

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img">
<style>
  .s{opacity:0;animation:an 6.4s infinite}
  .s[data-step="2"]{animation-delay:1.6s}
  .s[data-step="3"]{animation-delay:3.2s}
  @keyframes an{0%{opacity:0}4%{opacity:1}21%{opacity:1}25%{opacity:0}100%{opacity:0}}
  .cone{fill:#3d40a0;fill-opacity:.18;stroke:#3d40a0;stroke-opacity:.4}
  .ring{fill:none;stroke:#9a6b00;stroke-width:3}
  .num circle{fill:#9a6b00}.num text{fill:#fff;font:bold 16px Arial,sans-serif;text-anchor:middle}
  @media (prefers-reduced-motion: reduce){.s{animation:none;opacity:1}}
</style>
<!-- Feld, Linien, Leine, Spieler, Schiedsrichter: statisch -->
<g class="s" data-step="1">
  <polygon class="cone" points="SR_X,SR_Y Z1A_X,Z1A_Y Z1B_X,Z1B_Y"/>
  <circle class="ring" cx="Z1_X" cy="Z1_Y" r="18"/>
  <g class="num"><circle cx="Z1_X+24" cy="Z1_Y-24" r="12"/><text x="Z1_X+24" y="Z1_Y-19">1</text></g>
</g>
<!-- data-step 2, 3 entsprechend -->
</svg>
```

Die Großbuchstaben-Koordinaten sind beim Zeichnen durch Zahlen zu ersetzen; im fertigen SVG steht keine davon mehr (der Test in Step 1 prüft das).

**Animation A – Geometrie:** Ausschnitt der Angabeseite: Leine am linken Rand (x = 40), 3-m-Linie bei x = 100, Ausschnitt bis 10 m (x = 240) – darüber hinaus Spielfeldbreite nach unten (Seitenlinie des SR bei y = 60, Feld nach unten). Die Draufsicht belegt die linke Bildhälfte (x 0–400), rechts zwei Sichtfenster übereinander (je 360 × 190).
- Schiedsrichter 1 an der Seitenlinie in Verlängerung der 3-m-Linie (x = 100, y = 40), Schiedsrichter 2 bei 6 m (x = 160, y = 40), jeweils mit Ziffer 1 bzw. 2.
- Anschläger hinter der 3-m-Linie; Animation (nicht gestuft, 4 s): Anlauf, Absprung, Landung – das hintere Bein landet so, dass die Ferse die Linie knapp berührt. Ab der Landung bleibt die Pose stehen.
- Nach der Landung abwechselnd (Schritt 1, Schritt 2) Sichtlinie vom jeweiligen SR zum Fuß und das zugehörige Sichtfenster hervorgehoben:
  - Fenster 1 (SR an der 3-m-Linie): Linie läuft als schmales Band senkrecht vom Betrachter weg, der Fuß liegt erkennbar mit der Ferse auf dem Band; grüner Haken `#1c7c46`.
  - Fenster 2 (SR bei 6 m): Linie schräg perspektivisch verkürzt, der Fuß verdeckt die Linienkante; Fragezeichen in `#b3261e` (Zeichen „?“ ist kein Wort und zulässig).

- [ ] **Step 1: Test für alle Animationsdateien** – in `own-content.test.js` vor der Schlusszeile:

```js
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
```

- [ ] **Step 2: Test laufen lassen, muss scheitern**

Run: `cd app/tests && node own-content.test.js`
Expected: FAIL „anim/sprungangabe.svg vorhanden“ (und für B–D ebenso). B–D bleiben bis Task 5 rot; `npm test` ist in dieser Zeit bewusst nicht grün.

- [ ] **Step 3: `sprungangabe.svg` nach Bauweise und Geometrie oben zeichnen.**

- [ ] **Step 4: Test für A**

Run: `cd app/tests && node own-content.test.js 2>&1 | grep sprungangabe`
Expected: alle Zeilen zu `anim/sprungangabe` PASS (B–D scheitern weiter).

- [ ] **Step 5: Im Browser ansehen** – `app/index.html` öffnen, Regional → Kap. 9, Animation nach „Standort bei der Angabe“. Prüfen: Ablauf in Deutsch und Englisch, Lesbarkeit bei 375 px Breite, Standbild mit aktivierter Einstellung „Bewegung reduzieren“ (macOS: Bedienungshilfen → Anzeige).

- [ ] **Step 6: Commit und Abnahme**

```bash
git add app/assets/img/anim/sprungangabe.svg app/tests/own-content.test.js
git commit -m "Animation: Standort bei der Sprungangabe (Prototyp)"
```

**Stopp:** Der Nutzer nimmt Stil und Aussage von Animation A ab. Änderungswünsche werden hier eingearbeitet und gelten für B–D mit. Erst danach Task 5.

---

### Task 5: Animationen B, C, D

**Files:**
- Create: `app/assets/img/anim/blick-angabe.svg`, `app/assets/img/anim/blick-rueckschlag.svg`, `app/assets/img/anim/blick-block.svg`

Bauweise wie Task 4 (inkl. der dort abgenommenen Änderungen). Gemeinsame Szene: Draufsicht um die Leine (Leine senkrecht bei x = 400, Ausschnitt je 10 m pro Seite = 200 px), Seitenlinie des SR oben bei y = 60.

- [ ] **Step 1: `blick-angabe.svg`** – 3 Schritte, Zyklus 6,4 s. SR an der 3-m-Linie der Angabeseite (x = 340, y = 40). Anschläger hinter der 3-m-Linie (x ≈ 320).
  - Schritt 1: Kegel auf den Landefuß an der 3-m-Linie.
  - Schritt 2: Kegel auf die Leine am Überflugpunkt; Ball (Kreis r = 8) erscheint dort.
  - Schritt 3: Kegel auf das Gegenfeld am Landepunkt des Balles (x ≈ 560).

- [ ] **Step 2: `blick-rueckschlag.svg`** – 2 Schritte, Zyklus 4,8 s, Keyframes mit 33 % Fenster: `@keyframes an{0%{opacity:0}5%{opacity:1}28%{opacity:1}33%{opacity:0}100%{opacity:0}}`, `data-step="2"` mit `animation-delay:1.6s`. SR auf der Gegenseite des Angreifers (gemäß Erläuterung „Wechsel auf die Gegenseite“), Angreifer nahe der Leine.
  - Schritt 1: Kegel auf die Leine am Schlagpunkt.
  - Schritt 2: Kegel auf den Landepunkt im Feld.

- [ ] **Step 3: `blick-block.svg`** – 4 Schritte, Zyklus 8 s, Fenster 20 %: `@keyframes an{0%{opacity:0}3%{opacity:1}17%{opacity:1}20%{opacity:0}100%{opacity:0}}`, Delays 0 / 1.6 / 3.2 / 4.8 s. SR dicht am Pfosten (x = 400, y = 40), je ein Spieler beidseits der Leine.
  - Schritt 1: Kegel auf die Füße beider Spieler (Absprung).
  - Schritt 2: Kegel auf die Leine zwischen den Spielern.
  - Schritt 3: Kegel auf den Ball über der Leine; Faust-Symbol (gefüllter Kreis mit Strich) am SR.
  - Schritt 4: Ball fliegt seitlich aus dem Bild (eigene Animation in diesem Zeitfenster), Kegel bleibt auf der Leine bei den landenden Spielern; Zielring in `#b3261e` statt `#9a6b00`, um die Schwierigkeit hervorzuheben.

- [ ] **Step 4: Tests**

Run: `cd app/tests && node own-content.test.js && npm test`
Expected: alle PASS.

- [ ] **Step 5: Im Browser ansehen** – Kap. 6 und 7, wie Task 4 Step 5.

- [ ] **Step 6: Commit**

```bash
git add app/assets/img/anim/blick-angabe.svg app/assets/img/anim/blick-rueckschlag.svg app/assets/img/anim/blick-block.svg
git commit -m "Animationen: Blickfolge bei Angabe, Rueckschlag und Block"
```

---

### Task 6: Dokumentation und offene Punkte

**Files:**
- Modify: `app/README.md`, `app/README.de.md`, `README.md`, `README.de.md`, `OFFENE-PUNKTE.md`

- [ ] **Step 1: Testliste** – in beiden `app/README*.md` in die Tabelle der Testdateien (nach `manual-abgleich.test.js`) eine Zeile; Prüfungszahl aus `node own-content.test.js | tail -1`:

```markdown
| `own-content.test.js` | Kennzeichnung der Eigenbeiträge, Blocktyp `anim`, Lage der Standort-Erläuterungen, Aufbau der Animationsdateien (N Prüfungen) |
```

```markdown
| `own-content.test.js` | Marking of own content, block type `anim`, placement of the positioning notes, structure of the animation files (N checks) |
```

- [ ] **Step 2: Herkunftstabelle** – in beiden `app/README*.md` unter der Tabelle „Herkunft der englischen Fassung“ (de ~Z. 197) eine Zeile:

```markdown
| Eigenbeiträge zu Standort und Blickfolge des Schiedsrichters | 7 | `origin: "own"`, Badge „Eigenbeitrag“ |
```

```markdown
| Own content on referee positioning and gaze sequence | 7 | `origin: "own"`, badge “Own content” |
```

- [ ] **Step 3: Kennzahlen** – in `README.md` und `README.de.md` die Zeile „Tests“ auf die Summe aller Prüfungen setzen: `cd app/tests && npm test 2>&1 | grep -E "^[0-9]+ bestanden" | awk '{s+=$1} END {print s}'`. Zeile „Bilder/Images“ um „vier Animationen zu Standort und Blickfolge“ / „four animations on positioning and gaze sequence“ ergänzen.

- [ ] **Step 4: `OFFENE-PUNKTE.md`**, Abschnitt C, neuer Punkt am Ende:

```markdown
- [ ] **Standort und Blickfolge des Schiedsrichters fachlich freigeben.** Am 4. November 2026
      ergänzt: drei Erläuterungen in Kap. 9 nach Regel 9.2.4 (Grundposition, Standort bei der
      Angabe, Wechsel auf die Gegenseite beim Rückschlag) und vier Animationen (Kap. 6, 7, 9).
      Eigenbeitrag ohne Quelle, `origin: "own"`, in der App mit Badge. Angabe und Rückschlag
      weichen bewusst von den Foliensatztexten in Kap. 6 und 7 ab und nennen beide Standorte
      als valide Empfehlung. Nach der Freigabe das Badge in `ownMark()` (app.js) abschalten;
      `origin: "own"` bleibt als Herkunftsnachweis. Englischer Text ist Arbeitsübersetzung.
```

- [ ] **Step 5: Tests**

Run: `cd app/tests && npm test`
Expected: alle grün (`docs.test.js` prüft die Testliste).

- [ ] **Step 6: Commit**

```bash
git add README.md README.de.md app/README.md app/README.de.md OFFENE-PUNKTE.md
git commit -m "Doku und offene Punkte: Standort und Blickfolge des Schiedsrichters"
```

---

## Revision vom 4. November 2026: Videos statt Animationen B–D

Task 1–3 sind umgesetzt, Task 4 (Animation A) als Prototyp abgenommen bis auf die Draufsicht.
**Task 5 entfällt** und wird durch R1–R5 ersetzt; Task 6 (Doku) wird zu R5. Grundlage: Abschnitt
„Änderung vom 4. November 2026“ der Spec.

### R1: Animation A ohne Draufsicht

**Files:** Modify `app/assets/img/anim/sprungangabe.svg`

- [ ] Draufsicht (linke Bildhälfte) und Anschläger-Bewegung entfernen. Die beiden Sichtfenster
      nebeneinander auf `viewBox="0 0 800 300"` anordnen (je ~380 × 260), Schritt 1 und 2
      wie bisher (Rahmen, Ziffer, Ring, Haken bzw. Fragezeichen), Schuhe von Beginn an sichtbar.
      Zyklus 6,4 s: Schritt 1 0–2,4 s, Schritt 2 2,4–4,8 s, Pause.
- [ ] `cd app/tests && node own-content.test.js | grep sprungangabe` → alle PASS.
- [ ] Commit „Animation A: nur die beiden Sichtfenster“.

### R2: Clips schneiden

**Files:** Create `app/tools/video/clips.py`, `app/assets/video/*.mp4`, `app/assets/video/*.jpg`

- [ ] `clips.py` enthält die Liste `CLIPS = [(name, quelle, start, dauer, poster_sek), …]` und
      erzeugt für jeden Eintrag aus `../../../videos-roh/<quelle>`:
      ```
      ffmpeg -y -ss START -t DAUER -i QUELLE -an -map_metadata -1 -map_metadata:s:v -1 \
        -vf scale=720:-2 -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart NAME.mp4
      ffmpeg -y -ss POSTER -i NAME.mp4 -frames:v 1 -q:v 4 NAME.jpg
      ```
      Fehlt `videos-roh/`, bricht das Skript mit klarer Meldung ab.
- [ ] Clips (Namen = Dateinamen ohne Endung; Start/Dauer per Einzelbildsichtung festlegen,
      Ausschnitt so knapp, dass die Szene vollständig ist):

      | name | quelle (`PXL_20261010_…mp4`) | Hinweis |
      |---|---|---|
      | `block-114727` | `114727005` | Start 2,5, Dauer 8 (abgenommen) |
      | `angabe-104526` | `104526509` | Sprungangabe bis kurz nach der Landung |
      | `rueckschlag-105402` | `105402478` | Schlag bis Leinenberührung |
      | `angabe-verdeckt-114414` | `114414323` | Angabe bis Landung |
      | `pfosten-115110` | `115110857` | |
      | `sr-pfosten-105001` | `105001151` | |
      | `sr-pfosten-121025` | `121025535` | |
      | `angabe-093401` | `093401709` | |
      | `angabe-093754` | `093754974` | |
      | `uebertritt-104741` | `104741677` | |
      | `standbein-115959` | `115959263` | |
      | `block-114926` | `114926750` | bis der Ball unter der Leine durch ist |
      | `decke-121125` | `121125972` | Abwehr an die Decke bis über die Leine |
- [ ] Prüfen: `ffprobe -show_entries format_tags` zeigt keine `location`; je Datei ≤ 2,5 MB;
      Einzelbilder je Clip ansehen, dass die Szene vollständig ist.
- [ ] Commit „Videoclips aus eigenen Aufnahmen (ohne Ton und Metadaten)“.

### R3: Blocktyp `video`, Blickfolge als Video, Beispiele in Kap. 9

**Files:** Modify `app/assets/js/app.js`, `app/assets/js/i18n.js`, `app/assets/css/app.css`,
`app/tools/generate/sr_standort.py`, `app/tools/generate/gen_content.py` (SLOTS Kap. 9),
`app/assets/js/data-content.js`, `app/tests/own-content.test.js`

- [ ] Test zuerst (own-content.test.js): Darstellungstest mit eingespritztem
      `{t:'video',origin:'own',k:'test-video',src:'video/test',slow:4,h,steps,at:[0,1]}` in Kap. 3:
      `<video muted playsinline loop>` mit `src="assets/video/test.mp4"` und
      `poster="assets/video/test.jpg"`; zwei Schalter „Zeitlupe“/„Normal“ (en: „Slow motion“/
      „Real speed“); Klick auf „Normal“ setzt `playbackRate` 4, „Zeitlupe“ 1; Setzen von
      `currentTime` auf 1,2 und Auslösen von `timeupdate` hebt den zweiten Schritt hervor (`li.on`).
      Datenbestand: Schlüssel `anim-blick-*` ersetzt durch `video-blick-angabe`,
      `video-blick-rueckschlag`, `video-blick-block`; dazu `video-angabe-verdeckt` (nach
      `sr-angabe`), `video-pfosten` (nach `sr-rueckschlag`), `video-sr-pfosten` (Kap. 9, zwei
      Clips als `src`-Liste oder zwei Blöcke); `at` gleich lang wie `steps.de`, aufsteigend;
      jede `src` hat `.mp4` und `.jpg` unter `assets/video/`. Kap. 9 hat keinen Videoplatz mehr.
- [ ] `app.js`: Zweig `if (b.t === "video")` analog `anim` (Figur, Bildunterschrift, Badge,
      Schrittliste mit `data-t`), dazu ein delegierter Handler für die Schalter und ein
      `timeupdate`-Listener je Video nach dem Rendern des Kapitels. Zeitlupenfaktor aus `b.slow`.
- [ ] `sr_standort.py`: `ANIM_ANGABE`, `ANIM_RUECK`, `ANIM_BLOCK` → `video(...)` mit Clip,
      `slow=4` und `at` (Block: `[2.3, 3.0, 3.7, 4.5]`, abgenommen; Angabe und Rückschlag
      per Einzelbildsichtung). Neue Blöcke `video-angabe-verdeckt`, `video-pfosten`,
      `video-sr-pfosten` mit zweisprachiger Überschrift und Bildunterschrift. Einfügestellen in
      `EINFUEGEN` ergänzen; neue Blöcke hinter eigenen Blöcken verankern (`_passt` erlaubt dafür
      einen Anker `{'k': …}`).
- [ ] Videoplatz Kap. 9 aus `SLOTS` in `gen_content.py` und aus `data-content.js` entfernen.
- [ ] `python3 sr_standort.py` (zweimal, zweiter Lauf ohne Änderung), dann
      `cd app/tests && for f in *.test.js; do node $f | tail -1; done` → alles grün außer der
      bekannten README-Liste in docs.test.js.
- [ ] Im Browser prüfen (Kap. 6, 7, 9; Deutsch und Englisch; 375 px Breite).
- [ ] Commit „Blickfolge als Video mit mitlaufender Schrittliste“.

### R4: Videofragen mit lokalen Clips

**Files:** Modify `app/assets/js/app.js` (`clipHtml`, Filter für Fragen mit Clip),
`app/assets/js/data-clips.js`, `app/tests/questions.test.js` oder `own-content.test.js`

- [ ] Test zuerst: eine Frage mit `clip:{src:'video/block-114727',slow:4}` ist im Pool, rendert
      `<video>` mit Zeitlupe/Normal; eine mit leerem `yt` und ohne `src` bleibt draußen.
- [ ] `clipHtml`: lokaler Zweig mit derselben Videodarstellung wie R3 (gemeinsame Funktion).
- [ ] Neun Fragen nach der Bewertungstabelle der Spec, zweisprachig (`q`, `a` als `{de,en}`),
      `origin: "draft"`, `ch` 6 bzw. 7, `ref` mit Regelfundstelle; vier Antworten, eine richtig.
      Vorhandene YouTube-Vorlagen bleiben unverändert.
- [ ] Alle Tests grün (außer README-Liste); Quiz im Browser einmal mit Entwurfsfragen durchspielen.
- [ ] Commit „Videofragen aus eigenen Aufnahmen (Entwurf)“.

### R5: Dokumentation und offene Punkte

Wie Task 6, zusätzlich:
- [ ] READMEs: Kennzahlen (Videos, Fragen inkl. Entwürfe), `app/tools/video/clips.py` und
      `assets/video/` in der technischen Doku; Testliste und Prüfungszahlen aktualisieren.
- [ ] `OFFENE-PUNKTE.md`: (a) Freigabe der Eigenbeiträge, (b) Freigabe der neun Videofragen,
      (c) Rechte an den Aufnahmen (Ausschreibung, Vereine informieren, Löschung auf Wunsch),
      (d) Foliensatztext „Blickfolge beim Block“ fragt nur nach dem Betreten des Gegenfeldes.
- [ ] `cd app/tests && npm test` komplett grün. Commit.
