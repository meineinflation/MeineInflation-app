import { Platform } from 'react-native';
import { Product, UserSettings, ExpenseType } from '../types';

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
        expenseType TEXT,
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
        pricePerUnit REAL,
        consumptionValue REAL,
        consumptionUnit TEXT,
        pricePerConsumption REAL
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
    await addColumnIfMissing('btcRateAtStart', 'btcRateAtStart REAL');
    await addColumnIfMissing('btcRateAtCurrent', 'btcRateAtCurrent REAL');
    await addColumnIfMissing('quantityValue', 'quantityValue REAL');
    await addColumnIfMissing('quantityUnit', 'quantityUnit TEXT');
    await addColumnIfMissing('pricePerUnit', 'pricePerUnit REAL');
    await addColumnIfMissing('frequency', 'frequency TEXT DEFAULT \'monthly\'');
    await addColumnIfMissing('frequencyVerified', 'frequencyVerified INTEGER DEFAULT 0');
    await addColumnIfMissing('expenseType', 'expenseType TEXT');
    await addColumnIfMissing('consumptionValue', 'consumptionValue REAL');
    await addColumnIfMissing('consumptionUnit', 'consumptionUnit TEXT');
    await addColumnIfMissing('pricePerConsumption', 'pricePerConsumption REAL');
    
    // MIGRATION: Move 'energie' category to 'wohnen' and convert subCategory to expenseType
    const energieProducts = await db.getAllAsync(`SELECT * FROM products WHERE category = 'energie'`);
    if (energieProducts && energieProducts.length > 0) {
      console.log(`Migrating ${energieProducts.length} energie products to wohnen...`);
      
      // Map old subCategory to new expenseType
      const subCategoryToExpenseType: Record<string, string> = {
        'strom': 'strom',
        'gas': 'gas',
        'netzgebuehren': 'strom', // Netzgebühren are part of electricity
      };
      
      for (const product of energieProducts as any[]) {
        const expenseType = subCategoryToExpenseType[product.subCategory] || 'strom';
        await db.runAsync(
          `UPDATE products SET category = 'wohnen', expenseType = ? WHERE id = ?`,
          [expenseType, product.id]
        );
      }
      console.log('Migration completed: energie -> wohnen');
    }
    
    // Also migrate any products with old subCategory field to new expenseType
    if (existingColumns.has('subCategory')) {
      const productsWithSubCategory = await db.getAllAsync(
        `SELECT * FROM products WHERE subCategory IS NOT NULL AND expenseType IS NULL`
      );
      for (const product of productsWithSubCategory as any[]) {
        const expenseType = product.subCategory === 'netzgebuehren' ? 'strom' : product.subCategory;
        await db.runAsync(
          `UPDATE products SET expenseType = ? WHERE id = ?`,
          [expenseType, product.id]
        );
      }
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
      frequency: row.frequency || 'monthly',  // Default to monthly for legacy data
      frequencyVerified: row.frequencyVerified || 0,  // Flag for migration verification
      updateCount: row.updateCount || 0,
      expenseType: row.expenseType || undefined,
      btcRateAtStart: row.btcRateAtStart || undefined,
      btcRateAtCurrent: row.btcRateAtCurrent || undefined,
      quantityValue: row.quantityValue || undefined,
      quantityUnit: row.quantityUnit || undefined,
      pricePerUnit: row.pricePerUnit || undefined,
      consumptionValue: row.consumptionValue || undefined,
      consumptionUnit: row.consumptionUnit || undefined,
      pricePerConsumption: row.pricePerConsumption || undefined,
    }));
  } catch (error) {
    console.error('Error getting products:', error);
    return [];
  }
};

export const getProductByBarcode = async (barcode: string): Promise<Product | null> => {
  if (Platform.OS === 'web') return null;
  if (!db) await initDatabase();
  
  try {
    const result = await db!.getFirstAsync(
      'SELECT * FROM products WHERE barcode = ?',
      [barcode]
    );
    if (!result) return null;
    
    const row = result as any;
    return {
      ...row,
      history: JSON.parse(row.history),
      frequency: row.frequency || 'monthly',
      frequencyVerified: row.frequencyVerified || 0,
      updateCount: row.updateCount || 0,
      expenseType: row.expenseType || undefined,
      btcRateAtStart: row.btcRateAtStart || undefined,
      btcRateAtCurrent: row.btcRateAtCurrent || undefined,
      quantityValue: row.quantityValue || undefined,
      quantityUnit: row.quantityUnit || undefined,
      pricePerUnit: row.pricePerUnit || undefined,
      consumptionValue: row.consumptionValue || undefined,
      consumptionUnit: row.consumptionUnit || undefined,
      pricePerConsumption: row.pricePerConsumption || undefined,
    };
  } catch (error) {
    console.error('Error getting product by barcode:', error);
    return null;
  }
};

export const getProductByName = async (name: string): Promise<Product | null> => {
  if (Platform.OS === 'web') return null;
  if (!db) await initDatabase();
  
  try {
    const result = await db!.getFirstAsync(
      'SELECT * FROM products WHERE LOWER(name) = LOWER(?)',
      [name.trim()]
    );
    if (!result) return null;
    
    const row = result as any;
    return {
      ...row,
      history: JSON.parse(row.history),
      frequency: row.frequency || 'monthly',
      frequencyVerified: row.frequencyVerified || 0,
      updateCount: row.updateCount || 0,
      expenseType: row.expenseType || undefined,
      btcRateAtStart: row.btcRateAtStart || undefined,
      btcRateAtCurrent: row.btcRateAtCurrent || undefined,
      quantityValue: row.quantityValue || undefined,
      quantityUnit: row.quantityUnit || undefined,
      pricePerUnit: row.pricePerUnit || undefined,
      consumptionValue: row.consumptionValue || undefined,
      consumptionUnit: row.consumptionUnit || undefined,
      pricePerConsumption: row.pricePerConsumption || undefined,
    };
  } catch (error) {
    console.error('Error getting product by name:', error);
    return null;
  }
};

export const addProduct = async (product: Product): Promise<void> => {
  if (Platform.OS === 'web') return;
  if (!db) await initDatabase();
  
  try {
    await db!.runAsync(
      `INSERT INTO products (id, name, category, expenseType, unit, frequency, frequencyVerified, startPrice, currentPrice, weight, history, createdAt, updatedAt, barcode, updateCount, btcRateAtStart, btcRateAtCurrent, quantityValue, quantityUnit, pricePerUnit, consumptionValue, consumptionUnit, pricePerConsumption)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.id,
        product.name,
        product.category,
        product.expenseType || null,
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
        product.consumptionValue || null,
        product.consumptionUnit || null,
        product.pricePerConsumption || null,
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
       SET name = ?, category = ?, expenseType = ?, unit = ?, frequency = ?, frequencyVerified = ?, currentPrice = ?, weight = ?, history = ?, updatedAt = ?, barcode = ?, updateCount = ?, btcRateAtCurrent = ?, quantityValue = ?, quantityUnit = ?, pricePerUnit = ?, consumptionValue = ?, consumptionUnit = ?, pricePerConsumption = ?
       WHERE id = ?`,
      [
        product.name,
        product.category,
        product.expenseType || null,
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
        product.consumptionValue || null,
        product.consumptionUnit || null,
        product.pricePerConsumption || null,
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
