import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_KEY_PREFIX = 'official_inflation_';

interface CachedInflationData {
  value: number;
  date: string;
}

export const saveOfficialInflation = async (country: string, value: number): Promise<void> => {
  try {
    const data: CachedInflationData = {
      value,
      date: new Date().toISOString(),
    };
    await AsyncStorage.setItem(`${CACHE_KEY_PREFIX}${country}`, JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to cache official inflation data:', error);
  }
};

export const getCachedInflation = async (country: string): Promise<CachedInflationData | null> => {
  try {
    const cached = await AsyncStorage.getItem(`${CACHE_KEY_PREFIX}${country}`);
    if (cached) {
      return JSON.parse(cached);
    }
    return null;
  } catch (error) {
    console.warn('Failed to read cached inflation data:', error);
    return null;
  }
};
