# Elias — School Archive

Ein statisches Schulportfolio mit Filtern nach Schuljahr und Fach sowie chronologischer Sortierung.

## Lokal ansehen
Öffne `index.html` im Browser. Falls dein Browser die JSON-Datei beim direkten Öffnen blockiert, starte im Projektordner einen lokalen Server:

```bash
python3 -m http.server 8000
```

Dann `http://localhost:8000` öffnen.

## Projekte hinzufügen
Öffne `data/projects.json` und füge ein weiteres Objekt in das Array `projects` ein:

```json
{
  "id": "eindeutige-id",
  "schoolYear": "2026/27",
  "subject": "Informatik",
  "date": "2026-12-27",
  "title": "Titel der Arbeit",
  "description": "Kurze Beschreibung.",
  "status": "Abgeschlossen",
  "tags": ["Thema", "Schlagwort"],
  "files": [
    { "label": "Präsentation (PDF)", "url": "assets/documents/praesentation.pdf" }
  ]
}
```

Das Datum muss im Format `YYYY-MM-DD` eingetragen werden. Die Website gruppiert automatisch nach Schuljahr und sortiert innerhalb der Gruppen nach Datum.

## Auf GitHub Pages veröffentlichen
1. Erstelle auf GitHub ein neues öffentliches Repository, z. B. `school-archive`.
2. Lade den Inhalt dieses Ordners hoch (nicht nur die ZIP-Datei).
3. Öffne im Repository **Settings → Pages**.
4. Wähle **Deploy from a branch**, Branch `main`, Ordner `/ (root)` und speichere.
5. Nach der Veröffentlichung findest du die Website unter `https://eli222205-coder.github.io/school-archive/` (sofern dein GitHub-Benutzername weiterhin `eli222205-coder` ist).

## Hinweis
Die Einträge im Beispiel-Datensatz sind Platzhalter und keine bestätigten Schulprojekte. Vor der Veröffentlichung bitte ersetzen oder löschen. Veröffentliche keine Noten, privaten Daten oder vertraulichen Schuldokumente.
