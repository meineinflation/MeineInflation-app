import { Category, ExpenseType, CATEGORY_DEFAULT_WEIGHTS, PRODUCT_WEIGHT_SUGGESTIONS, EXPENSE_TYPE_WEIGHTS } from '../types';

export function suggestWeight(productName: string, category: Category, expenseType?: ExpenseType): number {
  if (expenseType && EXPENSE_TYPE_WEIGHTS[expenseType]) {
    return EXPENSE_TYPE_WEIGHTS[expenseType];
  }
  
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
