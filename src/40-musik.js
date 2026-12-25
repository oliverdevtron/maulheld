// ─── Musik ───────────────────────────────────────────────────────────────────
// Eigene Stücke in einem Mini-Trackerformat: NOTE:LÄNGE in Sechzehnteln, "-" ist Pause.
// lead = Melodie, zwei = zweite Stimme, arp = Akkord im 50-Hz-Arpeggio (m Moll, M Dur, o vermindert),
// wurzel = ein Grundton pro Takt, daraus macht figur den Bass (Vorgabe: Tuba, Grundton und Quinte).
// drum: k Trommel, s Snare, h Becken, a Hammer auf Stahl. echo: wie sehr es hallt. lead2: anderes Melodieinstrument.
const MUSIK = {
  titel: { bpm: 108, v: 0.5, echo: 0.1,
    lead: `C5:2 F5:2 A5:3 G5:1 F5:2 A5:2 C6:4 | A#5:3 A5:1 G5:2 E5:2 F5:6 -:2 | C5:2 F5:2 A5:3 G5:1 F5:2 D5:2 C5:4 | D5:2 G5:2 A#5:3 A5:1 G5:6 -:2 | A#5:4 A#5:2 D6:2 C6:4 A5:4 | G5:3 A5:1 A#5:2 G5:2 A5:4 F5:4 | D5:2 F5:2 A5:2 F5:2 G5:2 E5:2 C5:2 E5:2 | F5:10 -:6
      | F5:3 F5:1 A5:2 C6:2 D6:6 C6:2 | A#5:3 A5:1 G5:2 A5:2 A#5:8 | E5:3 E5:1 G5:2 A#5:2 C6:6 A#5:2 | A5:3 G5:1 F5:2 G5:2 A5:8 | F5:3 F5:1 A5:2 C6:2 D6:4 F6:4 | E6:3 D6:1 C6:2 A#5:2 A5:4 D5:4 | G5:2 A5:2 A#5:2 G5:2 C5:2 E5:2 G5:2 E5:2 | F5:12 -:4`,
    arp: `F4M:16 C4M:8 F4M:8 F4M:8 D4m:8 G3m:16 A#3M:8 F4M:8 C4M:8 F4M:8 D4m:8 C4M:8 F4M:16 F4M:8 A#3M:8 G3m:16 C4M:16 F4M:16 F4M:8 A#3M:8 C4M:8 D4m:8 G3m:8 C4M:8 F4M:16`,
    wurzel: 'F1 C2 F1 G1 A#1 C2 D2 F1 F1 G1 C2 F1 A#1 C2 G1 F1', drum: 'k-h-s-h-k-hks-h-' },
  wiese: { bpm: 112, v: 0.4, lead2: 'holz', echo: 0.08,
    lead: `G5:2 E5:2 C5:2 E5:2 G5:3 A5:1 G5:4 | F5:2 D5:2 B4:2 D5:2 F5:3 G5:1 F5:4 | E5:2 G5:2 C6:4 B5:2 A5:2 G5:4 | A5:3 G5:1 F5:2 E5:2 D5:6 -:2 | G5:2 E5:2 C5:2 E5:2 A5:3 B5:1 C6:4 | B5:2 A5:2 G5:2 F5:2 E5:4 A5:4 | D5:2 E5:2 F5:2 A5:2 G5:2 F5:2 D5:2 B4:2 | C5:8 -:8
      | C6:4 G5:4 A5:4 E5:4 | F5:3 G5:1 A5:2 F5:2 G5:8 | C6:4 D6:4 E6:4 C6:4 | B5:3 A5:1 G5:2 A5:2 B5:4 -:4 | A5:2 C6:2 A5:2 F5:2 G5:2 C6:2 G5:2 E5:2 | F5:2 A5:2 F5:2 D5:2 E5:4 C5:4 | D5:2 F5:2 A5:2 F5:2 D5:2 G5:2 F5:2 D5:2 | C5:12 -:4`,
    arp: `C4M:16 G3M:16 C4M:16 F3M:8 G3M:8 C4M:8 A3m:8 G3M:8 A3m:8 D4m:8 G3M:8 C4M:16 C4M:8 A3m:8 F3M:8 C4M:8 C4M:8 A3m:8 G3M:16 F3M:8 C4M:8 D4m:8 C4M:8 D4m:8 G3M:8 C4M:16`,
    wurzel: 'C2 G1 C2 F1 C2 G1 D2 C2 C2 F1 A1 G1 F1 D2 G1 C2', drum: 'k---h---k-h-h---' },
  stollen: { bpm: 98, v: 0.42, echo: 0.25,
    lead: `A4:3 C5:1 E5:4 D5:3 C5:1 B4:4 | C5:3 E5:1 A5:4 G5:8 | F5:3 E5:1 D5:4 E5:3 D5:1 C5:4 | B4:4 D5:4 E5:8 | A4:3 C5:1 E5:4 A5:3 B5:1 C6:4 | B5:3 A5:1 G5:4 A5:4 E5:4 | F5:4 D5:4 E5:4 G#4:4 | A4:12 -:4
      | -:4 E5:2 A5:2 C6:4 A5:4 | -:4 D5:2 G5:2 B5:4 G5:4 | -:4 C5:2 F5:2 A5:4 F5:4 | E5:6 D5:2 B4:8 | -:4 E5:2 A5:2 C6:4 E6:4 | D6:4 B5:4 G5:4 B5:4 | A5:3 G5:1 F5:4 E5:4 B4:4 | A4:14 -:2`,
    arp: `A3m:8 G3M:8 A3m:8 C4M:8 D4m:8 A3m:8 G3M:8 E3M:8 A3m:16 G3M:8 A3m:8 D4m:8 E3M:8 A3m:16 A3m:16 G3M:16 F3M:16 E3M:16 A3m:16 G3M:16 D4m:8 E3M:8 A3m:16`,
    wurzel: 'A1 A1 D2 E1 A1 G1 D2 A1 A1 G1 F1 E1 A1 G1 D2 A1', drum: 'k---a---k--ka---' },
  pilze: { bpm: 90, v: 0.42, lead2: 'glas', echo: 0.45, figur: [0, null, null, 7, null, null, 12, null],
    lead: `E5:4 F#5:4 A#5:6 B5:2 | A5:4 F#5:4 E5:8 | D5:4 F#5:4 A5:6 C#6:2 | B5:12 -:4 | E5:4 F#5:4 A#5:4 C#6:4 | B5:6 A5:2 F#5:8 | G5:4 F#5:2 D5:2 E5:4 B4:4 | E5:12 -:4
      | B5:2 -:2 B5:2 -:2 C#6:4 A#5:4 | A5:2 -:2 A5:2 -:2 B5:4 F#5:4 | G5:2 -:2 G5:2 -:2 A5:4 E5:4 | F#5:12 -:4 | B5:2 -:2 C#6:2 -:2 E6:8 | D6:4 C#6:4 A5:8 | G5:4 A5:4 F#5:4 D#5:4 | E5:14 -:2`,
    arp: `E4M:16 D4M:16 D4M:16 E4M:16 E4M:8 F#3M:8 B3m:16 E3m:16 E4M:16 E4M:8 F#3M:8 D4M:8 B3m:8 E3m:8 A3M:8 B3M:16 E4M:16 A3M:16 E3m:8 B3M:8 E4M:16`,
    wurzel: 'E1 D2 D2 E1 E1 B1 E1 E1 E1 D2 E1 B1 E1 A1 E1 E1', drum: '--------h-----h-' },
  wasser: { bpm: 78, v: 0.46, lead2: 'glas', echo: 0.6, figur: [0, null, null, null, 7, null, null, null],
    lead: `D5:6 A4:2 F5:8 | E5:6 D5:2 A4:8 | A#4:4 D5:4 G5:6 F5:2 | E5:12 -:4 | D5:6 A4:2 A5:8 | G5:4 F5:4 E5:4 C5:4 | A#4:4 D5:4 C#5:4 E5:4 | D5:16
      | -:4 A5:4 D6:8 | C6:4 A5:4 G5:8 | -:4 G5:4 A#5:8 | A5:12 -:4 | F5:4 G5:4 A5:4 C6:4 | A#5:6 A5:2 G5:8 | E5:4 G5:4 F5:4 C#5:4 | D5:16`,
    arp: `D4m:16 A3m:16 G3m:16 A3m:16 D4m:16 C4M:16 G3m:8 A3M:8 D4m:16 D4m:16 F3M:8 C4M:8 G3m:16 D4m:16 F3M:16 G3m:16 A3M:16 D4m:16`,
    wurzel: 'D2 A1 G1 A1 D2 C2 G1 D2 D2 F1 G1 D2 F1 G1 A1 D2', drum: 'k---------h-----' },
  crack: { bpm: 132, v: 0.5, echo: 0.12, figur: [0, 0, 12, 0, 0, 12, 7, 12],
    lead: `-:32 | G4:1 A#4:1 D5:1 G5:1 F5:2 D5:2 A#5:4 A5:4 | G5:2 F5:2 D5:2 F5:2 G5:8 | D#5:3 G5:3 A#5:2 C6:3 A#5:3 G5:2 | A5:3 F#5:3 D5:2 A5:8 | G4:1 A#4:1 D5:1 G5:1 A#5:2 D6:2 C6:4 A#5:4 | A5:2 A#5:2 A5:2 F5:2 D5:8 | D#5:2 G5:2 A#5:2 G5:2 F5:2 A5:2 C6:2 A5:2 | G5:12 -:4`,
    arp: 'G3m:16 D#4M:8 F4M:8 G3m:16 D#4M:8 G3m:8 D#4M:8 C4m:8 D4M:16 G3m:8 C4m:8 F4M:8 D4m:8 D#4M:8 F4M:8 G3m:16', wurzel: 'G1 D#2 G1 D#2 C2 D2 G1 F1 D#2 G1', drum: 'k-hks-h-k-hks-hk' },
  abspann: { bpm: 68, v: 0.5, lead2: 'holz', echo: 0.35, figur: [0, null, null, null, 7, null, null, null],
    lead: `C5:4 F5:4 A5:8 | G5:4 F5:4 D5:8 | A#4:4 D5:4 G5:6 F5:2 | E5:12 -:4 | C5:4 F5:4 A5:4 C6:4 | D6:6 C6:2 A5:8 | A#5:4 A5:4 G5:4 E5:4 | F5:16`,
    arp: 'F4M:16 A#3M:16 G3m:16 C4M:16 F4M:16 A#3M:8 F4M:8 G3m:8 C4M:8 F4M:16', wurzel: 'F1 A#1 G1 C2 F1 A#1 C2 F1' },
};
const STUECK = ['wiese', 'stollen', 'pilze', 'wasser'];
