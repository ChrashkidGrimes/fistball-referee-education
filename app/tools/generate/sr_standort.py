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

def video(k, src, h, x=None, steps=None, at=None, slow=4):
    b = {'t': 'video', 'origin': 'own', 'k': k, 'src': 'video/' + src, 'slow': slow, 'h': h}
    if x: b['x'] = x
    if steps: b['steps'] = steps
    if at: b['at'] = at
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

VIDEO_RUECK = video('video-blick-rueckschlag', 'rueckschlag-105402',
  B('Blickfolge beim Rückschlag', 'Sequence of the gaze during the return'),
  steps=B(['Leine: Berühren Ball oder Spieler die Leine?',
     'Feld: Wo landet der Ball?'],
    ['Line: does the ball or a player touch the line?',
     'Court: where does the ball land?']),
  x=B('Rot berührt mit der Hand die Leine – Punkt für Schwarz.', 'Red touches the line with the hand – point for black.'),
  at=[1.5, 2.8])

VIDEO_BLOCK = video('video-blick-block', 'block-114727',
  B('Blickfolge beim Block – Ablauf', 'Sequence of the gaze during a block – step by step'),
  steps=B(['Füße: Behindert ein Blockbeteiligter beim Absprung oder bei der Landung den Gegenspieler? '
     'Das Betreten des Gegenfeldes allein ist kein Fehler.',
     'Leine: Berührt ein Spieler die Leine?',
     'Ball: Berühren beide Spieler den Ball gleichzeitig? Nur dann ist es ein Block – erhobene Faust.',
     'Leine: weiter beobachten, auch wenn der Ball schon woanders ist – beim Landen können Spieler '
     'die Leine noch berühren. Das ist besonders schwer im Blick zu behalten.'],
    ['Feet: does a player involved in the block hinder the opponent at take-off or landing? '
     'Entering the opposite court alone is not a fault.',
     'Line: does a player touch the line?',
     'Ball: do both players touch the ball simultaneously? Only then is it a block – raised fist.',
     'Line: keep watching even when the ball is already elsewhere – players can still touch the line '
     'when landing. This is particularly hard to keep in view.']),
  x=B('Kein Block: Der Ball geht an Rot, danach noch einmal an die Hand von Orange und von dort in die Leine – Punkt für Rot.',
      'Not a block: the ball goes to red, then touches orange’s hand once more and from there goes into the line – point for red.'),
  at=[2.3, 3.0, 3.7, 4.5])

VIDEO_ANGABE_VERDECKT = video('video-angabe-verdeckt', 'angabe-verdeckt-114414',
  B('Aus der Praxis: Angabe von der 3-m-Linie aus gesehen', 'In practice: service seen from the 3 m line'),
  x=B('Kein Übertritt – aber ein Fuß verdeckt kurz die Sicht auf die Linie. Auch vom besten Standort aus ist nicht jede Situation eindeutig zu sehen.',
      'No foot fault – but one foot briefly hides the line. Even from the best position not every situation can be seen clearly.'))

VIDEO_PFOSTEN = video('video-pfosten', 'pfosten-115110',
  B('Aus der Praxis: der Pfosten im Sichtfeld', 'In practice: the post in the line of sight'),
  x=B('Wer auf der Seite des Angriffs am Pfosten steht, hat den Pfosten oft genau zwischen sich und dem Geschehen an der Leine.',
      'Standing at the post on the attacking side, the referee often has the post right between themselves and the action at the line.'))

VIDEO_SR_1 = video('video-sr-pfosten-1', 'sr-pfosten-105001',
  B('Schiedsrichter am Pfosten', 'Referee at the post'),
  x=B('Der Schiedsrichter (im Vordergrund) beobachtet die Aktion an der Leine vom Pfosten aus.',
      'The referee (in the foreground) watches the action at the line from the post.'))

VIDEO_SR_2 = video('video-sr-pfosten-2', 'sr-pfosten-121025',
  B('Schiedsrichter am Pfosten', 'Referee at the post'),
  x=B('Der Schiedsrichter (im Vordergrund) beobachtet die Aktion an der Leine vom Pfosten aus.',
      'The referee (in the foreground) watches the action at the line from the post.'))

# (Kapitel, Anker, Blöcke) – Anker ist eine Regelnummer oder die deutsche Überschrift
EINFUEGEN = [
  (9, {'n': '9.2.4'}, [GRUNDPOSITION, ANGABE, ANIM_SPRUNG, VIDEO_ANGABE_VERDECKT, RUECKSCHLAG,
                    VIDEO_PFOSTEN, VIDEO_SR_1, VIDEO_SR_2]),
  (6, {'h': 'Standort je nach Angabetyp'}, [ANIM_ANGABE]),
  (7, {'h': 'Standort beim Rückschlag'}, [VIDEO_RUECK]),
  (7, {'h': 'Blickfolge beim Block'}, [VIDEO_BLOCK]),
]
KEYS = set(b['k'] for _, _, bl in EINFUEGEN for b in bl)
# frühere Fassungen (jetzt Videos), werden bei erneutem Lauf mit entfernt
ALTE_KEYS = {'anim-blick-rueckschlag', 'anim-blick-block'}
SLOT_ENTFALLEN = 'Positionierung des Schiedsrichters am Pfosten'

def _passt(b, anker):
    if 'n' in anker:
        return b.get('t') == 'rule' and b.get('n') == anker['n']
    h = b.get('h')
    return b.get('origin') != 'own' and isinstance(h, dict) and h.get('de') == anker['h']

def apply(out):
    """Fügt die Eigenbeiträge in die Kapitelliste out ein (in place)."""
    for c in out:
        c['blocks'] = [b for b in c['blocks'] if b.get('k') not in KEYS | ALTE_KEYS]
    for c in out:
        if c['id'] == 9:
            c['slots'] = [x for x in c.get('slots', []) if x.get('de') != SLOT_ENTFALLEN]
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
    pfad = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'js', 'data-content.js')
    s = io.open(pfad, encoding='utf-8').read()
    i = s.index(PREFIX)
    kopf, rumpf = s[:i], s[i + len(PREFIX):]
    out = apply(json.loads(rumpf.rstrip().rstrip(';')))
    with io.open(pfad, 'w', encoding='utf-8') as f:
        f.write(kopf + PREFIX + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
    print('eingefügt:', ', '.join(sorted(KEYS)))

if __name__ == '__main__':
    main()
