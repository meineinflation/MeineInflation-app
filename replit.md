# MeineInflation - React Native Expo App

## Overview
MeineInflation is a React Native Expo app that enables users to track personal inflation rates across 7 spending categories, compare them against official inflation rates in Austria (AT) or Germany (DE), and gain insight into their personal cost of living changes. The app supports country selection, an optional onboarding process with example expenses, and plans for premium features like barcode scanning and advanced statistics. The project aims to provide a comprehensive and user-friendly tool for personal financial awareness.

## User Preferences
- **Konsistentes Design**: Harmonisierte Schriftgrößen und -gewichte über alle Screens (inspiriert vom Dashboard "Meine Inflation"-Stil: 26px, fontWeight '600')
- **Clean UI**: Keine doppelten Überschriften, klare Hierarchien, wichtige Actions hervorgehoben

## System Architecture

### UI/UX Decisions
The app features a 4-tab navigation (Dashboard, Expenses, Search, Settings) with a consistent native header design. Category-based navigation is implemented using a 2-column grid. An optional onboarding dialog loads country-specific example expenses. Dark Mode is supported with manual, auto, and light options. Localization is provided in German, with German comma support for decimal inputs. Visualizations use simple line charts from Victory Native. Modals are scrollable to ensure content accessibility. Consistent font sizes and minimal back buttons are used for a polished iOS-optimized look.

### Technical Implementations
The core technology is React Native with Expo SDK. State management and persistence primarily use Expo SQLite for structured data and AsyncStorage for other state. A lightweight singleton EventEmitter handles cross-screen communication for real-time UI updates. The data model includes a Products table with price history and a settings table. Personal inflation is calculated as a weighted average. An "Auto-Gewichtung" system provides smart weight suggestions based on product name and category, with automatic recalculation after 10 price updates. Notifications are used for price update reminders and weight recalculations. Barcode scanning integrates with OpenFoodFacts API. Search functionality filters expenses by name, category, and barcode. CSV import/export supports RFC 4180 compliant parsing and handles duplicates.

### Feature Specifications
The app includes 7 main categories: Housing, Food, Mobility, Insurance, Leisure & Education, Health, and Other. Users can select Austria or Germany to source official inflation data from Statistik Austria or Destatis GENESIS API, respectively. Official inflation data is always displayed on the Dashboard. Sharing functionality is included. Payment frequency options vary by category (monthly, quarterly, yearly), with automatic conversion to a monthly basis. Differential price updates are supported for energy expenses. A "Bitcoin-Standard" feature allows viewing prices in Satoshis, fetching BTC/EUR rates from CoinGecko API, and displaying "Deflation (₿)".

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