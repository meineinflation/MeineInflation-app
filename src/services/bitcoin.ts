import AsyncStorage from '@react-native-async-storage/async-storage';

const COINGECKO_API = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=eur';
const BTC_CACHE_KEY = 'btc_price_cache';
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

interface BitcoinPriceCache {
  eurPerBtc: number;
  timestamp: number;
}

/**
 * Fetch current BTC/EUR price from CoinGecko API
 * No API key required for free tier (30 calls/min)
 */
export async function fetchBitcoinPrice(): Promise<number> {
  try {
    const response = await fetch(COINGECKO_API, {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    const data = await response.json();
    const btcEurPrice = data?.bitcoin?.eur;

    if (!btcEurPrice || typeof btcEurPrice !== 'number') {
      throw new Error('Invalid BTC price data from CoinGecko');
    }

    return btcEurPrice;
  } catch (error) {
    console.error('Error fetching Bitcoin price:', error);
    throw error;
  }
}

/**
 * Get Bitcoin price with caching (1 hour)
 * Returns cached price if available and fresh, otherwise fetches new price
 */
export async function getBitcoinPrice(): Promise<number> {
  try {
    // Try to get cached price
    const cachedData = await AsyncStorage.getItem(BTC_CACHE_KEY);
    
    if (cachedData) {
      const cache: BitcoinPriceCache = JSON.parse(cachedData);
      const age = Date.now() - cache.timestamp;
      
      // Return cached price if less than 1 hour old
      if (age < CACHE_DURATION) {
        console.log('Using cached BTC price:', cache.eurPerBtc);
        return cache.eurPerBtc;
      }
    }

    // Fetch fresh price
    console.log('Fetching fresh BTC price from CoinGecko...');
    const freshPrice = await fetchBitcoinPrice();

    // Cache the new price
    const newCache: BitcoinPriceCache = {
      eurPerBtc: freshPrice,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(BTC_CACHE_KEY, JSON.stringify(newCache));

    return freshPrice;
  } catch (error) {
    console.error('Error getting Bitcoin price:', error);
    
    // Try to return stale cache as fallback
    const cachedData = await AsyncStorage.getItem(BTC_CACHE_KEY);
    if (cachedData) {
      const cache: BitcoinPriceCache = JSON.parse(cachedData);
      console.warn('Using stale cached BTC price as fallback:', cache.eurPerBtc);
      return cache.eurPerBtc;
    }

    throw error;
  }
}

/**
 * Convert EUR to Satoshis
 * @param eurAmount - Amount in EUR
 * @param btcEurRate - Current BTC/EUR rate
 * @returns Amount in Satoshis (1 BTC = 100,000,000 sats)
 */
export function eurToSats(eurAmount: number, btcEurRate: number): number {
  if (!btcEurRate || btcEurRate <= 0) {
    throw new Error('Invalid BTC/EUR rate');
  }
  const btcAmount = eurAmount / btcEurRate;
  return Math.round(btcAmount * 100000000); // 1 BTC = 100M sats
}

/**
 * Convert Satoshis to EUR
 * @param sats - Amount in Satoshis
 * @param btcEurRate - Current BTC/EUR rate
 * @returns Amount in EUR
 */
export function satsToEur(sats: number, btcEurRate: number): number {
  if (!btcEurRate || btcEurRate <= 0) {
    throw new Error('Invalid BTC/EUR rate');
  }
  const btcAmount = sats / 100000000;
  return btcAmount * btcEurRate;
}

/**
 * Format Satoshis for display
 * @param sats - Amount in Satoshis
 * @returns Formatted string with 丰 symbol (e.g. "丰 4,011")
 */
export function formatSats(sats: number): string {
  return `丰 ${sats.toLocaleString('de-DE')}`;
}

/**
 * Clear Bitcoin price cache (useful for testing)
 */
export async function clearBitcoinCache(): Promise<void> {
  await AsyncStorage.removeItem(BTC_CACHE_KEY);
}
