import Constants from 'expo-constants';
import { saveOfficialInflation, getCachedInflation } from './inflationCache';

const GENESIS_API_BASE = 'https://www-genesis.destatis.de/genesisWS/rest/2020';
const CPI_TABLE = '61111-0004';

const getCredentials = () => {
  const username = Constants.expoConfig?.extra?.GENESIS_USERNAME || process.env.GENESIS_USERNAME;
  const password = Constants.expoConfig?.extra?.GENESIS_PASSWORD || process.env.GENESIS_PASSWORD;
  
  if (!username || !password) {
    console.warn('GENESIS credentials not found in environment');
    return null;
  }
  
  return { username, password };
};

export const fetchGermanInflation = async (): Promise<number> => {
  const credentials = getCredentials();
  
  if (!credentials) {
    console.warn('GENESIS credentials not found, using cached data');
    const cached = await getCachedInflation('DE');
    return cached ? cached.value : 2.3;
  }

  try {
    const url = `${GENESIS_API_BASE}/data/tablefile`;
    const params = new URLSearchParams({
      username: credentials.username,
      password: credentials.password,
      name: CPI_TABLE,
      area: 'all',
      compress: 'false',
      transpose: 'false',
      startyear: new Date().getFullYear().toString(),
      endyear: new Date().getFullYear().toString(),
      timeslices: '',
      regionalvariable: '',
      regionalkey: '',
      classifyingvariable1: '',
      classifyingkey1: '',
      classifyingvariable2: '',
      classifyingkey2: '',
      classifyingvariable3: '',
      classifyingkey3: '',
      stand: '',
      language: 'de'
    });

    const response = await fetch(`${url}?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      console.warn(`GENESIS API error: ${response.status}, using cached data`);
      const cached = await getCachedInflation('DE');
      return cached ? cached.value : 2.3;
    }

    const data = await response.json();
    
    if (data && data.Status && data.Status.Code === 0 && data.Object) {
      const csvData = data.Object.Content;
      const lines = csvData.split('\n');
      
      for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].trim();
        if (line && !line.startsWith('#') && !line.startsWith('Zeit')) {
          const columns = line.split(';');
          if (columns.length >= 2) {
            const valueStr = columns[1].replace(',', '.');
            const value = parseFloat(valueStr);
            if (!isNaN(value)) {
              await saveOfficialInflation('DE', value);
              return value;
            }
          }
        }
      }
    }
    
    console.warn('Could not parse GENESIS data, using cached data');
    const cached = await getCachedInflation('DE');
    return cached ? cached.value : 2.3;
  } catch (error) {
    console.warn('Could not fetch German inflation from GENESIS API, using cached data');
    const cached = await getCachedInflation('DE');
    return cached ? cached.value : 2.3;
  }
};
