import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { checkPremiumStatus } from './premiumService';

// Backend URL - using Replit dev domain for both dev and production
// until a proper production deployment is set up
const BACKEND_URL = 'https://4386f93a-c3e4-4d4c-be47-2736a177bf82-00-bvsbs3d7r3kc.riker.replit.dev';

const USER_ID_KEY = 'scanner_user_id';

async function getOrCreateUserId() {
  try {
    let userId = await AsyncStorage.getItem(USER_ID_KEY);
    if (!userId) {
      userId = `${Device.modelName || 'device'}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem(USER_ID_KEY, userId);
    }
    return userId;
  } catch (error) {
    console.error('Error getting user ID:', error);
    return `anonymous_${Date.now()}`;
  }
}

export async function getScanUsage() {
  try {
    const userId = await getOrCreateUserId();
    const isPremium = await checkPremiumStatus();
    const response = await fetch(`${BACKEND_URL}/api/scan/quota/${userId}?premium=${isPremium}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching scan usage:', error);
    return { used: 0, remaining: 2, limit: 2, allowed: true, isPremium: false };
  }
}

export async function canScan() {
  const usage = await getScanUsage();
  return {
    allowed: usage.allowed !== false && usage.remaining > 0,
    remaining: usage.remaining || 0,
    used: usage.used || 0,
    limit: usage.limit || 25,
  };
}

export async function uploadReceipt(imageUri) {
  const userId = await getOrCreateUserId();
  const isPremium = await checkPremiumStatus();
  
  const formData = new FormData();
  
  const filename = imageUri.split('/').pop();
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/jpeg';
  
  formData.append('file', {
    uri: imageUri,
    name: filename || 'receipt.jpg',
    type: type,
  });
  formData.append('userId', userId);
  formData.append('premium', isPremium.toString());

  try {
    const response = await fetch(`${BACKEND_URL}/api/scan/upload`, {
      method: 'POST',
      headers: {
        'X-User-Id': userId,
        'X-Premium': isPremium.toString(),
      },
      body: formData,
    });

    const data = await response.json();
    
    if (response.status === 429) {
      return {
        success: false,
        error: data.error || 'Monatliches Limit erreicht',
        limitReached: true,
      };
    }
    
    if (data.success && data.token) {
      return {
        success: true,
        token: data.token,
        message: data.message,
      };
    } else {
      return {
        success: false,
        error: data.error || 'Upload fehlgeschlagen',
      };
    }
  } catch (error) {
    console.error('Upload error:', error);
    return {
      success: false,
      error: error.message || 'Netzwerkfehler beim Upload',
    };
  }
}

export async function getResult(token, maxRetries = 15, delayMs = 2000) {
  const userId = await getOrCreateUserId();

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${BACKEND_URL}/api/scan/result/${token}?userId=${userId}`, {
        method: 'GET',
        headers: {
          'X-User-Id': userId,
        },
      });

      const data = await response.json();
      
      if (data.status === 'done') {
        return {
          success: true,
          result: data.result,
        };
      } else if (data.status === 'pending') {
        await new Promise(resolve => setTimeout(resolve, delayMs));
        continue;
      } else {
        return {
          success: false,
          error: data.error || 'Verarbeitung fehlgeschlagen',
        };
      }
    } catch (error) {
      console.error('Result fetch error:', error);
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

export async function scanReceipt(imageUri) {
  const uploadResult = await uploadReceipt(imageUri);
  
  if (!uploadResult.success) {
    return uploadResult;
  }
  
  return await getResult(uploadResult.token);
}

export async function loadTabscannerApiKey() {
  return true;
}

export async function setTabscannerApiKey(key) {
  return true;
}

export function getTabscannerApiKey() {
  return 'backend-managed';
}

export async function incrementScanUsage() {
  return true;
}
