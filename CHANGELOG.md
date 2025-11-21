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

### 🎯 Highlights Version 1.0.2 - Ausführliche Übersicht

---

## **1️⃣ Produkte bearbeiten - Volle Kontrolle** ✏️

**Was ist neu?**
- Neben jedem Produkt erscheint jetzt ein **Stift-Icon (Edit-Button)**
- Ein Klick darauf öffnet ein Modal mit ALLEN Produktinformationen

**Was kannst du ändern?**
- ✏️ **Produktname** - z.B. "Bio Milch 1L" → "Bio Milch 0,5L" (falls Größe geändert)
- 📊 **Gewichtung** - Budget-Anteil anpassen (z.B. von 2% auf 5%)
- 📱 **Barcode** - Barcode hinzufügen oder korrigieren
- 💾 **Änderungen speichern** - Ein Klick speichert alles

**Beispiel Use-Case:**
Du hast "Eier" mit 10% Gewichtung eingegeben, aber merkst dann dass es nur 2% sein sollte? Jetzt kannst du das direkt ändern ohne das Produkt zu löschen! 🎉

---

## **2️⃣ Auto-Gewichtung Toggle - Flex zwischen Auto & Manuell** 🎛️

**Was ist neu?**
- Beim "Ausgabe hinzufügen" findest du einen neuen **Toggle-Schalter**
- **Toggle AN (Standard):** App schlägt Gewichtung automatisch vor
- **Toggle AUS:** Du gibst die Gewichtung manuell ein

**Intelligente Auto-Vorschläge basieren auf:**
- 60+ Keyword-Muster (z.B. "Miete" → 30%, "Milch" → 3%, "Strom" → 8%)
- Deine Ländereinstellung (AT vs DE)
- Kategorie des Produkts

**Beispiele für Auto-Gewichtung:**
| Produkt | Auto-Gewichtung |
|---------|-----------------|
| "Wohnungsmiete" | 30% |
| "Vollmilch 1L" | 3% |
| "Stromrechnung" | 8% |
| "KFZ Versicherung" | 5% |
| "Kinoticket" | 1% |

**Du kannst jederzeit:**
- ✅ Die Vorschläge annehmen (Standard)
- ✏️ Die Gewichtung manuell überschreiben
- 🔄 Toggle AUS schalten für komplette Kontrolle

---

## **3️⃣ Shrinkflation-Tracking - Erkenne versteckte Preiserhöhungen** 📦

**Was ist neu?**
- Bei **Lebensmittel** und **Gesundheit** sind jetzt 2 neue Felder PFLICHT:
  - 📏 **Menge** (z.B. 1, 0.5, 250)
  - 📋 **Einheit** (z.B. L, kg, Stück, ml)

**Warum ist das wichtig?**
Hersteller machen oft Shrinkflation - sie senken die Produktmenge statt den Preis zu erhöhen!

**Beispiel:**
- Alte Schokolade: 1€ für 100g = 1€/100g
- Neue Schokolade: 1€ für 85g = 1,18€/100g = **18% Preiserhöhung!!**

**Ohne Menge:** App zeigt "Preis unverändert" ❌  
**Mit Menge:** App berechnet "Preis pro Unit" und zeigt echte Inflation! ✅

**So funktioniert's:**
1. "Milch 1L" bei 1,50€ eingeben + Menge: 1, Einheit: L
2. Später "Milch 0,75L" bei 1,50€ eingeben + Menge: 0,75, Einheit: L
3. App rechnet automatisch: War 1,50€/L, jetzt 2€/L = **33% teurer!**

---

## **4️⃣ Historische Daten - Alte Rechnungen erfassen** 📅

**Was ist neu?**
- Im "Preis aktualisieren"-Dialog findest du jetzt einen **Datepicker**
- Standardmäßig: Heute's Datum
- **Du kannst jedes beliebige Datum eingeben**

**Wann brauchst du das?**
- 📄 **Alte Rechnungen:** "Achja, die Stromrechnung von Oktober war 150€"
- 🏠 **Miete rückwirkend:** Februar-Miete jetzt eingeben
- 🛒 **Supermarkt-Quittung:** "Die war glaub ich von vor 2 Wochen"
- 💡 **Historische Preise:** Preise von 2023 nachträglich eintragen

**Beispiel-Workflow:**
1. Öffne "Strom" Kategorie
2. Klick auf die aktuelle Stromrechnung (Aug 2025: 120€)
3. "Preis aktualisieren" → Modal öffnet sich
4. Datum-Picker: Wähle "Oktober 2025"
5. Gib neuen Preis ein: 150€
6. Speichern → App kennt jetzt ECHTE Oktober-Rechnung!

---

## **5️⃣ OTA Updates - App aktualisiert sich selbst** 🔄

**Was ist neu?**
- Die App **prüft automatisch auf Updates**
- Wenn neue Version verfügbar: Silent Update im Hintergrund
- Beim nächsten App-Start: **Neue Features sofort da**
- Keine App Store Updates nötig!

**Wie funktioniert's?**
- App lädt "production" Channel von Expo
- Prüfung erfolgt regelmäßig automatisch
- Updates sind getestet + freigegeben
- Du brauchst NICHTS zu tun ✅

---

## **📱 Technische Verbesserungen (hinter den Kulissen)**

- ✅ Besseres Splashscreen-Design (sauberer, ohne Glitches)
- ✅ Database-Migration für alle Nutzer (neue Felder)
- ✅ Stabilere Synchronisation zwischen Screens
- ✅ Schnellere Performance

---

## **🚀 Wie du die Features nutzt**

**Erste Schritte nach Update:**

1. **App öffnet sich** → Splashscreen mit neuem Design (2 Sekunden)
2. **Dashboard:** Wie gewohnt, aber jetzt mit Edit-Icons bei Produkten
3. **"Ausgabe hinzufügen":** Neuer Toggle für Auto-Gewichtung sichtbar
4. **Lebensmittel/Gesundheit:** Menge + Einheit sind jetzt Pflichtfelder
5. **Preis aktualisieren:** Neuer Datepicker im Modal

**Probiere die Features:**
- ✏️ Edit ein bestehendes Produkt (Klick Stift-Icon)
- 🎛️ Schalte Auto-Gewichtung AUS und gib Gewichtung manuell ein
- 📦 Aktualisiere "Milch" und gib Größe ein (1L, 0,5L, etc.)
- 📅 Gib beim nächsten Preis-Update ein altes Datum ein

---

*Fragen oder Bugs? Kontakt uns direkt in TestFlight oder über die App!*
