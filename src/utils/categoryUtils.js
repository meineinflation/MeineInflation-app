import { CATEGORIES } from '../types';

/**
 * Sortiert die Kategorien basierend auf der benutzerdefinierten Reihenfolge aus den Settings.
 * Falls keine categoryOrder definiert ist, wird die Standard-Reihenfolge verwendet.
 * 
 * @param {string[] | undefined} categoryOrder - Array von Kategorie-IDs in gewünschter Reihenfolge
 * @returns {CategoryInfo[]} - Sortiertes Array von Kategorien
 */
export function getSortedCategories(categoryOrder) {
  if (!categoryOrder || categoryOrder.length === 0) {
    return CATEGORIES;
  }

  const sorted = [];
  const categoryMap = new Map(CATEGORIES.map(cat => [cat.id, cat]));

  categoryOrder.forEach(id => {
    const category = categoryMap.get(id);
    if (category) {
      sorted.push(category);
    }
  });

  CATEGORIES.forEach(cat => {
    if (!categoryOrder.includes(cat.id)) {
      sorted.push(cat);
    }
  });

  return sorted;
}

/**
 * Filtert und sortiert Kategorien basierend auf Auswahl und Reihenfolge.
 * 
 * @param {string[] | undefined} selectedCategories - Array von ausgewählten Kategorie-IDs
 * @param {string[] | undefined} categoryOrder - Array von Kategorie-IDs in gewünschter Reihenfolge
 * @returns {CategoryInfo[]} - Gefilterte und sortierte Kategorien
 */
export function getFilteredAndSortedCategories(selectedCategories, categoryOrder) {
  const sortedCategories = getSortedCategories(categoryOrder);
  
  if (!selectedCategories || selectedCategories.length === 0) {
    return sortedCategories;
  }

  return sortedCategories.filter(cat => selectedCategories.includes(cat.id));
}
