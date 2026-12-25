# Auf der eigenen Website

Es ist eine einzige Datei. Kopieren reicht:

```html
<iframe src="/games/maulheld/index.html" title="MAULHELD" style="width:100%;aspect-ratio:3/2;border:0" allow="fullscreen; autoplay; gamepad; clipboard-write"></iframe>
```

- **Seitenverhältnis** 480 : 320. Ist der Platz breiter oder höher, bleibt der Rest schwarz.
- **Handy:** Hochkant braucht die Touch-Steuerung rund 180 Pixel zusätzliche Höhe, die Werkstatt noch mehr. Dort dem Rahmen besser eine feste Höhe geben, etwa `height: 85vh`, oder das Spiel in einem eigenen Fenster öffnen.
- **Tastatur:** Erst ins Spiel klicken, dann gehört sie ihm. Verliert es den Fokus, geht es in die Pause.
- **Zwischenablage:** „Kopieren“ in der Werkstatt braucht `clipboard-write`. Ohne die Erlaubnis markiert das Spiel den Text zum Kopieren von Hand.
- **Dateien:** Mit dem Attribut `sandbox` am Rahmen braucht „Als Datei“ zusätzlich `allow-downloads`.
- **Content Security Policy:** Skript und Stil stehen in der Datei, nötig sind also `script-src 'unsafe-inline'` und `style-src 'unsafe-inline'`. Nachgeladen wird nichts.
- **Daten:** Fortschritt, Bestenliste, eigene Höhlen und Einstellungen liegen im `localStorage` des Browsers, alle Namen beginnen mit `maulheld.`. Keine Cookies, keine Statistik, keine Verbindung nach außen.
