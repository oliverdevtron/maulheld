<p align="center"><img src="assets/titel.png" alt="Titelbild von MAULHELD: Maulwurf Bodo mit gelbem Grubenhelm steht schwitzend auf einem Maulwurfshügel, darunter liegen Gänge, Steine und Kristalle in der Erde" width="768"></p>

<h1 align="center">MAULHELD</h1>
<p align="center"><strong>Große Klappe, weiche Knie.</strong></p>
<p align="center"><code>24 HÖHLEN</code> · <code>1 HÖHLENEDITOR</code> · <code>50 HERTZ</code> · <code>1 HTML-DATEI</code> · <code>0 FRAMEWORKS</code></p>

Maulwurf Bodo hat behauptet, er hole die Kristalle ganz allein herauf. Alle. Von ganz unten. Nun haben das leider alle gehört.

Bodo hat nämlich Höhenangst. Steht er über einem tiefen Schacht, werden ihm die Knie weich. Wackelt über ihm ein Stein, macht er die Augen zu. Das hilft nicht, beruhigt aber.

MAULHELD ist ein Grab- und Denkspiel im Geist der Achtziger: Erde wegbuddeln, Kristalle sammeln, und vorher überlegen, was danach herunterkommt. Nichts fällt zufällig. Wer verliert, weiß hinterher warum.

## Spielen

**[index.html](index.html) herunterladen, doppelklicken, Taste drücken.** Keine Installation, kein Server, keine Internetverbindung.

| | Tastatur | Gamepad |
|:--|:--|:--|
| Laufen und graben | Pfeile oder `W` `A` `S` `D` | Stick oder Steuerkreuz |
| Graben, ohne einen Schritt zu tun | `Leertaste` + Richtung | A + Richtung |
| Balken stehen lassen | `E`, dann Richtung | X, dann Richtung |
| Höhle neu anfangen | `R` | LB |
| Schritt zurücknehmen (ruhiger Modus) | `Rücktaste` oder `U` | B |
| Pause · Aufhören | `P` · `Esc` | Start · Select |
| Ton · leise · Bildzeilen · Vollbild | `7` · `8` · `9` · `0` | |

Auf dem Handy erscheinen ein Steuerkreuz und zwei große Knöpfe.

Drei Schwierigkeitsgrade ändern nur Tempo, Lampenöl und Zahl der Helme, nie die Höhlen. Wer in Ruhe nachdenken will, schaltet in den Einstellungen den **ruhigen Modus** ein: keine Uhr, dafür Schritte zum Zurücknehmen, auch noch nach dem Unglück. Er gilt für „Höhle wählen“, nicht für die Reise.

<p align="center">
<img src="assets/bild-wiese.png" alt="Höhle Kullerberg: ein Berg aus runden Steinen über einem Gewölbe" width="49%"> <img src="assets/bild-stollen.png" alt="Höhle Gegenverkehr: Asseln laufen durch lange Stollen" width="49%">
<img src="assets/bild-pilze.png" alt="Höhle Lebensregeln: leuchtende Pilze zwischen Kristallen" width="49%"> <img src="assets/bild-wasser.png" alt="Höhle Nasse Füße: Grundwasser steigt von unten" width="49%">
</p>

## Was die Höhlen besonders macht

- **Stützbalken.** Einer hält einen Stein genau vierzehn Takte lang. Rein, holen, raus.
- **Grundwasser.** Es steigt Zeile um Zeile. Fässer schwimmen darauf und heben hoch, was auf ihnen liegt. Pumpen helfen eine Weile.
- **Pilze.** Sie wachsen nach den Regeln von John Conways „Spiel des Lebens“ und tragen Steine, bis sie vergehen.
- **Nachbarn.** Die Assel rollt sich ein, wenn man sie trifft, und ist dann selbst ein Stein. Die Schnecke frisst Pilze. Die Fledermaus wartet, bis jemand genau unter ihr steht. Der Olm ist blind, aber er hört jeden Stein fallen und kommt nachsehen.

Jede Höhle hat drei freiwillige Abzeichen: alle Kristalle, flink sein, Kunststück.

## Die Werkstatt

Mit dem eingebauten Editor malt man eigene Höhlen, probiert sie sofort aus und gibt sie als kurzen Text weiter, per Nachricht oder als Datei. Als **lösbar** gilt eine Höhle erst, wenn ihr Erbauer sie selbst geschafft hat. Seine Lösung reist mit und wird beim Einlesen nachgespielt. Fremder Text wird Zeichen für Zeichen geprüft, bevor daraus eine Höhle wird. Die Anleitung steht im [Handbuch](docs/HANDBUCH.md#die-werkstatt).

<p align="center"><img src="assets/werkstatt.png" alt="Die Werkstatt: eine selbst gemalte Höhle auf dem Raster" width="60%"></p>

## Mitbauen

Node.js braucht man nur zum Bauen und Testen. Abhängigkeiten gibt es keine.

```bash
node tools/build.mjs        # packt src/ zu index.html
node tests/regression.mjs   # Tests für jede Regel, alle Lösungen, Editor und Ablauf
node tools/loesen.mjs       # sucht alle Lösungen neu (etwa zwei Minuten)
```

| Dokument | Inhalt |
|:--|:--|
| [docs/HANDBUCH.md](docs/HANDBUCH.md) | Regeln, Tiere, Punkte, Tipps, Anleitung zur Werkstatt |
| [docs/TECHNIK.md](docs/TECHNIK.md) | Aufbau, der zelluläre Automat Schritt für Schritt, Textformat, Löser |
| [docs/EINBETTEN.md](docs/EINBETTEN.md) | Das Spiel auf der eigenen Website |
| [docs/EASTER-EGGS.md](docs/EASTER-EGGS.md) | Spoiler |

**Was geprüft ist und was nicht:** Für jede der 24 Höhlen liegen mindestens zwei verschiedene Lösungen in [tests/loesungen.json](tests/loesungen.json), dazu je eine für alle Kristalle und fürs Kunststück. Ein Programm hat sie gefunden, die Tests spielen sie nach. In einem Chromium-Browser sind Darstellung, Tastatur, Werkstatt und die Touch-Steuerung in Handygröße angesehen. Nicht geprüft sind Firefox, Safari, echte Handys und echte Gamepads. Den Klang hat noch kein Mensch beurteilt, und ob die Höhlen für Menschen so schwer sind wie gedacht, zeigt erst das Spielen.

## In short (English)

MAULHELD is a retro digging puzzle in a single HTML file. *Maulheld* means loudmouth, and *Maul* is also half a *Maulwurf*, a mole. Bodo the mole boasted he would fetch every crystal, and he is afraid of heights. 24 caves, each proven solvable in at least two different ways, plus a cave editor whose caves travel as short text. Download `index.html`, open it, press a key. Arrows to dig, space plus direction to dig without moving, E to leave a prop behind. The game speaks German.

## Rechtliches, kurz und ernst gemeint

Quelltext, Grafik und Musik stehen unter der [MIT-Lizenz](LICENSE).

MAULHELD ist ein privates Projekt und ein eigenständiges Spiel, angeregt von *Boulder Dash* und dem Genre der Grabspiele. Figur, Tiere, Höhlen, Texte, Grafik und Musik sind eigene Arbeit. Code oder Material anderer Spiele ist nicht enthalten, eine Verbindung zu deren Rechteinhabern besteht nicht. Genannte Marken gehören ihren Inhabern. Die Pilzregel stammt von John Conway (1970).

---

<p align="center"><sub>Gebaut an Weihnachten 2026 von Oliver Wissmann und Astra.<br>PER ASPERA AD ASTRA</sub></p>
