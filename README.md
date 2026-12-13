# swordzine.de

Statische Seite für GitHub Pages, ohne Build-Schritt. Drei Tabs: Ausgaben, Kalender, Artefakte.

## Inhalte pflegen

Alles steht in `data/`. Nach dem Ändern hochladen (siehe unten), fertig.

**Gig eintragen:** `data/gigs.json`, ein Eintrag pro Konzert. Reihenfolge egal, Wochentag und Monat
rechnet die Seite selbst aus. Vergangene Gigs werden automatisch ausgeblendet.

```json
{ "datum": "2027-05-01", "bands": "Band A + Band B", "ort": "Club, Köln", "genre": "Doom", "link": "https://…" }
```
`link` ist optional (z. B. Tickets oder Facebook-Event).

**Artefakt hinzufügen:** `data/artefakte.json`. Neueste Einträge kommen automatisch nach oben,
die Nummer („Artefakt Nº 007“) vergibt die Seite selbst nach Datum (ältestes = Nº 001).
Alles außer `datum` ist optional. Bilder in `img/artefakte/` ablegen.

```json
{
  "datum": "2027-01-05",
  "art": "Einsendung, Fundstück, Flyer, Demo …",
  "von": "Name oder @handle",
  "titel": "Überschrift",
  "text": "Text. Leerzeilen mit \n\n",
  "bild": "img/artefakte/datei.jpg",
  "bildtext": "Beschreibung fürs Bild (Barrierefreiheit)",
  "link": "https://band.bandcamp.com",
  "linktext": "Auf Bandcamp anhören"
}
```
Vorher fragen, ob die Person mit Namen genannt werden will.

**Neue Ausgabe:** PDF nach `ausgaben/`, Seitenbilder (JPG, ca. 1000 px breit) nach `img/nr02/`,
dann einen Eintrag in `data/ausgaben.json` nach dem Muster von Nº 1.

**Achtung bei JSON:** Kommas zwischen den Einträgen, keins nach dem letzten. Bei einem Tippfehler
zeigt der Tab „konnte nicht geladen werden“. Prüfen geht z. B. auf jsonlint.com.

## Lokal ansehen

```sh
cd swordzine-site
python3 -m http.server 8000
```
Dann http://localhost:8000 öffnen. (Direkt per Doppelklick auf `index.html` geht nicht: Der Browser
lädt die JSON-Dateien dann nicht.)

## Veröffentlichen auf GitHub Pages

1. Auf github.com ein neues Repository anlegen, z. B. `swordzine-site` (öffentlich).
2. Hier im Ordner:
   ```sh
   git init -b main
   git add .
   git commit -m "Swordzine-Seite"
   git remote add origin https://github.com/DEIN-NAME/swordzine-site.git
   git push -u origin main
   ```
3. Im Repo auf GitHub: *Settings → Pages → Source: Deploy from a branch → main / (root)*.
   Nach ein, zwei Minuten ist die Seite unter `https://DEIN-NAME.github.io/swordzine-site/` online.
4. Eigene Domain swordzine.de (optional): unter *Settings → Pages → Custom domain* eintragen und
   beim Domain-Anbieter die DNS-Einträge setzen, die GitHub dort anzeigt. Danach *Enforce HTTPS* anhaken.

Später reicht nach jeder Änderung: `git add . && git commit -m "Gigs aktualisiert" && git push`.
Oder direkt auf github.com die Datei öffnen, auf den Stift klicken, ändern, speichern.
