import { Product, PriceHistory, QuantityUnit } from '../types';
import { calculatePricePerUnit } from './pricePerUnit';

export interface PriceBounds {
  startPrice: number;
  currentPrice: number;
  startDate: string;
  currentDate: string;
  startPricePerUnit?: number;
  currentPricePerUnit?: number;
  /** True if both start and current have valid pricePerUnit data */
  hasCompleteUnitPricing: boolean;
}

/**
 * Helper to get pricePerUnit from a history entry
 * - Uses stored pricePerUnit if available
 * - Otherwise calculates from price + quantityValue/quantityUnit
 * - Returns null if no quantity data available
 */
export function getHistoryPricePerUnit(entry: PriceHistory): number | null {
  if (entry.pricePerUnit) {
    return entry.pricePerUnit;
  }
  if (entry.quantityValue && entry.quantityUnit) {
    return calculatePricePerUnit(entry.price, entry.quantityValue, entry.quantityUnit);
  }
  return null;
}

export function getChronologicalPrices(product: Product): PriceBounds | null {
  if (!product) return null;
  
  if (product.history && product.history.length >= 1) {
    const sortedHistory = [...product.history].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    const oldest = sortedHistory[0];
    const newest = sortedHistory[sortedHistory.length - 1];
    
    const startPPU = getHistoryPricePerUnit(oldest);
    const currentPPU = getHistoryPricePerUnit(newest) || product.pricePerUnit;
    
    return {
      startPrice: oldest.price,
      currentPrice: newest.price,
      startDate: oldest.date,
      currentDate: newest.date,
      startPricePerUnit: startPPU || undefined,
      currentPricePerUnit: currentPPU || undefined,
      hasCompleteUnitPricing: !!(startPPU && currentPPU),
    };
  }
  
  if (product.startPrice && product.currentPrice) {
    return {
      startPrice: product.startPrice,
      currentPrice: product.currentPrice,
      startDate: product.createdAt,
      currentDate: product.updatedAt,
      startPricePerUnit: product.pricePerUnit,
      currentPricePerUnit: product.pricePerUnit,
      hasCompleteUnitPricing: !!product.pricePerUnit,
    };
  }
  
  return null;
}

/**
 * Calculate product inflation - uses pricePerUnit for Lebensmittel if complete data available
 */
export function calculateProductInflation(product: Product): number | null {
  const prices = getChronologicalPrices(product);
  if (!prices || prices.startPrice === 0) return null;
  
  // Debug logging
  console.log('[calculateProductInflation]', product.name, {
    category: product.category,
    hasCompleteUnitPricing: prices.hasCompleteUnitPricing,
    startPrice: prices.startPrice,
    currentPrice: prices.currentPrice,
    startPricePerUnit: prices.startPricePerUnit,
    currentPricePerUnit: prices.currentPricePerUnit,
  });
  
  // For Lebensmittel with complete unit pricing, use pricePerUnit
  if (product.category === 'lebensmittel' && 
      prices.hasCompleteUnitPricing && 
      prices.startPricePerUnit && prices.startPricePerUnit > 0) {
    const inflation = ((prices.currentPricePerUnit! - prices.startPricePerUnit) / prices.startPricePerUnit) * 100;
    console.log('[calculateProductInflation] Using UNIT PRICE for', product.name, '→', inflation.toFixed(1) + '%');
    return inflation;
  }
  
  const inflation = ((prices.currentPrice - prices.startPrice) / prices.startPrice) * 100;
  console.log('[calculateProductInflation] Using RAW PRICE for', product.name, '→', inflation.toFixed(1) + '%');
  return inflation;
}
