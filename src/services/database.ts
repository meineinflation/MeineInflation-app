import { Platform } from 'react-native';
import { Product, UserSettings } from '../types';

const DB_NAME = 'meineinflation.db';

let db: any = null;
let SQLite: any = null;

if (Platform.OS !== 'web') {
  SQLite = require('expo-sqlite');
}

const DEFAULT_AUSTRIAN_PRODUCTS = [
  { name: 'Milch', category: 'lebensmittel' as const, unit: '1 Liter', startPrice: 1.29, weight: 10 },
  { name: 'Bananen', category: 'lebensmittel' as const, unit: '1 kg', startPrice: 2.49, weight: 10 },
  { name: 'Butter', category: 'lebensmittel' as const, unit: '250g', startPrice: 2.99, weight: 10 },
  { name: 'Faschiertes', category: 'lebensmittel' as const, unit: '500g', startPrice: 4.99, weight: 15 },
  { name: 'Brot', category: 'lebensmittel' as const, unit: '500g', startPrice: 3.49, weight: 15 },
];

export const initDatabase = async (): Promise<void> => {
  if (Platform.OS === 'web') {
    console.warn('SQLite is not supported on web platform');
    return;
  }
  
  try {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        unit TEXT NOT NULL,
        startPrice REAL NOT NULL,
        currentPrice REAL NOT NULL,
        weight REAL NOT NULL,
        history TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        barcode TEXT
      );
      
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
    
    // Migration: Add barcode column if it doesn't exist
    try {
      await db.execAsync(`ALTER TABLE products ADD COLUMN barcode TEXT;`);
      console.log('Barcode column added successfully');
    } catch (error) {
      // Column already exists, ignore error
    }
    
    const existingProducts = await db.getAllAsync('SELECT COUNT(*) as count FROM products');
    const productCount = (existingProducts[0] as any)?.count || 0;
    
    if (productCount === 0) {
      console.log('No products found, seeding default Austrian products');
      const now = new Date().toISOString();
      
      for (const defaultProd of DEFAULT_AUSTRIAN_PRODUCTS) {
        const product: Product = {
          id: `default-${defaultProd.name.toLowerCase()}`,
          ...defaultProd,
          currentPrice: defaultProd.startPrice,
          history: [{ price: defaultProd.startPrice, date: now }],
          createdAt: now,
          updatedAt: now,
        };
        
        await db.runAsync(
          `INSERT INTO products (id, name, category, unit, startPrice, currentPrice, weight, history, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            product.id,
            product.name,
            product.category,
            product.unit,
            product.startPrice,
            product.currentPrice,
            product.weight,
            JSON.stringify(product.history),
            product.createdAt,
            product.updatedAt,
          ]
        );
      }
      console.log('Default products seeded successfully');
    }
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const getProducts = async (): Promise<Product[]> => {
  if (Platform.OS === 'web') return [];
  if (!db) await initDatabase();
  
  try {
    const result = await db!.getAllAsync('SELECT * FROM products ORDER BY createdAt DESC');
    return result.map((row: any) => ({
      ...row,
      history: JSON.parse(row.history),
    }));
  } catch (error) {
    console.error('Error getting products:', error);
    return [];
  }
};

export const addProduct = async (product: Product): Promise<void> => {
  if (Platform.OS === 'web') return;
  if (!db) await initDatabase();
  
  try {
    await db!.runAsync(
      `INSERT INTO products (id, name, category, unit, startPrice, currentPrice, weight, history, createdAt, updatedAt, barcode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.id,
        product.name,
        product.category,
        product.unit,
        product.startPrice,
        product.currentPrice,
        product.weight,
        JSON.stringify(product.history),
        product.createdAt,
        product.updatedAt,
        product.barcode || null,
      ]
    );
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

export const updateProduct = async (product: Product): Promise<void> => {
  if (Platform.OS === 'web') return;
  if (!db) await initDatabase();
  
  try {
    await db!.runAsync(
      `UPDATE products 
       SET name = ?, category = ?, unit = ?, currentPrice = ?, weight = ?, history = ?, updatedAt = ?, barcode = ?
       WHERE id = ?`,
      [
        product.name,
        product.category,
        product.unit,
        product.currentPrice,
        product.weight,
        JSON.stringify(product.history),
        product.updatedAt,
        product.barcode || null,
        product.id,
      ]
    );
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

export const deleteProduct = async (id: string): Promise<void> => {
  if (Platform.OS === 'web') return;
  if (!db) await initDatabase();
  
  try {
    await db!.runAsync('DELETE FROM products WHERE id = ?', [id]);
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

export const getSettings = async (): Promise<UserSettings> => {
  if (Platform.OS === 'web') {
    return {
      isPremium: false,
      hasCompletedOnboarding: false,
      selectedCategories: [],
      language: 'de',
      notificationsEnabled: false,
      country: 'AT',
    };
  }
  if (!db) await initDatabase();
  
  try {
    const result = await db!.getFirstAsync(
      'SELECT value FROM settings WHERE key = ?',
      ['userSettings']
    ) as { value: string } | null;
    
    if (result) {
      const settings = JSON.parse(result.value);
      if (!settings.country) {
        settings.country = 'AT';
      }
      return settings;
    }
    
    const defaultSettings: UserSettings = {
      isPremium: false,
      hasCompletedOnboarding: false,
      selectedCategories: [],
      language: 'de',
      notificationsEnabled: true,
      country: 'AT',
    };
    
    return defaultSettings;
  } catch (error) {
    console.error('Error getting settings:', error);
    return {
      isPremium: false,
      hasCompletedOnboarding: false,
      selectedCategories: [],
      language: 'de',
      notificationsEnabled: true,
      country: 'AT',
    };
  }
};

export const saveSettings = async (settings: UserSettings): Promise<void> => {
  if (Platform.OS === 'web') return;
  if (!db) await initDatabase();
  
  try {
    await db!.runAsync(
      `INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`,
      ['userSettings', JSON.stringify(settings)]
    );
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
};
