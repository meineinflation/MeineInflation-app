import { PREMIUM_USERS } from '../config/betaTestersPremium';

/**
 * Prüft, ob ein User Beta-Tester Premium-Zugang hat
 * @param {string} userEmail - E-Mail-Adresse des Users
 * @returns {Object} { isPremium: boolean, expiresAt: Date|null, tier: string|null, source: string }
 */
export function checkBetaTesterPremium(userEmail) {
  if (!userEmail) {
    return { isPremium: false, expiresAt: null, tier: null, source: null };
  }

  const normalizedEmail = userEmail.toLowerCase().trim();
  const user = PREMIUM_USERS.find(
    u => u.email.toLowerCase().trim() === normalizedEmail
  );

  if (!user) {
    return { isPremium: false, expiresAt: null, tier: null, source: null };
  }

  // Lifetime Premium
  if (user.tier === 'lifetime') {
    return {
      isPremium: true,
      expiresAt: null,
      tier: 'lifetime',
      source: 'beta_tester',
      message: 'Beta-Tester (Lifetime Premium)',
    };
  }

  // Zeitlich begrenzt (3months, 6months, 12months)
  const monthsMatch = user.tier.match(/^(\d+)months?$/);
  if (monthsMatch) {
    const months = parseInt(monthsMatch[1]);
    const grantedDate = new Date(user.grantedDate);
    const expiresAt = new Date(grantedDate);
    expiresAt.setMonth(expiresAt.getMonth() + months);

    const now = new Date();
    const isPremium = now < expiresAt;

    return {
      isPremium,
      expiresAt,
      tier: user.tier,
      source: 'beta_tester',
      message: isPremium 
        ? `Beta-Tester (Premium bis ${expiresAt.toLocaleDateString('de-DE')})`
        : `Beta-Tester Premium abgelaufen am ${expiresAt.toLocaleDateString('de-DE')}`,
    };
  }

  // Ungültiges Tier-Format
  console.warn(`Invalid tier format for user ${userEmail}: ${user.tier}`);
  return { isPremium: false, expiresAt: null, tier: null, source: null };
}

/**
 * Formatiert die verbleibende Premium-Zeit
 * @param {Date|null} expiresAt - Ablaufdatum oder null (lifetime)
 * @returns {string} Formatierte verbleibende Zeit
 */
export function formatRemainingPremiumTime(expiresAt) {
  if (!expiresAt) {
    return 'Lebenslang';
  }

  const now = new Date();
  const diffMs = expiresAt - now;
  
  if (diffMs <= 0) {
    return 'Abgelaufen';
  }

  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 1) {
    return '1 Tag verbleibend';
  } else if (diffDays < 30) {
    return `${diffDays} Tage verbleibend`;
  } else if (diffDays < 60) {
    return '1 Monat verbleibend';
  } else {
    const months = Math.floor(diffDays / 30);
    return `${months} Monate verbleibend`;
  }
}

/**
 * Gibt alle Beta-Tester zurück (für Admin-Zwecke)
 * @returns {Array} Liste aller Beta-Tester mit Status
 */
export function getAllBetaTesters() {
  return PREMIUM_USERS.map(user => {
    const status = checkBetaTesterPremium(user.email);
    return {
      ...user,
      ...status,
    };
  });
}
