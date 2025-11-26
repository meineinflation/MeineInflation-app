import { Platform } from 'react-native';
import { Product, UserSettings } from '../types';

const DB_NAME = 'meineinflation.db';

let db: any = null;
let SQLite: any = null;

if (Platform.OS !== 'web') {
  SQLite = require('expo-sqlite');
}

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
        subCategory TEXT,
        unit TEXT NOT NULL,
        frequency TEXT DEFAULT 'monthly',
        frequencyVerified INTEGER DEFAULT 0,
        startPrice REAL NOT NULL,
        currentPrice REAL NOT NULL,
        weight REAL NOT NULL,
        history TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        barcode TEXT,
        updateCount INTEGER DEFAULT 0,
        btcRateAtStart REAL,
        btcRateAtCurrent REAL,
        quantityValue REAL,
        quantityUnit TEXT,
        pricePerUnit REAL
      );
      
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
    
    // ROBUST MIGRATIONS: Check column existence before ALTER to prevent transaction rollbacks
    // Get current table schema
    const tableInfo = await db.getAllAsync(`PRAGMA table_info(products);`) as any[];
    const existingColumns = new Set(tableInfo.map(col => col.name));
    
    // Helper to add column only if it doesn't exist
    const addColumnIfMissing = async (columnName: string, columnDef: string) => {
      if (!existingColumns.has(columnName)) {
        await db.execAsync(`ALTER TABLE products ADD COLUMN ${columnDef};`);
        console.log(`${columnName} column added successfully`);
        existingColumns.add(columnName);
      }
    };
    
    // Execute migrations
    await addColumnIfMissing('barcode', 'barcode TEXT');
    await addColumnIfMissing('updateCount', 'updateCount INTEGER DEFAULT 0');
    await addColumnIfMissing('subCategory', 'subCategory TEXT');
    await addColumnIfMissing('btcRateAtStart', 'btcRateAtStart REAL');
    await addColumnIfMissing('btcRateAtCurrent', 'btcRateAtCurrent REAL');
    await addColumnIfMissing('quantityValue', 'quantityValue REAL');
    await addColumnIfMissing('quantityUnit', 'quantityUnit TEXT');
    await addColumnIfMissing('pricePerUnit', 'pricePerUnit REAL');
    await addColumnIfMissing('frequency', 'frequency TEXT DEFAULT \'monthly\'');
    await addColumnIfMissing('frequencyVerified', 'frequencyVerified INTEGER DEFAULT 0');
    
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
      frequency: row.frequency || 'monthly',  // Default to monthly for legacy data
      frequencyVerified: row.frequencyVerified || 0,  // Flag for migration verification
      updateCount: row.updateCount || 0,
      subCategory: row.subCategory || undefined,
      btcRateAtStart: row.btcRateAtStart || undefined,
      btcRateAtCurrent: row.btcRateAtCurrent || undefined,
      quantityValue: row.quantityValue || undefined,
      quantityUnit: row.quantityUnit || undefined,
      pricePerUnit: row.pricePerUnit || undefined,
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
      `INSERT INTO products (id, name, category, subCategory, unit, frequency, frequencyVerified, startPrice, currentPrice, weight, history, createdAt, updatedAt, barcode, updateCount, btcRateAtStart, btcRateAtCurrent, quantityValue, quantityUnit, pricePerUnit)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.id,
        product.name,
        product.category,
        product.subCategory || null,
        product.unit,
        product.frequency,
        1,  // New products are always verified (user just selected frequency)
        product.startPrice,
        product.currentPrice,
        product.weight,
        JSON.stringify(product.history),
        product.createdAt,
        product.updatedAt,
        product.barcode || null,
        0,
        product.btcRateAtStart || null,
        product.btcRateAtCurrent || null,
        product.quantityValue || null,
        product.quantityUnit || null,
        product.pricePerUnit || null,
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
       SET name = ?, category = ?, subCategory = ?, unit = ?, frequency = ?, frequencyVerified = ?, currentPrice = ?, weight = ?, history = ?, updatedAt = ?, barcode = ?, updateCount = ?, btcRateAtCurrent = ?, quantityValue = ?, quantityUnit = ?, pricePerUnit = ?
       WHERE id = ?`,
      [
        product.name,
        product.category,
        product.subCategory || null,
        product.unit,
        product.frequency,
        1,  // ALWAYS mark as verified on update (user has confirmed the price)
        product.currentPrice,
        product.weight,
        JSON.stringify(product.history),
        product.updatedAt,
        product.barcode || null,
        product.updateCount || 0,
        product.btcRateAtCurrent || null,
        product.quantityValue || null,
        product.quantityUnit || null,
        product.pricePerUnit || null,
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
      bitcoinStandard: false,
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

export const deleteAllData = async (): Promise<void> => {
  if (Platform.OS === 'web') return;
  if (!db) await initDatabase();
  
  try {
    await db!.execAsync('DELETE FROM products;');
    await db!.execAsync('DELETE FROM settings;');
    console.log('All data deleted successfully');
  } catch (error) {
    console.error('Error deleting all data:', error);
    throw error;
  }
};
