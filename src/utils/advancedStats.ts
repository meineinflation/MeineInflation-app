import { Product } from '../types';
import { CATEGORIES } from '../types';

export interface PriceDriver {
  productName: string;
  category: string;
  categoryColor: string;
  priceIncrease: number; // Percentage
  absoluteIncrease: number; // Euro
  weight: number;
  impact: number; // Impact on total inflation (percentage points)
}

export interface CategoryStats {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  inflation: number; // Percentage
  productCount: number;
  totalWeight: number;
  avgPriceIncrease: number;
}

export interface TimePoint {
  date: string;
  personalInflation: number;
  officialInflation?: number;
}

/**
 * Calculate top price drivers - products that contribute most to inflation
 */
export function getTopPriceDrivers(products: Product[], limit: number = 5): PriceDriver[] {
  const drivers: PriceDriver[] = products.map(product => {
    const priceIncrease = ((product.currentPrice - product.startPrice) / product.startPrice) * 100;
    const absoluteIncrease = product.currentPrice - product.startPrice;
    
    // Impact = how much this product contributes to total inflation
    // (weight/100) * price_increase
    const impact = (product.weight / 100) * priceIncrease;
    
    const categoryInfo = CATEGORIES.find(c => c.id === product.category);
    
    return {
      productName: product.name,
      category: categoryInfo?.name || product.category,
      categoryColor: categoryInfo?.color || '#666',
      priceIncrease,
      absoluteIncrease,
      weight: product.weight,
      impact,
    };
  });
  
  // Sort by impact (descending)
  return drivers
    .sort((a, b) => b.impact - a.impact)
    .slice(0, limit);
}

/**
 * Calculate inflation breakdown by category
 */
export function getCategoryBreakdown(products: Product[]): CategoryStats[] {
  const categoryMap = new Map<string, Product[]>();
  
  // Group products by category
  products.forEach(product => {
    if (!categoryMap.has(product.category)) {
      categoryMap.set(product.category, []);
    }
    categoryMap.get(product.category)!.push(product);
  });
  
  const stats: CategoryStats[] = [];
  
  categoryMap.forEach((categoryProducts, categoryId) => {
    const categoryInfo = CATEGORIES.find(c => c.id === categoryId);
    
    let totalWeightedInflation = 0;
    let totalWeight = 0;
    let totalPriceIncrease = 0;
    
    categoryProducts.forEach(product => {
      const priceIncrease = ((product.currentPrice - product.startPrice) / product.startPrice) * 100;
      totalWeightedInflation += product.weight * priceIncrease;
      totalWeight += product.weight;
      totalPriceIncrease += priceIncrease;
    });
    
    const avgPriceIncrease = totalPriceIncrease / categoryProducts.length;
    const categoryInflation = totalWeight > 0 ? totalWeightedInflation / totalWeight : 0;
    
    stats.push({
      categoryId,
      categoryName: categoryInfo?.name || categoryId,
      categoryColor: categoryInfo?.color || '#666',
      inflation: categoryInflation,
      productCount: categoryProducts.length,
      totalWeight,
      avgPriceIncrease,
    });
  });
  
  // Sort by inflation (descending)
  return stats.sort((a, b) => b.inflation - a.inflation);
}

/**
 * Get historical data for timeline chart
 * Uses price history from products
 */
export function getInflationTimeline(products: Product[]): TimePoint[] {
  // Collect all unique dates from product histories
  const dateMap = new Map<string, { totalWeightedInflation: number; totalWeight: number }>();
  
  products.forEach(product => {
    // Add start point
    const startDate = new Date(product.createdAt).toISOString().split('T')[0];
    if (!dateMap.has(startDate)) {
      dateMap.set(startDate, { totalWeightedInflation: 0, totalWeight: 0 });
    }
    const startData = dateMap.get(startDate)!;
    startData.totalWeightedInflation += 0; // No inflation at start
    startData.totalWeight += product.weight;
    
    // Add history points
    product.history.forEach(historyPoint => {
      const date = new Date(historyPoint.date).toISOString().split('T')[0];
      if (!dateMap.has(date)) {
        dateMap.set(date, { totalWeightedInflation: 0, totalWeight: 0 });
      }
      
      const priceIncrease = ((historyPoint.price - product.startPrice) / product.startPrice) * 100;
      const data = dateMap.get(date)!;
      data.totalWeightedInflation += product.weight * priceIncrease;
      data.totalWeight += product.weight;
    });
  });
  
  // Convert to TimePoint array
  const timeline: TimePoint[] = [];
  dateMap.forEach((data, date) => {
    const inflation = data.totalWeight > 0 ? data.totalWeightedInflation / data.totalWeight : 0;
    timeline.push({
      date,
      personalInflation: inflation,
    });
  });
  
  // Sort by date
  return timeline.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Calculate projected inflation for future periods
 */
export function getInflationProjection(
  currentMonthlyExpenses: number,
  currentInflationRate: number,
  years: number = 5
): { year: number; monthlyExpenses: number; yearlyIncrease: number }[] {
  const projections = [];
  let expenses = currentMonthlyExpenses;
  
  for (let year = 1; year <= years; year++) {
    const inflationMultiplier = 1 + (currentInflationRate / 100);
    expenses = expenses * inflationMultiplier;
    const yearlyIncrease = expenses - currentMonthlyExpenses;
    
    projections.push({
      year,
      monthlyExpenses: Math.round(expenses * 100) / 100,
      yearlyIncrease: Math.round(yearlyIncrease * 100) / 100,
    });
  }
  
  return projections;
}

/**
 * Compare user's category weights with country average
 */
export function compareWithAverage(
  products: Product[],
  country: 'AT' | 'DE'
): { category: string; userWeight: number; avgWeight: number; difference: number; color: string }[] {
  // Average weights for Austria/Germany (approximate based on statistical office data)
  const averageWeights = {
    AT: {
      wohnen: 38,      // inkl. Energie (vorher 30 Wohnen + 8 Energie)
      lebensmittel: 12,
      mobilitaet: 15,
      versicherungen: 8,
      freizeit: 12,
      gesundheit: 5,
      kinder: 0,
      sonstiges: 10,
    },
    DE: {
      wohnen: 41,      // inkl. Energie (vorher 32 Wohnen + 9 Energie)
      lebensmittel: 14,
      mobilitaet: 14,
      versicherungen: 7,
      freizeit: 11,
      gesundheit: 4,
      kinder: 0,
      sonstiges: 9,
    },
  };
  
  const avg = averageWeights[country];
  
  // Calculate user's category weights
  const categoryMap = new Map<string, number>();
  products.forEach(product => {
    const current = categoryMap.get(product.category) || 0;
    categoryMap.set(product.category, current + product.weight);
  });
  
  const comparison: { category: string; userWeight: number; avgWeight: number; difference: number; color: string }[] = [];
  Object.keys(avg).forEach(categoryId => {
    const categoryInfo = CATEGORIES.find(c => c.id === categoryId);
    const userWeight = categoryMap.get(categoryId) || 0;
    const avgWeight = avg[categoryId as keyof typeof avg];
    const difference = userWeight - avgWeight;
    
    comparison.push({
      category: categoryInfo?.name || categoryId,
      userWeight: Math.round(userWeight * 10) / 10,
      avgWeight,
      difference: Math.round(difference * 10) / 10,
      color: categoryInfo?.color || '#666',
    });
  });
  
  return comparison;
}
