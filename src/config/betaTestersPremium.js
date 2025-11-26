/**
 * Beta Tester Premium Liste
 * 
 * Zentrale Verwaltung aller Beta-Tester mit Premium-Zugang.
 * Funktioniert für iOS UND Android (gleiche E-Mail auf beiden Plattformen).
 * 
 * Tiers:
 * - 'lifetime': Lebenslanger Premium-Zugang
 * - '12months': 12 Monate Premium ab grantedDate
 * - '6months': 6 Monate Premium ab grantedDate
 * - '3months': 3 Monate Premium ab grantedDate
 * 
 * Beispiel:
 * { email: 'max@gmail.com', tier: 'lifetime' },
 * { email: 'anna@gmail.com', tier: '6months', grantedDate: '2025-11-25' },
 */

export const PREMIUM_USERS = [
  // === LIFETIME PREMIUM (Erste 12 Android + 10 iOS) ===
  { email: 'vvereno@gmail.com', tier: 'lifetime' },
  { email: 'Manuel.muehl1989@gmail.com', tier: 'lifetime' },
  { email: 'dkyazimov@gmail.com', tier: 'lifetime' },
  { email: 'alexander.voglsperger@gmail.com', tier: 'lifetime' },
  { email: 'benweb.brueckner@gmail.com', tier: 'lifetime' },
  { email: 'david.seppi@gmail.com', tier: 'lifetime' },
  { email: '07keimzelle_band@icloud.com', tier: 'lifetime' },
  { email: 'elena.reisinger@gmail.com', tier: 'lifetime' },
  
  // === 12 MONATE PREMIUM ===
  // Weitere wichtige Beta-Tester
  
  // === 6 MONATE PREMIUM ===
  // Weitere Beta-Tester + iOS-Tester
  
  // === 3 MONATE PREMIUM ===
  // Späte Beta-Tester
];
