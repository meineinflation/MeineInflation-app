import { Product, InflationData, Country } from '../types';
import { fetchGermanInflation } from './genesis';
import { saveOfficialInflation, getCachedInflation } from './inflationCache';

const STATISTIK_AUSTRIA_API = 'https://www.statistik.at/json-cgi/JSONP.fcgi?service=STATISTIK&levels=1&reg_domaingroup=1000&node_id=1000';

export const calculatePersonalInflation = (products: Product[]): number => {
  if (products.length === 0) return 0;
  
  let weightedSum = 0;
  let totalWeight = 0;
  
  products.forEach(product => {
    const inflation = ((product.currentPrice / product.startPrice) - 1) * 100;
    weightedSum += inflation * product.weight;
    totalWeight += product.weight;
  });
  
  return totalWeight > 0 ? weightedSum / totalWeight : 0;
};

/**
 * Calculate Bitcoin deflation: how much cheaper things became in Satoshis
 * Returns negative % for deflation (prices going down = good!)
 */
export const calculateBitcoinDeflation = (products: Product[]): number => {
  if (products.length === 0) return 0;
  
  // Filter products that have BTC rates (only recently created/updated products)
  const productsWithBtc = products.filter(
    p => p.btcRateAtStart && p.btcRateAtCurrent && p.btcRateAtStart > 0 && p.btcRateAtCurrent > 0
  );
  
  if (productsWithBtc.length === 0) return 0;
  
  let weightedSum = 0;
  let totalWeight = 0;
  
  productsWithBtc.forEach(product => {
    // Convert EUR to Satoshis (1 BTC = 100M sats)
    const startPriceInSats = (product.startPrice / product.btcRateAtStart!) * 100000000;
    const currentPriceInSats = (product.currentPrice / product.btcRateAtCurrent!) * 100000000;
    
    // Calculate deflation (negative = cheaper in sats = good!)
    const deflation = ((currentPriceInSats / startPriceInSats) - 1) * 100;
    
    weightedSum += deflation * product.weight;
    totalWeight += product.weight;
  });
  
  return totalWeight > 0 ? weightedSum / totalWeight : 0;
};

export const fetchAustrianInflation = async (): Promise<number> => {
  try {
    const response = await fetch(STATISTIK_AUSTRIA_API);
    const text = await response.text();
    
    const jsonMatch = text.match(/\{.*\}/);
    if (!jsonMatch) {
      console.warn('Could not parse Statistik Austria response, using cached data');
      const cached = await getCachedInflation('AT');
      return cached ? cached.value : 4.0;
    }
    
    const data = JSON.parse(jsonMatch[0]);
    
    if (data && data.results && data.results[0] && data.results[0].value) {
      const value = parseFloat(data.results[0].value);
      await saveOfficialInflation('AT', value);
      return value;
    }
    
    const cached = await getCachedInflation('AT');
    return cached ? cached.value : 4.0;
  } catch (error) {
    console.warn('Error fetching Austrian inflation, using cached data');
    const cached = await getCachedInflation('AT');
    return cached ? cached.value : 4.0;
  }
};

export const fetchOfficialInflation = async (country: Country): Promise<number> => {
  if (country === 'DE') {
    return await fetchGermanInflation();
  } else {
    return await fetchAustrianInflation();
  }
};

export const getInflationData = async (
  products: Product[], 
  country: Country, 
  bitcoinMode: boolean = false
): Promise<InflationData> => {
  // Use Bitcoin deflation or EUR inflation based on mode
  const personalRate = bitcoinMode 
    ? calculateBitcoinDeflation(products)
    : calculatePersonalInflation(products);
    
  const officialRate = await fetchOfficialInflation(country);
  
  const cached = await getCachedInflation(country);
  
  return {
    personalRate,
    officialRate,
    lastUpdated: new Date().toISOString(),
    country,
    dataDate: cached?.date || new Date().toISOString(),
  };
};

/**
 * Get color for inflation/deflation rate
 * Positive (more expensive) = RED
 * Negative (cheaper) = GREEN
 * Independent of currency (EUR or BTC)
 */
export const getInflationColor = (rate: number): string => {
  // Negative = cheaper = GREEN
  if (rate < 0) return '#10B981';
  // Positive = more expensive = RED
  return '#EF4444';
};
