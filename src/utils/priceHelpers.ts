import { Product } from '../types';

export interface PriceBounds {
  startPrice: number;
  currentPrice: number;
  startDate: string;
  currentDate: string;
}

export function getChronologicalPrices(product: Product): PriceBounds | null {
  if (!product) return null;
  
  if (product.history && product.history.length >= 1) {
    const sortedHistory = [...product.history].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    const oldest = sortedHistory[0];
    const newest = sortedHistory[sortedHistory.length - 1];
    
    return {
      startPrice: oldest.price,
      currentPrice: newest.price,
      startDate: oldest.date,
      currentDate: newest.date,
    };
  }
  
  if (product.startPrice && product.currentPrice) {
    return {
      startPrice: product.startPrice,
      currentPrice: product.currentPrice,
      startDate: product.createdAt,
      currentDate: product.updatedAt,
    };
  }
  
  return null;
}

export function calculateProductInflation(product: Product): number | null {
  const prices = getChronologicalPrices(product);
  if (!prices || prices.startPrice === 0) return null;
  
  return ((prices.currentPrice - prices.startPrice) / prices.startPrice) * 100;
}
