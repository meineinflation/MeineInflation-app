import { Category, CATEGORY_DEFAULT_WEIGHTS, PRODUCT_WEIGHT_SUGGESTIONS } from '../types';

export function suggestWeight(productName: string, category: Category): number {
  if (!productName || productName.trim() === '') {
    return CATEGORY_DEFAULT_WEIGHTS[category];
  }

  const normalizedName = productName.toLowerCase().trim();
  
  for (const [keyword, weight] of Object.entries(PRODUCT_WEIGHT_SUGGESTIONS)) {
    if (normalizedName.includes(keyword)) {
      return weight;
    }
  }
  
  return CATEGORY_DEFAULT_WEIGHTS[category];
}
