/**
 * Price-per-unit utilities for shrinkflation tracking
 * Handles unit conversion and normalized price calculation for Lebensmittel category
 */

import { QuantityUnit } from '../types';

/**
 * Normalize quantity to base units (kg or L)
 * Returns normalized value and base unit
 */
export function normalizeQuantity(value: number, unit: QuantityUnit): { normalized: number; baseUnit: 'kg' | 'L' | 'Stk' } {
  switch (unit) {
    case 'g':
      return { normalized: value / 1000, baseUnit: 'kg' };
    case 'kg':
      return { normalized: value, baseUnit: 'kg' };
    case 'ml':
      return { normalized: value / 1000, baseUnit: 'L' };
    case 'L':
      return { normalized: value, baseUnit: 'L' };
    case 'Stk':
      return { normalized: value, baseUnit: 'Stk' };
    default:
      return { normalized: value, baseUnit: 'Stk' };
  }
}

/**
 * Calculate price per normalized unit (e.g., €/kg)
 */
export function calculatePricePerUnit(price: number, quantityValue: number, quantityUnit: QuantityUnit): number {
  const { normalized } = normalizeQuantity(quantityValue, quantityUnit);
  
  if (normalized === 0) {
    return price; // Avoid division by zero, return absolute price
  }
  
  return price / normalized;
}

/**
 * Format price per unit for display
 */
export function formatPricePerUnit(pricePerUnit: number, baseUnit: 'kg' | 'L' | 'Stk'): string {
  if (baseUnit === 'Stk') {
    return `${pricePerUnit.toFixed(2)} €/Stk`;
  }
  return `${pricePerUnit.toFixed(2)} €/${baseUnit}`;
}

/**
 * Detect shrinkflation: same price but smaller quantity
 */
export interface ShrinkflationResult {
  isShrinkflation: boolean;
  priceChange: number;        // Absolute price change in €
  priceChangePercent: number; // Price change in %
  quantityChange: number;     // Quantity change in normalized units
  quantityChangePercent: number; // Quantity change in %
  hiddenInflation: number;    // Hidden inflation in % (price-per-unit increase)
}

export function detectShrinkflation(
  oldPrice: number,
  oldQuantityValue: number | undefined,
  oldQuantityUnit: QuantityUnit | undefined,
  newPrice: number,
  newQuantityValue: number | undefined,
  newQuantityUnit: QuantityUnit | undefined
): ShrinkflationResult {
  // If no quantity data, can't detect shrinkflation
  if (!oldQuantityValue || !oldQuantityUnit || !newQuantityValue || !newQuantityUnit) {
    const priceChange = newPrice - oldPrice;
    const priceChangePercent = ((newPrice / oldPrice) - 1) * 100;
    return {
      isShrinkflation: false,
      priceChange,
      priceChangePercent,
      quantityChange: 0,
      quantityChangePercent: 0,
      hiddenInflation: 0,
    };
  }

  // Calculate price per unit
  const oldPricePerUnit = calculatePricePerUnit(oldPrice, oldQuantityValue, oldQuantityUnit);
  const newPricePerUnit = calculatePricePerUnit(newPrice, newQuantityValue, newQuantityUnit);

  // Normalize quantities to compare
  const { normalized: oldNormalized } = normalizeQuantity(oldQuantityValue, oldQuantityUnit);
  const { normalized: newNormalized } = normalizeQuantity(newQuantityValue, newQuantityUnit);

  const priceChange = newPrice - oldPrice;
  const priceChangePercent = ((newPrice / oldPrice) - 1) * 100;
  const quantityChange = newNormalized - oldNormalized;
  const quantityChangePercent = ((newNormalized / oldNormalized) - 1) * 100;
  const hiddenInflation = ((newPricePerUnit / oldPricePerUnit) - 1) * 100;

  // Shrinkflation = price stays same or increases slightly, but quantity decreases
  const isShrinkflation = quantityChange < 0 && Math.abs(priceChangePercent) < 5;

  return {
    isShrinkflation,
    priceChange,
    priceChangePercent,
    quantityChange,
    quantityChangePercent,
    hiddenInflation,
  };
}

/**
 * Get available quantity units with display names
 */
export const QUANTITY_UNITS: { value: QuantityUnit; label: string }[] = [
  { value: 'g', label: 'Gramm (g)' },
  { value: 'kg', label: 'Kilogramm (kg)' },
  { value: 'ml', label: 'Milliliter (ml)' },
  { value: 'L', label: 'Liter (L)' },
  { value: 'Stk', label: 'Stück' },
];
