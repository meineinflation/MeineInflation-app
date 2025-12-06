import AsyncStorage from '@react-native-async-storage/async-storage';

const TABSCANNER_API_URL = 'https://api.tabscanner.com/api/2';
const API_KEY_STORAGE_KEY = 'tabscanner_api_key';
const SCAN_USAGE_KEY = 'tabscanner_scan_usage';

const MONTHLY_SCAN_LIMIT = 50;

let API_KEY = null;

export async function loadTabscannerApiKey() {
  try {
    const storedKey = await AsyncStorage.getItem(API_KEY_STORAGE_KEY);
    if (storedKey) {
      API_KEY = storedKey;
    }
    return API_KEY;
  } catch (error) {
    console.error('Error loading Tabscanner API key:', error);
    return null;
  }
}

export async function setTabscannerApiKey(key) {
  try {
    API_KEY = key;
    if (key) {
      await AsyncStorage.setItem(API_KEY_STORAGE_KEY, key);
    } else {
      await AsyncStorage.removeItem(API_KEY_STORAGE_KEY);
    }
    return true;
  } catch (error) {
    console.error('Error saving Tabscanner API key:', error);
    return false;
  }
}

export function getTabscannerApiKey() {
  return API_KEY;
}

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export async function getScanUsage() {
  try {
    const usageData = await AsyncStorage.getItem(SCAN_USAGE_KEY);
    if (!usageData) {
      return { month: getCurrentMonthKey(), count: 0 };
    }
    
    const parsed = JSON.parse(usageData);
    const currentMonth = getCurrentMonthKey();
    
    if (parsed.month !== currentMonth) {
      return { month: currentMonth, count: 0 };
    }
    
    return parsed;
  } catch (error) {
    console.error('Error loading scan usage:', error);
    return { month: getCurrentMonthKey(), count: 0 };
  }
}

export async function incrementScanUsage() {
  try {
    const usage = await getScanUsage();
    const newUsage = {
      month: getCurrentMonthKey(),
      count: usage.count + 1,
    };
    await AsyncStorage.setItem(SCAN_USAGE_KEY, JSON.stringify(newUsage));
    return newUsage;
  } catch (error) {
    console.error('Error saving scan usage:', error);
    return null;
  }
}

export async function canScan() {
  const usage = await getScanUsage();
  return {
    allowed: usage.count < MONTHLY_SCAN_LIMIT,
    remaining: Math.max(0, MONTHLY_SCAN_LIMIT - usage.count),
    used: usage.count,
    limit: MONTHLY_SCAN_LIMIT,
  };
}

export async function uploadReceipt(imageUri) {
  if (!API_KEY) {
    throw new Error('Tabscanner API key not set');
  }

  const formData = new FormData();
  
  const filename = imageUri.split('/').pop();
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/jpeg';
  
  formData.append('file', {
    uri: imageUri,
    name: filename || 'receipt.jpg',
    type: type,
  });

  try {
    const response = await fetch(`${TABSCANNER_API_URL}/process`, {
      method: 'POST',
      headers: {
        'apikey': API_KEY,
      },
      body: formData,
    });

    const data = await response.json();
    
    if (data.status === 'pending' && data.token) {
      return {
        success: true,
        token: data.token,
        message: data.message,
      };
    } else {
      return {
        success: false,
        error: data.message || 'Upload fehlgeschlagen',
      };
    }
  } catch (error) {
    console.error('Tabscanner upload error:', error);
    return {
      success: false,
      error: error.message || 'Netzwerkfehler beim Upload',
    };
  }
}

export async function getResult(token, maxRetries = 10, delayMs = 1500) {
  if (!API_KEY) {
    throw new Error('Tabscanner API key not set');
  }

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${TABSCANNER_API_URL}/result/${token}`, {
        method: 'GET',
        headers: {
          'apikey': API_KEY,
        },
      });

      const data = await response.json();
      
      if (data.status === 'done') {
        return {
          success: true,
          result: parseReceiptData(data.result),
          raw: data.result,
        };
      } else if (data.status === 'pending') {
        await new Promise(resolve => setTimeout(resolve, delayMs));
        continue;
      } else if (data.status === 'failed') {
        return {
          success: false,
          error: data.message || 'Verarbeitung fehlgeschlagen',
        };
      }
    } catch (error) {
      console.error('Tabscanner result error:', error);
      if (i === maxRetries - 1) {
        return {
          success: false,
          error: error.message || 'Netzwerkfehler beim Abrufen',
        };
      }
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  return {
    success: false,
    error: 'Zeitüberschreitung bei der Verarbeitung',
  };
}

function parseReceiptData(result) {
  const parsed = {
    establishment: result.establishment || null,
    date: parseGermanDate(result.date),
    total: parseGermanNumber(result.total),
    subtotal: parseGermanNumber(result.subTotal),
    tax: parseGermanNumber(result.tax),
    lineItems: [],
  };

  if (result.lineItems && Array.isArray(result.lineItems)) {
    parsed.lineItems = result.lineItems.map(item => ({
      description: cleanDescription(item.descClean || item.desc || ''),
      quantity: parseQuantity(item.qty),
      unitPrice: parseGermanNumber(item.price) || parseGermanNumber(item.lineTotal),
      lineTotal: parseGermanNumber(item.lineTotal),
      unit: detectUnit(item.descClean || item.desc || '', item.qty),
    })).filter(item => item.description && item.description.trim().length > 0);
  }

  return parsed;
}

function parseGermanDate(dateStr) {
  if (!dateStr) return null;
  
  const patterns = [
    /(\d{2})\.(\d{2})\.(\d{4})/,
    /(\d{2})\.(\d{2})\.(\d{2})/,
    /(\d{4})-(\d{2})-(\d{2})/,
  ];

  for (const pattern of patterns) {
    const match = dateStr.match(pattern);
    if (match) {
      if (pattern === patterns[0]) {
        return `${match[3]}-${match[2]}-${match[1]}`;
      } else if (pattern === patterns[1]) {
        const year = parseInt(match[3]) > 50 ? `19${match[3]}` : `20${match[3]}`;
        return `${year}-${match[2]}-${match[1]}`;
      } else {
        return `${match[1]}-${match[2]}-${match[3]}`;
      }
    }
  }
  
  return null;
}

function parseGermanNumber(str) {
  if (!str) return null;
  
  const cleaned = str.toString()
    .replace(/[€$]/g, '')
    .replace(/\s/g, '')
    .trim();
  
  if (cleaned.includes(',') && cleaned.includes('.')) {
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      return parseFloat(cleaned.replace(/\./g, '').replace(',', '.'));
    } else {
      return parseFloat(cleaned.replace(/,/g, ''));
    }
  } else if (cleaned.includes(',')) {
    return parseFloat(cleaned.replace(',', '.'));
  } else {
    return parseFloat(cleaned);
  }
}

function parseQuantity(qty) {
  if (!qty) return 1;
  const parsed = parseFloat(qty.toString().replace(',', '.'));
  return isNaN(parsed) ? 1 : parsed;
}

function cleanDescription(desc) {
  return desc
    .replace(/\s+/g, ' ')
    .replace(/^\d+\s*[xX*]\s*/, '')
    .trim();
}

function detectUnit(description, qty) {
  const desc = description.toLowerCase();
  
  if (desc.includes('kg') || desc.includes('kilo')) return 'kg';
  if (desc.includes(' g ') || desc.match(/\d+g\b/)) return 'g';
  if (desc.includes('liter') || desc.includes(' l ') || desc.match(/\d+l\b/)) return 'l';
  if (desc.includes('ml') || desc.match(/\d+ml\b/)) return 'ml';
  if (desc.includes('stk') || desc.includes('stück')) return 'Stk';
  if (desc.includes('packung') || desc.includes('pkg')) return 'Pkg';
  
  if (qty && qty !== 1) return 'Stk';
  
  return null;
}

export async function scanReceipt(imageUri) {
  const uploadResult = await uploadReceipt(imageUri);
  
  if (!uploadResult.success) {
    return uploadResult;
  }
  
  return await getResult(uploadResult.token);
}
