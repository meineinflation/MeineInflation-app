export interface Product {
  id: string;
  name: string;
  category: Category;
  unit: string;
  startPrice: number;
  currentPrice: number;
  weight: number;
  history: PriceHistory[];
  createdAt: string;
  updatedAt: string;
  barcode?: string;
}

export interface PriceHistory {
  price: number;
  date: string;
}

export type Category = 'wohnen' | 'lebensmittel' | 'mobilitaet' | 'versicherungen' | 'freizeit' | 'gesundheit' | 'sonstiges';

export interface CategoryInfo {
  id: Category;
  name: string;
  icon: string;
  color: string;
}

export type Country = 'AT' | 'DE';

export interface InflationData {
  personalRate: number;
  officialRate: number;
  lastUpdated: string;
  country: Country;
}

export interface UserSettings {
  isPremium: boolean;
  hasCompletedOnboarding: boolean;
  selectedCategories: Category[];
  language: 'de';
  notificationsEnabled: boolean;
  country: Country;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'wohnen', name: 'Wohnen', icon: '🏠', color: '#FF6B6B' },
  { id: 'lebensmittel', name: 'Lebensmittel', icon: '🍎', color: '#4CAF50' },
  { id: 'mobilitaet', name: 'Mobilität', icon: '🚗', color: '#2196F3' },
  { id: 'versicherungen', name: 'Versicherungen', icon: '🛡️', color: '#9C27B0' },
  { id: 'freizeit', name: 'Freizeit & Bildung', icon: '🎭', color: '#FF9800' },
  { id: 'gesundheit', name: 'Gesundheit', icon: '💊', color: '#E91E63' },
  { id: 'sonstiges', name: 'Sonstiges', icon: '📦', color: '#607D8B' },
];

export const DEFAULT_PRODUCTS_AT: Omit<Product, 'id' | 'currentPrice' | 'history' | 'createdAt' | 'updatedAt'>[] = [
  // Wohnen
  { name: 'Miete/Kreditrate', category: 'wohnen', unit: 'Monat', startPrice: 800, weight: 30 },
  { name: 'Strom/Gas', category: 'wohnen', unit: 'Monat', startPrice: 120, weight: 8 },
  { name: 'Netzgebühren', category: 'wohnen', unit: 'Monat', startPrice: 25, weight: 2 },
  { name: 'Heizung', category: 'wohnen', unit: 'Monat', startPrice: 80, weight: 5 },
  { name: 'Wasser', category: 'wohnen', unit: 'Monat', startPrice: 30, weight: 2 },
  
  // Lebensmittel
  { name: 'Wocheneinkauf', category: 'lebensmittel', unit: 'Woche', startPrice: 80, weight: 15 },
  { name: 'Brot & Gebäck', category: 'lebensmittel', unit: 'Woche', startPrice: 10, weight: 2 },
  { name: 'Fleisch & Wurst', category: 'lebensmittel', unit: 'Woche', startPrice: 25, weight: 3 },
  
  // Mobilität
  { name: 'Treibstoff', category: 'mobilitaet', unit: 'Monat', startPrice: 120, weight: 8 },
  { name: 'Öffi-Ticket', category: 'mobilitaet', unit: 'Monat', startPrice: 50, weight: 3 },
  { name: 'KFZ-Versicherung', category: 'mobilitaet', unit: 'Monat', startPrice: 80, weight: 4 },
  
  // Versicherungen
  { name: 'Haushaltsversicherung', category: 'versicherungen', unit: 'Monat', startPrice: 25, weight: 2 },
  { name: 'Haftpflicht', category: 'versicherungen', unit: 'Monat', startPrice: 15, weight: 1 },
  
  // Freizeit & Bildung
  { name: 'Streaming (Netflix, etc.)', category: 'freizeit', unit: 'Monat', startPrice: 25, weight: 2 },
  { name: 'Fitnessstudio', category: 'freizeit', unit: 'Monat', startPrice: 40, weight: 2 },
  
  // Gesundheit
  { name: 'Zusatzversicherung', category: 'gesundheit', unit: 'Monat', startPrice: 50, weight: 3 },
  { name: 'Medikamente', category: 'gesundheit', unit: 'Monat', startPrice: 20, weight: 1 },
  
  // Sonstiges
  { name: 'Telefon/Internet', category: 'sonstiges', unit: 'Monat', startPrice: 40, weight: 2 },
  { name: 'Kleidung', category: 'sonstiges', unit: 'Monat', startPrice: 60, weight: 3 },
];

export const DEFAULT_PRODUCTS_DE: Omit<Product, 'id' | 'currentPrice' | 'history' | 'createdAt' | 'updatedAt'>[] = [
  // Wohnen
  { name: 'Miete/Kreditrate', category: 'wohnen', unit: 'Monat', startPrice: 750, weight: 30 },
  { name: 'Strom/Gas', category: 'wohnen', unit: 'Monat', startPrice: 110, weight: 8 },
  { name: 'Netzgebühren', category: 'wohnen', unit: 'Monat', startPrice: 20, weight: 2 },
  { name: 'Heizung', category: 'wohnen', unit: 'Monat', startPrice: 75, weight: 5 },
  { name: 'Wasser', category: 'wohnen', unit: 'Monat', startPrice: 25, weight: 2 },
  
  // Lebensmittel
  { name: 'Wocheneinkauf', category: 'lebensmittel', unit: 'Woche', startPrice: 75, weight: 15 },
  { name: 'Brot & Gebäck', category: 'lebensmittel', unit: 'Woche', startPrice: 9, weight: 2 },
  { name: 'Fleisch & Wurst', category: 'lebensmittel', unit: 'Woche', startPrice: 22, weight: 3 },
  
  // Mobilität
  { name: 'Treibstoff', category: 'mobilitaet', unit: 'Monat', startPrice: 110, weight: 8 },
  { name: 'Öffi-Ticket', category: 'mobilitaet', unit: 'Monat', startPrice: 49, weight: 3 },
  { name: 'KFZ-Versicherung', category: 'mobilitaet', unit: 'Monat', startPrice: 75, weight: 4 },
  
  // Versicherungen
  { name: 'Hausratversicherung', category: 'versicherungen', unit: 'Monat', startPrice: 22, weight: 2 },
  { name: 'Haftpflicht', category: 'versicherungen', unit: 'Monat', startPrice: 12, weight: 1 },
  
  // Freizeit & Bildung
  { name: 'Streaming (Netflix, etc.)', category: 'freizeit', unit: 'Monat', startPrice: 25, weight: 2 },
  { name: 'Fitnessstudio', category: 'freizeit', unit: 'Monat', startPrice: 35, weight: 2 },
  
  // Gesundheit
  { name: 'Zusatzversicherung', category: 'gesundheit', unit: 'Monat', startPrice: 45, weight: 3 },
  { name: 'Medikamente', category: 'gesundheit', unit: 'Monat', startPrice: 18, weight: 1 },
  
  // Sonstiges
  { name: 'Telefon/Internet', category: 'sonstiges', unit: 'Monat', startPrice: 35, weight: 2 },
  { name: 'Kleidung', category: 'sonstiges', unit: 'Monat', startPrice: 55, weight: 3 },
];

export const DEFAULT_PRODUCTS = DEFAULT_PRODUCTS_AT;
