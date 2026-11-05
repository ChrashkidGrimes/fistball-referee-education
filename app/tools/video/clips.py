#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Kurze Videoclips fuer die Lern-App aus eigenen Rohaufnahmen schneiden.

Die Rohvideos (Pixel-Zeitlupe) liegen unter videos-roh/ im Projektordner und
werden nicht ins Repository aufgenommen. Aufgenommen mit 120 fps, abgespielt
mit 30 fps: jede Sekunde in der Datei entspricht also 1/4 Sekunde echter
Spielzeit (Zeitlupenfaktor 4). Start, Dauer und Posterzeit in CLIPS sind
Sekunden in der Datei, nicht in Echtzeit.

Beim Schneiden werden Ton und ALLE Metadaten entfernt - die Rohdateien
enthalten GPS-Koordinaten (location-Tag), die nicht veroeffentlicht werden
duerfen.

Aufruf:
    python3 app/tools/video/clips.py              # alle Clips
    python3 app/tools/video/clips.py block-114727 # nur einzelne Clips

Erzeugt app/assets/video/<name>.mp4 und <name>.jpg (Posterbild).
Benoetigt: ffmpeg im PATH (mit libx264).
"""
import os, subprocess, sys

# (Name, Quell-ID, Start [s], Dauer [s], Poster [s im geschnittenen Clip])
CLIPS = [
    ("block-114727",           "114727005", 2.5,  8.0, 3.7),
    ("angabe-104526",          "104526509", 0.0,  6.5, 3.3),
    ("rueckschlag-105402",     "105402478", 3.0,  4.5, 1.7),
    ("angabe-verdeckt-114414", "114414323", 3.6,  5.0, 3.4),
    ("pfosten-115110",         "115110857", 1.0,  5.0, 1.3),
    ("sr-pfosten-105001",      "105001151", 0.5,  5.0, 2.7),
    ("sr-pfosten-121025",      "121025535", 0.5,  5.0, 2.4),
    ("angabe-093401",          "093401709", 0.0,  5.0, 3.3),
    ("angabe-093754",          "093754974", 0.0,  4.8, 2.8),
    ("uebertritt-104741",      "104741677", 0.0,  5.0, 4.0),
    ("standbein-115959",       "115959263", 0.0,  4.5, 2.3),
    ("block-114926",           "114926750", 3.5,  5.0, 1.3),
    ("decke-121125",           "121125972", 2.3, 10.5, 1.5),
    ("blockversuch-104852",    "104852094", 0.0,  5.0, 1.4),
]

HIER = os.path.dirname(os.path.abspath(__file__))
ROH = os.path.normpath(os.path.join(HIER, "..", "..", "..", "videos-roh"))
ZIEL = os.path.normpath(os.path.join(HIER, "..", "..", "assets", "video"))


def fehler(text):
    sys.exit("Fehler: " + text)


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def schneide(name, quelle_id, start, dauer, poster):
    quelle = os.path.join(ROH, "PXL_20261010_%s.mp4" % quelle_id)
    if not os.path.isfile(quelle):
        fehler("Rohvideo fehlt: %s" % quelle)
    mp4 = os.path.join(ZIEL, name + ".mp4")
    jpg = os.path.join(ZIEL, name + ".jpg")
    # Schnitt: ohne Ton, ohne Metadaten (GPS!), 720 px breit, H.264 fuers Web
    ffmpeg("-ss", str(start), "-t", str(dauer), "-i", quelle,
           "-an", "-map_metadata", "-1", "-map_metadata:s:v", "-1",
           "-vf", "scale=720:-2", "-c:v", "libx264", "-crf", "26",
           "-preset", "slow", "-pix_fmt", "yuv420p",
           "-movflags", "+faststart", mp4)
    # Posterbild aus dem fertigen Clip (enthaelt damit ebenfalls keine Metadaten)
    ffmpeg("-ss", str(poster), "-i", mp4, "-frames:v", "1", "-q:v", "4", jpg)
    print("%-24s %5.1f KB" % (name, os.path.getsize(mp4) / 1024))


def main():
    if not os.path.isdir(ROH):
        fehler("Ordner mit den Rohvideos nicht gefunden: %s" % ROH)
    gewuenscht = sys.argv[1:]
    bekannt = {c[0] for c in CLIPS}
    unbekannt = [n for n in gewuenscht if n not in bekannt]
    if unbekannt:
        fehler("Unbekannte Clip-Namen: %s" % ", ".join(unbekannt))
    os.makedirs(ZIEL, exist_ok=True)
    for clip in CLIPS:
        if not gewuenscht or clip[0] in gewuenscht:
            schneide(*clip)


if __name__ == "__main__":
    main()
