import { Category, EnergySubCategory, CATEGORY_DEFAULT_WEIGHTS, PRODUCT_WEIGHT_SUGGESTIONS, ENERGY_SUBCATEGORIES } from '../types';

export function suggestWeight(productName: string, category: Category, subCategory?: EnergySubCategory): number {
  // Wenn Energie-Kategorie mit Sub-Kategorie, verwende den spezifischen Default-Wert
  if (category === 'energie' && subCategory) {
    const energyType = ENERGY_SUBCATEGORIES.find(e => e.id === subCategory);
    if (energyType) {
      return energyType.defaultWeight;
    }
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
