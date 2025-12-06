import { Product } from '../types';
import { CATEGORIES } from '../types';
import { getChronologicalPrices } from './priceHelpers';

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
    const prices = getChronologicalPrices(product);
    const startPrice = prices?.startPrice || product.startPrice;
    const currentPrice = prices?.currentPrice || product.currentPrice;
    const priceIncrease = startPrice > 0 ? ((currentPrice - startPrice) / startPrice) * 100 : 0;
    const absoluteIncrease = currentPrice - startPrice;
    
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
      const prices = getChronologicalPrices(product);
      const startPrice = prices?.startPrice || product.startPrice;
      const currentPrice = prices?.currentPrice || product.currentPrice;
      const priceIncrease = startPrice > 0 ? ((currentPrice - startPrice) / startPrice) * 100 : 0;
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
 * Calculate annualized inflation rate (CAGR) from cumulative rate and tracking duration
 * @param cumulativeRate - Total price change as percentage (e.g., 15 for +15%)
 * @param trackingMonths - Number of months the data spans
 * @returns Annualized rate as percentage
 */
export function calculateAnnualizedRate(cumulativeRate: number, trackingMonths: number): number {
  if (trackingMonths <= 0 || !isFinite(cumulativeRate)) return 0;
  
  // Convert percentage to multiplier (e.g., 15% -> 1.15)
  const multiplier = 1 + (cumulativeRate / 100);
  
  // Calculate years (fractional)
  const years = trackingMonths / 12;
  
  // CAGR formula: (endValue/startValue)^(1/years) - 1
  // Since multiplier = endValue/startValue, we use: multiplier^(1/years) - 1
  const annualizedMultiplier = Math.pow(multiplier, 1 / years);
  const annualizedRate = (annualizedMultiplier - 1) * 100;
  
  return isFinite(annualizedRate) ? annualizedRate : 0;
}

/**
 * Calculate projected inflation for future periods
 * @param currentMonthlyExpenses - Total monthly expenses
 * @param currentInflationRate - Current cumulative rate (will be annualized if trackingMonths provided)
 * @param years - Number of years to project
 * @param trackingMonths - Optional: Number of months of tracking data (for annualization)
 */
export function getInflationProjection(
  currentMonthlyExpenses: number,
  currentInflationRate: number,
  years: number = 5,
  trackingMonths?: number
): { year: number; monthlyExpenses: number; yearlyIncrease: number; annualRate: number }[] {
  const projections = [];
  let expenses = currentMonthlyExpenses;
  
  // Annualize the rate if tracking duration is provided
  const annualRate = trackingMonths && trackingMonths > 0 
    ? calculateAnnualizedRate(currentInflationRate, trackingMonths)
    : currentInflationRate;
  
  for (let year = 1; year <= years; year++) {
    const inflationMultiplier = 1 + (annualRate / 100);
    expenses = expenses * inflationMultiplier;
    const yearlyIncrease = expenses - currentMonthlyExpenses;
    
    projections.push({
      year,
      monthlyExpenses: Math.round(expenses * 100) / 100,
      yearlyIncrease: Math.round(yearlyIncrease * 100) / 100,
      annualRate: Math.round(annualRate * 10) / 10,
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

/**
 * Result interface for YTD inflation cost calculation
 */
export interface InflationCostYTD {
  totalCost: number;           // Total extra cost due to inflation this year
  perMonth: number;            // Average per month
  perDay: number;              // Average per day
  monthsTracked: number;       // Number of months with data
  dataQuality: 'insufficient' | 'limited' | 'good';  // Data quality indicator
  baseDate: string;            // First date in current year used as basis
  currentYear: number;         // The year being calculated
}

/**
 * Calculate how much inflation has cost the user in the current year (YTD)
 * 
 * Logic:
 * 1. Find the earliest date in the current year with price data (= basis)
 * 2. For each month: calculate weighted price index relative to basis
 * 3. Extra cost per month = monthly expenses × (index - 100) / 100
 * 4. Sum all months
 */
export function calculateInflationCostYTD(products: Product[]): InflationCostYTD | null {
  const currentYear = new Date().getFullYear();
  const today = new Date();
  const currentMonth = today.getMonth(); // 0-11
  const currentDayOfMonth = today.getDate();
  const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  
  // Find the earliest date in the current year for each product
  // This will be our "basis" - the price level at the start of tracking this year
  const productBasePrices: Map<string, { price: number; date: string }> = new Map();
  
  products.forEach(product => {
    let earliestDateThisYear: string | null = null;
    let priceAtEarliestDate: number = product.startPrice;
    
    // Check createdAt
    const createdDate = new Date(product.createdAt);
    if (createdDate.getFullYear() === currentYear) {
      earliestDateThisYear = product.createdAt;
      priceAtEarliestDate = product.startPrice;
    }
    
    // Check history for earlier dates this year
    product.history.forEach(h => {
      const histDate = new Date(h.date);
      if (histDate.getFullYear() === currentYear) {
        if (!earliestDateThisYear || histDate < new Date(earliestDateThisYear)) {
          earliestDateThisYear = h.date;
          priceAtEarliestDate = h.price;
        }
      }
    });
    
    // If product was created before this year, use Jan 1 as conceptual start
    // and use the last known price from before this year (or startPrice)
    if (!earliestDateThisYear && new Date(product.createdAt).getFullYear() < currentYear) {
      // Find the most recent price before this year
      let lastPriceBeforeYear = product.startPrice;
      let lastDateBeforeYear = product.createdAt;
      
      product.history.forEach(h => {
        const histDate = new Date(h.date);
        if (histDate.getFullYear() < currentYear && histDate > new Date(lastDateBeforeYear)) {
          lastPriceBeforeYear = h.price;
          lastDateBeforeYear = h.date;
        }
      });
      
      earliestDateThisYear = `${currentYear}-01-01`;
      priceAtEarliestDate = lastPriceBeforeYear;
    }
    
    if (earliestDateThisYear) {
      productBasePrices.set(product.id, { 
        price: priceAtEarliestDate, 
        date: earliestDateThisYear 
      });
    }
  });
  
  // If no products have data for this year, return null
  if (productBasePrices.size === 0) {
    return null;
  }
  
  // Find the overall earliest base date
  let overallBaseDate = `${currentYear}-12-31`;
  productBasePrices.forEach(({ date }) => {
    if (date < overallBaseDate) {
      overallBaseDate = date;
    }
  });
  
  // Calculate days since base date
  const baseDateObj = new Date(overallBaseDate);
  const daysSinceBase = Math.floor((today.getTime() - baseDateObj.getTime()) / (1000 * 60 * 60 * 24));
  
  // Determine data quality
  let dataQuality: 'insufficient' | 'limited' | 'good' = 'good';
  if (daysSinceBase < 30) {
    dataQuality = 'insufficient';
  } else if (products.length < 5 || daysSinceBase < 90) {
    dataQuality = 'limited';
  }
  
  // Calculate total monthly expenses (using current prices, already monthly-normalized)
  const totalMonthlyExpenses = products.reduce((sum, p) => sum + p.currentPrice, 0);
  
  // Calculate weighted price index for each product relative to base
  // and then compute extra cost
  let totalExtraCost = 0;
  
  // For each month from base to now, calculate the extra cost
  const baseMonth = baseDateObj.getMonth();
  const baseYear = baseDateObj.getFullYear();
  
  // We need to iterate through each completed month plus the current partial month
  for (let month = baseMonth; month <= currentMonth; month++) {
    // Get the price index for this month relative to base
    // For each product: find the price at this month vs base price
    let totalWeightedInflation = 0;
    let totalWeight = 0;
    
    products.forEach(product => {
      const baseInfo = productBasePrices.get(product.id);
      if (!baseInfo) return;
      
      const basePrice = baseInfo.price;
      const weight = product.weight;
      
      // Find the price for this specific month
      // Use the most recent price at or before the end of this month
      let priceForMonth = basePrice;
      const monthEnd = new Date(currentYear, month + 1, 0); // Last day of month
      
      // Check history for the most recent price <= monthEnd
      product.history.forEach(h => {
        const histDate = new Date(h.date);
        if (histDate <= monthEnd && histDate >= baseDateObj) {
          if (!priceForMonth || histDate > new Date(product.createdAt)) {
            priceForMonth = h.price;
          }
        }
      });
      
      // If this is the current month or after last history entry, use currentPrice
      if (month === currentMonth) {
        priceForMonth = product.currentPrice;
      }
      
      // Calculate inflation for this product this month
      const inflationPercent = ((priceForMonth - basePrice) / basePrice) * 100;
      totalWeightedInflation += weight * inflationPercent;
      totalWeight += weight;
    });
    
    // Weighted price index for this month
    const monthlyInflationPercent = totalWeight > 0 ? totalWeightedInflation / totalWeight : 0;
    
    // Extra cost this month = monthly expenses × (inflation%) / 100
    let extraCostThisMonth = totalMonthlyExpenses * (monthlyInflationPercent / 100);
    
    // For the current (partial) month, pro-rate based on days elapsed
    if (month === currentMonth) {
      extraCostThisMonth = extraCostThisMonth * (currentDayOfMonth / daysInCurrentMonth);
    }
    
    // For the base month, pro-rate if base date wasn't the 1st
    if (month === baseMonth && baseDateObj.getDate() > 1) {
      const daysInBaseMonth = new Date(currentYear, baseMonth + 1, 0).getDate();
      const daysRemainingInBaseMonth = daysInBaseMonth - baseDateObj.getDate() + 1;
      extraCostThisMonth = extraCostThisMonth * (daysRemainingInBaseMonth / daysInBaseMonth);
    }
    
    totalExtraCost += extraCostThisMonth;
  }
  
  // Calculate per-month and per-day averages
  const monthsTracked = currentMonth - baseMonth + 1;
  const perMonth = monthsTracked > 0 ? totalExtraCost / monthsTracked : 0;
  const perDay = daysSinceBase > 0 ? totalExtraCost / daysSinceBase : 0;
  
  return {
    totalCost: Math.round(totalExtraCost * 100) / 100,
    perMonth: Math.round(perMonth * 100) / 100,
    perDay: Math.round(perDay * 100) / 100,
    monthsTracked,
    dataQuality,
    baseDate: overallBaseDate,
    currentYear,
  };
}
