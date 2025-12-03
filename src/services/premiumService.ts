import { Platform } from 'react-native';
import Purchases, { 
  CustomerInfo, 
  PurchasesOffering,
  PurchasesPackage,
  LOG_LEVEL
} from 'react-native-purchases';
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getExtra = (): Record<string, any> => {
  if (Constants.expoConfig?.extra) {
    console.log('[PremiumService] Using Constants.expoConfig.extra');
    return Constants.expoConfig.extra;
  }
  if ((Constants as any).manifest?.extra) {
    console.log('[PremiumService] Using Constants.manifest.extra');
    return (Constants as any).manifest.extra;
  }
  if ((Updates.manifest as any)?.extra) {
    console.log('[PremiumService] Using Updates.manifest.extra');
    return (Updates.manifest as any).extra;
  }
  console.log('[PremiumService] No extra config found!');
  return {};
};

const extra = getExtra();
const REVENUECAT_IOS_KEY = extra.REVENUECAT_IOS_KEY || '';
const REVENUECAT_ANDROID_KEY = extra.REVENUECAT_ANDROID_KEY || '';

console.log('[PremiumService] iOS Key available:', !!REVENUECAT_IOS_KEY, REVENUECAT_IOS_KEY ? `(${REVENUECAT_IOS_KEY.substring(0, 8)}...)` : '');
console.log('[PremiumService] Android Key available:', !!REVENUECAT_ANDROID_KEY);

const PREMIUM_ENTITLEMENT_ID = 'MeineInflation Pro';
const FREE_PREMIUM_END_DATE = new Date('2026-01-01T00:00:00');
const APP_USER_ID_KEY = '@meineinflation_app_user_id';

let isInitialized = false;

const generateAppUserId = (): string => {
  return 'user_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

const getOrCreateAppUserId = async (): Promise<string> => {
  try {
    let userId = await AsyncStorage.getItem(APP_USER_ID_KEY);
    if (!userId) {
      userId = generateAppUserId();
      await AsyncStorage.setItem(APP_USER_ID_KEY, userId);
      console.log('[PremiumService] Created new App User ID:', userId);
    } else {
      console.log('[PremiumService] Using existing App User ID:', userId);
    }
    return userId;
  } catch (error) {
    console.error('[PremiumService] Error getting App User ID:', error);
    return generateAppUserId();
  }
};

export const initializePurchases = async (): Promise<void> => {
  if (isInitialized) return;
  
  try {
    if (Platform.OS === 'web') {
      console.log('[PremiumService] RevenueCat not supported on web');
      return;
    }

    const apiKey = Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;
    
    if (!apiKey) {
      console.log('[PremiumService] RevenueCat API key not configured for', Platform.OS);
      return;
    }

    // Get or create a persistent App User ID
    const appUserId = await getOrCreateAppUserId();

    Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    await Purchases.configure({ apiKey, appUserID: appUserId });
    isInitialized = true;
    console.log('[PremiumService] RevenueCat configured with App User ID:', appUserId);
    
    // Sync purchases from App Store to ensure entitlements are up-to-date
    console.log('[PremiumService] Syncing purchases...');
    await Purchases.syncPurchases();
    console.log('[PremiumService] Purchases synced successfully');
    
    // Check current entitlements after sync
    const customerInfo = await Purchases.getCustomerInfo();
    console.log('[PremiumService] After sync - Active entitlements:', Object.keys(customerInfo.entitlements.active));
    console.log('[PremiumService] Current App User ID from RC:', customerInfo.originalAppUserId);
  } catch (error) {
    console.error('[PremiumService] Error initializing RevenueCat:', error);
  }
};

export const isFreePremiumPeriod = (): boolean => {
  const now = new Date();
  return now < FREE_PREMIUM_END_DATE;
};

export const syncPremiumStatusToSettings = async (): Promise<boolean> => {
  try {
    console.log('[PremiumService] Syncing premium status to settings...');
    
    // During free premium period, always return true
    if (isFreePremiumPeriod()) {
      console.log('[PremiumService] Free premium period active');
      return true;
    }

    if (Platform.OS === 'web' || !isInitialized) {
      console.log('[PremiumService] Web or not initialized, returning false');
      return false;
    }

    const customerInfo = await Purchases.getCustomerInfo();
    const activeEntitlements = Object.keys(customerInfo.entitlements.active);
    console.log('[PremiumService] Active entitlements:', activeEntitlements);
    
    const isPremium = activeEntitlements.length > 0;
    console.log('[PremiumService] Premium status from RevenueCat:', isPremium);
    
    return isPremium;
  } catch (error) {
    console.error('[PremiumService] Error syncing premium status:', error);
    return isFreePremiumPeriod();
  }
};

export const checkPremiumStatus = async (): Promise<boolean> => {
  try {
    if (isFreePremiumPeriod()) {
      return true;
    }

    if (Platform.OS === 'web' || !isInitialized) {
      return false;
    }

    const customerInfo = await Purchases.getCustomerInfo();
    console.log('[PremiumService] checkPremiumStatus - Active entitlements:', Object.keys(customerInfo.entitlements.active));
    
    const hasSpecificEntitlement = typeof customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== 'undefined';
    const hasAnyEntitlement = Object.keys(customerInfo.entitlements.active).length > 0;
    
    return hasSpecificEntitlement || hasAnyEntitlement;
  } catch (error) {
    console.error('Error checking premium status:', error);
    return isFreePremiumPeriod();
  }
};

// Check ONLY RevenueCat subscription status (ignores free premium period)
// Used in PremiumScreen to always show subscription options during free period
export const checkRevenueCatPremiumOnly = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'web' || !isInitialized) {
      return false;
    }

    const customerInfo = await Purchases.getCustomerInfo();
    console.log('[PremiumService] checkRevenueCatPremiumOnly - Active entitlements:', Object.keys(customerInfo.entitlements.active));
    
    const hasSpecificEntitlement = typeof customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== 'undefined';
    const hasAnyEntitlement = Object.keys(customerInfo.entitlements.active).length > 0;
    
    return hasSpecificEntitlement || hasAnyEntitlement;
  } catch (error) {
    console.error('Error checking RevenueCat premium status:', error);
    return false;
  }
};

export const getOfferings = async (): Promise<PurchasesOffering | null> => {
  try {
    if (Platform.OS === 'web' || !isInitialized) {
      return null;
    }

    const offerings = await Purchases.getOfferings();
    return offerings.current;
  } catch (error) {
    console.error('Error fetching offerings:', error);
    return null;
  }
};

export const purchasePackage = async (pkg: PurchasesPackage): Promise<boolean> => {
  try {
    console.log('[PremiumService] Starting purchase for package:', pkg.identifier);
    console.log('[PremiumService] Package product ID:', pkg.product.identifier);
    
    if (Platform.OS === 'web' || !isInitialized) {
      console.log('[PremiumService] Purchase failed: web or not initialized');
      return false;
    }

    const { customerInfo } = await Purchases.purchasePackage(pkg);
    console.log('[PremiumService] Purchase completed');
    console.log('[PremiumService] Active entitlements:', Object.keys(customerInfo.entitlements.active));
    console.log('[PremiumService] Active subscriptions:', customerInfo.activeSubscriptions);
    
    const hasSpecificEntitlement = typeof customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== 'undefined';
    const hasAnyEntitlement = Object.keys(customerInfo.entitlements.active).length > 0;
    const hasActiveSubscription = customerInfo.activeSubscriptions.length > 0;
    
    console.log('[PremiumService] Has specific entitlement:', hasSpecificEntitlement);
    console.log('[PremiumService] Has any entitlement:', hasAnyEntitlement);
    console.log('[PremiumService] Has active subscription:', hasActiveSubscription);
    
    return hasSpecificEntitlement || hasAnyEntitlement || hasActiveSubscription;
  } catch (error: any) {
    console.log('[PremiumService] Purchase error code:', error.code);
    console.log('[PremiumService] Purchase error message:', error.message);
    console.log('[PremiumService] Purchase error userCancelled:', error.userCancelled);
    console.log('[PremiumService] Full error:', JSON.stringify(error, null, 2));
    
    if (error.userCancelled) {
      console.log('[PremiumService] User cancelled purchase');
      return false;
    }
    
    // Handle "already purchased" case - sync and check entitlements
    if (error.code === 'PRODUCT_ALREADY_PURCHASED' || 
        error.code === '6' ||
        error.code === 'RECEIPT_ALREADY_IN_USE' ||
        (error.message && (error.message.includes('already') || error.message.includes('Already')))) {
      console.log('[PremiumService] Product already purchased, syncing and checking...');
      try {
        await Purchases.syncPurchases();
        const customerInfo = await Purchases.getCustomerInfo();
        console.log('[PremiumService] After sync - Active subscriptions:', customerInfo.activeSubscriptions);
        console.log('[PremiumService] After sync - Purchased products:', customerInfo.allPurchasedProductIdentifiers);
        
        const hasAnyEntitlement = Object.keys(customerInfo.entitlements.active).length > 0;
        const hasActiveSubscription = customerInfo.activeSubscriptions.length > 0;
        const hasPurchasedProducts = customerInfo.allPurchasedProductIdentifiers.length > 0;
        
        if (hasAnyEntitlement || hasActiveSubscription || hasPurchasedProducts) {
          console.log('[PremiumService] Found existing purchase, returning true');
          return true;
        }
      } catch (e) {
        console.error('[PremiumService] Error checking after already-purchased:', e);
      }
    }
    
    console.error('[PremiumService] Error purchasing package:', error);
    throw error;
  }
};

export const restorePurchases = async (): Promise<boolean> => {
  try {
    console.log('[PremiumService] Starting restore purchases...');
    
    if (Platform.OS === 'web' || !isInitialized) {
      console.log('[PremiumService] Restore failed: web or not initialized');
      return false;
    }

    // First sync purchases from App Store
    console.log('[PremiumService] Syncing purchases before restore...');
    await Purchases.syncPurchases();
    
    const customerInfo = await Purchases.restorePurchases();
    console.log('[PremiumService] Restore completed');
    console.log('[PremiumService] Original App User ID:', customerInfo.originalAppUserId);
    console.log('[PremiumService] All entitlements:', JSON.stringify(customerInfo.entitlements.all, null, 2));
    console.log('[PremiumService] Active entitlements:', Object.keys(customerInfo.entitlements.active));
    console.log('[PremiumService] Active subscriptions:', customerInfo.activeSubscriptions);
    console.log('[PremiumService] All purchased product IDs:', customerInfo.allPurchasedProductIdentifiers);
    console.log('[PremiumService] Looking for entitlement:', PREMIUM_ENTITLEMENT_ID);
    
    const hasSpecificEntitlement = typeof customerInfo.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== 'undefined';
    const hasAnyEntitlement = Object.keys(customerInfo.entitlements.active).length > 0;
    const hasActiveSubscription = customerInfo.activeSubscriptions.length > 0;
    const hasPurchasedProducts = customerInfo.allPurchasedProductIdentifiers.length > 0;
    
    console.log('[PremiumService] Has specific entitlement:', hasSpecificEntitlement);
    console.log('[PremiumService] Has any entitlement:', hasAnyEntitlement);
    console.log('[PremiumService] Has active subscription:', hasActiveSubscription);
    console.log('[PremiumService] Has purchased products:', hasPurchasedProducts);
    
    // Return true if any indication of premium
    return hasSpecificEntitlement || hasAnyEntitlement || hasActiveSubscription || hasPurchasedProducts;
  } catch (error) {
    console.error('[PremiumService] Error restoring purchases:', error);
    throw error;
  }
};

export const getCustomerInfo = async (): Promise<CustomerInfo | null> => {
  try {
    if (Platform.OS === 'web' || !isInitialized) {
      return null;
    }

    return await Purchases.getCustomerInfo();
  } catch (error) {
    console.error('Error getting customer info:', error);
    return null;
  }
};

export const formatPrice = (price: number, currencyCode: string = 'EUR'): string => {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: currencyCode,
  }).format(price);
};

export const getDaysUntilFreePremiumEnds = (): number => {
  const now = new Date();
  const diff = FREE_PREMIUM_END_DATE.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};
