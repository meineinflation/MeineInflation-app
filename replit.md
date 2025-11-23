# MeineInflation - React Native Expo App

## Overview
MeineInflation is a React Native Expo app that enables users to track personal inflation rates across 7 spending categories, compare them against official inflation rates in Austria (AT) or Germany (DE), and gain insight into their personal cost of living changes. The app supports country selection, an optional onboarding process with example expenses, and plans for premium features like barcode scanning and advanced statistics. The project aims to provide a comprehensive and user-friendly tool for personal financial awareness.

## User Preferences
- **Konsistentes Design**: Harmonisierte Schriftgrößen und -gewichte über alle Screens (inspiriert vom Dashboard "Meine Inflation"-Stil: 26px, fontWeight '600')
- **Clean UI**: Keine doppelten Überschriften, klare Hierarchien, wichtige Actions hervorgehoben
- **Kategoriefilter**: User können nicht benötigte Kategorien in den Einstellungen ausblenden

## Premium-Plan (Ab Version 1.1.0)

### Pricing Strategy (CONFIRMED)
- **€3,99/Monat** oder **€35,99/Jahr (-25% Rabatt)**
- **Implementation:** RevenueCat + Native In-App Purchases (iOS/Android)
  - iOS: Apple In-App Purchases (Pflicht!)
  - Android: Google Play Billing (Pflicht!)
  - RevenueCat Backend: Verwaltet beides, optional Stripe Integration

### Free vs Premium Features

**FREE VERSION:**
- ✅ Tracking & Inflation-Berechnung
- ✅ Offizielle Inflation (AT/DE)
- ✅ Dark Mode, Notifications, Bitcoin-Mode
- ✅ **Max. 50 Artikel limit**
- ❌ Barcode Scanner
- ❌ CSV Import/Export
- ❌ Erweiterte Statistiken

**PREMIUM (€3,99/Monat | €35,99/Jahr -25%):**
1. **Barcode Scanner** - OpenFoodFacts API Integration (Lebensmittel)
2. **Unlimitierte Artikel** - Statt 50er Limit
3. **CSV Im- & Export** - Datenexport + Backup
4. **Erweiterte Statistiken** - Trends, Kategorieanalyse, detaillierte Reports

### Deployment Timeline
- **Version 1.0.2** (Current): Kostenlos, TestFlight im Review ⏳
- **Version 1.1.0** (Next): Premium mit In-App Purchases, **Ziel: Live im App Store** 🎯
- **OTA Updates Strategy**: Bundle all non-build features (bug fixes, UI tweaks, API changes) into OTA releases. These ship as 1.0.2 (same app store version) with updated internal code 🚀

### Feature Roadmap (Pending - for 1.0.2 OTA or 1.1.0)
- SearchScreen: Full product editing with Edit button + modal (Name, Weight, Unit)
- Barcode scan enhancement: Option to auto-update product data from barcode scan during edit

---

## Deployment & Publishing Status

### Current Build: 1.0.2 Build 2 (In Progress 🚀)
- ✅ iOS: Neuer Build mit allen Features erstellt (Build #2)
- ✅ Download-Link: `https://expo.dev/artifacts/eas/25aXmhyybdy6hbfGyLdTjz.ipa`
- ⏳ Upload zu App Store Connect via Transporter (manuell)
- 📌 Features: Share Button, Dashboard-Kacheln, SearchScreen Edit-Modal
- 📌 OTA Updates: "production" Channel konfiguriert (automatische Updates funktionieren)

### Previous Build: 1.0.2 Build 1 (TestFlight - APPROVED! ✅)
- ✅ Apple: Externe TestFlight Bewertung APPROVED!
- ⚠️ Fehlte neue Features (nur OTA Updates möglich)

### Android Build: 1.0.2 (Bereit für Beta-Tester)
- ✅ APK Download-Link: `https://expo.dev/artifacts/eas/gGXaQgcwtaGYc3L75uc2gd.apk`
- 📤 Direkter Download für Beta-Tester verfügbar

### Next Build: 1.1.0 (Target: Live App Store)
- **TODO:** RevenueCat + In-App Purchases Integration
- **TODO:** Premium Feature Gating (50er Artikel-Limit umsetzen)
- **TODO:** TestFlight Beta mit Premium (kostenlosen Trial anbieten?)
- **Ziel:** Live in iOS App Store + Google Play Store

### Build-Nummer Management
- **Wichtig:** Build-Nummer muss bei jedem neuen Build erhöht werden
- Konfiguration in `app.config.js` → `ios.buildNumber`
- Apple lehnt identische Build-Nummern ab (ENTITY_ERROR.ATTRIBUTE.INVALID.DUPLICATE)

### Deployment Process
1. **Local:** `npx eas build --platform ios --profile production`
2. **EAS:** Build erfolgreich → IPA wird erstellt
3. **Upload:** Manuell via Transporter App (macOS) oder `npx eas submit --platform ios --latest`
4. **App Store Connect:** IPA wird verarbeitet → TestFlight für Tester verfügbar
5. **Apple Review:** ~24-48h für externe Beta Genehmigung
6. **Live:** Nach Review-Genehmigung → App Store Public Release

---

## System Architecture

### UI/UX Decisions
The app features a 4-tab navigation (Dashboard, Expenses, Search, Settings) with a consistent native header design. Category-based navigation is implemented using a 2-column grid. An optional onboarding dialog loads country-specific example expenses. Dark Mode is supported with manual, auto, and light options. Localization is provided in German, with German comma support for decimal inputs. Visualizations use simple line charts from Victory Native. Modals are scrollable to ensure content accessibility. Consistent font sizes and minimal back buttons are used for a polished iOS-optimized look. Users can customize which categories are visible in Dashboard and Tracking screens via Settings.

### Technical Implementations
The core technology is React Native with Expo SDK. State management and persistence primarily use Expo SQLite for structured data and AsyncStorage for other state. A lightweight singleton EventEmitter handles cross-screen communication for real-time UI updates. The data model includes a Products table with price history and a settings table. Personal inflation is calculated as a weighted average. An "Auto-Gewichtung" system provides smart weight suggestions based on product name and category, with automatic recalculation after 10 price updates. Notifications are used for price update reminders and weight recalculations. Barcode scanning integrates with OpenFoodFacts API. Search functionality filters expenses by name, category, and barcode. CSV import/export supports RFC 4180 compliant parsing and handles duplicates.

### Feature Specifications
The app includes 8 main categories: Housing, Food, Mobility, Insurance, Leisure & Education, Health, Children, and Other. Users can select Austria or Germany to source official inflation data from Statistik Austria or Destatis GENESIS API, respectively. Official inflation data is always displayed on the Dashboard. Sharing functionality is included. Payment frequency options vary by category (monthly, quarterly, yearly), with automatic conversion to a monthly basis. Differential price updates are supported for energy expenses. A "Bitcoin-Standard" feature allows viewing prices in Satoshis, fetching BTC/EUR rates from CoinGecko API, and displaying "Deflation (₿)". Users can customize which categories to display by selecting/deselecting them in Settings; when none are selected, all categories are shown.

## External Dependencies
- **Statistik Austria API**: Official Austrian inflation rates.
- **Destatis GENESIS API**: Official German inflation rates.
- **CoinGecko API**: BTC/EUR exchange rate for Bitcoin-Standard mode.
- **OpenFoodFacts API**: Product information for barcode scanning in the "Lebensmittel" category.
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
- **RevenueCat**: In-App Subscriptions (für 1.1.0+)

---

## Recent Updates (Nov 23, 2025)

### Kategorie-Verwaltung & Drag & Drop Sortierung - COMPLETED ✅ (Nov 23)
**Feature:** Benutzerdefinierte Kategorie-Reihenfolge mit modernem Drag & Drop
- ✅ **ManageCategoriesScreen**: Drag & Drop Kategorie-Sortierung mit react-native-draggable-flatlist
- ✅ **Drag-Handle**: Intuitives "reorder-three-outline" Icon für Long-Press Drag
- ✅ **Kategorie-Reihenfolge**: Persistiert in `settings.categoryOrder` (string[] von IDs)
- ✅ **Kategorie-Auswahl**: Toggle für Sichtbarkeit auf Dashboard/Tracking
- ✅ **Settings Navigation**: "Kategorien verwalten" Button statt inline Kategorie-Auswahl
- ✅ **Loading-State**: Gating bis Settings geladen sind (verhindert Race Conditions)
- ✅ **Dark Mode Support**: Vollständige Theme-Unterstützung inkl. Drag-State
- ✅ **Type Safety**: categoryOrder korrekt als string[] typisiert
- ✅ **Global Sorting**: Kategorie-Reihenfolge wird auf Dashboard & Tracking-Screen angewendet

**Technische Details:**
- react-native-draggable-flatlist für native Drag & Drop Gesten
- Utility-Funktion `getFilteredAndSortedCategories()` für konsistente Sortierung
- onDragEnd Handler für Echtzeit-Persistierung
- Visuelles Feedback beim Dragging (erhöhter Shadow)
- Null-checks für settings in allen Handler-Funktionen
- Loading-Indikator während Settings-Load
- EventBus-Integration für Cross-Screen Updates
- Konsistente Persistierung mit saveSettings()
- Graceful Fallback zu Standard-Reihenfolge wenn keine categoryOrder definiert

**Files Changed:**
- `package.json` - react-native-draggable-flatlist hinzugefügt
- `src/utils/categoryUtils.js` - Neue Utility-Funktion für Kategorie-Sortierung
- `src/screens/ManageCategoriesScreen.js` - Drag & Drop Integration statt Up/Down Buttons
- `src/screens/SettingsScreen.js` - Kategorie-Auswahl entfernt, Navigation hinzugefügt
- `src/screens/DashboardScreen.js` - Kategorie-Sortierung integriert
- `src/screens/TrackingScreen.js` - Kategorie-Sortierung integriert
- `src/types/index.ts` - categoryOrder Type auf string[] korrigiert
- `App.js` - ManageCategoriesScreen zur Settings-Navigation hinzugefügt

### Statistik-Konsolidierung - COMPLETED ✅ (Nov 23)
**Feature:** Alle erweiterten Statistiken jetzt direkt auf der Statistik-Seite (keine separate Navigation mehr)
- ✅ **StatisticsScreen**: Vollständige Integration aller Premium-Features
  - Top Preistreiber mit detaillierten Inflationsdaten (Preisanstieg, Absolut, Einfluss)
  - Erweiterte Kategorie-Breakdown mit Inflation pro Kategorie
  - 5-Jahres-Prognose direkt auf der Statistik-Seite (keine separate Navigation mehr)
  - Vergleich mit Durchschnitt (AT/DE) basierend auf Ausgabenstruktur
  - Bitcoin-Mode Unterstützung für alle neuen Statistiken (formatPrice, getInflationColor)
- ✅ **Conditional Rendering**: Basic Category Breakdown für Non-Premium, erweiterte Version für Premium
- ✅ **Navigation**: AdvancedStatsScreen entfernt (alle Features jetzt in StatisticsScreen)
- ✅ **Code Quality**: Architect-Review bestanden, keine LSP Fehler

**Technische Details:**
- Imports von `advancedStats.ts` (getTopPriceDrivers, getCategoryBreakdown, getInflationProjection, compareWithAverage)
- Bitcoin Service Integration (getBitcoinPrice, eurToSats, formatSats)
- Helper Functions für Bitcoin-Mode (formatPrice, getInflationColor)
- Alle Statistiken respektieren Bitcoin-Standard Modus

**Files Changed:**
- `src/screens/StatisticsScreen.js` - Vollständige Integration aller Features
- `App.js` - AdvancedStatsScreen aus Navigation entfernt
  - Vergleich mit offizieller Inflation (AT/DE)
- ✅ **CSV Import**: Bereits korrekt gelockt wenn Premium OFF
- ✅ **Barcode Scanner**: Bereits korrekt gelockt wenn Premium OFF (nur Lebensmittel-Kategorie)
- ✅ **Debug-Logging**: Premium-Status wird im StatisticsScreen geloggt

**Technische Details:**
- Premium-Status wird aus Settings-Datenbank geladen (`settings.isPremium`)
- StatisticsScreen zeigt unterschiedliche UI basierend auf Premium-Status
- Preisentwicklung berechnet aus `startPrice` vs `currentPrice` pro Produkt
- AdvancedStatsScreen nutzt `getInflationProjection()` aus `src/utils/advancedStats.ts`
- Alle Premium-Features sind bereit für Beta-Testphase ohne Bezahlung

**Files Changed:**
- `App.js` - AdvancedStatsScreen zur Statistics-Navigation hinzugefügt
- `src/screens/StatisticsScreen.js` - Premium-Statistiken + 5-Jahres-Button + Debug-Logging
- `src/screens/SettingsScreen.js` - Premium-Switch (bereits vorhanden)
- `src/screens/CategoryDetailScreen.js` - Barcode Lock (bereits vorhanden)

### SearchScreen Edit-Feature - COMPLETED ✅ (OTA Update)
**Feature:** Quick edit modal directly in search results
- Edit-Button opens modal with fields for Name, Gewichtung, Einheit
- No navigation to CategoryDetail needed (faster UX)
- Modal dismisses with outside tap
- Weight validation allows values >100% (for multiple recurring bills)
- Full Dark Mode support
- Input validation for all fields

**Files Changed:**
- `src/screens/SearchScreen.js` - Added edit modal with state management and validation

### Rechnungsdatum Feature - COMPLETED ✅
**Feature:** Manual invoice date input for all categories
- Simple TextInput field for DD.MM.YYYY format
- Available in both Add Product Form and Price Update Modal
- Supports historical dates (e.g., past invoices from 2-3 years ago)
- Perfect for Versicherungen, Strom-Jahresrechnungen, etc.

**Files Changed:**
- `src/screens/CategoryDetailScreen.js` - Added manual date input to Add Product Form and Update Modal

### Share Feature - COMPLETED ✅
**Implemented:** Social media share with 1080x1080px Instagram-optimized image
- ShareCard component with red branding (#FF6B6B)
- Share button moved to white Dashboard area (above category grid)
- Captures inflation data as PNG via react-native-view-shot
- Shares via expo-sharing (Instagram, Facebook, WhatsApp compatible)
