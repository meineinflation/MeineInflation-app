# MeineInflation - React Native Expo App

## Overview
MeineInflation is a React Native Expo app designed to help users track their personal inflation rates across various spending categories and compare them against official inflation rates in Austria (AT) or Germany (DE). The app supports 7 main expense categories, country selection, and an optional onboarding process with example expenses. Its primary purpose is to provide users with a comprehensive understanding of their personal cost of living changes. The app is currently free during its testing phase, with potential premium features planned for the future.

## User Preferences
- **Konsistentes Design**: Harmonisierte Schriftgrößen und -gewichte über alle Screens (inspiriert vom Dashboard "Meine Inflation"-Stil: 26px, fontWeight '600')
- **Clean UI**: Keine doppelten Überschriften, klare Hierarchien, wichtige Actions hervorgehoben

## Recent Changes (21. November 2025)

### Version 1.0.2 - Build Complete ✅ (21. November 2025)
- **Produkt-Bearbeitung:** Edit-Icon in Produktliste hinzugefügt
- **Auto-Gewichtung Toggle:** Switch in Add-Form, intelligente Vorschläge (60+ Patterns)
- **Menge+Einheit Pflicht:** Validation für Lebensmittel & Gesundheit (Shrinkflation-Erkennung)
- **Historisches Datum:** Datepicker im Preis-Update Modal für alte Rechnungen
- **OTA Updates:** "production" Channel konfiguriert - automatische Updates funktionieren
- **Splashscreen:** Neue saubere Design, 2-Sekunden Delay
- **EAS Build:** Version 1.0.2 erfolgreich gebaut und zu App Store Connect hochgeladen
- **TestFlight:** Update wird in den nächsten Minuten für Tester verfügbar sein

### Previous: Dark Mode Switch 🌓:
  - Neuer manueller Dark Mode Toggle in Einstellungen (Hell | Auto | Dunkel)
  - ThemeContext verwaltet Theme-Präferenz app-weit (AsyncStorage Persistenz)
  - Überschreibt System-Einstellungen wenn gewünscht, "Auto" folgt iOS Dark Mode
  - Segmentierte Auswahl im Settings-Screen (gleicher Stil wie AT/DE Auswahl)
  - Alle Screens verwenden jetzt useTheme() Hook statt direktem useColorScheme()
- **Frequency Field & Data Consistency** 🔧:
  - Critical bugfix: Added `frequency` field to Product schema (stored in DB) for correct price normalization
  - Prevents 3x/12x inflation bugs where quarterly/yearly products were treated as monthly
  - confirmPriceUpdate now uses product.frequency: differentials ("+10") use price as-is, absolutes convert via convertToMonthlyPrice
  - Database migration: PRAGMA-based checks prevent transaction rollbacks, ensures all installs (fresh + legacy) get frequency/frequencyVerified columns
  - frequencyVerified flag (0=legacy, 1=verified) tracks migration status for future UI enhancements
  - CSV Import/Export: Backward compatible (detects 10-col legacy vs 11-col new format), preserves frequency metadata
- **CSV Import mit Event-Bus System** 📥:
  - Robuster CSV-Parser: Unterstützt quoted fields mit embedded commas (RFC 4180 compliant)
  - Overwrite-Logik: "Alle importieren" aktualisiert jetzt bestehende Produkte (name-matched) statt Duplikate zu erstellen
  - Validation: Erlaubt weight >= 0, validiert alle numerischen Felder
  - **Event-Bus Architektur** (src/services/eventBus.ts): Singleton EventEmitter für cross-screen communication
  - Real-time UI Updates: Nach CSV-Import werden alle Screens (Dashboard, Tracking, CategoryDetail) automatisch aktualisiert
  - Clean UX: Erfolgs-Dialog ohne erzwungene Navigation, User bleibt im Flow
  - Premium Feature: CSV-Import ist hinter isPremium-Flag geschützt
- **Bitcoin-Standard Feature** ₿ (19. November 2024):
  - Neuer Toggle in Einstellungen: Zeigt alle Preise in Satoshis (丰-Symbol) statt Euro
  - CoinGecko API Integration: BTC/EUR-Kurs wird automatisch abgerufen (1h Cache, kostenlos)
  - Dashboard zeigt "Deflation (₿)" statt Inflation im Bitcoin-Modus mit invertierter Farblogik (grün = Deflation = gut)
  - Vertikales Layout für Preise im Bitcoin-Modus (bessere Lesbarkeit bei langen Satoshi-Werten)
  - Database Migration: Neue Felder `btcRateAtStart` und `btcRateAtCurrent` für historische BTC-Kurs-Verfolgung
  - Daten bleiben in EUR gespeichert (source of truth), Bitcoin-Modus ist nur Display-Logik
  - **Hilfe-Artikel**: Umfassender neuer Hilfe-Artikel "Bitcoin-Standard: Was ist das?" mit Beispielen, technischen Details und 3-Schritt-Anleitung
- **UI/UX Verbesserungen** (18. November 2024):
  - Stack Navigator für Suche hinzugefügt → alle drei Tabs (Ausgaben, Suche, Einstellungen) haben jetzt konsistente native Headers
  - Scrollbares Modal für "Ausgabe hinzufügen"-Formular (maxHeight: 85%) → funktioniert auf allen Bildschirmgrößen
  - Dashboard zeigt offizielle Inflation auch ohne Benutzer-Ausgaben → App wirkt von Anfang an aktuell
  - Einstellungen-Screen aufgeräumt: Hilfe nach unten verschoben, doppelte "Einstellungen"-Überschrift entfernt
  - Hilfe-Screen harmonisiert: Page-Title entfernt (steht im Header), Texte nicht mehr fett
  - Konsistente Schriftgrößen: Settings-Labels 17px normal, Action-Buttons 18px fontWeight '600'
  - **Minimale Back-Buttons**: iOS-optimiert mit `headerBackButtonDisplayMode: 'minimal'` → nur Pfeil, kein Text
  - **Größere Header-Titel**: Alle Navigation-Titel auf 26px / fontWeight 600 vergrößert (gleiche Größe wie "Meine Inflation" im Dashboard) für bessere Balance mit minimalem Back-Button

## System Architecture

### UI/UX Decisions
- **4-Tab Navigation**: Dashboard, Ausgaben (Expenses), Suche (Search), Einstellungen (Settings).
- **Consistent Header Design**: All three main tabs (Ausgaben, Suche, Einstellungen) use Stack Navigators with native headers (white bar, centered title) for consistent UX.
- **Category-based Navigation**: TrackingScreen features a 2-column grid of category tiles with icons, names, and badges indicating item counts.
- **Stack Navigation**: Implemented for drill-down functionality (e.g., from category tiles to detailed category views).
- **Onboarding**: An optional dialog at first launch allows users to load approximately 20 realistic, country-specific example expenses.
- **Dark Mode Support**: Manual theme selection (Light/Auto/Dark) via Settings screen. ThemeContext (src/contexts/ThemeContext.js) manages theme preference with AsyncStorage persistence. "Auto" mode follows iOS system settings, manual modes override system preference. All screens use useTheme() hook for consistent theme application.
- **Localization**: German language support via `i18n-js`.
- **Input Handling**: German comma support for decimal input (e.g., "3,49" automatically converted to "3.49"). Zahlungsfrequenz-Dropdown mit automatischer Umrechnung auf Monatsbasis (monatlich, vierteljährlich, jährlich).
- **Visuals**: Simple line charts for price trends using Victory Native. Country selection in settings is a compact "AT | DE" format, with the active country highlighted.
- **Modal UX**: All add/edit forms use scrollable modals (maxHeight: 85%) to ensure full content accessibility on all screen sizes, especially for complex forms like Energie category.

### Technical Implementations
- **Core Technology**: React Native with Expo SDK (targeting iOS & Android via Expo Go).
- **State Management & Persistence**: Local data storage primarily uses Expo SQLite for structured data and AsyncStorage for other state persistence.
- **Event-Bus Architecture**: Lightweight singleton EventEmitter (src/services/eventBus.ts) for cross-screen communication. Enables real-time UI updates across all screens after data mutations (CSV import, product edits) without tight coupling. Screens subscribe via useEffect with automatic cleanup on unmount.
- **Data Model**: Products table stores `id`, `name`, `category`, `unit`, `startPrice`, `currentPrice`, `weight`, `history` (JSON array of `PriceHistory`), `createdAt`, `updatedAt`, `updateCount` (tracking counter), and an optional `barcode`. The settings table stores `key` and `value` (JSON string, including `country`). Automatic database migrations are supported.
- **Inflation Calculation**: Personal inflation is calculated as a weighted average: `weighted_inflation = sum(weight_i * ((current_price_i / start_price_i) - 1) * 100) / sum(weight_i)`.
- **Auto-Gewichtung System**:
  - **Smart Suggestions**: Default weight suggestions based on AT/DE averages (e.g., Miete 30%, Strom 8%, Milch 3%)
  - **Auto-fill**: Weight field auto-fills when user types product name (e.g., "Miete" → 30%)
  - **Tracking Counter**: Each price update increments `updateCount` for that product
  - **Auto-Recalculation**: After 10 total price updates across all products, weights are recalculated based on actual spending: `weight = (product_price / category_total) × (category_total / grand_total) × 100`
  - **Reset Cycle**: After recalculation, all `updateCount` reset to 0, starting a new 10-update cycle
  - **Notifications**: Alert + Expo Notification when weights are recalculated, showing biggest change
  - **Help Tooltip**: ❓ icon next to weight field explains "Gewichtung = Budget-Anteil"
- **Notifications**: Monthly push notifications for price update reminders + immediate notifications for weight recalculations. Permissions requested automatically with toggle in settings.
- **Barcode Scanning**: Integrated with OpenFoodFacts API for the "Lebensmittel" (Food) category, including product data retrieval, auto-weight suggestions, and error handling.
- **Search Functionality**: Real-time filtering of expenses by name, category (with icon), and barcode.
- **CSV Import/Export**: 
  - **Export**: Standard CSV format with headers (Name, Kategorie, Unterkategorie, Startpreis, Aktueller Preis, Gewichtung, Erstellt am)
  - **Import**: RFC 4180 compliant parser handling quoted fields with embedded commas, validation for numerical fields (weight >= 0), duplicate handling with overwrite/skip dialogs, Premium feature
- **Error Handling**: Robust error handling for malformed data and API failures.

### Feature Specifications
- **7 Main Categories**: Wohnen (Housing), Lebensmittel (Food), Mobilität (Mobility), Versicherungen (Insurance), Freizeit & Bildung (Leisure & Education), Gesundheit (Health), Sonstiges (Other).
- **Country Selection**: Users can choose between Austria (AT) and Germany (DE) in settings, which dictates the official inflation data source, default example expenses, and weight suggestions.
- **Official Inflation Comparison**: Fetches official rates from Statistik Austria API for AT and Destatis GENESIS API for DE, with defined fallbacks for offline or API errors. Official inflation data is always displayed on Dashboard (even without user products), showing the app is current and functional from first launch.
- **Sharing**: Basic text sharing functionality is included.
- **CSV Export/Import** (Premium):
  - **Export**: Users can export all expense data as CSV (name, category, subcategory, start/current price, weight, creation date). Shareable via system dialog, opens in Excel/Sheets
  - **Import**: Premium feature with robust RFC 4180 parser, duplicate detection (overwrite/skip dialog), validation (weight >= 0), real-time UI refresh across all screens via Event-Bus
- **Smart Weight Management**:
  - Default suggestions based on product name and category (60+ keyword patterns)
  - Automatic recalculation after 10 price updates
  - User can override suggestions at any time
  - Inline help tooltip explaining weight concept
- **Payment Frequency**:
  - Lebensmittel & Gesundheit: Only monthly (no frequency selection)
  - Energie: Monthly or yearly (no quarterly)
  - All other categories: Monthly, quarterly, or yearly
- **Differential Price Updates**: For energy expenses, users can enter price changes as differentials (e.g., "+100" for surcharge, "-50" for refund) in addition to absolute values, making annual bill reconciliation easier

## External Dependencies
- **Statistik Austria API**: Used to retrieve official Austrian inflation rates.
- **Destatis GENESIS API**: Used to retrieve official German inflation rates (table 61111-0004). Requires `GENESIS_USERNAME` and `GENESIS_PASSWORD` as query parameters.
- **CoinGecko API**: Fetches BTC/EUR exchange rate for Bitcoin-Standard mode (free tier, no API key required, 1-hour caching).
- **OpenFoodFacts API**: Integrated with the barcode scanner for retrieving product information, specifically for the "Lebensmittel" category.
- **Expo SQLite**: For local structured database storage.
- **AsyncStorage**: For local key-value data storage and state persistence.
- **React Navigation**: For app navigation (Bottom Tabs and Stack navigators).
- **Victory Native**: For rendering charts.
- **i18n-js**: For German localization.
- **Expo Notifications**: For push notifications.
- **Expo File System**: For creating and managing CSV export files.
- **Expo Sharing**: For sharing CSV export files via the system share dialog.
- **React Native Share**: For sharing text content.
- **@expo/vector-icons (Ionicons)**: For UI icons.