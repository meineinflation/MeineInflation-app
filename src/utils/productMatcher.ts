import { Product } from '../types';

export interface MatchResult {
  product: Product;
  score: number;
  matchType: 'exact' | 'high' | 'medium' | 'low';
}

function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^\wäöüß\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function removeMerchantPrefix(name: string): string {
  const prefixPattern = /^[A-Z\s]+\s*[-–]\s*/i;
  return name.replace(prefixPattern, '').trim();
}

function tokenize(str: string): string[] {
  return normalizeString(str).split(' ').filter(t => t.length > 1);
}

function levenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];
  
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[b.length][a.length];
}

function calculateSimilarity(str1: string, str2: string): number {
  const norm1 = normalizeString(str1);
  const norm2 = normalizeString(str2);
  
  if (norm1 === norm2) return 1;
  
  const maxLen = Math.max(norm1.length, norm2.length);
  if (maxLen === 0) return 0;
  
  const distance = levenshteinDistance(norm1, norm2);
  return 1 - (distance / maxLen);
}

function calculateTokenOverlap(tokens1: string[], tokens2: string[]): number {
  if (tokens1.length === 0 || tokens2.length === 0) return 0;
  
  const set1 = new Set(tokens1);
  const set2 = new Set(tokens2);
  
  let matches = 0;
  for (const token of set1) {
    if (set2.has(token)) matches++;
  }
  
  return matches / Math.max(set1.size, set2.size);
}

export function findProductMatches(
  scannedName: string,
  existingProducts: Product[],
  scannedCategory?: string,
  limit: number = 5
): MatchResult[] {
  if (!scannedName || existingProducts.length === 0) return [];
  
  const normalizedScanned = normalizeString(scannedName);
  const scannedWithoutMerchant = normalizeString(removeMerchantPrefix(scannedName));
  const scannedTokens = tokenize(scannedName);
  const scannedTokensNoMerchant = tokenize(removeMerchantPrefix(scannedName));
  
  const results: MatchResult[] = [];
  
  for (const product of existingProducts) {
    const normalizedProduct = normalizeString(product.name);
    const productWithoutMerchant = normalizeString(removeMerchantPrefix(product.name));
    const productTokens = tokenize(product.name);
    
    if (normalizedScanned === normalizedProduct) {
      results.push({ product, score: 1, matchType: 'exact' });
      continue;
    }
    
    if (scannedWithoutMerchant === productWithoutMerchant && scannedWithoutMerchant.length > 3) {
      results.push({ product, score: 0.95, matchType: 'exact' });
      continue;
    }
    
    const directSimilarity = calculateSimilarity(scannedName, product.name);
    const noMerchantSimilarity = calculateSimilarity(scannedWithoutMerchant, productWithoutMerchant);
    const tokenOverlap = calculateTokenOverlap(scannedTokensNoMerchant, productTokens);
    
    let score = Math.max(
      directSimilarity,
      noMerchantSimilarity * 0.95,
      tokenOverlap * 0.9
    );
    
    if (scannedCategory && product.category === scannedCategory) {
      score = Math.min(1, score * 1.1);
    }
    
    if (score >= 0.4) {
      let matchType: 'exact' | 'high' | 'medium' | 'low';
      if (score >= 0.9) matchType = 'exact';
      else if (score >= 0.7) matchType = 'high';
      else if (score >= 0.55) matchType = 'medium';
      else matchType = 'low';
      
      results.push({ product, score, matchType });
    }
  }
  
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function findBestMatch(
  scannedName: string,
  existingProducts: Product[],
  scannedCategory?: string,
  minScore: number = 0.6
): MatchResult | null {
  const matches = findProductMatches(scannedName, existingProducts, scannedCategory, 1);
  
  if (matches.length > 0 && matches[0].score >= minScore) {
    return matches[0];
  }
  
  return null;
}

export function formatMerchantProductName(merchantName: string | undefined, productName: string): string {
  if (!merchantName || !merchantName.trim()) return productName;
  
  const cleanMerchant = merchantName.trim().toUpperCase();
  const cleanProduct = productName.trim();
  
  const merchantPattern = new RegExp(`^${cleanMerchant}\\s*[-–]\\s*`, 'i');
  if (merchantPattern.test(cleanProduct)) {
    return cleanProduct;
  }
  
  return `${cleanMerchant} - ${cleanProduct}`;
}
