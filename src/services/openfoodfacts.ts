/**
 * OpenFoodFacts API Service
 * Fetches product information by barcode
 */

export interface ProductInfo {
  name: string;
  brand?: string;
  quantity?: string;
  unit?: string;
  imageUrl?: string;
  found: boolean;
  error?: boolean;
  errorMessage?: string;
}

export const getProductByBarcode = async (barcode: string): Promise<ProductInfo> => {
  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
      { timeout: 10000 } as any
    );
    
    if (!response.ok) {
      return {
        name: '',
        found: false,
        error: true,
        errorMessage: 'API nicht erreichbar',
      };
    }
    
    const data = await response.json();
    
    if (data.status === 0 || !data.product) {
      return {
        name: '',
        found: false,
        error: false,
      };
    }
    
    const product = data.product;
    
    // Extract product name (use German name if available)
    const productName = product.product_name_de || product.product_name || 'Unbekanntes Produkt';
    
    // Extract brand
    const brand = product.brands || '';
    
    // Extract quantity and unit
    const quantity = product.quantity || '';
    
    // Parse unit from quantity (e.g., "1L" -> "1 L", "500g" -> "500 g")
    let unit = quantity;
    if (quantity) {
      // Try to extract number and unit
      const match = quantity.match(/(\d+(?:\.\d+)?)\s*([a-zA-Z]+)/);
      if (match) {
        unit = `${match[1]} ${match[2]}`;
      }
    }
    
    // Extract image URL
    const imageUrl = product.image_url || product.image_front_url || '';
    
    // Build full product name with brand
    const fullName = brand ? `${brand} ${productName}` : productName;
    
    return {
      name: fullName,
      brand,
      quantity,
      unit: unit || '1 Stk',
      imageUrl,
      found: true,
    };
  } catch (error) {
    console.error('Error fetching product from OpenFoodFacts:', error);
    return {
      name: '',
      found: false,
      error: true,
      errorMessage: 'Netzwerkfehler - bitte später erneut versuchen',
    };
  }
};
