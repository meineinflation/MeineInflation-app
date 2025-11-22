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

### Current Build: 1.0.2 (TestFlight - In Review)
- ✅ iOS: EAS Build erfolgreich, zu App Store Connect hochgeladen
- ⏳ Apple: Externe TestFlight Bewertung PENDING (warten auf Feedback)
- 🔄 Tester: Noch nicht verfügbar (warten auf Apple Genehmigung)
- 📌 OTA Updates: "production" Channel konfiguriert (automatische Updates funktionieren)

### Next Build: 1.1.0 (Target: Live App Store)
- **TODO:** RevenueCat + In-App Purchases Integration
- **TODO:** Premium Feature Gating (50er Artikel-Limit umsetzen)
- **TODO:** TestFlight Beta mit Premium (kostenlosen Trial anbieten?)
- **Ziel:** Live in iOS App Store + Google Play Store

### Deployment Process
1. **Local:** `npx eas build --platform ios --profile production`
2. **EAS:** Build erfolgreich → IPA wird zu App Store Connect gesendet
3. **App Store Connect:** IPA wird verarbeitet → TestFlight für Tester verfügbar
4. **Apple Review:** ~24-48h für externe Beta Genehmigung
5. **Live:** Nach Review-Genehmigung → App Store Public Release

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
- **@react-native-community/datetimepicker**: DatePicker for iOS & Android (v8.5.0)

---

## WORK IN PROGRESS - DatePicker Fix (Nov 21, 2025)

### Issue
Added price update date picker modal in `CategoryDetailScreen.js`. DatePicker was implemented using `@react-native-community/datetimepicker`. 

**Problem:** Error "A date or time must be specified as `value` prop" when trying to interact with components.

**Root Cause:** 
- Originally tried using `DatePickerIOS` imported from `react-native` (deprecated in SDK 54)
- Switched to `@react-native-community/datetimepicker` but used wrong prop names and component approach
- The package expects `value` prop (not `date`), and component is named `DateTimePicker` (not `DatePickerIOS`)
- iOS modal handling is automatic in this package, not manual

### Solution (TODO for tomorrow)
In `src/screens/CategoryDetailScreen.js`:

1. **Line 3:** Fix import
   ```javascript
   import DateTimePicker from '@react-native-community/datetimepicker';
   ```

2. **Lines 1231-1236:** Fix component usage (replace iOS-only modal code)
   ```javascript
   <DateTimePicker
     value={datePickerValue}
     mode="date"
     display="spinner"
     onChange={(event, selectedDate) => {
       if (selectedDate) {
         setDatePickerValue(selectedDate);
         setUpdateDate(selectedDate.toISOString().split('T')[0]);
       }
     }}
   />
   ```

3. **Remove the entire iOS-specific Modal wrapper (lines 1209-1239)** - DateTimePicker handles both platforms automatically

4. **Replace with simple Android DatePicker button approach:**
   - Keep the button that triggers `handleDatePick()`
   - On Android: Use DatePickerAndroid.open() (already working)
   - On iOS: Show the DateTimePicker component directly in a modal (simpler approach)

**Status:** Package installed, imports need correction. Should work once prop names are fixed.
