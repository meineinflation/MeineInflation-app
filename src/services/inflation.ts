import { Product, InflationData, Country } from '../types';
import { fetchGermanInflation } from './genesis';
import { saveOfficialInflation, getCachedInflation } from './inflationCache';
import { getChronologicalPrices } from '../utils/priceHelpers';

const STATISTIK_AUSTRIA_API = 'https://www.statistik.at/json-cgi/JSONP.fcgi?service=STATISTIK&levels=1&reg_domaingroup=1000&node_id=1000';

export const calculatePersonalInflation = (products: Product[]): number => {
  if (products.length === 0) return 0;
  
  let weightedSum = 0;
  let totalWeight = 0;
  
  products.forEach(product => {
    let inflation = 0;
    
    // Get chronologically sorted prices (oldest = start, newest = current)
    const prices = getChronologicalPrices(product);
    if (!prices || prices.startPrice === 0) return;
    
    // For Lebensmittel with pricePerUnit tracking, use that instead of absolute price
    // This captures shrinkflation (same price, less quantity = higher price per unit)
    if (product.category === 'lebensmittel' && product.pricePerUnit && product.history.length > 0) {
      const sortedHistory = [...product.history].sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      const startHistory = sortedHistory[0];
      if (startHistory.pricePerUnit) {
        const newestHistory = sortedHistory[sortedHistory.length - 1];
        const currentPPU = newestHistory.pricePerUnit || product.pricePerUnit;
        inflation = ((currentPPU / startHistory.pricePerUnit) - 1) * 100;
      } else {
        inflation = ((prices.currentPrice / prices.startPrice) - 1) * 100;
      }
    } else {
      inflation = ((prices.currentPrice / prices.startPrice) - 1) * 100;
    }
    
    weightedSum += inflation * product.weight;
    totalWeight += product.weight;
  });
  
  return totalWeight > 0 ? weightedSum / totalWeight : 0;
};

/**
 * Calculate Bitcoin deflation: how much cheaper things became in Satoshis
 * Returns negative % for deflation (prices going down = good!)
 * 
 * IMPORTANT: This function now works with products that don't have stored BTC rates.
 * For products without BTC rates, we use the current BTC price as a fallback,
 * which effectively shows the EUR price change but displayed in Satoshis.
 */
export const calculateBitcoinDeflation = async (products: Product[]): Promise<number> => {
  if (products.length === 0) return 0;
  
  // Import getBitcoinPrice dynamically to avoid circular dependency
  const { getBitcoinPrice } = await import('./bitcoin');
  const currentBtcRate = await getBitcoinPrice();
  
  let weightedSum = 0;
  let totalWeight = 0;
  
  products.forEach(product => {
    // Use stored BTC rates if available, otherwise use current rate as fallback
    const btcRateStart = product.btcRateAtStart || currentBtcRate;
    const btcRateCurrent = product.btcRateAtCurrent || currentBtcRate;
    
    let deflation = 0;
    
    // For Lebensmittel with pricePerUnit tracking, use that instead of absolute price
    if (product.category === 'lebensmittel' && product.pricePerUnit && product.history.length > 0) {
      const startHistory = product.history[0];
      if (startHistory.pricePerUnit) {
        // Convert price-per-unit EUR to Satoshis
        const startPPUInSats = (startHistory.pricePerUnit / btcRateStart) * 100000000;
        const currentPPUInSats = (product.pricePerUnit / btcRateCurrent) * 100000000;
        deflation = ((currentPPUInSats / startPPUInSats) - 1) * 100;
      } else {
        // Fallback: use absolute price
        const startPriceInSats = (product.startPrice / btcRateStart) * 100000000;
        const currentPriceInSats = (product.currentPrice / btcRateCurrent) * 100000000;
        deflation = ((currentPriceInSats / startPriceInSats) - 1) * 100;
      }
    } else {
      // All other products: use absolute price
      const startPriceInSats = (product.startPrice / btcRateStart) * 100000000;
      const currentPriceInSats = (product.currentPrice / btcRateCurrent) * 100000000;
      deflation = ((currentPriceInSats / startPriceInSats) - 1) * 100;
    }
    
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
    ? await calculateBitcoinDeflation(products)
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
