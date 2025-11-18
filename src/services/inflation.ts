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

export const getInflationData = async (products: Product[], country: Country): Promise<InflationData> => {
  const personalRate = calculatePersonalInflation(products);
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

export const getInflationColor = (rate: number): string => {
  if (rate < 2) return '#4CAF50';
  if (rate < 4) return '#FF9800';
  if (rate < 6) return '#FF6B6B';
  return '#D32F2F';
};
