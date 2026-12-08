# Deploy auf Cloudflare Pages

Die App ist statisch und hat keinen Build-Schritt. Es gibt zwei Wege.

## A) Git-Integration im Cloudflare-Dashboard (empfohlen)

1. Cloudflare-Dashboard → *Workers & Pages* → *Create* → *Pages* → *Connect to Git*.
2. Das Repository `kfz-elektronik-trainer` auswählen, Production-Branch `main`.
3. Build-Einstellungen: *Framework preset* „None“, *Build command* leer lassen, *Build output directory* `/`.
4. Speichern. Jeder Push auf `main` wird dann automatisch ausgeliefert.

Auf diesem Weg ist auch `tools/` öffentlich abrufbar. Das schadet nicht, denn dort liegen nur Testskripte.

## B) Deploy aus GitHub Actions

Der Workflow `.github/workflows/deploy.yml` deployt bei jedem Push auf `main` oder manuell.
Vorher laufen die Engine-Tests. Ausgeliefert werden nur `index.html`, `sw.js`, `manifest.webmanifest`, `icons/` und `_headers`.

Benötigte Repository-Secrets (*Settings → Secrets and variables → Actions*):

- `CLOUDFLARE_API_TOKEN`: API-Token mit der Berechtigung *Cloudflare Pages: Edit*
- `CLOUDFLARE_ACCOUNT_ID`

Fehlt eines der beiden Secrets, läuft der Workflow grün durch und überspringt nur den Deploy-Schritt (Hinweis im Lauf).

Das Pages-Projekt `kfz-elektronik-trainer` einmalig anlegen, entweder im Dashboard oder mit
`npx wrangler pages project create kfz-elektronik-trainer`.

Nutze nur einen der beiden Wege, sonst wird jeder Push doppelt deployt.

## Nach dem Deploy prüfen

- Die App lässt sich installieren (Browsermenü „Zum Startbildschirm hinzufügen“ bzw. „App installieren“).
- Der Offline-Start klappt: App einmal online öffnen, dann den Flugmodus einschalten und neu laden.
- Updates: Nach einer Änderung `CACHE` in `sw.js` hochzählen. Die App zeigt dann „Neue Version verfügbar“ an.
