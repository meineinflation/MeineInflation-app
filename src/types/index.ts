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
}

export interface PriceHistory {
  price: number;
  date: string;
}

export type Category = 'lebensmittel' | 'energie' | 'benzin';

export interface InflationData {
  personalRate: number;
  officialRate: number;
  lastUpdated: string;
}

export interface UserSettings {
  isPremium: boolean;
  hasCompletedOnboarding: boolean;
  selectedCategories: Category[];
  language: 'de';
  notificationsEnabled: boolean;
}

export const DEFAULT_PRODUCTS: Omit<Product, 'id' | 'currentPrice' | 'history' | 'createdAt' | 'updatedAt'>[] = [
  { name: 'Milch', category: 'lebensmittel', unit: '1L', startPrice: 1.29, weight: 10 },
  { name: 'Bananen', category: 'lebensmittel', unit: '1kg', startPrice: 1.99, weight: 8 },
  { name: 'Butter', category: 'lebensmittel', unit: '250g', startPrice: 2.49, weight: 7 },
  { name: 'Faschiertes', category: 'lebensmittel', unit: '500g', startPrice: 4.99, weight: 12 },
  { name: 'Brot', category: 'lebensmittel', unit: '500g', startPrice: 2.29, weight: 9 },
];
