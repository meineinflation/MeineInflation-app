# MeineInflation - React Native Expo App

## Overview
MeineInflation is a React Native Expo app designed to help users track their personal inflation rates across 8 spending categories. It allows comparison against official inflation rates in Austria (AT) or Germany (DE), providing insights into personal cost of living changes. The app features country selection, an optional onboarding process with example expenses, and plans for premium features like barcode scanning and advanced statistics. The project aims to be a comprehensive and user-friendly tool for personal financial awareness, offering a free tier with essential tracking and a premium subscription for advanced functionalities.

## User Preferences
- Konsistentes Design: Harmonisierte Schriftgrößen und -gewichte über alle Screens (inspiriert vom Dashboard "Meine Inflation"-Stil: 26px, fontWeight '600')
- Clean UI: Keine doppelten Überschriften, klare Hierarchien, wichtige Actions hervorgehoben
- Kategoriefilter: User können nicht benötigte Kategorien in den Einstellungen ausblenden
- Keine Emojis: In professionellen Texten keine Emojis verwenden
- Keine Preise: Während Beta keine Preisangaben in der App

## System Architecture

### UI/UX Decisions
The app utilizes a 4-tab navigation (Dashboard, Expenses, Search, Settings) with a consistent native header design. Category-based navigation is presented in a 2-column grid. An optional onboarding dialog loads country-specific example expenses. Dark Mode is supported with manual, auto, and light options. Localization is in German, including German comma support for decimal inputs. Visualizations use simple line charts from Victory Native. Modals are scrollable for content accessibility. Consistent font sizes and minimal back buttons are prioritized for an iOS-optimized experience. Users can customize category visibility and order via settings. The AboutScreen provides app information, contact details, and legal links, while the DataSourcesScreen displays all API attributions with proper licensing for App Store compliance.

### Technical Implementations
The application is built with React Native and Expo SDK. State management and data persistence primarily use Expo SQLite for structured data and AsyncStorage for other state. Cross-screen communication is handled by a lightweight singleton EventEmitter. The data model includes a Products table with price history and a settings table. Personal inflation is calculated as a weighted average, supported by an "Auto-Gewichtung" system for smart weight suggestions. Notifications are used for price update reminders and weight recalculations. The app supports manual invoice date input for historical data. A "Bitcoin-Standard" feature displays prices in Satoshis. Premium features include barcode scanning, unlimited article tracking, CSV import/export, and advanced statistics with detailed reports. OTA (Over-The-Air) Updates are configured for rapid deployment with `appVersion` runtime policy and pushed to the `production` branch. RevenueCat integration handles in-app subscriptions with entitlement "MeineInflation Pro" and configured product IDs. A backend proxy (Express.js on Port 5000) secures Tabscanner API calls and tracks scan limits using SQLite.

### Feature Specifications
The app includes 8 main categories: Housing, Food, Mobility, Insurance, Leisure & Education, Health, Children, and Other. Users can select Austria or Germany for official inflation data from Statistik Austria or Destatis GENESIS API. Sharing functionality for inflation data is integrated. Payment frequency options (monthly, quarterly, yearly) are converted to a monthly basis. Differential price updates are supported for energy expenses. Users can customize category display and order via settings. Key features include a "Warenkorb-Genauigkeit Balken" for calibration status, intelligent product hints, and a 4-stage calibration system. A "Teuerung EUR vs. BTC" line chart is available when Bitcoin-Standard is enabled, storing BTC/EUR rates with each price entry. Receipt scanning functionality includes merchant name prefixes, intelligent product matching with similarity scores (Levenshtein algorithm), and the ability to update existing products. Freemium limits for scans (2 for free, 25 for premium) are enforced via RevenueCat. Statistics screens provide transparent calculations, including "Preisänderung seit [Datum]" and a 5-year CAGR prognosis, with warnings for insufficient data. Unit price calculations for food items are accurately handled for inflation.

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
- **Tabscanner API**: Receipt OCR and data extraction (proxied through custom backend).

## Planned Features & Partnerships

### Preisrunter.at API Integration (In Gesprächen)
Potenzielle Partnerschaft mit preisrunter.at für Live-Supermarktpreise in Österreich:
- **Barcode-Scanner + Preis-API**: Produkt scannen → sofort aktueller Preis als Vorschlag
- **Opt-in Preis-Hinweise**: Benachrichtigung wenn sich erfasste Produkte stark ändern
- **Crowdsourced Preisdaten (Win-Win)**: MeineInflation User können anonymisiert ihre Einkaufspreise teilen (Barcode, Preis, Supermarkt, Datum) - im Gegenzug kostenloser API-Zugang
- **Wichtig**: Kein Preisvergleich-Feature um Preisrunter's Geschäftsmodell nicht zu konkurrieren