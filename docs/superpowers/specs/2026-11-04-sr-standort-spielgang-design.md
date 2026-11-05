# Standort und Blickfolge des Schiedsrichters im Spielgang

Stand: 4. November 2026

## Ziel

Die App erklärt bisher nur in Einzelstücken, wo der Schiedsrichter während des Spielganges steht
(Kap. 6 „Standort je nach Angabetyp“, Kap. 7 „Standort beim Rückschlag“, „Blickfolge beim Block“).
Ergänzt werden zusammenhängende Erläuterungen zum Standort in Kap. 9 und vier Animationen, die
Standort und Blickfolge zeigen.

Wie sich der Schiedsrichter fortbewegt (Schrittart, Körperhaltung beim Laufen), wird bewusst nicht
festgelegt.

## Herkunft und Kennzeichnung

Die Texte sind Eigenbeiträge, keine IFA- oder Foliensatztexte. Sie tragen `origin: "own"` und in der
App ein Badge „Eigenbeitrag – fachlich ungeprüft“ / „Own content – pending review“. In
`OFFENE-PUNKTE.md` (Abschnitt C) steht ein Eintrag zur fachlichen Freigabe. Nach der Freigabe kann das
Badge entfallen; das Feld `origin: "own"` bleibt als Herkunftsnachweis.

**Änderung vom 5. November 2026:** Die Inhalte sind als Beiträge der IFA markiert: `origin: "ifa"`,
kein Badge.

Der englische Text ist eine Arbeitsübersetzung wie bei den Foliensatz-Inhalten.

## Texte in Kapitel 9

Eingefügt direkt nach Regel 9.2.4 („außerhalb des Spielfeldes“), drei Erläuterungen:

1. **Grundposition.** Der Schiedsrichter steht an der Seitenlinie gegenüber den Linienrichtern und
   hält sich in der Regel in der Schiedsrichterzone auf (siehe Kap. 1, Erläuterung
   Schiedsrichterzone).
2. **Standort bei der Angabe.** Nahe der 3-m-Linie, damit gut zu sehen ist, ob der Standfuß die Linie
   berührt. Das gilt auch für die Sprungangabe: Von dort ist die Landung beider Füße gut zu erkennen.
   Gegenbeispiel: Steht der Schiedsrichter bei 6 m und landet das hintere Bein nach einer
   Sprungangabe knapp auf der Linie, ist das aus dieser Position nicht zu erkennen (Animation A).
3. **Standort beim Rückschlag.** Es bietet sich an, schon nach dem Zuspiel auf die Gegenseite zu
   wechseln. Der Pfosten ist dann nicht im Sichtfeld, und Übergriffe über die Leine sind besser zu
   beobachten.

Punkt 2 und 3 weichen von den Foliensatztexten in Kap. 6 und 7 ab. Beide Texte schließen deshalb mit
einem Hinweis sinngemäß: *Das sind Empfehlungen. Probiere beide Standorte aus, um ihre Vor- und
Nachteile selbst zu erfahren – beide sind valide.* Die Foliensatztexte bleiben unverändert.

## Animationen

| | Inhalt | Ort |
|---|---|---|
| A | **Standort bei der Sprungangabe.** Draufsicht auf die Angabeseite mit zwei SR-Positionen (3-m-Linie und 6 m) und ihren Sichtlinien. Der Anschläger springt, das hintere Bein landet knapp auf der Linie. Zwei Fenster „Was der SR sieht“: von der 3-m-Linie blickt er entlang der Linie, die Berührung ist eindeutig; von 6 m sieht er schräg auf Fuß und Linie, die Berührung ist nicht zu erkennen. | Kap. 9, nach Text 2 |
| B | **Blickfolge Angabe.** 1 Landung → 2 Leine → 3 Feld. | Kap. 6, nach „Standort je nach Angabetyp“ |
| C | **Blickfolge Rückschlag.** 1 Leine → 2 Feld. | Kap. 7, nach „Standort beim Rückschlag“ |
| D | **Blickfolge Block.** 1 Füße/Absprung → 2 Leine → 3 Ball: gleichzeitig berührt? → 4 Leine weiter beobachten, auch wenn der Ball schon woanders ist – Spieler können nach dem Block beim Landen die Leine berühren. Die Bildunterschrift hebt hervor, dass Schritt 4 besonders schwer im Blick zu behalten ist. | Kap. 7, nach „Blickfolge beim Block“ |

Darstellung: Draufsicht (A zusätzlich die beiden Sichtfenster), schematisch, Farben der App. Der Blick
des Schiedsrichters ist als Sichtkegel dargestellt, der von Ziel zu Ziel wandert; das aktive Ziel ist
hervorgehoben und trägt die Schrittnummer.

### Technik

- Je Animation eine SVG-Datei mit eingebetteter CSS-Animation unter `app/assets/img/anim/`,
  eingebunden als `<img>`. Keine Fremdbibliothek, kein Skript in der SVG.
- Die SVG enthält keine Wörter, nur Schrittnummern. Beschriftung und Schrittliste stehen zweisprachig
  in der Bildunterschrift – eine Datei für beide Sprachen.
- Endlosschleife mit kurzer Pause am Ende jedes Durchlaufs.
- `prefers-reduced-motion: reduce`: Standbild mit allen Schritten gleichzeitig.
- Neuer Blocktyp `anim` in `app.js` (`src`, `h`, `x`, `steps`), Darstellung wie `img` plus nummerierte
  Schrittliste.

## Datenhaltung

Die neuen Blöcke stehen in `app/tools/generate/ppt_content.py` (eigene Listen, nach Kapitel) und
werden von `gen_content.py` an den genannten Stellen eingefügt; `data-content.js` wird entsprechend
ergänzt, damit eine Neugenerierung sie nicht verliert.

## Tests

- Die Abgleiche mit der Schulungsmappe (`manual-abgleich.test.js`, `i18n.test.js`) behandeln
  `origin: "own"` wie `origin: "ppt"`.
- Neu: Jeder `own`-Block hat deutschen und englischen Text; die App zeigt das Badge.
- Neu: Jeder `anim`-Block verweist auf eine vorhandene SVG-Datei; die Schrittliste ist zweisprachig
  und so lang wie die Anzahl der Schritte in der SVG.

## Vorgehen

Animation A wird zuerst als Prototyp gebaut und abgenommen; B bis D folgen im selben Stil.

## Änderung vom 4. November 2026: Videos statt Animationen B–D

Nach Abnahme des Prototyps von Animation A und Sichtung eigener Aufnahmen (22 Clips vom
10. Oktober 2026, aus Schiedsrichtersicht, Pixel-Zeitlupe 120 fps → 4-fach verlangsamt) gilt:

### Animation A

Bleibt als SVG, aber **ohne die Draufsicht**: nur die beiden Sichtfenster (Blick entlang der
3-m-Linie mit Haken, schräger Blick von 6 m mit Fragezeichen). Für die 6-m-Position gibt es keinen
brauchbaren Clip.

### Animationen B–D entfallen – Blickfolge als Video

Blocktyp `video` statt `anim` für die Blickfolge. Unter dem Video steht die Schrittliste; während
des Abspielens ist der aktuelle Schritt hervorgehoben (Zeitpunkte je Schritt in Sekunden der
Datei). Schalter „Zeitlupe“ (Datei wie aufgenommen) und „Normal“ (`playbackRate` = Zeitlupenfaktor
4; Standard ist „Normal“). Ohne Ton, `muted playsinline loop`, Vorschaubild.

```js
{t:'video', origin:'own', k, src:'video/<name>', slow:4, h, x?, steps?:{de,en}, at?:[sek, …]}
```

| Schlüssel | Clip | Ort | Schritte |
|---|---|---|---|
| `video-blick-angabe` | `104526509` Sprungangabe, gleichzeitiges Landen | Kap. 6 nach „Standort je nach Angabetyp“ | Landung → Leine → Feld |
| `video-blick-rueckschlag` | `105402478` Rot berührt mit der Hand die Leine | Kap. 7 nach „Standort beim Rückschlag“ | Leine → Feld |
| `video-blick-block` | `114727005` Blockspiel ohne Block (Ball an Rot, dann an die Hand von Orange, in die Leine, Punkt Rot) | Kap. 7 nach „Blickfolge beim Block“ | Füße → Leine → Ball → Leine weiter |
| `video-angabe-verdeckt` | `114414323` von der 3-m-Linie, kein Übertritt, ein Fuß verdeckt die Sicht | Kap. 9 nach „Standort bei der Angabe“ | – |
| `video-pfosten` | `115110857` Pfosten verdeckt die Sicht | Kap. 9 nach „Wechsel auf die Gegenseite“ | – |
| Videoplatz Kap. 9 | `105001151`, `121025535` Schiedsrichter am Pfosten | ersetzt den Platzhalter „Positionierung des Schiedsrichters am Pfosten“ | – |

Schritt 1 der Blockfolge lautet: „Füße: Behindert ein Blockbeteiligter beim Absprung oder bei der
Landung den Gegenspieler? Das Betreten des Gegenfeldes allein ist kein Fehler.“

### Videofragen

Lokale Clips im bestehenden Mechanismus von `data-clips.js` (`clip: {src, slow}` neben
`clip: {yt, start, end}`), mit Zeitlupe/Normal. Die Fragen trugen `origin: "draft"` bis zur
Freigabe am 5. November 2026, seither `origin: "ifa"`. Bewertung durch den Nutzer:

| Clip | Bewertung |
|---|---|
| `093401709` | Standangabe, kein Übertritt – kein Fehler |
| `093754974` | Sprungangabe, Landung vor der Linie – kein Fehler |
| `104526509` | Sprungangabe, gleichzeitiges Landen – kein Fehler |
| `104741677` | Übertritt – Punkt für den Gegner |
| `115959263` | Standbein verlässt leicht den Boden, kein Übertritt – kein Fehler |
| `114727005` | kein Block; Ball an Rot, dann an die Hand von Orange, in die Leine – Punkt Rot |
| `114926750` | kein Block; Ball an Rot, dann an die Hand von Orange, unter der Leine – Punkt Rot |
| `105402478` | Rot berührt mit der Hand die Leine – Punkt Schwarz |
| `121125972` | Abwehr an die Decke, danach über die Leine – Punkt Schwarz |
| `104852094`, `105639920`, `121046061` | Blockversuch ohne Besonderheit (nicht verwendet) |

`114819008` entfällt (zu nah am Pfosten). `093940744`, `104800378`, `113813209`, `114433686`,
`114509253`: unbewertet, nicht verwendet.

### Aufbereitung

Rohdateien in `videos-roh/` (nicht im Repository). Ein Skript schneidet je Clip den Ausschnitt,
entfernt Ton und **alle Metadaten (die Rohdateien enthalten GPS-Koordinaten)**, skaliert auf
720 px Breite (H.264, `+faststart`) und erzeugt ein Vorschaubild. Ziel: 1–2 MB je Clip.

### Rechte

Erkennbare Spieler und Schiedsrichter eines öffentlichen Turniers. Alle beteiligten Teams sind mit
der Nutzung einverstanden (5. November 2026); eine Verpixelung der Gesichter ist nicht nötig.

## Nicht Teil dieser Änderung

Die Aufteilung zweier Schiedsrichter in der Halle. Die Änderung des Foliensatztextes
„Blickfolge beim Block“ (fragt nur nach dem Betreten des Gegenfeldes) – als offener Punkt vermerkt.
