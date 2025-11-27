# MeineInflation - React Native Expo App

## Overview
MeineInflation is a React Native Expo app designed to help users track their personal inflation rates across 7 spending categories. It allows comparison against official inflation rates in Austria (AT) or Germany (DE), providing insights into personal cost of living changes. The app features country selection, an optional onboarding process with example expenses, and plans for premium features like barcode scanning and advanced statistics. The project aims to be a comprehensive and user-friendly tool for personal financial awareness, with a business vision to offer both a free tier with essential tracking and a premium subscription (3,99 EUR/month or 34,99 EUR/year) for advanced functionalities.

## User Preferences
- **Konsistentes Design**: Harmonisierte Schriftgrößen und -gewichte über alle Screens (inspiriert vom Dashboard "Meine Inflation"-Stil: 26px, fontWeight '600')
- **Clean UI**: Keine doppelten Überschriften, klare Hierarchien, wichtige Actions hervorgehoben
- **Kategoriefilter**: User können nicht benötigte Kategorien in den Einstellungen ausblenden
- **Keine Emojis**: In professionellen Texten keine Emojis verwenden
- **Keine Preise**: Während Beta keine Preisangaben in der App

## Recent Changes (v1.0.7)
- **Statistiken für Free-User erweitert**:
  - Persönliche Inflationsrate prominent oben angezeigt
  - Preisentwicklung mit Top 3 Steigerungen/Senkungen (Premium: Top 5)
  - Inflation pro Kategorie für alle User
- **Premium-Features klar abgegrenzt**: Top Preistreiber, 5-Jahres-Budgetprognose, Vergleich mit Durchschnitt (AT/DE)
- **Info-Modal für Gesamt-Gewichtung**: Erklärt was die Zahl bedeutet, mit Beispiel und Hinweis auf Auto-Gewichtung
- **Produkt-Detail-Modal**: Öffnet bei Tap auf Artikel, zeigt Preishistorie, ermöglicht Bearbeiten/Löschen
- **Aufgeräumte Kategorieansicht**: Chevron statt Edit/Delete-Icons, alle Aktionen im Detail-Modal
- **Navigation-Stack Reset**: Dashboard wird beim Tab-Wechsel automatisch zurückgesetzt
- **Clean Überschriften**: Icons aus Statistik-Überschriften entfernt
- **5-Jahres-Budgetprognose**: Neues Infofeld-Design mit Kaufkraft-Hinweis
- **Deutsches Zahlenformat**: Komma statt Punkt als Dezimaltrennzeichen (z.B. 14.758,68)

## Bekannte Issues / Geplant
- (keine aktuellen Issues)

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
- Automatic update check on app startup (production builds only)
- Runtime version policy set to `appVersion` for update compatibility
- Channels: production (live app), preview (TestFlight), development (local)
- 95% of updates handled via OTA, new builds only for native code changes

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

### v1.0.x (Beta Phase - Current)
- [x] Android 15/16 Edge-to-Edge Compliance
- [x] Adaptive Layouts für Tablets/Foldables
- [x] Datumseingabe für historische Daten
- [ ] Google Play Closed Testing (14-Tage Requirement)
- [ ] TestFlight iOS Testing
- [ ] Beta-Tester Feedback einarbeiten

### v1.1.0+ (Nach Beta/Launch)
- [ ] **Firebase Analytics (Google Analytics 4)** - User-Tracking, Screen Views, Events (kostenlos)
- [ ] **Firebase Crashlytics** - Crash Reporting (kostenlos)
- [ ] **RevenueCat Integration** - In-App Subscriptions (Apple/Google Pay)
- [ ] Erweiterte Statistiken für Premium
- [ ] CSV Import Funktion

### Setup-Notizen für v1.1.0:
- Firebase: Anmeldung mit Google-Konto, kein separater Account nötig
- Firebase Analytics + Crashlytics sind kostenlos und unbegrenzt
- RevenueCat: Separater Account nötig, aber kostenlos bis 2.500$/Monat Revenue
- Eine Implementierung = iOS + Android (unterschiedliche Config-Dateien aber gleicher Code)