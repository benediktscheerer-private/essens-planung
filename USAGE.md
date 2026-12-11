# Essensplanung – einmalige Netlify-Einrichtung

Das Projekt benötigt eine einzige Umgebungsvariable: `FAMILY_PASSWORD`.

Lege sie in den Netlify-Projekteinstellungen unter **Environment variables** an, mit einem langen, selbst gewählten Familienpasswort (mindestens 12 Zeichen, empfohlen 20+). Falls möglich, nur für Functions und Production setzen; andernfalls die Standard-Scope-Einstellung verwenden und nicht benötigte Vorschau-Deploys vermeiden. Das Passwort nicht im Repository speichern.

Nach dem Setzen der Variable einen Produktionsdeploy starten, sofern der erste Deploy bereits erfolgt ist. Netlify Blobs wird durch die erste Speicherung automatisch genutzt. Keine separate Datenbank und keine Benutzerkonten erforderlich.

Die vollständige Anleitung und der Funktionstest für zwei Geräte stehen in `README.md`.
