import { Product, Category, CATEGORIES } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CalibrationItem {
  id: string;
  name: string;
  category: Category;
  priority: 'high' | 'medium' | 'low';
  keywords: string[];
  excludeQuestion?: string;
}

export interface CalibrationProgress {
  percentage: number;
  level: 'start' | 'learning' | 'good' | 'complete';
  levelText: string;
  description: string;
  nextHint: CalibrationHint | null;
  itemsCovered: number;
  totalItems: number;
}

export interface CalibrationHint {
  item: CalibrationItem;
  message: string;
}

const CALIBRATION_ITEMS: CalibrationItem[] = [
  { id: 'miete', name: 'Miete/Kredit', category: 'wohnen', priority: 'high', keywords: ['miete', 'kredit', 'hypothek', 'wohnung'] },
  { id: 'strom', name: 'Strom', category: 'wohnen', priority: 'high', keywords: ['strom', 'elektrizität', 'energie'] },
  { id: 'gas', name: 'Gas/Heizung', category: 'wohnen', priority: 'medium', keywords: ['gas', 'heizung', 'fernwärme', 'pellets', 'öl'] },
  { id: 'wasser', name: 'Wasser', category: 'wohnen', priority: 'low', keywords: ['wasser', 'kanal', 'abwasser'] },
  
  { id: 'milch', name: 'Milch', category: 'lebensmittel', priority: 'high', keywords: ['milch', 'vollmilch', 'frischmilch'] },
  { id: 'butter', name: 'Butter', category: 'lebensmittel', priority: 'high', keywords: ['butter', 'margarine'] },
  { id: 'brot', name: 'Brot', category: 'lebensmittel', priority: 'high', keywords: ['brot', 'semmel', 'gebäck', 'weckerl'] },
  { id: 'eier', name: 'Eier', category: 'lebensmittel', priority: 'high', keywords: ['eier', 'freiland', 'bio-eier'] },
  { id: 'kaese', name: 'Käse', category: 'lebensmittel', priority: 'medium', keywords: ['käse', 'gouda', 'emmentaler', 'mozzarella'] },
  { id: 'fleisch', name: 'Fleisch', category: 'lebensmittel', priority: 'medium', keywords: ['fleisch', 'huhn', 'rind', 'schwein', 'faschiert'] },
  { id: 'gemuese', name: 'Gemüse', category: 'lebensmittel', priority: 'medium', keywords: ['gemüse', 'karotte', 'zwiebel', 'kartoffel', 'tomate', 'gurke', 'salat'] },
  { id: 'obst', name: 'Obst', category: 'lebensmittel', priority: 'medium', keywords: ['obst', 'apfel', 'banane', 'orange', 'birne', 'traube'] },
  { id: 'nudeln', name: 'Nudeln/Reis', category: 'lebensmittel', priority: 'low', keywords: ['nudeln', 'pasta', 'spaghetti', 'reis'] },
  { id: 'oel', name: 'Speiseöl', category: 'lebensmittel', priority: 'low', keywords: ['öl', 'olivenöl', 'sonnenblumenöl', 'rapsöl'] },
  { id: 'kaffee', name: 'Kaffee', category: 'lebensmittel', priority: 'low', keywords: ['kaffee', 'espresso', 'kaffeebohnen'] },
  
  { id: 'treibstoff', name: 'Treibstoff', category: 'mobilitaet', priority: 'high', keywords: ['benzin', 'diesel', 'treibstoff', 'sprit', 'tanken'], excludeQuestion: 'Kein Auto' },
  { id: 'oeffi', name: 'Öffentl. Verkehr', category: 'mobilitaet', priority: 'medium', keywords: ['öffi', 'ticket', 'jahreskarte', 'monatskarte', 'bahn', 'bus', 'wiener linien', 'öbb'] },
  { id: 'kfz_versicherung', name: 'KFZ-Versicherung', category: 'mobilitaet', priority: 'low', keywords: ['kfz', 'autoversicherung', 'haftpflicht'], excludeQuestion: 'Kein Auto' },
  
  { id: 'hausrat', name: 'Hausratversicherung', category: 'versicherungen', priority: 'medium', keywords: ['hausrat', 'wohnungsversicherung'] },
  { id: 'haftpflicht', name: 'Haftpflicht', category: 'versicherungen', priority: 'low', keywords: ['haftpflicht', 'privathaftpflicht'] },
  { id: 'kranken', name: 'Krankenversicherung', category: 'versicherungen', priority: 'low', keywords: ['kranken', 'zusatzversicherung', 'private kranken'] },
  
  { id: 'streaming', name: 'Streaming', category: 'freizeit', priority: 'low', keywords: ['netflix', 'spotify', 'disney', 'amazon prime', 'streaming', 'youtube'] },
  { id: 'fitness', name: 'Fitness', category: 'freizeit', priority: 'low', keywords: ['fitness', 'gym', 'fitnessstudio', 'sport'] },
  { id: 'restaurant', name: 'Restaurant', category: 'freizeit', priority: 'low', keywords: ['restaurant', 'essen gehen', 'pizzeria', 'lokal'] },
  
  { id: 'arzt', name: 'Arztbesuch', category: 'gesundheit', priority: 'low', keywords: ['arzt', 'ordination', 'praxis', 'behandlung'] },
  { id: 'medikamente', name: 'Medikamente', category: 'gesundheit', priority: 'low', keywords: ['medikament', 'apotheke', 'tabletten'] },
  
  { id: 'kindergarten', name: 'Kindergarten/Schule', category: 'kinder', priority: 'medium', keywords: ['kindergarten', 'kita', 'schule', 'hort', 'betreuung'], excludeQuestion: 'Keine Kinder' },
  { id: 'kinderkleidung', name: 'Kinderkleidung', category: 'kinder', priority: 'low', keywords: ['kinderkleidung', 'kinderschuhe'], excludeQuestion: 'Keine Kinder' },
  
  { id: 'friseur', name: 'Friseur', category: 'sonstiges', priority: 'low', keywords: ['friseur', 'haarschnitt', 'frisör'] },
  { id: 'handy', name: 'Handyvertrag', category: 'sonstiges', priority: 'low', keywords: ['handy', 'mobilfunk', 'telefon', 'a1', 'drei', 'magenta'] },
  { id: 'internet', name: 'Internet', category: 'sonstiges', priority: 'medium', keywords: ['internet', 'wifi', 'breitband', 'glasfaser'] },
];

const EXCLUDED_ITEMS_KEY = 'calibration_excluded_items';
const LAST_HINT_TIME_KEY = 'calibration_last_hint_time';
const HINTS_SHOWN_KEY = 'calibration_hints_shown_v2'; // v2: stores timestamps instead of just ids

const HINT_REMINDER_HOURS = 48; // Show hint again after 2 days
const HINT_COOLDOWN_HOURS = 4; // Wait 4 hours between hints

interface HintRecord {
  itemId: string;
  shownAt: number;
}

export const getExcludedItems = async (): Promise<string[]> => {
  try {
    const value = await AsyncStorage.getItem(EXCLUDED_ITEMS_KEY);
    return value ? JSON.parse(value) : [];
  } catch {
    return [];
  }
};

export const excludeCalibrationItem = async (itemId: string): Promise<void> => {
  const excluded = await getExcludedItems();
  if (!excluded.includes(itemId)) {
    excluded.push(itemId);
    await AsyncStorage.setItem(EXCLUDED_ITEMS_KEY, JSON.stringify(excluded));
  }
};

const getHintsShown = async (): Promise<HintRecord[]> => {
  try {
    const value = await AsyncStorage.getItem(HINTS_SHOWN_KEY);
    return value ? JSON.parse(value) : [];
  } catch {
    return [];
  }
};

const markHintShown = async (itemId: string): Promise<void> => {
  const shown = await getHintsShown();
  const existingIndex = shown.findIndex(h => h.itemId === itemId);
  
  if (existingIndex >= 0) {
    shown[existingIndex].shownAt = Date.now();
  } else {
    shown.push({ itemId, shownAt: Date.now() });
  }
  
  await AsyncStorage.setItem(HINTS_SHOWN_KEY, JSON.stringify(shown));
};

const getLastHintTime = async (): Promise<number> => {
  try {
    const value = await AsyncStorage.getItem(LAST_HINT_TIME_KEY);
    return value ? parseInt(value, 10) : 0;
  } catch {
    return 0;
  }
};

const setLastHintTime = async (): Promise<void> => {
  await AsyncStorage.setItem(LAST_HINT_TIME_KEY, Date.now().toString());
};

const productMatchesItem = (product: Product, item: CalibrationItem): boolean => {
  const productName = product.name.toLowerCase();
  return item.keywords.some(keyword => productName.includes(keyword.toLowerCase()));
};

const findCoveredItems = (products: Product[]): Set<string> => {
  const covered = new Set<string>();
  
  for (const item of CALIBRATION_ITEMS) {
    const hasProduct = products.some(p => 
      p.category === item.category && productMatchesItem(p, item)
    );
    if (hasProduct) {
      covered.add(item.id);
    }
  }
  
  return covered;
};

export const getCalibrationProgress = async (products: Product[]): Promise<CalibrationProgress> => {
  const excluded = await getExcludedItems();
  const relevantItems = CALIBRATION_ITEMS.filter(item => !excluded.includes(item.id));
  const covered = findCoveredItems(products);
  
  const coveredCount = Array.from(covered).filter(id => 
    relevantItems.some(item => item.id === id)
  ).length;
  
  const highPriorityItems = relevantItems.filter(i => i.priority === 'high');
  const highPriorityCovered = highPriorityItems.filter(i => covered.has(i.id)).length;
  
  const FREE_TIER_LIMIT = 50;
  const productCount = Math.min(products.length, FREE_TIER_LIMIT);
  const categoryCount = new Set(products.map(p => p.category)).size;
  
  let percentage = 0;
  percentage += Math.min(30, (productCount / 20) * 30);
  percentage += Math.min(20, (categoryCount / 5) * 20);
  percentage += Math.min(30, (highPriorityCovered / Math.max(1, highPriorityItems.length)) * 30);
  percentage += Math.min(20, (coveredCount / Math.max(1, relevantItems.length)) * 20);
  
  percentage = Math.min(100, Math.round(percentage));
  
  let level: 'start' | 'learning' | 'good' | 'complete';
  let levelText: string;
  let description: string;
  
  if (percentage < 25) {
    level = 'start';
    levelText = 'Gerade gestartet';
    description = 'Super, der Anfang ist gemacht! Trage weitere Artikel ein, um deinen Warenkorb aufzubauen.';
  } else if (percentage < 50) {
    level = 'learning';
    levelText = 'Lernphase';
    description = 'Wir lernen deine Gewohnheiten kennen. Je mehr Artikel, desto genauer wird deine Inflationsberechnung.';
  } else if (percentage < 90) {
    level = 'good';
    levelText = 'Gute Basis';
    description = 'Dein Basis-Warenkorb nimmt Form an. Fülle noch ein paar Lücken für optimale Genauigkeit.';
  } else {
    level = 'complete';
    levelText = 'Kalibriert';
    description = 'Dein persönlicher Warenkorb ist vollständig. Ab jetzt wird jede Preisänderung genau erkannt!';
  }
  
  const nextHint = await getNextHint(products, excluded);
  
  return {
    percentage,
    level,
    levelText,
    description,
    nextHint,
    itemsCovered: coveredCount,
    totalItems: relevantItems.length,
  };
};

const getNextHint = async (products: Product[], excluded: string[]): Promise<CalibrationHint | null> => {
  const covered = findCoveredItems(products);
  const hintsShown = await getHintsShown();
  
  // Filter items: not covered, not excluded, and not recently shown (within 48h)
  const uncoveredItems: CalibrationItem[] = [];
  for (const item of CALIBRATION_ITEMS) {
    if (covered.has(item.id)) continue; // Already have this item
    if (excluded.includes(item.id)) continue; // User marked as not relevant
    
    // Check if hint was shown recently (within 48h)
    const record = hintsShown.find(h => h.itemId === item.id);
    if (record) {
      const hoursSinceShown = (Date.now() - record.shownAt) / (1000 * 60 * 60);
      if (hoursSinceShown < HINT_REMINDER_HOURS) continue; // Still in cooldown
    }
    
    uncoveredItems.push(item);
  }
  
  if (uncoveredItems.length === 0) {
    return null;
  }
  
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  uncoveredItems.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  
  const productCount = products.length;
  let eligibleItems: CalibrationItem[];
  
  if (productCount < 5) {
    eligibleItems = uncoveredItems.filter(i => i.priority === 'high');
  } else if (productCount < 15) {
    eligibleItems = uncoveredItems.filter(i => i.priority !== 'low');
  } else {
    eligibleItems = uncoveredItems;
  }
  
  if (eligibleItems.length === 0) {
    eligibleItems = uncoveredItems;
  }
  
  const item = eligibleItems[0];
  const category = CATEGORIES.find(c => c.id === item.category);
  const categoryName = category?.name || item.category;
  
  return {
    item,
    message: `Noch keine Daten zu ${item.name}. Trage diesen Artikel in "${categoryName}" ein, um die Genauigkeit zu verbessern.`,
  };
};

export const markCurrentHintAsShown = async (itemId: string): Promise<void> => {
  await markHintShown(itemId);
  await setLastHintTime();
};

export const shouldShowHint = async (): Promise<boolean> => {
  const lastHintTime = await getLastHintTime();
  const hoursSinceLastHint = (Date.now() - lastHintTime) / (1000 * 60 * 60);
  return hoursSinceLastHint >= HINT_COOLDOWN_HOURS;
};

export const getCalibrationGuideItems = (): CalibrationItem[] => {
  return CALIBRATION_ITEMS;
};

export const getCategoryRecommendations = (): Record<Category, { recommended: number; items: string[] }> => {
  const recommendations: Record<Category, { recommended: number; items: string[] }> = {} as any;
  
  for (const cat of CATEGORIES) {
    const categoryItems = CALIBRATION_ITEMS.filter(i => i.category === cat.id);
    recommendations[cat.id as Category] = {
      recommended: categoryItems.length,
      items: categoryItems.map(i => i.name),
    };
  }
  
  return recommendations;
};

export const resetCalibrationHints = async (): Promise<void> => {
  await AsyncStorage.removeItem(HINTS_SHOWN_KEY);
  await AsyncStorage.removeItem(LAST_HINT_TIME_KEY);
};
