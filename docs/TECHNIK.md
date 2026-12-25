# Technik

Reines JavaScript, Canvas und Web Audio. `tools/build.mjs` hängt `src/*.js` nach Dateinamen aneinander und setzt sie in `src/index.template.html` ein. Heraus kommt eine Datei ohne Netzzugriff.

| Datei | Aufgabe |
|:--|:--|
| `00-config` | Farben, Maße, Schwierigkeitsgrade, Speicher |
| `10-font` `20-gfx` | Zeichensatz, Bildspeicher (480 × 320 Farbnummern), Zeichenfunktionen |
| `30-sound` `40-musik` | Klangerzeugung, Stücke, Geräusche |
| `50-welt` | **der Spielkern**, ohne Bild, Ton, Zufall und Uhr |
| `52-format` | Höhle ↔ Text, Prüfung |
| `54-hoehlen` | die 24 Höhlen als lesbare Karten |
| `55-eingabe` | Tastatur, Gamepad, Touch |
| `60` bis `65` | Kacheln, Bodo, Weltbild |
| `75` bis `95` | Vorführung, Szenen, Werkstatt, Spiel, Ende |
| `99-haupt` | Hauptschleife mit festem Takt (50 Hz) |

Ein Spieltakt dauert je nach Schwierigkeitsgrad 10, 8 oder 6 Bilder. An den Regeln ändert der Grad nichts, deshalb gelten alle Lösungen für jeden Grad.

## Die Regeln in fester Reihenfolge

`schritt(w, eingabe)` rechnet genau einen Takt. Gleiche Eingaben ergeben immer dieselbe Welt.

### A. Bodo

Eingaben: warten, gehen (4 Richtungen), nur graben (4), gehen und Balken zurücklassen (4).

1. Leer, Erde, Kristall, Pilz oder Balken: Bodo zieht hinein und sammelt ein.
2. Ausgang: gewonnen, wenn genug Kristalle da sind. Sonst geschieht nichts.
3. Pumpe: Der Wasserspiegel sinkt um eine Zeile, die Wartezeit bis zum nächsten Anstieg beginnt neu.
4. Loses Ding seitlich, nicht fallend, dahinter leer: erster Takt stemmen, zweiter Takt rücken. Wer dazwischen loslässt, fängt neu an.
5. Assel, Fledermaus, Olm: Unglück.
6. Der Balken steht danach auf dem verlassenen Feld. Klappt der Schritt nicht, bleibt er im Gepäck.

### B. Lose Dinge

Stein, Kristall, Fass und eingerollte Assel, von unten nach oben und in jeder Zeile von links nach rechts. Jedes bewegt sich höchstens einmal je Takt. Zustände: ruht, wackelt, fällt, steigt.

1. Fass unter Wasser: steigt, wenn darüber Wasser und Platz ist. Liegt darüber genau ein ruhendes Ding mit Platz darüber, nimmt es das mit.
2. Darunter leer: Wer ruhte, wackelt jetzt. Wer wackelte oder fiel, fällt ein Feld.
3. Darunter Bodo: Ein fallender Stein trifft, ein fallender Kristall wird gefangen. Ruhende Dinge bleiben auf dem Helm liegen.
4. Darunter ein Tier: siehe Handbuch.
5. Darunter Rundes, das selbst nicht fällt: erst links, dann rechts, jeweils wenn die Seite und das Feld schräg darunter leer sind. Wer ruhte, wackelt vorher einen Takt.
6. Sonst kommt es zur Ruhe. Aus dem Fall heraus gibt das ein Geräusch.

Weil von unten nach oben gerechnet wird, kommt eine Säule Stein für Stein ins Rutschen.

### C. Höhlentiere

In Lesereihenfolge. Assel, zurückfliegende Fledermaus und Olm alle 2 Takte, Schnecke alle 4. Der Olm sucht per Breitensuche das erreichbare Feld, das dem letzten Geräusch am nächsten liegt. Bei Gleichstand gilt links, rechts, hoch, runter.

### D. Uhren

Balken unter Last (14 Takte), Pilze (alle 8 Takte, gleichzeitig für alle Felder), Wasser, Luft (14 Takte), Lampenöl.

## Höhlentext

```
MAULHELD1;Name;Gegend;BreitexHöhe;Ziel;Zeit;Balken;Wasser;Karte;Lösung;Prüfsumme
```

Die Karte ist lauflängenkodiert, `24f` heißt 24 Felder Fels. Es kommen nur Buchstaben und Ziffern vor, damit kein Mailprogramm etwas daran verschönert. Die Prüfsumme (FNV-1a, 32 Bit) erkennt Übertragungsfehler, sie ist kein Schutz gegen Absicht. Deshalb prüft `ausText()` danach jedes Feld einzeln: erlaubte Zeichen, Grenzen, Kartengröße, Felsrand, genau ein Bodo, erreichbarer Ausgang und genug erreichbare Kristalle. „Erreichbar“ heißt hier nur: nicht eingemauert. Eine mitgeschickte Lösung wird nachgespielt und zählt nur, wenn sie aufgeht. Fremder Text landet nie als HTML auf der Seite.

## Löser

`tools/loesen.mjs` spielt mit den echten Regeln. Von Kristall zu Kristall sucht er in der Breite, die Reihenfolge würfelt er mit festem Startwert, für den Heimweg nimmt er A\*. Steckt er fest, geht er zurück. Je Höhle speichert er in `tests/loesungen.json`:

| Feld | Bedeutung |
|:--|:--|
| `weg1` | die kürzeste gefundene Lösung, nicht zwingend die kürzeste mögliche |
| `weg2` | die ihr unähnlichste |
| `abstand` | Anteil der betretenen Felder, die nicht beide Wege gemeinsam haben (0 gleich, 1 völlig verschieden) |
| `alle` | eine Lösung mit jedem Kristall |
| `kunst` | eine Lösung mit Kunststück |

Zwei Wege gelten als verschieden, wenn der Abstand mindestens 0,35 beträgt **und** die Kristalle in anderer Reihenfolge oder Auswahl geholt werden. Der Löser ist auf Zeit begrenzt, findet auf einem anderen Rechner also womöglich andere Lösungen. Gültig sind sie trotzdem, das prüfen die Tests. `tools/richtwerte.mjs` leitet daraus Lampenöl und „flink“ ab.

Folgen sind Text: `6rd4r` heißt sechsmal rechts, einmal runter, viermal rechts. Kleinbuchstaben gehen, Großbuchstaben graben, `a b c e` gehen und lassen einen Balken stehen, `.` wartet.

## Eigene Höhle ins Spiel einbauen

Karte in `src/54-hoehlen.js` eintragen, dann `node tools/pruef-karten.mjs`, `node tools/loesen.mjs 7` (für Höhle 7), `node tools/build.mjs` und die Tests.

Zum Nachsehen: `index.html#hoehle=7` öffnet Höhle 7 direkt, `#szene=ende` eine Szene.
