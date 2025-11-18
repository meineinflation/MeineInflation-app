import { Product, Category } from '../types';
import { getProducts, updateProduct } from '../services/database';
import * as Notifications from 'expo-notifications';

export interface RecalculationResult {
  recalculated: boolean;
  changes: { productName: string; oldWeight: number; newWeight: number }[];
}

export async function checkAndRecalculateWeights(): Promise<RecalculationResult> {
  try {
    const products = await getProducts();
    
    const totalUpdates = products.reduce((sum, p) => sum + (p.updateCount || 0), 0);
    
    if (totalUpdates < 10) {
      return { recalculated: false, changes: [] };
    }
    
    const categoryTotals: Record<Category, number> = {
      wohnen: 0,
      lebensmittel: 0,
      mobilitaet: 0,
      versicherungen: 0,
      freizeit: 0,
      gesundheit: 0,
      sonstiges: 0,
    };
    
    products.forEach(product => {
      categoryTotals[product.category] += product.currentPrice;
    });
    
    const grandTotal = Object.values(categoryTotals).reduce((sum, val) => sum + val, 0);
    
    if (grandTotal === 0) {
      return { recalculated: false, changes: [] };
    }
    
    const categoryWeights: Record<Category, number> = {} as Record<Category, number>;
    for (const [category, total] of Object.entries(categoryTotals) as [Category, number][]) {
      categoryWeights[category] = Math.round((total / grandTotal) * 100);
    }
    
    const changes: { productName: string; oldWeight: number; newWeight: number }[] = [];
    
    for (const product of products) {
      const categoryWeight = categoryWeights[product.category];
      const categoryProducts = products.filter(p => p.category === product.category);
      const categoryTotal = categoryTotals[product.category];
      
      if (categoryTotal === 0) continue;
      
      const productWeight = Math.round((product.currentPrice / categoryTotal) * categoryWeight);
      
      if (Math.abs(productWeight - product.weight) > 1) {
        changes.push({
          productName: product.name,
          oldWeight: product.weight,
          newWeight: productWeight,
        });
        
        await updateProduct({
          ...product,
          weight: productWeight,
          updatedAt: new Date().toISOString(),
          updateCount: 0,
        });
      } else {
        await updateProduct({
          ...product,
          updateCount: 0,
        });
      }
    }
    
    if (changes.length > 0) {
      await sendRecalculationNotification(changes);
      return { recalculated: true, changes };
    }
    
    return { recalculated: false, changes: [] };
  } catch (error) {
    console.error('Error in auto-recalculation:', error);
    return { recalculated: false, changes: [] };
  }
}

async function sendRecalculationNotification(changes: { productName: string; oldWeight: number; newWeight: number }[]): Promise<void> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    
    if (status !== 'granted') {
      return;
    }
    
    const topChange = changes.reduce((max, change) => 
      Math.abs(change.newWeight - change.oldWeight) > Math.abs(max.newWeight - max.oldWeight) ? change : max
    );
    
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Gewichtungen aktualisiert! ✨',
        body: `${topChange.productName} jetzt ${topChange.newWeight}% (vorher ${topChange.oldWeight}%)`,
        data: { changes },
      },
      trigger: null,
    });
  } catch (error) {
    console.error('Error sending recalculation notification:', error);
  }
}
