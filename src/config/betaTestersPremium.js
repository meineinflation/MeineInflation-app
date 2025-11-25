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
  // === LIFETIME PREMIUM (Erste 12 Beta-Tester) ===
  // Hier werden die ersten 12 Android Beta-Tester eingetragen
  
  // Beispiele (entfernen wenn echte Tester kommen):
  // { email: 'tester1@gmail.com', tier: 'lifetime' },
  // { email: 'tester2@gmail.com', tier: 'lifetime' },
  
  // === 12 MONATE PREMIUM ===
  // Weitere wichtige Beta-Tester
  
  // Beispiel:
  // { email: 'tester13@gmail.com', tier: '12months', grantedDate: '2025-11-25' },
  
  // === 6 MONATE PREMIUM ===
  // Weitere Beta-Tester + iOS-Tester
  
  // Beispiel:
  // { email: 'ios-tester1@gmail.com', tier: '6months', grantedDate: '2025-11-25' },
  
  // === 3 MONATE PREMIUM ===
  // Späte Beta-Tester
  
  // Beispiel:
  // { email: 'late-tester@gmail.com', tier: '3months', grantedDate: '2025-11-25' },
];
