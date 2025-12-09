export interface Product {
  id: string;
  name: string;
  category: Category;
  expenseType?: ExpenseType;  // For consumption tracking (Strom, Gas, Benzin, etc.)
  unit: string;
  frequency: 'monthly' | 'quarterly' | 'yearly'; // Billing frequency for correct price normalization
  frequencyVerified?: number;   // 0 = legacy/unverified, 1 = verified (for migration safety)
  startPrice: number;
  currentPrice: number;
  weight: number;
  history: PriceHistory[];
  createdAt: string;
  updatedAt: string;
  barcode?: string;
  updateCount?: number;
  btcRateAtStart?: number;   // BTC/EUR rate when product was created
  btcRateAtCurrent?: number;  // BTC/EUR rate at last price update
  // Price-per-unit tracking (for shrinkflation detection in Lebensmittel)
  quantityValue?: number;     // e.g., 500 (for 500g)
  quantityUnit?: QuantityUnit; // e.g., 'g', 'ml', 'Stk'
  pricePerUnit?: number;      // Normalized price (e.g., €/kg)
  // Consumption tracking (for energy/utilities in Wohnen, fuel in Mobilität)
  consumptionValue?: number;  // e.g., 3500 (for 3500 kWh)
  consumptionUnit?: ConsumptionUnit; // e.g., 'kWh', 'm³', 'L'
  pricePerConsumption?: number; // Price per unit (e.g., €/kWh)
}

export interface PriceHistory {
  price: number;
  date: string;
  // Price-per-unit tracking for historical shrinkflation analysis
  quantityValue?: number;
  quantityUnit?: QuantityUnit;
  pricePerUnit?: number;
  // Consumption tracking for historical price-per-unit analysis
  consumptionValue?: number;
  consumptionUnit?: ConsumptionUnit;
  pricePerConsumption?: number;
  // Bitcoin-Standard: BTC/EUR rate at time of entry (for EUR vs BTC charts)
  btcRate?: number;
}

export type QuantityUnit = 'g' | 'kg' | 'ml' | 'L' | 'Stk';

export type Category = 'wohnen' | 'lebensmittel' | 'mobilitaet' | 'versicherungen' | 'freizeit' | 'gesundheit' | 'kinder' | 'sonstiges';

export type ConsumptionUnit = 'kWh' | 'm³' | 'L' | 'kg';

export type ExpenseType = 
  | 'strom' | 'gas' | 'wasser' | 'heizoel' | 'pellets' | 'fernwaerme' | 'holz'  // Wohnen
  | 'benzin' | 'diesel'  // Mobilität
  | 'sonstige';  // Fallback

export interface ExpenseTypeInfo {
  id: ExpenseType;
  name: string;
  unit: ConsumptionUnit;
  category: 'wohnen' | 'mobilitaet';
}

export const EXPENSE_TYPES: ExpenseTypeInfo[] = [
  { id: 'strom', name: 'Strom', unit: 'kWh', category: 'wohnen' },
  { id: 'gas', name: 'Gas', unit: 'kWh', category: 'wohnen' },
  { id: 'wasser', name: 'Wasser', unit: 'm³', category: 'wohnen' },
  { id: 'heizoel', name: 'Heizöl', unit: 'L', category: 'wohnen' },
  { id: 'pellets', name: 'Pellets', unit: 'kg', category: 'wohnen' },
  { id: 'fernwaerme', name: 'Fernwärme', unit: 'kWh', category: 'wohnen' },
  { id: 'holz', name: 'Brennholz', unit: 'm³', category: 'wohnen' },
  { id: 'benzin', name: 'Benzin', unit: 'L', category: 'mobilitaet' },
  { id: 'diesel', name: 'Diesel', unit: 'L', category: 'mobilitaet' },
];

export interface CategoryInfo {
  id: Category;
  name: string;
  iconName: string;
  color: string;
}

export type Country = 'AT' | 'DE';

export interface InflationData {
  personalRate: number;
  officialRate: number;
  lastUpdated: string;
  country: Country;
  dataDate: string;
}

export interface UserSettings {
  isPremium: boolean;
  hasCompletedOnboarding: boolean;
  hasSeenLaunchPromo?: boolean;  // Launch promotion popup shown
  selectedCategories: Category[];
  categoryOrder?: string[];  // Custom category sort order (array of category IDs)
  language: 'de';
  notificationsEnabled: boolean;
  country: Country;
  bitcoinStandard?: boolean;  // Bitcoin-Standard mode (display in Satoshis)
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'wohnen', name: 'Wohnen', iconName: 'home', color: '#FF6B6B' },
  { id: 'lebensmittel', name: 'Lebensmittel', iconName: 'nutrition', color: '#4CAF50' },
  { id: 'mobilitaet', name: 'Mobilität', iconName: 'car', color: '#2196F3' },
  { id: 'versicherungen', name: 'Versicherungen', iconName: 'shield-checkmark', color: '#9C27B0' },
  { id: 'freizeit', name: 'Freizeit & Bildung', iconName: 'game-controller', color: '#FF9800' },
  { id: 'gesundheit', name: 'Gesundheit', iconName: 'medkit', color: '#E91E63' },
  { id: 'kinder', name: 'Kinder', iconName: 'happy', color: '#00BCD4' },
  { id: 'sonstiges', name: 'Sonstiges', iconName: 'cube', color: '#607D8B' },
];

// Default-Gewichtungen basierend auf AT/DE-Durchschnittshaushalten
export const CATEGORY_DEFAULT_WEIGHTS: Record<Category, number> = {
  wohnen: 8,          // Durchschnitt für einzelne Wohnen-Ausgabe (inkl. Energie)
  lebensmittel: 5,    // Durchschnitt für einzelne Lebensmittel-Ausgabe (z.B. Milch, Brot)
  mobilitaet: 6,      // Durchschnitt für einzelne Mobilitäts-Ausgabe (z.B. Treibstoff)
  versicherungen: 2,  // Durchschnitt für einzelne Versicherung
  freizeit: 2,        // Durchschnitt für einzelne Freizeit-Ausgabe
  gesundheit: 2,      // Durchschnitt für einzelne Gesundheits-Ausgabe
  kinder: 3,          // Durchschnitt für einzelne Kinder-Ausgabe (z.B. Kindergarten, Windeln)
  sonstiges: 2,       // Durchschnitt für einzelne Sonstige-Ausgabe
};

// Gewichtungen für Ausgabentypen mit Verbrauchserfassung
export const EXPENSE_TYPE_WEIGHTS: Record<ExpenseType, number> = {
  strom: 9,
  gas: 7,
  wasser: 2,
  heizoel: 6,
  pellets: 5,
  fernwaerme: 6,
  holz: 4,
  benzin: 8,
  diesel: 8,
  sonstige: 5,
};

// Smart-Vorschläge basierend auf Produktnamen (case-insensitive)
export const PRODUCT_WEIGHT_SUGGESTIONS: Record<string, number> = {
  // Wohnen - große Positionen
  'miete': 30,
  'kreditrate': 30,
  'hypothek': 30,
  'strom': 8,
  'gas': 8,
  'heizung': 5,
  'wasser': 2,
  'müll': 1,
  
  // Lebensmittel
  'wocheneinkauf': 15,
  'einkauf': 10,
  'milch': 3,
  'brot': 2,
  'fleisch': 3,
  'gemüse': 4,
  'obst': 4,
  
  // Mobilität
  'treibstoff': 8,
  'benzin': 8,
  'diesel': 8,
  'öffi': 3,
  'ticket': 3,
  'kfz': 4,
  'auto': 4,
  
  // Versicherungen
  'hausrat': 2,
  'haftpflicht': 1,
  'zusatzversicherung': 3,
  
  // Freizeit
  'streaming': 2,
  'netflix': 2,
  'fitness': 2,
  'gym': 2,
  
  // Gesundheit
  'medikamente': 1,
  'arzt': 2,
  
  // Kinder
  'kindergarten': 8,
  'windeln': 3,
  'babynahrung': 3,
  'kinderbetreuung': 8,
  'spielzeug': 2,
  'kinderkleidung': 3,
  
  // Sonstiges
  'internet': 2,
  'telefon': 2,
  'kleidung': 3,
};

export const DEFAULT_PRODUCTS_AT: Omit<Product, 'id' | 'currentPrice' | 'history' | 'createdAt' | 'updatedAt'>[] = [
  // Wohnen (inkl. Energie)
  { name: 'Miete/Kreditrate', category: 'wohnen', unit: 'Monat', frequency: 'monthly', startPrice: 800, weight: 30 },
  { name: 'Strom', category: 'wohnen', expenseType: 'strom', unit: 'Monat', frequency: 'monthly', startPrice: 80, weight: 9 },
  { name: 'Gas', category: 'wohnen', expenseType: 'gas', unit: 'Monat', frequency: 'monthly', startPrice: 60, weight: 7 },
  { name: 'Wasser', category: 'wohnen', expenseType: 'wasser', unit: 'Monat', frequency: 'monthly', startPrice: 30, weight: 2 },
  
  // Lebensmittel (converted to monthly: weekly * 4.33)
  { name: 'Wocheneinkauf', category: 'lebensmittel', unit: 'Monat', frequency: 'monthly', startPrice: 346, weight: 15 },
  { name: 'Brot & Gebäck', category: 'lebensmittel', unit: 'Monat', frequency: 'monthly', startPrice: 43, weight: 2 },
  { name: 'Fleisch & Wurst', category: 'lebensmittel', unit: 'Monat', frequency: 'monthly', startPrice: 108, weight: 3 },
  
  // Mobilität
  { name: 'Benzin', category: 'mobilitaet', expenseType: 'benzin', unit: 'Monat', frequency: 'monthly', startPrice: 120, weight: 8 },
  { name: 'Öffi-Ticket', category: 'mobilitaet', unit: 'Monat', frequency: 'monthly', startPrice: 50, weight: 3 },
  { name: 'KFZ-Versicherung', category: 'mobilitaet', unit: 'Monat', frequency: 'monthly', startPrice: 80, weight: 4 },
  
  // Versicherungen
  { name: 'Haushaltsversicherung', category: 'versicherungen', unit: 'Monat', frequency: 'monthly', startPrice: 25, weight: 2 },
  { name: 'Haftpflicht', category: 'versicherungen', unit: 'Monat', frequency: 'monthly', startPrice: 15, weight: 1 },
  
  // Freizeit & Bildung
  { name: 'Streaming (Netflix, etc.)', category: 'freizeit', unit: 'Monat', frequency: 'monthly', startPrice: 25, weight: 2 },
  { name: 'Fitnessstudio', category: 'freizeit', unit: 'Monat', frequency: 'monthly', startPrice: 40, weight: 2 },
  
  // Gesundheit
  { name: 'Zusatzversicherung', category: 'gesundheit', unit: 'Monat', frequency: 'monthly', startPrice: 50, weight: 3 },
  { name: 'Medikamente', category: 'gesundheit', unit: 'Monat', frequency: 'monthly', startPrice: 20, weight: 1 },
  
  // Kinder
  { name: 'Kindergarten', category: 'kinder', unit: 'Monat', frequency: 'monthly', startPrice: 300, weight: 8 },
  { name: 'Windeln', category: 'kinder', unit: 'Monat', frequency: 'monthly', startPrice: 60, weight: 3 },
  
  // Sonstiges
  { name: 'Telefon/Internet', category: 'sonstiges', unit: 'Monat', frequency: 'monthly', startPrice: 40, weight: 2 },
  { name: 'Kleidung', category: 'sonstiges', unit: 'Monat', frequency: 'monthly', startPrice: 60, weight: 3 },
];

export const DEFAULT_PRODUCTS_DE: Omit<Product, 'id' | 'currentPrice' | 'history' | 'createdAt' | 'updatedAt'>[] = [
  // Wohnen (inkl. Energie)
  { name: 'Miete/Kreditrate', category: 'wohnen', unit: 'Monat', frequency: 'monthly', startPrice: 750, weight: 30 },
  { name: 'Strom', category: 'wohnen', expenseType: 'strom', unit: 'Monat', frequency: 'monthly', startPrice: 75, weight: 9 },
  { name: 'Gas', category: 'wohnen', expenseType: 'gas', unit: 'Monat', frequency: 'monthly', startPrice: 55, weight: 7 },
  { name: 'Wasser', category: 'wohnen', expenseType: 'wasser', unit: 'Monat', frequency: 'monthly', startPrice: 25, weight: 2 },
  
  // Lebensmittel (converted to monthly: weekly * 4.33)
  { name: 'Wocheneinkauf', category: 'lebensmittel', unit: 'Monat', frequency: 'monthly', startPrice: 325, weight: 15 },
  { name: 'Brot & Gebäck', category: 'lebensmittel', unit: 'Monat', frequency: 'monthly', startPrice: 39, weight: 2 },
  { name: 'Fleisch & Wurst', category: 'lebensmittel', unit: 'Monat', frequency: 'monthly', startPrice: 95, weight: 3 },
  
  // Mobilität
  { name: 'Benzin', category: 'mobilitaet', expenseType: 'benzin', unit: 'Monat', frequency: 'monthly', startPrice: 110, weight: 8 },
  { name: 'Öffi-Ticket', category: 'mobilitaet', unit: 'Monat', frequency: 'monthly', startPrice: 49, weight: 3 },
  { name: 'KFZ-Versicherung', category: 'mobilitaet', unit: 'Monat', frequency: 'monthly', startPrice: 75, weight: 4 },
  
  // Versicherungen
  { name: 'Hausratversicherung', category: 'versicherungen', unit: 'Monat', frequency: 'monthly', startPrice: 22, weight: 2 },
  { name: 'Haftpflicht', category: 'versicherungen', unit: 'Monat', frequency: 'monthly', startPrice: 12, weight: 1 },
  
  // Freizeit & Bildung
  { name: 'Streaming (Netflix, etc.)', category: 'freizeit', unit: 'Monat', frequency: 'monthly', startPrice: 25, weight: 2 },
  { name: 'Fitnessstudio', category: 'freizeit', unit: 'Monat', frequency: 'monthly', startPrice: 35, weight: 2 },
  
  // Gesundheit
  { name: 'Zusatzversicherung', category: 'gesundheit', unit: 'Monat', frequency: 'monthly', startPrice: 45, weight: 3 },
  { name: 'Medikamente', category: 'gesundheit', unit: 'Monat', frequency: 'monthly', startPrice: 18, weight: 1 },
  
  // Kinder
  { name: 'Kindergarten', category: 'kinder', unit: 'Monat', frequency: 'monthly', startPrice: 280, weight: 8 },
  { name: 'Windeln', category: 'kinder', unit: 'Monat', frequency: 'monthly', startPrice: 55, weight: 3 },
  
  // Sonstiges
  { name: 'Telefon/Internet', category: 'sonstiges', unit: 'Monat', frequency: 'monthly', startPrice: 35, weight: 2 },
  { name: 'Kleidung', category: 'sonstiges', unit: 'Monat', frequency: 'monthly', startPrice: 55, weight: 3 },
];

export const DEFAULT_PRODUCTS = DEFAULT_PRODUCTS_AT;
