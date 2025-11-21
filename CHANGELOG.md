# MeineInflation - Changelog

## Version 1.0.2 (21. November 2025)

### ✨ Neue Features

#### 1. **Produkt-Bearbeitung** ✏️
- Edit-Icon (Stift) in der Produktliste hinzugefügt
- Klick öffnet Edit-Modal mit allen bearbeitbaren Feldern:
  - Produktname
  - Gewichtung
  - Barcode
- Änderungen werden sofort gespeichert

#### 2. **Auto-Gewichtung Toggle** 🎛️
- Neuer Toggle in der "Ausgabe hinzufügen"-Form
- **AN (Standard):** Gewichtung wird automatisch basierend auf Produktname verwaltet
- **AUS:** User kann Gewichtung manuell eingeben
- Intelligente Vorschläge: 60+ Keyword-Muster (z.B. "Miete" → 30%)

#### 3. **Menge + Einheit (Pflichtfeld)** 📦
- Für **Lebensmittel** und **Gesundheit** jetzt PFLICHT
- Ermöglicht Shrinkflation-Erkennung (Preis pro Einheit)
- Validierung: Menge muss > 0 sein
- Automatische Berechnung von Preis pro Einheit

#### 4. **Manuelles Datum für historische Daten** 📅
- Datepicker im "Preis aktualisieren"-Modal hinzugefügt
- Ermöglicht Einträge zu älteren Rechnungen/Quittungen
- Standardmäßig: Heute's Datum
- Perfekt für Monatsabrechnung (Energie, Miete)

### 🔧 Technische Verbesserungen

- **OTA Updates konfiguriert:** Automatische App-Updates über "production" Channel
- **Database Migrations:** Neue Felder für Datumsgesichte und automatische Kompatibilität
- **Event-Bus Architektur:** Cross-screen UI Updates nach Datenänderungen
- **Splashscreen:** Neue saubere Design ohne Hexcode-Text, 2-Sekunden Anzeige

### 🐛 Bugfixes

- Konsistente Splashscreen-Anzeige auf allen Devices
- Database-Migration robuster für Legacy-Daten
- Korrekte Normalisierung von Quarterly/Yearly-Produkten

### 📊 Version-Details

| Feld | Wert |
|------|------|
| Version | 1.0.2 |
| Build Number | 1 |
| SDK | Expo 54.0.0 |
| Status | ✅ Freigegeben für TestFlight |
| Runtime | 1.0.2 |
| Datum | 21. November 2025 |

---

## Version 1.0.1 (20. November 2025)

### ✨ Neue Features

- **Bitcoin-Standard Mode** ₿
  - Toggle in Einstellungen: EUR ↔ Satoshis
  - CoinGecko API Integration für Live-Kurse
  - Historische BTC-Rates speichern
- **Dark Mode Manual Toggle** 🌓
  - Hell | Auto | Dunkel Auswahl
  - Überschreibt System-Einstellungen
- **CSV Import/Export** 📥
  - RFC 4180 compliant Parser
  - Duplicate Handling (Overwrite/Skip)
  - Premium Feature mit Event-Bus Real-time Updates
- **Frequency Field** 🔄
  - Produkte speichern jetzt Zahlungsfrequenz
  - Automatische Normalisierung auf Monatsbasis
  - Verhindert 3x/12x Inflation Bugs

### 🎨 UI/UX Improvements

- Stack Navigator für alle Tabs
- Scrollbare Modals für bessere Kompatibilität
- Konsistente Header (26px, fontWeight 600)
- Minimale Back-Buttons (iOS-optimiert)
- Dashboard zeigt offizielle Inflation auch ohne Produkte

---

## Version 1.0.0 (19. November 2025)

### 🚀 Initial Release

- ✅ 7 Ausgaben-Kategorien
- ✅ Persönliche Inflationsberechnung
- ✅ Offizielle Inflation (AT/DE)
- ✅ Barcode Scanner (Lebensmittel)
- ✅ Auto-Gewichtung System
- ✅ Push Notifications
- ✅ Dark Mode Support
- ✅ CSV Export
- ✅ German Localization
- ✅ Expo Go Kompatibilität

---

## Release Notes für TestFlight/AppStore

### 🎯 Highlights Version 1.0.2

**Neue Funktionen für bessere Kontrolle:**

1. **Produkte bearbeiten** - Klick den Stift neben einem Produkt um es zu ändern
2. **Automatische Gewichtung** - Wähle ob die App Gewichtungen automatisch verwalten soll
3. **Shrinkflation-Tracking** - Tracke Menge und Einheit um echte Preiserhöhungen vs. kleinere Portionen zu erkennen
4. **Historische Daten** - Gib Datum ein für alte Rechnungen und historische Preise

**Technisch:**
- OTA Updates funktionieren jetzt automatisch
- Bessere Splashscreen Experience
- Stabilere Datenverwaltung für alte und neue Instanzen

---

*Fragen oder Feedback? Kontakt uns auf der App oder GitHub!*
