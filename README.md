# Essensplanung – Our Family Hub v1.1

Gemeinsamer Familien-Wochenplan für Montag bis Sonntag. Die Netlify-Version besteht aus statischem HTML/CSS/JavaScript und einer einzigen Netlify Function, die den Plan als JSON in Netlify Blobs speichert. Diese GitHub-Edition ist für die automatische Bereitstellung aus einem Repository vorbereitet. Keine SQL-Datenbank, keine individuellen Benutzerkonten und keine lokale Node.js- oder CLI-Installation erforderlich.

## Was die App kann

- Mo–Fr: Schulmittag (Vor Ort, Mitgeben oder Kein Bedarf; Gericht bzw. Notiz optional) und Abendessen.
- Sa–So: Frühstück und Abendessen. Kein separates Wochenend-Mittagessen.
- 20 Familien-Standardgerichte als Startsammlung (8 Eltern + Kinder, 8 nur Eltern, 4 nur Kinder); bearbeiten, löschen, ergänzen, nach diesen drei Kategorien filtern und suchen. Die zusätzliche feste Vorlage „Schulessen – Standard“ ist separat sichtbar.
- Gericht über die sechs Punkte am Rand ziehen (Maus, Touch/Pencil); alternativ Gericht antippen und Zielfeld antippen. Beim Schulmittag öffnet sich die Auswahl Vor Ort/Mitgeben/Kein Bedarf. Die Schulessen-Vorlage legt direkt „Vor Ort“ mit festem Schulsymbol an; anschließend kann das konkrete Menü per Antippen eingetragen werden. Die Vorlage selbst bleibt unverändert.
- Abendessen pro Tag: ein Gericht für alle oder über „Getrennt planen“ je eines für Eltern und Kinder. Wird ein nur für Eltern bzw. Kinder kategorisiertes Gericht auf das gemeinsame Abendessen gezogen, wechselt es automatisch auf getrennte Planung; das bisherige gemeinsame Gericht bleibt für die andere Gruppe erhalten. „Für alle“ öffnet eine Auswahl für das gemeinsame Gericht und ersetzt erst beim Speichern die getrennten Einträge. Einzelne Einträge können unabhängig bearbeitet und entfernt werden.
- Für einen spontanen Eintrag ein beliebiges Planfeld öffnen und den Namen frei eingeben.
- Wochen wechseln, Vorwoche übernehmen, ausgewählte Woche leeren.
- JSON-Sicherung exportieren/importieren; Import ersetzt alle bestehenden Daten (Bestätigung erforderlich).
- Bereits geplante Gerichte behalten ihren damaligen Namen, selbst wenn das Gericht in der Sammlung geändert oder gelöscht wird.
- Web-App zum Home-Bildschirm hinzufügen. Für die gemeinsame Cloud-Version ist eine Internetverbindung erforderlich; kein Offline-Synchronisationsmodus.

## A. Erstinstallation: GitHub + Netlify (nur im Browser)

### 1. GitHub-Repository befüllen

1. ZIP-Datei vollständig entpacken.
2. In deinem privaten GitHub-Konto ein eigenes privates Repository, z. B. `essens-planung`, anlegen oder ein bereits vorhandenes, für diese App vorgesehenes Repository öffnen. Nicht das Repository der Morgenroutine verwenden.
3. Im Repository **Add file → Upload files** wählen (bei einem leeren Repository ggf. **uploading an existing file**). Alle Dateien und Unterordner aus dem entpackten Ordner gemeinsam in die Upload-Fläche ziehen, nicht die ZIP-Datei oder den äußeren Ordner selbst. Ordnerstruktur beibehalten.
4. **Commit changes** direkt auf den Hauptbranch (`main` oder den tatsächlichen Standardbranch) ausführen.

Im Stammverzeichnis des Repositories müssen `netlify.toml`, `package.json`, `build.mjs`, `app.js`, `style.css`, `template.html`, `public/`, `shared/` und `netlify/functions/` liegen. `tests/`, `README.md`, `USAGE.md` und `.gitignore` ebenfalls mit hochladen. Keine Passwörter oder persönlichen Planungsdaten einchecken.

### 2. Netlify verbinden

- Neues Projekt: Im Netlify-Dashboard **Add new project → Import an existing project / Import a Git repository → GitHub** wählen. Falls nötig Netlify Zugriff auf das neue private Repository geben; anschließend `essens-planung` auswählen.
- Falls es bereits ein eigenes Essensplanungs-Projekt auf Netlify gibt: dieses Projekt behalten. Unter **Project configuration → Developer settings → Continuous deployment → Repository → Link repository** das Repo verbinden. So bleiben die bisherige URL und der projektspezifische Blob-Speicher erhalten. Nicht die Morgenroutine-Site verbinden oder überschreiben.

Die Konfiguration in `netlify.toml` enthält bereits alle Build-Angaben. Falls Netlify danach fragt, folgende Werte kontrollieren:

| Einstellung | Wert |
|---|---|
| Production branch | `main` (bzw. Standardbranch) |
| Base directory | leer / Repository-Stamm |
| Build command | `npm run build` |
| Publish directory | `public` |
| Functions directory | `netlify/functions` |
| Node.js | 22 (automatisch per `netlify.toml`) |

Netlify installiert die Abhängigkeiten aus `package.json`, generiert das Frontend und veröffentlicht die serverseitige Funktion. Kein lokaler npm-Aufruf oder CLI-Befehl erforderlich. Falls möglich, das Familienpasswort schon vor dem ersten Deploy setzen (siehe nächster Schritt); sonst zunächst veröffentlichen. Ohne Passwort ist die Daten-API absichtlich gesperrt.

### 3. Gemeinsames Familienpasswort einmalig setzen

Im Netlify-Projekt **Project configuration → Environment variables → Add a variable** öffnen. Anlegen:

- **Key:** `FAMILY_PASSWORD`
- **Value:** ein eigenes langes, einzigartiges Familienpasswort (mindestens 12 Zeichen, empfohlen zufällig erzeugte 20+ Zeichen oder eine lange Passphrase).
- **Scope:** Functions, falls auswählbar; im Free-Tarif ggf. All scopes.
- **Deploy context:** Production, falls auswählbar. Falls nicht, nicht benötigte Preview-/Branch-Deployments vermeiden; sie könnten sonst denselben gemeinsamen Speicher verwenden.
- Falls angeboten, als Secret markieren.

Das Passwort nicht in GitHub oder in die HTML-Datei eintragen. Das Netlify-Administratorkonto bleibt getrennt vom gemeinsamen App-Zugang. Wenn der erste Deploy bereits gestartet war, nach dem Speichern der Variable unter **Deploys → Trigger deploy** einen neuen Produktionsdeploy starten. Änderungen an Umgebungsvariablen werden erst mit einem neuen Deploy wirksam.

### 4. App nutzen und Cloud-Funktion überprüfen

Die stabile Produktionsadresse (`https://...netlify.app`) auf beiden Geräten verwenden. Falls Netlify selbst den Zugriff auf Teammitglieder beschränkt, die Sichtbarkeit dieses Projekts so einstellen, dass die Familie die URL ohne Netlify-Login öffnen kann. Die eigene Passwortabfrage schützt die Planungsdaten unabhängig davon. Die statische Login-Seite bleibt öffentlich aufrufbar.

1. Auf Gerät A das gemeinsame Familienpasswort eingeben. Die App startet mit 20 Standardgerichten, Schulessen-Vorlage und leerem Wochenplan. Der erste gespeicherte Eintrag legt den Blob automatisch an; keine separate Datenbankaktivierung oder Migration erforderlich.
2. Pizza für Montagabend eintragen. Auf Gerät B dieselbe Adresse öffnen, anmelden und ggf. ↻ drücken. Prüfen, ob Pizza zu sehen ist.
3. Auf B einen zweiten Eintrag anlegen. Auf A aktualisieren, prüfen und beide Testeinträge wieder entfernen.
4. In einem privaten Browserfenster ohne Anmeldung darf kein Familienplan erscheinen.
5. Optional unter **Data & Storage → Blobs** den Store `family-meal-planner-v1` und den Schlüssel `planner` prüfen. Der Code wählt Frankfurt (`eu-central-1`). Andere Netlify-Dienste können weitere Regionen nutzen.

Auf iPad/iPhone in Safari: Teilen → Zum Home-Bildschirm. Ggf. dort erneut einmal anmelden. Die App verwendet ein 90-Tage-Sitzungscookie; Browser können es früher löschen. Im iOS-Home-Bildschirm-Kontext kann eine eigene Anmeldung nötig sein.

## B. Spätere Änderungen (gleiches Repository und Netlify-Projekt)

Neue Quellcode-Dateien im selben Repository auf dem Produktionsbranch hochladen bzw. bearbeiten und committen. Netlify baut und veröffentlicht automatisch. Es ist kein neuer Netlify-Upload nötig. Falls eine spätere Version Dateien entfernt, diese auch im Repository löschen. Eine Datensicherung über die App vor größeren Updates ist sinnvoll. Der gemeinsame Blob bleibt bei neuen Deploys desselben Netlify-Projekts erhalten; ein neues Projekt hätte einen eigenen Speicher.

V1.1 verwendet Schema-Version 2: Bestehende Abendessen werden als gemeinsame Gerichte übernommen. Unveränderte V1.0-Beispielgerichtslisten werden durch die 20 Familien-Standardgerichte ersetzt; bei einer angepassten Sammlung bleiben bisherige Gerichte erhalten, und fehlende Standardgerichte werden ergänzt (bis zum Limit von 250). Alte Kategorien werden, sofern ein Name in der neuen Liste vorkommt, entsprechend zugeordnet, sonst zunächst „Eltern + Kinder“. Schulessennotizen bleiben erhalten und erhalten das einheitliche Schulsymbol. Nach dem Update alle geöffneten App-Fenster neu laden; ein Downgrade auf V1.0 ist mit bereits im neuen Schema gespeicherten Daten nicht kompatibel.

Ein Passwortwechsel im Dashboard mit anschließendem neuem Deploy macht bisherige Sitzungen für den neuen Deploy ungültig. Alte Deploy-URLs nicht an Dritte weitergeben; sie können eigene ältere Umgebungsvariablen haben und denselben Blob benutzen. Bei einem Passwortleck alte Deploys mit dem bisherigen Zugang ebenfalls absichern bzw. entfernen.

## C. Warum dieses Paket statt einer einzelnen HTML-Datei?

Die gemeinsame Version benötigt die serverseitige Function und ihre Abhängigkeit. Deshalb das vollständige Projekt ins Repository hochladen und nicht lediglich `public/` oder die separate HTML-Vorschau. Die GitHub-Edition fällt bei fehlendem Backend absichtlich nicht auf lokalen Speicher zurück, um unterschiedliche Datenstände zu vermeiden.

Die separate Vorschau-Datei `essens-planung-vorschau-v1.1.html` läuft lokal mit Familien-Standardgerichten, Beispielwoche und ohne Netlify. Änderungen werden, sofern der Browser es erlaubt, in localStorage gespeichert. Sie synchronisiert nicht mit der Cloud. Über Einstellungen → Sicherung exportieren/importieren können Daten auf Wunsch in die Cloud-Version übertragen werden. Der Import ersetzt bestehende Daten. Im Vorschau-Modus werden keine Daten an Netlify gesendet.

Dokumentation: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository ; https://docs.netlify.com/start/quickstarts/deploy-from-repository/ ; https://docs.netlify.com/build/functions/environment-variables/ ; https://docs.netlify.com/build/git-workflows/repo-permissions-linking/

## D. Technische Details / Datenschutz / Kosten

- Nur ein gemeinsames Datenobjekt in Netlify Blobs; maximal 250 Gerichte und 3000 belegte Tage. Die App speichert ausschließlich Namen, Symbole, Kategorien und Planfelder. Keine Tracker, externen Bilder oder sonstigen Dienste.
- Alle Lese- und Schreibzugriffe laufen über die Function und prüfen ein serverseitig signiertes Sitzungscookie; dieses ist Secure, HttpOnly und SameSite=Strict. Das Familienpasswort liegt in einer Netlify-Umgebungsvariable, nicht im öffentlich ausgelieferten Frontend. Die statische Login-Oberfläche selbst ist öffentlich erreichbar, die Pläne nicht. Ein starkes Passwort ist wichtig; keine separate Brute-Force-Sperre oder Benutzerverwaltung implementiert. Die Netlify-Account-Inhaberin bzw. der Inhaber hat Administrationszugriff auf die Daten. Keine hochsensiblen Informationen eintragen.
- Atomare ETag-Schreibvorgänge mit Konfliktwiederholung verhindern, dass gleichzeitige Änderungen an verschiedenen Feldern einander überschreiben. Getrennte Abendessen für Eltern und Kinder sind unabhängige Änderungen, auch innerhalb desselben Tages. Bei Änderungen am selben Feld gilt die zuletzt erfolgreich gespeicherte Änderung; der explizite Wechsel zu einem gemeinsamen Gericht ersetzt beide getrennten Einträge. Eine bewusst bestätigte Komplettübernahme (Import) oder Wochenkopie ersetzt die betroffenen Daten.
- Synchronisation bei Öffnen/Fokus und Rückkehr zur App, manuell über ↻ und während aktiver Benutzung maximal einmal pro Minute (nach fünf Minuten ohne Interaktion stoppt die periodische Abfrage; kein Hintergrund-Polling). Kein Echtzeit-Push. Bei Verbindungsfehlern bleiben zuletzt geladene Daten sichtbar, Änderungen werden nicht als gespeichert angezeigt.
- Stand 11.12.2026: Netlify listet Blobs und Functions im Credit-basierten Free-Tarif (300 Credits pro Monat für alle Projekte des Teams zusammen; hartes Limit, kein automatisches Nachladen). Produktionsdeploys, Bandbreite, Anfragen und Rechenzeit verbrauchen Credits. Bei typischer Familiennutzung sollte der Speicherbedarf gering sein; ein dauerhaft kostenloser Betrieb ist nicht garantiert. Bei erschöpften Credits werden Projekte pausiert. Nutzung im Dashboard beobachten.
- Quellen: https://docs.netlify.com/build/data-and-storage/netlify-blobs/ ; https://docs.netlify.com/api-and-cli-guides/cli-guides/get-started-with-cli/ ; https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/

## E. Tests / offene Prüfung

`npm test` führt zwölf lokale Modell- und Backend-Tests mit simuliertem Blob-Speicher aus; darunter Datum/Kalenderwochen, erlaubte Zeitfenster, Löschen, Kopieren, Authentifizierung, die neue Gerichtesammlung, getrennte Abendessen, einheitliche Schulessenvorlagen, Datenmigration und konkurrierende Schreibvorgänge (auch Eltern/Kinder am selben Tag). Alle Tests erfolgreich.

Die V1.1-Browserprüfung in Chromium mit eingebettetem HTML und simuliertem localStorage prüfte alle drei Filter, Antippen/Zuweisen, automatisches Aufteilen eines gemeinsamen Abendessens, unabhängiges Bearbeiten der Eltern- und Kindereinträge, Rückkehr zur gemeinsamen Planung, Schulessen-Vorlage mit individueller Tagesnotiz und Maus-Drag. Responsive Ansichten wurden gerendert.

Der lokale Build (`npm run build`) und alle 12 Tests wurden für diese GitHub-Edition erneut erfolgreich ausgeführt. Eine Installation des echten Netlify SDK und ein Live-Deployment aus GitHub wurden nicht in dieser Umgebung durchgeführt. Das echte Netlify SDK, Cookie-Verhalten auf Netlify, Wiederladen mit realem localStorage und reale iPad-Safari-Touchgesten wurden nicht live verifiziert. Deshalb ist die Prüfung unter A.4 vor der produktiven Nutzung erforderlich.

## Projektdateien

- `public/`: fertig generiertes Cloud-Frontend und App-Icons.
- `template.html`, `style.css`, `app.js`, `build.mjs`: Quellcode und Build (kein Framework).
- `shared/model.mjs`: gemeinsames Datenmodell, Beispielgerichte und Validierung.
- `shared/server.mjs`, `netlify/functions/planner.mjs`: API und Netlify-Blobs-Anbindung.
- `netlify.toml`, `package.json`: Hosting- und Abhängigkeitskonfiguration.
- `tests/`: lokal ausführbare Tests.
