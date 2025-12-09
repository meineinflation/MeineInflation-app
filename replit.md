# MeineInflation - React Native Expo App

## Overview
MeineInflation is a React Native Expo app designed to help users track their personal inflation rates across 8 spending categories. It allows comparison against official inflation rates in Austria (AT) or Germany (DE), providing insights into personal cost of living changes. The app features country selection, an optional onboarding process with example expenses, and plans for premium features like barcode scanning and advanced statistics. The project aims to be a comprehensive and user-friendly tool for personal financial awareness, offering a free tier with essential tracking and a premium subscription for advanced functionalities.

## User Preferences
- Konsistentes Design: Harmonisierte Schriftgrößen und -gewichte über alle Screens (inspiriert vom Dashboard "Meine Inflation"-Stil: 26px, fontWeight '600')
- Clean UI: Keine doppelten Überschriften, klare Hierarchien, wichtige Actions hervorgehoben
- Kategoriefilter: User können nicht benötigte Kategorien in den Einstellungen ausblenden
- Keine Emojis: In professionellen Texten keine Emojis verwenden
- Keine Preise: Während Beta keine Preisangaben in der App

## Recent Changes (v1.0.2 Build 29) - EUR vs. BTC Chart 09.12.2025
- **Bitcoin-Standard Chart**: Neues Liniendiagramm "Teuerung EUR vs. BTC" zeigt EUR vs. Satoshis Preisentwicklung
- **BTC-Kurs pro History-Eintrag**: Jeder neue Preis-Eintrag speichert den aktuellen BTC/EUR-Kurs
- **Progressives Chart**: Diagramm wird mit jedem neuen Eintrag genauer (alte Einträge ohne btcRate werden übersprungen)
- **Nur Bitcoin-Modus**: Chart erscheint nur wenn Bitcoin-Standard in Einstellungen aktiviert ist
- **Chart-Position**: Unter den Übersichtskarten (Artikel, Gewichtung), vor Preisentwicklung
- **Platzhalter im Bitcoin-Modus**: Preisfeld zeigt "Neuer Preis in EUR..." zur Klarstellung
- **Hinweiskarte**: Zeigt Erklärung wenn noch keine BTC-Daten vorhanden sind
- **PriceHistory Interface erweitert**: Neues `btcRate` Feld für historische BTC-Kurse

## Previous Changes (v1.0.2 Build 27) - Hilfe-Artikel Rechnungsscanner 07.12.2025
- **Neuer Hilfe-Artikel**: Umfassende Anleitung für den Rechnungsscanner
- **Match-Legende mit Icons**: Farbige Punkte zeigen Übereinstimmungsgrade (Exakt, Sehr ähnlich, Ähnlich, Möglich)
- **Visuelle Icon-Anleitung**: Badge, Tausch-Icon und X-Icon werden mit echten Icons erklärt
- **Verbesserte Icon-Größen**: Match-Action-Buttons im Review-Screen größer (22px) mit mehr Abstand
- **Scan-Limits dokumentiert**: Beta (5/Monat), ab 2026 Free (2) vs Premium (25)

## Previous Changes (v1.0.2 Build 26) - Premium Scan Limits 07.12.2025
- **Freemium-Modell**: Kostenlose User erhalten 2 Scans/Monat, Premium-User 25 Scans/Monat
- **Premium-Status-Integration**: Backend prüft Premium-Status über RevenueCat
- **Upgrade-Hinweis**: Bei Limit-Überschreitung wird auf Premium hingewiesen
- **Bugfix**: CategoryDetailScreen `loadProducts()` → `loadData()` korrigiert

## Previous Changes (v1.0.2 Build 25) - Receipt Scanner Improvements 07.12.2025
- **Händlername-Präfix**: Artikelnamen werden automatisch mit Händlernamen versehen (z.B. "SPAR - Milch")
- **Präfix-Toggle**: Button zum Ein-/Ausschalten des Händlerpräfixes im Review-Screen
- **Intelligentes Produkt-Matching**: Gescannte Artikel werden automatisch mit bestehenden Produkten verglichen
- **Match-Vorschläge**: Anzeige von Ähnlichkeitswerten (Exakt, Sehr ähnlich, Ähnlich, Möglich)
- **Produkt-Aktualisierung**: Bei Match kann bestehender Artikel aktualisiert werden statt Duplikat zu erstellen
- **Match-Auswahl**: Modal zum manuellen Auswählen eines Matches aus allen vorhandenen Produkten
- **Levenshtein-Algorithmus**: Fuzzy-Matching mit Berücksichtigung von Tippfehlern und Varianten
- **Tabscanner API-Fix**: Result-Endpoint korrigiert von `/api/2/result/` zu `/api/result/`

## Previous Changes (v1.0.24) - Receipt Scanner Backend 06.12.2025
- **Backend Proxy**: Express.js Server auf Port 5000 für sichere Tabscanner-API-Aufrufe
- **API-Key Schutz**: Tabscanner-Key nur server-seitig (TABSCANNER_API_KEY Secret)
- **User-Limit**: 25 Scans/Monat pro Gerät, SQLite-Tracking in `backend/scan_usage.db`
- **Kein API-Key Modal**: Nutzer müssen keinen eigenen Key mehr eingeben
- **OCR Workflow**: Kamera → Backend Upload → Tabscanner → Review → Speichern
- **Expo Go kompatibel**: Funktioniert ohne Development Build
- **Bekannte Einschränkung**: User-ID ist gerätebasiert - für Produktion wäre echte Authentifizierung empfohlen

## Previous Changes (v1.0.23) - OTA Update 06.12.2025
- **Korrektes Startdatum**: Statistik-Screen verwendet jetzt ältesten History-Eintrag statt createdAt
- **Zeitraum-Labels**: "Preisentwicklung seit [Datum]", "Preisänderung pro Kategorie seit [Datum]" für Transparenz
- **5-Jahres-Prognose (CAGR)**: Zeigt annualisierte Rate (z.B. "Basierend auf X% jährlicher Preissteigerung") statt kumulative Rate
- **Prognose-Warnung**: Hinweis wenn Tracking-Zeitraum < 12 Monate (Prognose wird mit mehr Daten genauer)
- **Gewichtungswarnung**: Orange Warnung wenn Gesamtgewichtung > 120% oder < 80%
- **Neuer Hilfe-Artikel**: "Berechnung & Vergleichbarkeit" erklärt warum 12 Monate Daten für validen YoY-Vergleich nötig

## Previous Changes (v1.0.20) - OTA Update 06.12.2025
- **Methodische Klarheit**: Info-Popup erklärt Berechnungsmethode (tippe auf "MeineInflation")
- **Transparente Benennung**: "Preisänderung seit [Datum]" statt irreführendem Inflationsvergleich
- **Offizielle Rate**: Jetzt als "VPI-Rate" mit Hinweis "(Jahresvergleich)"
- **Hinweis im Info-Popup**: "Die Werte werden vergleichbar, sobald du mindestens 12 Monate Daten gesammelt hast"
- **Ersparnis-Karte**: Zeigt jetzt auch bei negativer Inflation (grün statt rot)

## Previous Changes (v1.0.16) - OTA Update 06.12.2025
- **Kritischer Bugfix**: Inflationsberechnung verwendet jetzt korrekt Einheitspreise für alle Lebensmittel (nicht nur neu eingetragene)
- **Alle Screens korrigiert**: CategoryDetailScreen, StatisticsScreen und CAGR-Berechnung verwenden jetzt zentrale `calculateProductInflation` Funktion
- **Rückwirkend**: Nachträglich eingetragene Mengenangaben werden sofort in der Inflation berücksichtigt

## Previous Changes (v1.0.15) - OTA Update 06.12.2025
- **iOS Modal-Fix**: History-Bearbeitung funktioniert jetzt auf iOS (Detail-Modal wird vor History-Edit-Modal geschlossen)
- **Preishistorie UI**: Vereinfachte Darstellung im Bearbeitungsmodus - Endpreis groß, Mengenangabe dezent in Klammern (z.B. "€1.39 (1Stk)")

## Previous Changes (v1.0.14) - OTA Update 06.12.2025
- **History-Bearbeitung**: Mengenangaben können nachträglich zu alten History-Einträgen hinzugefügt werden (Stift-Icon in Preishistorie)
- **Statistik → Details**: Produkte in "Preisentwicklung" sind jetzt klickbar und öffnen die Detailansicht
- **Suche → Details**: Suchergebnisse öffnen jetzt die Detailansicht (Stift-Button weiterhin für Bearbeitung)
- **UI-Verbesserung**: "Aktuell:" zu "Letzter:" geändert, Hinweistext bei Preiseingabe entfernt
- **Einheitspreis-Berechnung**: Inflation für Lebensmittel wird korrekt per Einheitspreis (€/kg) berechnet wenn beide History-Einträge Mengenangaben haben
- **Code-Konsolidierung**: `getHistoryPricePerUnit()` zentral in priceHelpers.ts, `hasCompleteUnitPricing` Flag für sichere Fallbacks

## Previous Changes (v1.0.13)
- **Typo-Fix**: "Jährlich" statt "Jahrlich" bei Abrechnungsfrequenz
- **Kritischer Bugfix**: Inflation wird jetzt IMMER aus der chronologisch sortierten History berechnet
- **Neue Hilfsfunktion**: `getChronologicalPrices()` in `src/utils/priceHelpers.ts` für konsistente Preisberechnung
- **Jährliche Inflationsrate**: Produktdetails zeigen jetzt "X% pro Jahr" (CAGR) bei mindestens 6 Monaten Daten
- **Collapsible Sections**: Statistik-Screen mit auf-/zuklappbaren Bereichen

## System Architecture

### UI/UX Decisions
The app utilizes a 4-tab navigation (Dashboard, Expenses, Search, Settings) with a consistent native header design. Category-based navigation is presented in a 2-column grid. An optional onboarding dialog loads country-specific example expenses. Dark Mode is supported with manual, auto, and light options. Localization is in German, including German comma support for decimal inputs. Visualizations use simple line charts from Victory Native. Modals are scrollable for content accessibility. Consistent font sizes and minimal back buttons are prioritized for an iOS-optimized experience. Users can customize category visibility and order via settings.

**About & Legal Compliance:**
- AboutScreen provides app information, contact details, and legal links.
- DataSourcesScreen displays all API attributions with proper licensing information for App Store compliance.

### Technical Implementations
The application is built with React Native and Expo SDK. State management and data persistence primarily use Expo SQLite for structured data and AsyncStorage for other state. Cross-screen communication is handled by a lightweight singleton EventEmitter. The data model includes a Products table with price history and a settings table. Personal inflation is calculated as a weighted average, supported by an "Auto-Gewichtung" system for smart weight suggestions. Notifications are used for price update reminders and weight recalculations. The app supports manual invoice date input for historical data. A "Bitcoin-Standard" feature displays prices in Satoshis. Premium features include barcode scanning, unlimited article tracking, CSV import/export, and advanced statistics with detailed reports.

**Deployment & Updates:**
- OTA (Over-The-Air) Updates are configured for rapid deployment.
- Auto-increment build numbers are enabled in EAS.
- Automatic update check on app startup with auto-reload (Updates.reloadAsync).
- Runtime version policy is set to `appVersion` for update compatibility.
- OTA Updates are pushed to the `production` branch.

**Premium & RevenueCat:**
- RevenueCat integration for in-app subscriptions is implemented.
- Bundle ID: `com.meineinflation.app`.
- Entitlement: "MeineInflation Pro".
- Product IDs are configured for monthly and annual subscriptions.

### Feature Specifications
The app includes 8 main categories: Housing, Food, Mobility, Insurance, Leisure & Education, Health, Children, and Other. Users can select Austria or Germany for official inflation data from Statistik Austria or Destatis GENESIS API. Sharing functionality for inflation data is integrated. Payment frequency options (monthly, quarterly, yearly) are converted to a monthly basis. Differential price updates are supported for energy expenses. Users can customize category display and order via settings. Future plans include Firebase Analytics and Crashlytics, advanced statistics for premium users, and potentially receipt scanning and household synchronization.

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
- **RevenueCat**: In-App Subscriptions.
- **react-native-draggable-flatlist**: For category reordering.
- **react-native-view-shot**: For capturing screen content for sharing.

## Future Plans: Family Sync

### Sync-Lösungen (Recherche Dezember 2025)

**Option 1: PowerSync (Schnellste Umsetzung)**
- Multi-Device Sync out-of-the-box, kein eigener Sync-Code
- Arbeitet mit PostgreSQL/Supabase
- Real-time Updates, Offline-First, automatische Konfliktauflösung
- Kosten: ~$99-499/Monat (oder Self-Hosted)
- Aufwand: ~1-2 Wochen

**Option 2: WatermelonDB + Supabase (Battle-tested, kostenlos)**
- Open-Source, sehr performant (lazy loading, native SQLite)
- Volle Kontrolle über Sync-Logik
- Supabase Auth für Family-Gruppen
- Sync-Logik muss selbst implementiert werden
- Aufwand: ~3-4 Wochen

**Option 3: Turso (Neueste Expo-Empfehlung)**
- SQLite-basiert mit Cloud-Sync
- Einfaches Setup, kostenloser Tier verfügbar
- Relativ neu (weniger Dokumentation)
- Aufwand: ~2 Wochen

**Empfohlene Architektur:**
```
Familie A:
├── User 1 (Admin) ──┐
├── User 2 ──────────┼── sync ──→ Supabase ──→ Family Group A
└── User 3 ──────────┘

Lokale SQLite ←→ Sync Layer ←→ PostgreSQL (Supabase)
```

**Sync-Flow:**
1. User loggt sich ein → wird Family Group zugewiesen
2. Produkte/Preise werden lokal gespeichert
3. Bei Verbindung: Push lokale Änderungen, Pull anderer Familienmitglieder
4. Konflikt: Last-Write-Wins oder "neuester Preis gewinnt"

**Ressourcen:**
- Expo Local-First Guide: https://docs.expo.dev/guides/local-first/
- WatermelonDB + Supabase: https://supabase.com/blog/react-native-offline-first-watermelon-db
- PowerSync Docs: https://docs.powersync.com/client-sdk-references/react-native-and-expo
- Turso + Expo: https://expo.dev/blog/build-offline-first-mobile-apps