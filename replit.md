# MeineInflation - React Native Expo App

## Overview
MeineInflation is a React Native Expo app designed to help users track their personal inflation rates across various spending categories and compare them against official inflation rates in Austria (AT) or Germany (DE). The app supports 7 main expense categories, country selection, and an optional onboarding process with example expenses. Its primary purpose is to provide users with a comprehensive understanding of their personal cost of living changes. The app is currently free during its testing phase, with potential premium features planned for the future.

## User Preferences
*Keine spezifischen Präferenzen dokumentiert*

## System Architecture

### UI/UX Decisions
- **4-Tab Navigation**: Dashboard, Ausgaben (Expenses), Suche (Search), Einstellungen (Settings).
- **Category-based Navigation**: TrackingScreen features a 2-column grid of category tiles with icons, names, and badges indicating item counts.
- **Stack Navigation**: Implemented for drill-down functionality (e.g., from category tiles to detailed category views).
- **Onboarding**: An optional dialog at first launch allows users to load approximately 20 realistic, country-specific example expenses.
- **Dark Mode Support**: Automatic adaptation based on system settings using `useColorScheme()` and dynamic color palettes.
- **Localization**: German language support via `i18n-js`.
- **Input Handling**: German comma support for decimal input (e.g., "3,49" automatically converted to "3.49").
- **Visuals**: Simple line charts for price trends using Victory Native. Country selection in settings is a compact "AT | DE" format, with the active country highlighted.

### Technical Implementations
- **Core Technology**: React Native with Expo SDK (targeting iOS & Android via Expo Go).
- **State Management & Persistence**: Local data storage primarily uses Expo SQLite for structured data and AsyncStorage for other state persistence.
- **Data Model**: Products table stores `id`, `name`, `category`, `unit`, `startPrice`, `currentPrice`, `weight`, `history` (JSON array of `PriceHistory`), `createdAt`, `updatedAt`, and an optional `barcode`. The settings table stores `key` and `value` (JSON string, including `country`). Automatic database migrations are supported.
- **Inflation Calculation**: Personal inflation is calculated as a weighted average: `weighted_inflation = sum(weight_i * ((current_price_i / start_price_i) - 1) * 100) / sum(weight_i)`.
- **Notifications**: Monthly push notifications are used as reminders for price updates, with permissions requested automatically and a toggle in settings.
- **Barcode Scanning**: Integrated with OpenFoodFacts API for the "Lebensmittel" (Food) category, including product data retrieval and error handling.
- **Search Functionality**: Real-time filtering of expenses by name, category (with icon), and barcode.
- **Error Handling**: Robust error handling for malformed data and API failures.

### Feature Specifications
- **7 Main Categories**: Wohnen (Housing), Lebensmittel (Food), Mobilität (Mobility), Versicherungen (Insurance), Freizeit & Bildung (Leisure & Education), Gesundheit (Health), Sonstiges (Other).
- **Country Selection**: Users can choose between Austria (AT) and Germany (DE) in settings, which dictates the official inflation data source and default example expenses.
- **Official Inflation Comparison**: Fetches official rates from Statistik Austria API for AT and Destatis GENESIS API for DE, with defined fallbacks for offline or API errors.
- **Sharing**: Basic text sharing functionality is included.

## External Dependencies
- **Statistik Austria API**: Used to retrieve official Austrian inflation rates.
- **Destatis GENESIS API**: Used to retrieve official German inflation rates (table 61111-0004). Requires `GENESIS_USERNAME` and `GENESIS_PASSWORD` as query parameters.
- **OpenFoodFacts API**: Integrated with the barcode scanner for retrieving product information, specifically for the "Lebensmittel" category.
- **Expo SQLite**: For local structured database storage.
- **AsyncStorage**: For local key-value data storage and state persistence.
- **React Navigation**: For app navigation (Bottom Tabs and Stack navigators).
- **Victory Native**: For rendering charts.
- **i18n-js**: For German localization.
- **Expo Notifications**: For push notifications.
- **React Native Share**: For sharing text content.
- **@expo/vector-icons (Ionicons)**: For UI icons.