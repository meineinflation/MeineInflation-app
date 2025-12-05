# MeineInflation - React Native Expo App

## Overview
MeineInflation is a React Native Expo app designed to help users track their personal inflation rates across 8 spending categories. It allows comparison against official inflation rates in Austria (AT) or Germany (DE), providing insights into personal cost of living changes. The app features country selection, an optional onboarding process with example expenses, and plans for premium features like barcode scanning and advanced statistics. The project aims to be a comprehensive and user-friendly tool for personal financial awareness, with a business vision to offer both a free tier with essential tracking and a premium subscription (2,99 EUR/month or 29,99 EUR/year) for advanced functionalities.

## User Preferences
- **Konsistentes Design**: Harmonisierte Schriftgrößen und -gewichte über alle Screens (inspiriert vom Dashboard "Meine Inflation"-Stil: 26px, fontWeight '600')
- **Clean UI**: Keine doppelten Überschriften, klare Hierarchien, wichtige Actions hervorgehoben
- **Kategoriefilter**: User können nicht benötigte Kategorien in den Einstellungen ausblenden
- **Keine Emojis**: In professionellen Texten keine Emojis verwenden
- **Keine Preise**: Während Beta keine Preisangaben in der App

## Recent Changes (v1.0.8) - OTA Update 05.12.2025
- **Neues Premium-Feature**: "Inflation hat dich 2025 bisher X € gekostet" - zeigt konkrete Euro-Kosten durch Preissteigerungen im laufenden Jahr

## Previous Changes (v1.0.7) - OTA Update 05.12.2025
- **Barcode Wiedererkennung**: Gescannte Barcodes werden lokal gespeichert und beim erneuten Scan sofort erkannt

## Previous Changes (v1.0.6) - OTA Update 05.12.2025
- **Barcode Scanner Fix**: Alert-Modal bei "Produkt nicht gefunden" funktioniert jetzt (eigenes Modal statt iOS Alert)

## Previous Changes (v1.0.5) - OTA Update 05.12.2025
- **Autocomplete Fix**: Ursprüngliche Dropdown-Lösung wiederhergestellt (2x Tippen auf iOS, funktioniert zuverlässig)

## Previous Changes (v1.0.4) - OTA Update 04.12.2025
- **Namensfeld Autocomplete**: Zeigt Vorschläge basierend auf bereits angelegten Ausgaben (ab 2 Zeichen)

## Previous Changes (v1.0.3) - OTA Update 04.12.2025
- **Datumsfeld UX**: Feld leert sich automatisch beim Antippen (kein manuelles Löschen mehr nötig)
- **CSV Import**: Deutsche Frequenzbegriffe akzeptiert (monatlich, vierteljährlich, jährlich)

## Previous Changes (v1.0.2)
- **iOS App Store APPROVED** - 02.12.2025
- **PremiumScreen Fix**: Zeigt jetzt immer Abo-Optionen (ignoriert Free Premium Period für Apple Review)
- **Neue Funktion**: `checkRevenueCatPremiumOnly()` für echte Abo-Prüfung ohne Free Period

## Previous Changes (v1.0.8 Beta)
- **Energie-Kategorie entfernt**: In Wohnen integriert (9 → 8 Kategorien)
- **Neues Ausgabentyp-System**: Strom, Gas, Wasser, Heizöl, Pellets, Fernwärme, Brennholz (Wohnen) + Benzin, Diesel (Mobilität)
- **Optionale Verbrauchserfassung**: kWh, m³, L mit automatischer Preis-pro-Einheit-Berechnung
- **Auto-Fill Name**: Ausgabentyp wird automatisch ins Namensfeld übernommen
- **CSV Export/Import**: Auf Ausgabentyp umgestellt mit Rückwärtskompatibilität
- **Aktualisierte Durchschnittsgewichte**: Wohnen inkl. Energie (AT: 38%, DE: 41%)

## Bekannte Issues / Geplant
- (keine aktuellen Issues)

## Replit Einschränkungen (WICHTIG!)
- **Git Lock Problem**: `eas build` kann NICHT von Replit aus gestartet werden (git index.lock Fehler)
- **Build-Workflow**: User muss Build lokal starten oder über EAS Dashboard
- **App Store Upload**: KEIN automatischer Upload! User lädt IPA manuell über Apple Transporter hoch
- **OTA Updates Workaround**: Bei git lock Problem diesen Befehl verwenden:
  ```bash
  CI=1 EAS_NO_VCS=1 EAS_SKIP_AUTO_FINGERPRINT=1 npx eas update --branch production --message "Update message"
  ```

## System Architecture

### UI/UX Decisions
The app utilizes a 4-tab navigation (Dashboard, Expenses, Search, Settings) with a consistent native header design. Category-based navigation is presented in a 2-column grid. An optional onboarding dialog loads country-specific example expenses. Dark Mode is supported with manual, auto, and light options. Localization is in German, including German comma support for decimal inputs. Visualizations use simple line charts from Victory Native. Modals are scrollable for content accessibility. Consistent font sizes and minimal back buttons are prioritized for an iOS-optimized experience. Users can customize category visibility in Dashboard and Tracking screens via Settings, and manage category order with drag & drop functionality.

**About & Legal Compliance:**
- AboutScreen provides app information, contact details, and legal links
- Contact: app@meineinflation.at
- Website: https://meineinflation.at & .de
- Nutzungsbedingungen: https://meineinflation.at/nutzungsbedingungen/
- Datenschutzerklärung: https://meineinflation.at/datenschutz/
- Impressum: Pending
- DataSourcesScreen displays all API attributions (Statistik Austria, Destatis, OpenFoodFacts, CoinGecko) with proper licensing information for App Store compliance

### Technical Implementations
The application is built with React Native and Expo SDK. State management and data persistence primarily use Expo SQLite for structured data and AsyncStorage for other state. Cross-screen communication is handled by a lightweight singleton EventEmitter. The data model includes a Products table with price history and a settings table. Personal inflation is calculated as a weighted average, supported by an "Auto-Gewichtung" system for smart weight suggestions. Notifications are used for price update reminders and weight recalculations. The app supports manual invoice date input for historical data. A "Bitcoin-Standard" feature displays prices in Satoshis. Premium features include barcode scanning, unlimited article tracking, CSV import/export, and advanced statistics with detailed reports.

**Deployment & Updates:**
- OTA (Over-The-Air) Updates configured for rapid deployment (12-15 minutes without App Store review)
- Auto-increment build numbers enabled in EAS
- Automatic update check on app startup with auto-reload (Updates.reloadAsync)
- Runtime version policy set to `appVersion` for update compatibility
- **WICHTIG: TestFlight UND App Store nutzen beide den PRODUCTION channel!**
- OTA Updates immer auf `--branch production` pushen: `eas update --branch production`
- 95% of updates handled via OTA, new builds only for native code changes

**Premium & RevenueCat:**
- Free Premium Periode endet: 01.01.2026
- Bundle ID: com.meineinflation.app
- Entitlement: "MeineInflation Pro"
- Product IDs in App Store Connect: 2.99 (monthly), 29.99 (annual)
- iOS API Key: REVENUECAT_IOS_KEY
- Android API Key: REVENUECAT_ANDROID_KEY (noch nicht konfiguriert)

**Launch-Plan 01.01.2026:**
- **Status:** RevenueCat-Integration GETESTET und FUNKTIONIERT (Sandbox-Abo wurde korrekt erkannt)
- **Automatischer Umschaltzeitpunkt:** 01.01.2026 00:00 Uhr
- **Was passiert:** App prüft RevenueCat statt automatisch Premium zu gewähren
- **Test am 01.01.:** Verifizieren dass echte Abos erkannt werden
- **Fallback bei Problemen:** `FREE_PREMIUM_END_DATE` in `src/services/premiumService.ts` verlängern (z.B. auf 2026-01-15), dann OTA-Update pushen
- **OTA-Update Befehl:** `eas update --branch production --message "Extend free premium"`
- **Bekannte Limitierung:** Jede Neuinstallation generiert neue App User ID - Customers erscheinen erst in RevenueCat nach erstem Kauf/Restore

**WICHTIG - Constants.expoConfig in EAS Builds:**
- In EAS/TestFlight Builds ist `Constants.expoConfig` oft undefined!
- premiumService.ts nutzt Fallback-Kette: `Constants.expoConfig?.extra` → `Constants.manifest?.extra` → `Updates.manifest?.extra`
- Debug-Logs zeigen welche Quelle verwendet wird
- Bei "No extra config found" → neuer Build nötig (Key nicht eingebettet)

**WICHTIG - Secrets für EAS Builds:**
- Replit Secrets und EAS Secrets sind GETRENNTE Systeme!
- API Keys müssen SOWOHL in Replit ALS AUCH in EAS konfiguriert werden
- EAS Secrets hinzufügen: `npx eas env:create --name KEY_NAME --value "$KEY_NAME" --visibility secret --environment production --non-interactive`
- EAS Secrets prüfen: `npx eas env:list`
- Ohne EAS Secret wird der Key NICHT in den Build eingebettet!

## Checklisten (VOR jedem Build prüfen!)

### Neuer API Key / Secret hinzufügen:
1. [ ] Replit Secret erstellen (Secrets Tab)
2. [ ] EAS Secret erstellen: `npx eas env:create --name KEY --value "$KEY" --visibility secret --environment production --non-interactive`
3. [ ] In app.config.js unter `extra` einbinden
4. [ ] Prüfen: `npx eas env:list`
5. [ ] In replit.md dokumentieren

### Pre-Build Checkliste:
1. [ ] Alle Secrets in EAS vorhanden? `npx eas env:list`
2. [ ] app.config.js: Version korrekt?
3. [ ] OTA Channel korrekt? (production für TestFlight/App Store)
4. [ ] Native Änderungen? → Neuer Build nötig
5. [ ] Nur JS-Änderungen? → OTA Update reicht

### Premium/IAP Checkliste:
1. [ ] RevenueCat API Keys in BEIDEN Secret-Stores (Replit + EAS)
2. [ ] initializePurchases() wird beim App-Start aufgerufen
3. [ ] Entitlement ID korrekt: "MeineInflation Pro"
4. [ ] Product IDs in App Store Connect erstellt
5. [ ] Produkte in RevenueCat verknüpft
6. [ ] Offering erstellt mit MONTHLY + ANNUAL packages

### Feature Specifications
The app includes 8 main categories: Housing, Food, Mobility, Insurance, Leisure & Education, Health, Children, and Other. Users can select Austria or Germany for official inflation data from Statistik Austria or Destatis GENESIS API. Sharing functionality for inflation data is integrated. Payment frequency options (monthly, quarterly, yearly) are converted to a monthly basis. Differential price updates are supported for energy expenses. Users can customize category display and order via settings.

## External Dependencies
- **Statistik Austria API**: Official Austrian inflation rates.
- **Destatis GENESIS API**: Official German inflation rates.
- **CoinGecko API**: BTC/EUR exchange rate for Bitcoin-Standard mode.
- **OpenFoodFacts API**: Product information for barcode scanning.
- **Expo SQLite**: Local structured database storage.
- **AsyncStorage**: Local key-value data storage.
- **React Navigation**: App navigation.
- **Victory Native**: Chart rendering.
- **i18n-js**: German localization.
- **Expo Notifications**: Push notifications.
- **Expo File System**: CSV export file management.
- **Expo Sharing**: Sharing CSV export files.
- **React Native Share**: Sharing text content.
- **@expo/vector-icons (Ionicons)**: UI icons.
- **RevenueCat**: In-App Subscriptions (planned for v1.1.0+).
- **react-native-draggable-flatlist**: For category reordering.
- **react-native-view-shot**: For capturing screen content for sharing.

## Roadmap

### v1.0.x (LIVE)
- [x] iOS App Store APPROVED - 02.12.2025
- [x] Android 15/16 Edge-to-Edge Compliance
- [x] Adaptive Layouts für Tablets/Foldables
- [x] Datumseingabe für historische Daten
- [x] RevenueCat In-App Purchases integriert
- [ ] Google Play Launch (nächster Schritt)

### v1.1.0+ (Nach App Store Launch)
- [ ] **Firebase Analytics (Google Analytics 4)** - User-Tracking, Screen Views, Events (kostenlos) - Neuer Build nötig!
- [ ] **Firebase Crashlytics** - Crash Reporting (kostenlos) - Neuer Build nötig!
- [x] **RevenueCat Integration** - In-App Subscriptions (Apple/Google Pay) - FERTIG & GETESTET
- [ ] Erweiterte Statistiken für Premium
- [ ] CSV Import Funktion

### v1.2.0+ (Zukunft)
- [ ] **Rechnungsscan / Beleg-OCR** - Automatische Preiserfassung per Foto (12-16h Aufwand)
  - Tabscanner API für Belegerkennung
  - Workflow: Beleg scannen → Händler + Artikel erkennen → Matching mit existierenden Ausgaben
  - Namensformat: "Händler Produkt" (z.B. "Lidl ESL Vollmilch 1L")
  - Wenn Ausgabe existiert: Preisupdate mit Belegdatum
  - Wenn neu: Ausgabe anlegen mit erkanntem Namen
  - Kategorie-Erkennung nach Händler (Supermärkte → Lebensmittel, Tankstellen → Mobilität)
  - **Neuer Build nötig** (kein OTA)
- [ ] **Haushalts-/Familien-Sync** - Gemeinsame Nutzung für Ehepartner/Familie
  - Cloud-Sync mit Supabase (Echtzeit-Synchronisation zwischen Geräten)
  - Ein Account, mehrere Geräte
  - Potentielles Premium-Feature für Haushalte

### Rechnungsscan-Anbieter (Recherche 05.12.2025)
**Mit kostenlosem Tier:**
| Anbieter | Besonderheit | Link |
|----------|--------------|------|
| **Tabscanner** | Free Tier, gute Accuracy, Python/JS SDKs | tabscanner.com |
| **OCR.space** | Free Tier, einfache REST API | ocr.space |
| **Google ML Kit** | Komplett kostenlos, nur Android | developers.google.com |

**Enterprise/Premium:**
| Anbieter | Besonderheit | Link |
|----------|--------------|------|
| **Veryfi** | Sehr hohe Accuracy, Fraud Detection, iOS/Android SDKs | veryfi.com |
| **Taggun** | Spezialisiert auf Belege, 50+ Länder, Fraud Detection | taggun.io |
| **DocuClipper** | 97% Accuracy, schnelle Batch-Verarbeitung | docuclipper.com |
| **Genius Scan SDK** | Native iOS/Android SDKs, 10-Min-Integration | geniusscansdk.com |
| **Xtracta** | White-Label Option, on-device SDK | xtracta.com |

**Empfehlung für MeineInflation:**
1. **Tabscanner** - Gutes Preis-Leistungs-Verhältnis, Free Tier zum Testen
2. **Genius Scan SDK** - Native Integration, gute UX
3. **Veryfi** - Falls Enterprise-Level Accuracy benötigt

Alle liefern strukturierte JSON-Daten (Händler, Datum, Betrag, Einzelposten, Währung).

### Setup-Notizen für v1.1.0:
- Firebase: Anmeldung mit Google-Konto, kein separater Account nötig
- Firebase Analytics + Crashlytics sind kostenlos und unbegrenzt
- RevenueCat: Separater Account nötig, aber kostenlos bis 2.500$/Monat Revenue
- Eine Implementierung = iOS + Android (unterschiedliche Config-Dateien aber gleicher Code)