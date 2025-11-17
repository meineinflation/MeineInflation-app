# MeineInflation - React Native Expo App

Eine vollständige React Native App mit Expo zur Verfolgung persönlicher Inflationsraten in Österreich und Deutschland.

## Überblick

MeineInflation ermöglicht es Benutzern, ihre persönliche Inflationsrate zu tracken und mit der offiziellen Inflationsrate (AT oder DE) zu vergleichen. Die App unterstützt Länderauswahl (Österreich/Deutschland) und ein Freemium-Modell mit erweiterten Premium-Features.

**Version:** 1.0.0  
**Expo SDK:** 54+  
**Plattformen:** iOS & Android (via Expo Go)  
**Sprache:** Deutsch  
**Letzt aktualisiert:** 17. November 2025

## Technologie-Stack

### Frontend/Mobile
- **React Native** 0.81.5
- **Expo SDK** 54.0.23
- **React Navigation** 7.x (Bottom Tabs Navigation)
- **TypeScript** 5.9.2
- **Victory Native** 41.4.2 (Charts)
- **i18n-js** 4.4.3 (Deutsche Lokalisierung)

### Datenspeicherung
- **Expo SQLite** 16.0+ (Lokale Datenbank)
- **AsyncStorage** 2.1.0 (State-Persistierung)

### Features
- **Expo Notifications** 0.32.0 (Push-Benachrichtigungen)
- **React Native Share** (Text-Sharing)
- **Dark Mode Support** (useColorScheme)

### APIs
- **Statistik Austria API** für offizielle österreichische Inflationsraten
- **Destatis GENESIS API** für offizielle deutsche Inflationsraten (61111-0004)

## Projektstruktur

```
/
├── App.js                       # Main App Component (4-Tab Navigation)
├── index.js                     # Entry Point
├── src/
│   ├── screens/                 # Screen Components
│   │   ├── DashboardScreen.js  # Dashboard Screen
│   │   ├── TrackingScreen.js   # Artikel Screen
│   │   ├── SearchScreen.js     # Suche Screen (neu)
│   │   └── SettingsScreen.js   # Settings Screen (mit Country Toggle)
│   ├── components/
│   │   └── BarcodeScanner.js   # Barcode Scanner Component
│   ├── services/
│   │   ├── database.ts          # SQLite Service
│   │   ├── genesis.ts           # GENESIS API Service (DE)
│   │   ├── inflation.ts         # Inflationsberechnung (Dual-API)
│   │   ├── notifications.ts     # Push-Benachrichtigungen
│   │   └── openfoodfacts.ts    # OpenFoodFacts API Service
│   ├── types/
│   │   └── index.ts             # TypeScript Typen
│   ├── utils/
│   │   └── i18n.ts              # Lokalisierung
│   └── locales/
│       └── de.ts                # Deutsche Übersetzungen
├── assets/                      # App Icons & Splash Screens
├── app.json                     # Expo Konfiguration
└── package.json                 # Dependencies
```

## Features

**Wichtig:** App ist aktuell **komplett kostenlos** für Testphase (17. Nov 2025). Premium-Limits sind auskommentiert und können später reaktiviert werden.

### Aktuelle Features (alle kostenlos verfügbar)
- ✅ **Unbegrenzte Produkte** (kein 5-Produkte-Limit)
- ✅ **Barcode-Scanner** mit OpenFoodFacts API Integration (vollständig funktional)
- ✅ **Artikelsuche** mit Filter nach Name, Kategorie und Barcode (verhindert Duplikate)
- ✅ **4-Tab Navigation**: Dashboard, Artikel, Suche, Einstellungen
- ✅ Länderauswahl (Österreich/Deutschland) in Settings - integriert in weißes Feld mit | Trenner
- ✅ Sauberes Onboarding - Nutzer starten mit leerer Artikelliste (kein Auto-Seeding)
- ✅ Einfache Line-Charts für Preistrends
- ✅ Manuelle Preis-Eingabe mit grünem ✓ Bestätigungs-Button
- ✅ **Deutsche Komma-Unterstützung** (3,49 wird korrekt als 3.49 gespeichert)
- ✅ Monatliche Push-Notifications als Reminders
- ✅ Gewichteter Inflations-Score im Dashboard
- ✅ Vergleich mit offizieller Inflationsrate:
  - **AT**: Statistik Austria API (~4.0%)
  - **DE**: Destatis GENESIS API (Fallback: 2.3%)
- ✅ Basic Text-Sharing (länderspezifisch)
- ✅ Sauberes Dashboard ohne redundante Vergleichs-Box
- ✅ Robuste Fehlerbehandlung für malformed data

### Geplante Premium-Features (noch zu entscheiden)
- 🔒 Erweiterte Pie-Charts pro Kategorie
- 🔒 PDF/CSV-Export
- 🔒 Personalisierte Spar-Tipps
- 🔒 Preis: noch zu definieren

## Lokale Entwicklung

### Voraussetzungen
- Node.js 20.19.3+ (auf Replit verfügbar)
- Expo Go App (iOS/Android)

### Setup
```bash
# Dependencies installieren
npm install

# Expo Development Server starten
npm start
```

### App testen
1. Starte den Expo Development Server (läuft automatisch auf Replit)
2. Scanne den QR-Code mit der Expo Go App:
   - **iOS**: Kamera-App
   - **Android**: Expo Go App

## Inflationsberechnung

Die persönliche Inflationsrate wird gewichtet berechnet:

```typescript
gewichtete_inflation = sum(weight_i * ((preis_aktuell_i / preis_start_i) - 1) * 100) / sum(weight_i)
```

Jedes Produkt hat:
- **Startpreis**: Basispreis bei erstem Tracking
- **Aktueller Preis**: Letzter eingegebener Preis
- **Gewichtung**: Prozentanteil am Gesamtbudget (Standard: 10%)

## Datenbank-Schema

### Products Table
```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  unit TEXT NOT NULL,
  startPrice REAL NOT NULL,
  currentPrice REAL NOT NULL,
  weight REAL NOT NULL,
  history TEXT NOT NULL,  -- JSON Array von PriceHistory
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  barcode TEXT             -- EAN/Barcode vom Scanner (optional)
);
```

**Wichtig:** Die App unterstützt automatische Datenbank-Migrationen. Beim ersten Start nach Update wird die `barcode`-Spalte automatisch hinzugefügt falls nicht vorhanden.

### Settings Table
```sql
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL  -- JSON String von UserSettings (inkl. country: 'AT' | 'DE')
);
```

## API-Integration

### Statistik Austria API (Österreich)
**Endpoint**: `https://www.statistik.at/json-cgi/JSONP.fcgi?service=STATISTIK&levels=1&reg_domaingroup=1000&node_id=1000`

**Verwendung**: Abruf der offiziellen österreichischen Inflationsrate für Vergleich

**Fallback**: 4.0% bei Offline-Modus oder API-Fehler

**Update-Frequenz**: Monatlich (Mitte des Monats für Vormonat)

### Destatis GENESIS API (Deutschland)
**Endpoint**: `https://www-genesis.destatis.de/genesisWS/rest/2020/data/tablefile`

**Tabelle**: 61111-0004 (Verbraucherpreisindex, Jahresrate)

**Verwendung**: Abruf der offiziellen deutschen Inflationsrate für Vergleich

**Authentifizierung**: GENESIS_USERNAME und GENESIS_PASSWORD als Query-Parameter (keine Basic Auth)

**Fallback**: 2.3% bei fehlenden Credentials, Offline-Modus oder API-Fehler

**Update-Frequenz**: Monatlich (Mitte des Monats für Vormonat)

**Wichtig**: GENESIS API verwendet Query-Parameter für Credentials (nicht Basic Auth Header). Credentials werden sicher in Replit Secrets gespeichert.

## Benachrichtigungen

- **Monatliche Reminders**: Alle 30 Tage automatische Erinnerung zur Preisaktualisierung
- **Permissions**: Automatische Anfrage bei Aktivierung in Settings
- **Plattform**: iOS & Android (Expo Notifications)
- **Deaktivierung**: Toggle in Settings-Screen

## Dark Mode

Die App unterstützt automatisch Light & Dark Mode basierend auf den Systemeinstellungen:
- Verwendet `useColorScheme()` Hook
- Dynamische Farbpaletten für alle Screens
- Keine manuelle Umschaltung erforderlich

## Deployment (App Store)

Die App ist vorbereitet für iOS App Store Deployment:

```json
{
  "ios": {
    "bundleIdentifier": "com.meineinflation.app",
    "supportsTablet": true
  },
  "android": {
    "package": "com.meineinflation.app"
  }
}
```

**Build-Befehl**:
```bash
npx expo build:ios  # Für iOS .ipa
npx expo build:android  # Für Android .apk
```

## Bekannte Einschränkungen

1. **Web-Plattform**: expo-sqlite unterstützt keine Web-Plattform - WASM Worker Bundle Fehler ist ERWARTET und NORMAL. Die App ist ausschließlich für iOS/Android via Expo Go designed.
2. **Node.js Version**: Warnings für Node 20.19.3 vs 20.19.4 (funktional, aber nicht optimal)
3. **Premium-Features**: Barcode-Scanner, PDF-Export, erweiterte Charts sind UI-only (keine Backend-Integration)
4. **React Native Screens**: Minor Version Mismatch Warning (4.18.0 vs 4.16.0) - funktional, aber nicht optimal

### Wichtig: Expo Go vs. Web
- **Expo Go (iOS/Android)**: ✅ Voll funktionsfähig - Metro Bundler zeigt QR-Code an
- **Web-Plattform**: ⚠️ Eingeschränkt - expo-sqlite hat keine Web-Unterstützung (nur Demo-Zwecke)
- **Empfehlung**: App IMMER via Expo Go auf physischem iOS/Android-Gerät testen

## Benutzerpräferenzen

*Keine spezifischen Präferenzen dokumentiert*

## Architektur-Entscheidungen

### 2025-11-17: Clean Onboarding & Design-Verbesserungen
- **Onboarding**: Nutzer starten mit leerer Artikelliste (kein Auto-Seeding von Standard-Produkten)
- **Button-Design**: "Produkt hinzufügen" und "Barcode" vertikal zentriert untereinander (ohne + und 📷 Emojis)
- **Hinweistext**: "Füge deinen ersten Artikel hinzu" erscheint nur wenn Liste leer ist
- **Settings**: Land-Auswahl in ein weißes Feld integriert mit "🇦🇹 Österreich | 🇩🇪 Deutschland"
- **Aktives Land**: Rot (#FF6B6B) und bold hervorgehoben

### 2025-11-17: Artikelsuche und 4-Tab Navigation
- **Feature**: Neuer "Suche"-Tab mit Echtzeit-Filterung (Name, Kategorie, Barcode)
- **Duplikats-Prävention**: Scanner erkennt bereits gescannte Barcodes und zeigt Hinweis
- **Defensive Coding**: Robuste Fehlerbehandlung für malformed data (String-Preise, fehlende Felder)
- **UX**: Disabled Button State für leere Preis-Eingaben
- **Navigation**: Dashboard → Artikel → Suche → Einstellungen

### 2025-11-17: Deutsche Komma-Unterstützung für Preiseingabe
- **Problem**: Deutsche Nutzer verwenden Komma (3,49) statt Punkt (3.49) als Dezimaltrennzeichen
- **Lösung**: `.replace(',', '.')` vor `parseFloat()` in `handleAddProduct` und `handleUpdatePrice`
- **Barcode-Spalte Migration**: Automatisches `ALTER TABLE` bei App-Start für bestehende Datenbanken
- **OpenFoodFacts Integration**: Vollständiger Barcode-Scanner mit Kamera-Permissions, Produktdaten-Abruf, Fehlerbehandlung

### 2025-11-17: Dual-API Support für AT/DE Inflationsdaten
- **GENESIS API Integration**: Destatis GENESIS API für deutsche Inflationsraten (Tabelle 61111-0004)
- **Dual-API Service**: inflation.ts unterstützt dynamische API-Auswahl basierend auf Country-Setting
- **Country Selection**: Toggle in Settings-Screen für Länderauswahl (AT/DE)
- **Länderspezifische Defaults**: Verschiedene Standard-Produkte für AT vs DE
- **Bugfix**: Entfernung von Buffer.from() in genesis.ts (React Native kompatibel)
- **Credentials**: GENESIS_USERNAME und GENESIS_PASSWORD sicher in Replit Secrets gespeichert

### 2025-11-17: React Navigation statt Expo Router
- **Migration Grund**: Expo Router 6.0.14 hat Inkompatibilität mit React Native New Architecture (immer aktiv in Expo Go SDK 54)
- Bottom Tabs Navigation für einfache 3-Tab-Struktur
- Custom Light/Dark Themes für konsistenten Dark Mode
- Icons mit @expo/vector-icons (Ionicons)
- Loading State mit Error-Handling für Datenbank-Initialisierung

### 2025-11-16: SQLite statt AsyncStorage
- Strukturierte Datenbank für komplexe Queries
- Bessere Performance bei großen Datenmengen
- Einfachere Historien-Verwaltung

### 2025-11-16: Victory Native statt React Native Chart Kit
- Bessere TypeScript-Unterstützung
- Flexiblere Anpassungsmöglichkeiten
- Native Performance

### 2025-11-16: React Native Share statt Expo Sharing
- Text-Sharing ohne File-URI Konvertierung
- Bessere Cross-Platform-Kompatibilität
- Einfachere API

## Entwickler-Notizen

- Alle Preise in Euro (€)
- Datum-Format: ISO 8601 Strings
- Gewichtungen als Prozentsätze (0-100)
- Kategorien: `lebensmittel`, `energie`, `benzin`
- Länder: `AT` (Österreich) oder `DE` (Deutschland)
- Country-Defaults: Neue User starten mit 'AT', bestehende User behalten 'AT' bis manueller Wechsel
- Kein Auto-Seeding: Nutzer starten mit leerer Datenbank und fügen eigene Produkte hinzu
