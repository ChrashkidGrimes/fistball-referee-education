/* ============================================================
   Videofragen — Vorlage zum Ausfüllen
   ============================================================

   Jede Frage hier zeigt vor den Antwortmöglichkeiten einen Ausschnitt
   aus einem YouTube-Video. Nötig sind nur drei Angaben:

     yt     die Video-ID, also der Teil hinter "watch?v=" in der Adresse
     start  Startsekunde des Ausschnitts
     end    Endsekunde  (Ausschnitte von 6 bis 12 Sekunden funktionieren gut)

   Vorgehen: ein Spiel auf dem IFA-Kanal öffnen, zur Szene spulen, die
   Sekunde ablesen (Rechtsklick auf das Video -> "Video-URL mit aktueller
   Zeit kopieren" liefert sie direkt), hier eintragen und die Zeilen
   "yt", "start", "end" von den Kommentarzeichen befreien.

   Solange yt leer ist, wird die Frage NICHT in Quiz und Prüfung
   aufgenommen — unfertige Einträge stören also nicht.

   Felder wie bei den übrigen Fragen:
     ch     Kapitelnummer (siehe data-content.js). Bestimmt zugleich den
            Themenpool – siehe POOLS in app.js.
     a      vier Antwortmöglichkeiten
     c      Index der richtigen Antwort in a, beginnend bei 0
     ref    Fundstelle im Regelwerk
   ============================================================ */

window.IFA_CLIPS = [

  {
    id: "CLIP-001", ch: 7, scope: "ifa", origin: "draft",
    clip: { yt: "", start: 0, end: 0 },
    q: "Blocksituation: Berühren beide Spieler den Ball gleichzeitig, oder ist einer erkennbar früher am Ball? Wie entscheidest du?",
    a: ["Gleichzeitige Berührung – Block, Anzeige mit der senkrecht erhobenen Faust",
        "Der Angreifer war früher am Ball – Angriff, kein Block",
        "Der Blockspieler war früher am Ball – Fehler des Blockspielers",
        "Nicht erkennbar – Wiederholung der letzten Angabe"],
    c: 0,
    ref: "Spielregeln 7.6.1, Erläuterung Block"
  },

  {
    id: "CLIP-002", ch: 7, scope: "ifa", origin: "draft",
    clip: { yt: "", start: 0, end: 0 },
    q: "Berührt bei dieser Blockaktion einer der Spieler die Leine? Wie entscheidest du?",
    a: ["Leinenberührung – Fehler der berührenden Mannschaft",
        "Keine Leinenberührung – der Spielgang läuft weiter",
        "Leinenberührung nach der Ballaktion – kein Fehler",
        "Wiederholung der letzten Angabe"],
    c: 0,
    ref: "Spielregeln 7.6.1, Erläuterung Block"
  },

  {
    id: "CLIP-003", ch: 6, scope: "ifa", origin: "draft",
    clip: { yt: "", start: 0, end: 0 },
    q: "Sprungangabe: Wo erfolgt die erste Bodenberührung des Anschlägers nach dem Schlag?",
    a: ["Vor der Angabelinie – gültige Angabe",
        "Hinter der Angabelinie – Fehler wegen Übertritts",
        "Gleichzeitig vor und hinter der Linie – Fehler",
        "Außerhalb des Spielfeldes – keine Angabe"],
    c: 0,
    ref: "Spielregeln 6.3, Erläuterung Angabe im Laufen, Springen, Stehen oder Gehen"
  },

  {
    id: "CLIP-004", ch: 6, scope: "ifa", origin: "draft",
    clip: { yt: "", start: 0, end: 0 },
    q: "Verlässt der Ball bei dieser kurzen Angabe sichtbar die Abwurfhand?",
    a: ["Ja – gültige Angabe, auch bei sehr kurzem Wurf",
        "Nein, der Ball wird aus der Hand geschoben – Fehler",
        "Der Ball wird aufgefangen – Fehler",
        "Die Angabe wurde nicht begonnen – Wiederholung"],
    c: 0,
    ref: "Spielregeln 6.2, Erläuterung Ball muss Abwurfhand verlassen"
  },

  {
    id: "CLIP-005", ch: 7, scope: "ifa", origin: "draft",
    clip: { yt: "", start: 0, end: 0 },
    q: "Der Ball geht unter der Leine hindurch. Wie entscheidest du?",
    a: ["Der Ball ist mit vollem Überschreiten der Mittellinie ungültig – weitere Berührungen sind unerheblich",
        "Der Ball darf zurückgespielt werden, solange er noch nicht aufgesprungen ist",
        "Behinderung – Wiederholung der letzten Angabe",
        "Kein Fehler, das Spiel läuft weiter"],
    c: 0,
    ref: "Spielregeln 7.2.1, Erläuterung direkt unter dem Netz hindurchgespielt"
  },

  {
    id: "CLIP-006", ch: 7, scope: "ifa", origin: "draft",
    clip: { yt: "", start: 0, end: 0 },
    q: "Ein Spieler rutscht nach seiner Aktion ins Gegenfeld und trifft dort auf einen Gegner. Wie entscheidest du?",
    a: ["Unvermeidbare Behinderung – die letzte Angabe wird wiederholt",
        "Absichtliche Behinderung – Fehler der behindernden Mannschaft",
        "Der Spielfluss wurde nicht beeinflusst – weiterspielen lassen",
        "Fehler der behinderten Mannschaft"],
    c: 0,
    ref: "Spielregeln 7.8.1, Erläuterung unbeabsichtigt und unverschuldet"
  },

  {
    id: "CLIP-007", ch: 1, scope: "ifa", origin: "draft",
    clip: { yt: "", start: 0, end: 0 },
    q: "Der Ball landet an der Grenzlinie. Aus oder gut?",
    a: ["Gut – der Ball berührt die Linie",
        "Aus – der Ball überdeckt die Linie nur, ohne sie zu berühren",
        "Aus – der Ball muss mit vollem Umfang auf der Linie liegen",
        "Wiederholung, weil nicht erkennbar"],
    c: 0,
    ref: "Spielregeln 1.1.2, Erläuterung Aus oder In"
  },

  {
    id: "CLIP-008", ch: 5, scope: "ifa", origin: "draft",
    clip: { yt: "", start: 0, end: 0 },
    q: "Wird der Ball hier regelgerecht geschlagen oder unerlaubt geführt?",
    a: ["Unerlaubtes Schieben – Fehler",
        "Regelgerechter Schlag mit dem Arm",
        "Regelgerechter Schlag mit der Faust",
        "Doppelberührung – Fehler"],
    c: 0,
    ref: "Spielregeln 5.1 und 5.3"
  },

  /* ---- Videofragen aus eigenen Aufnahmen --------------------------------
     Lokale Clips in assets/video/ (clip.src ohne Endung, .mp4 + .jpg),
     4-fach Zeitlupe (slow: 4). Bis zur fachlichen Freigabe Entwürfe. */

  {
    id: "CLIP-V01", ch: 6, scope: "ifa", origin: "ifa",
    clip: { src: "video/angabe-093401", slow: 4 },
    q: { de: "Wie ist diese Angabe zu werten?", en: "How is this service to be judged?" },
    a: {
      de: ["Regelgerecht – kein Fehler", "Übertritt – Gutpunkt für den Gegner", "Das Standbein hat den Boden verlassen – Fehler", "Wiederholung der Angabe"],
      en: ["Legal – no fault", "Foot fault – point for the opponent", "The pivot foot has left the ground – fault", "The service is repeated"]
    },
    c: 0,
    ref: "Spielregeln 6.3.2"
  },

  {
    id: "CLIP-V02", ch: 6, scope: "ifa", origin: "ifa",
    clip: { src: "video/angabe-093754", slow: 4 },
    q: { de: "Sprungangabe: Wie entscheidest du?", en: "Jump service: how do you rule?" },
    a: {
      de: ["Übertritt – die erste Bodenberührung erfolgt hinter der Angabelinie", "Regelgerecht – die Landung erfolgt vor der Angabelinie", "Fehler – eine Sprungangabe ist nicht erlaubt", "Wiederholung – der Anschläger hat die Angabe nicht angesagt"],
      en: ["Foot fault – the first ground contact is behind the service line", "Legal – the landing is in front of the service line", "Fault – a jump service is not allowed", "Repeat – the server did not announce the service"]
    },
    c: 1,
    ref: "Spielregeln 6.3 und 6.3.2, Erläuterung Angabe / Übertritt"
  },

  {
    id: "CLIP-V03", ch: 6, scope: "ifa", origin: "ifa",
    clip: { src: "video/angabe-104526", slow: 4 },
    q: { de: "Sprungangabe: Der Anschläger landet mit beiden Füßen gleichzeitig. Liegt ein Fehler vor?", en: "Jump service: the server lands on both feet at the same time. Is it a fault?" },
    a: {
      de: ["Ja – ein Fuß berührt den Boden hinter der Angabelinie", "Ja – bei einer Sprungangabe muss ein Fuß zuerst landen", "Nein – gleichzeitiges Landen mit einem Fuß vor und einem hinter der Linie ist kein Fehler", "Nein, aber die Angabe ist zu wiederholen"],
      en: ["Yes – one foot touches the ground behind the service line", "Yes – on a jump service one foot must land first", "No – landing simultaneously with one foot in front of and one behind the line is not a fault", "No, but the service must be repeated"]
    },
    c: 2,
    ref: "Spielregeln 6.3, Erläuterung Angabe im Laufen, Springen, Stehen oder Gehen"
  },

  {
    id: "CLIP-V04", ch: 6, scope: "ifa", origin: "ifa",
    clip: { src: "video/uebertritt-104741", slow: 4 },
    q: { de: "Wie ist diese Angabe zu werten?", en: "How is this service to be judged?" },
    a: {
      de: ["Regelgerecht – kein Fehler", "Übertritt – Gutpunkt für den Gegner", "Wiederholung der Angabe", "Fehler nur, wenn der Linienrichter ihn anzeigt"],
      en: ["Legal – no fault", "Foot fault – point for the opponent", "The service is repeated", "A fault only if the linesman signals it"]
    },
    c: 1,
    ref: "Spielregeln 6.3.2"
  },

  {
    id: "CLIP-V05", ch: 6, scope: "ifa", origin: "ifa",
    clip: { src: "video/standbein-115959", slow: 4 },
    q: { de: "Das Standbein verlässt bei der Angabe leicht den Boden. Wie entscheidest du?", en: "The pivot foot leaves the ground slightly during the service. How do you rule?" },
    a: {
      de: ["Übertritt – Gutpunkt für den Gegner", "Kein Fehler – es liegt kein Übertritt vor", "Fehler – das Standbein muss immer am Boden bleiben", "Wiederholung der Angabe"],
      en: ["Foot fault – point for the opponent", "No fault – there is no foot fault", "Fault – the pivot foot must always stay on the ground", "The service is repeated"]
    },
    c: 1,
    ref: "Spielregeln 6.3, Erläuterung Angabe im Laufen, Springen, Stehen oder Gehen"
  },

  {
    id: "CLIP-V06", ch: 7, scope: "ifa", origin: "ifa",
    clip: { src: "video/block-114727", slow: 4 },
    q: { de: "Blocksituation an der Leine: Wie ist die Szene zu werten?", en: "Block situation at the line: how is the scene to be judged?" },
    a: {
      de: ["Block – beide Spieler berühren den Ball gleichzeitig", "Kein Block – der Ball geht an Rot, danach an die Hand von Orange und in die Leine: Gutpunkt für Rot", "Kein Block – Gutpunkt für Orange, weil Rot zuletzt am Ball war", "Wiederholung, weil nicht zu erkennen ist, wer zuletzt am Ball war"],
      en: ["Block – both players touch the ball at the same time", "No block – the ball goes to Red, then to Orange's hand and into the line: point for Red", "No block – point for Orange, because Red touched the ball last", "Repeat, because it cannot be seen who touched the ball last"]
    },
    c: 1,
    ref: "Spielregeln 7.6"
  },

  {
    id: "CLIP-V07", ch: 7, scope: "ifa", origin: "ifa",
    clip: { src: "video/block-114926", slow: 4 },
    q: { de: "Wie ist diese Szene an der Leine zu werten?", en: "How is this scene at the line to be judged?" },
    a: {
      de: ["Block – Anzeige mit der erhobenen Faust, das Spiel läuft weiter", "Kein Block – der Ball geht an Rot, danach an die Hand von Orange und unter der Leine hindurch: Gutpunkt für Rot", "Kein Block – Gutpunkt für Orange", "Wiederholung der letzten Angabe"],
      en: ["Block – signalled with the raised fist, play continues", "No block – the ball goes to Red, then to Orange's hand and under the line: point for Red", "No block – point for Orange", "The last service is repeated"]
    },
    c: 1,
    ref: "Spielregeln 7.6"
  },

  {
    id: "CLIP-V08", ch: 7, scope: "ifa", origin: "ifa",
    clip: { src: "video/rueckschlag-105402", slow: 4 },
    q: { de: "Wer erhält den Gutpunkt?", en: "Who is awarded the point?" },
    a: {
      de: ["Rot – der Angriff war erfolgreich", "Schwarz – ein Spieler von Rot berührt mit der Hand die Leine", "Niemand – Wiederholung der letzten Angabe", "Schwarz – der Ball war im Aus"],
      en: ["Red – the attack was successful", "Black – a Red player touches the line with the hand", "Nobody – the last service is repeated", "Black – the ball was out"]
    },
    c: 1,
    ref: "Spielregeln 4.3"
  },

  {
    id: "CLIP-V09", ch: 1, scope: "ifa", origin: "ifa",
    clip: { src: "video/decke-121125", slow: 4 },
    q: { de: "Rot wehrt den Schlag von Schwarz ab, der Ball fliegt an die Hallendecke und danach über die Leine. Wie entscheidest du?", en: "Red defends the attack by Black; the ball flies to the ceiling and then over the line. How do you rule?" },
    a: {
      de: ["Gutpunkt für Schwarz", "Gutpunkt für Rot", "Wiederholung der letzten Angabe", "Das Spiel läuft weiter"],
      en: ["Point for Black", "Point for Red", "The last service is repeated", "Play continues"]
    },
    c: 0,
    ref: "Spielregeln 1.1.2 (Hallendecke jenseits der Mittellinie)"
  }

];
