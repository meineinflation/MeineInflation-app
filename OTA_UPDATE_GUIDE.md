# OTA Update Guide - MeineInflation

## Was sind OTA Updates?

Over-The-Air (OTA) Updates ermöglichen es dir, Bugfixes und neue Features an deine Nutzer zu verteilen, ohne einen neuen Build im App Store/Play Store hochzuladen.

**Vorteile:**
- Deployment in 12-15 Minuten (statt Tage)
- Kein App Store Review nötig
- Gleichzeitiges Update für iOS und Android
- Perfekt für Bugfixes und UI-Änderungen

## Wann OTA Updates verwenden?

### Verwende OTA Updates für:
- Bugfixes (Logik-Fehler, Crashes)
- UI-Änderungen (Design, Layout, Texte)
- JavaScript/TypeScript Code-Updates
- Neue Features ohne native Code
- Premium-Toggle Fixes
- Dashboard-Berechnungen
- CSV Export/Import Verbesserungen

### Neue Builds nötig bei:
- Native Code-Änderungen
- Expo SDK Updates
- Neue Permissions (Kamera, Location)
- RevenueCat Integration
- Native Konfiguration (Bundle ID, Splash)

## OTA Update pushen

### Production Update (Live-App)
```bash
eas update --branch production --message "Bugfix: Dashboard Berechnung korrigiert"
```

### Preview Update (TestFlight Beta Testing)
```bash
eas update --branch preview --message "Test: Neues Feature X"
```

## Wie Updates bei Nutzern ankommen

1. **App-Start:** User öffnet App, Update wird im Hintergrund heruntergeladen
2. **Nächster Start:** User schließt und öffnet App erneut → Update wird aktiv
3. **Dauer:** Download dauert wenige Sekunden

**Hinweis:** Updates werden automatisch beim App-Start geprüft (siehe App.js)

## Typischer Workflow nach Launch

1. Bug entdeckt oder Feature fertig
2. Code-Änderung durchführen
3. Lokal testen
4. OTA Update pushen: `eas update --branch production --message "Beschreibung"`
5. Nach 15 Minuten: Update ist live
6. User bekommen Update beim nächsten App-Start

## Update-Status prüfen

Dashboard öffnen:
```bash
npx expo-cli dashboard:project
```

Oder direkt: https://expo.dev/accounts/stephanv/projects/meineinflation/updates

## Wichtige Hinweise

- **Auto-Check aktiv:** App prüft bei jedem Start automatisch auf Updates (nur in Production)
- **Runtime Version:** Updates funktionieren nur für Apps mit derselben Runtime Version (1.0.2)
- **Channels:** production = Live-App, preview = TestFlight Beta
- **Rollback:** Bei Problemen einfach vorherige Version erneut pushen

## Beispiel-Szenario

**Problem:** Dashboard zeigt falsche Inflation für Österreich

**Lösung:**
1. Code-Fix in `src/screens/DashboardScreen.js`
2. `eas update --branch production --message "Fix: AT Inflation Berechnung"`
3. Nach 15 Minuten: Alle User bekommen Fix beim nächsten App-Start

**Kein neuer Build nötig!**

## Befehle Übersicht

```bash
# Production Update
eas update --branch production --message "Deine Beschreibung"

# Preview Update (TestFlight)
eas update --branch preview --message "Test-Beschreibung"

# Update-Status prüfen
eas update:list --branch production

# Detaillierte Info zu einem Update
eas update:view [UPDATE_ID]
```

## Best Practices

1. Immer aussagekräftige Messages verwenden
2. Erst in preview testen, dann production
3. Bei kritischen Bugs: Direkt production update
4. Alle 1-2 Wochen einen neuen Build für native Updates
5. 95% der Updates per OTA, 5% per Build

## Aktueller Status

- Runtime Version: `appVersion` (basiert auf Version 1.0.2)
- Auto-Increment: Aktiviert für Builds
- Auto-Update-Check: Aktiviert in App.js
- Channels: production, preview, development
