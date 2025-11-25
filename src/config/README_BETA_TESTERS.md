# Beta-Tester Premium System

## Übersicht

Dieses System verwaltet Premium-Zugang für Beta-Tester zentral für iOS und Android.

## Dateien

- **`betaTestersPremium.js`**: Zentrale Liste aller Beta-Tester mit Premium-Zugang
- **`../utils/premiumCheck.js`**: Logik zur Prüfung des Premium-Status

## Wie es funktioniert

### 1. Tester zur Liste hinzufügen

Öffne `betaTestersPremium.js` und füge eine neue Zeile hinzu:

```javascript
export const PREMIUM_USERS = [
  // Lifetime Premium
  { email: 'max@gmail.com', tier: 'lifetime' },
  
  // Zeitlich begrenzt
  { email: 'anna@gmail.com', tier: '12months', grantedDate: '2025-11-25' },
  { email: 'peter@gmail.com', tier: '6months', grantedDate: '2025-11-25' },
  { email: 'lisa@gmail.com', tier: '3months', grantedDate: '2025-11-25' },
];
```

### 2. Verfügbare Tiers

- **`lifetime`**: Lebenslanger Premium-Zugang (keine grantedDate nötig)
- **`12months`**: 12 Monate Premium ab grantedDate
- **`6months`**: 6 Monate Premium ab grantedDate
- **`3months`**: 3 Monate Premium ab grantedDate

### 3. E-Mail-Format

- Muss das **Google-Konto** des Users sein (Android)
- Oder die **Apple-ID** (iOS)
- Groß-/Kleinschreibung egal (wird automatisch normalisiert)
- Funktioniert auf **beiden Plattformen** mit der gleichen E-Mail

## Workflow: Neue Tester hinzufügen

### Schritt 1: E-Mail sammeln

User schreibt dir:
```
"Ich möchte Beta-Tester werden"
```

Du fragst:
```
"Bitte schick mir deine Google-Konto E-Mail (Android) 
oder Apple-ID (iOS), mit der du angemeldet bist"
```

### Schritt 2: In Liste eintragen

User antwortet:
```
"max.mustermann@gmail.com"
```

Du öffnest `betaTestersPremium.js` und fügst hinzu:

```javascript
// Erste 12 Android-Tester = Lifetime
{ email: 'max.mustermann@gmail.com', tier: 'lifetime' },

// Weitere Tester = 6 Monate
{ email: 'anna.schmidt@gmail.com', tier: '6months', grantedDate: '2025-11-25' },
```

### Schritt 3: OTA Update deployen

```bash
eas update --branch production --message "Added beta tester: max.mustermann@gmail.com"
```

### Schritt 4: Tester informieren

```
"Du bist jetzt in der Beta-Liste! 
Starte die App neu und Premium ist automatisch aktiviert."
```

## Aktueller Stand

**Hinweis:** Das System ist vorbereitet, aber aktuell wird **noch keine User-E-Mail** in der App gespeichert.

**Warum?**
- Während der Beta-Phase ist die gesamte App kostenlos
- Premium-Features können über einen Toggle aktiviert werden
- Später (v1.1.0+) wird RevenueCat integriert für echte Subscriptions

**Dann wird implementiert:**
- User-Authentifizierung (E-Mail)
- Automatische Premium-Aktivierung für Beta-Tester
- RevenueCat Entitlements

## Tester-Strategie

### Abstufung

1. **Erste 12 Android-Tester**: Lifetime Premium
   - Erfüllen Google's 14-Tage-Anforderung
   - Wichtigste Tester
   
2. **Weitere Android-Tester**: 6 Monate Premium
   - Zusätzliches Feedback
   
3. **iOS-Tester**: 6 Monate Premium
   - TestFlight Tester

### Empfohlene Reddit-Posts

**r/Finanzen:**
```
Die ersten 12 Android-Tester: 12 Monate Premium gratis
Alle iOS-Tester: 6 Monate Premium gratis
```

**r/betatests:**
```
First 12 Android testers: 12 months Premium free
All iOS testers: 6 months Premium free
```

## Kosten-Kalkulation

**50 Beta-Tester:**
- 12 × Lifetime = ~60€ entgangener Umsatz (realistisch)
- 38 × 6 Monate = ~30€ entgangener Umsatz (realistisch)
- **Total: ~90€** (basierend auf 5% Conversion Rate)

**Realität:**
- Nur 2-5% der Beta-Tester würden zahlen
- Tatsächlicher Verlust ist minimal
- Feedback-Wert übersteigt Kosten bei weitem

## Beispiel: Tester-Liste

```javascript
export const PREMIUM_USERS = [
  // === LIFETIME (Erste 12 Android Beta-Tester) ===
  { email: 'tester1@gmail.com', tier: 'lifetime' },
  { email: 'tester2@gmail.com', tier: 'lifetime' },
  { email: 'tester3@gmail.com', tier: 'lifetime' },
  // ... bis 12
  
  // === 12 MONATE ===
  { email: 'tester13@gmail.com', tier: '12months', grantedDate: '2025-11-25' },
  
  // === 6 MONATE ===
  { email: 'tester20@gmail.com', tier: '6months', grantedDate: '2025-11-25' },
  { email: 'ios-user@icloud.com', tier: '6months', grantedDate: '2025-11-25' },
  
  // === 3 MONATE ===
  { email: 'late-tester@gmail.com', tier: '3months', grantedDate: '2025-11-25' },
];
```

## Troubleshooting

### "Premium wird nicht aktiviert"

1. **E-Mail prüfen**: Stimmt die E-Mail in der Liste?
2. **Groß-/Kleinschreibung**: Egal, wird normalisiert
3. **Leerzeichen**: Werden automatisch entfernt
4. **Datum**: Bei zeitlich begrenzten Tiers muss `grantedDate` gesetzt sein
5. **App neu starten**: OTA Update kann bis zu 1 Minute dauern

### "Premium ist abgelaufen"

Prüfe das Ablaufdatum:
```javascript
{ email: 'user@gmail.com', tier: '6months', grantedDate: '2025-05-25' }
// Läuft ab: 2025-11-25 (6 Monate später)
```

Wenn abgelaufen: Tier verlängern oder auf `lifetime` ändern

## Zukünftige Integration (v1.1.0+)

Wenn RevenueCat integriert ist:

1. **User-Authentifizierung** implementieren
2. **E-Mail in Settings** speichern
3. **Automatische Premium-Aktivierung** bei App-Start
4. **RevenueCat Entitlements** manuell vergeben (als Backup)
5. **Whitelist behalten** als Fallback-Mechanismus

---

**Stand:** 25. November 2025  
**Letzte Änderung:** Initial Setup
