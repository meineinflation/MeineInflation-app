import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { VictoryLine, VictoryChart, VictoryAxis, VictoryLegend } from 'victory-native';
import { getProducts, getSettings } from '../services/database';
import { CATEGORIES } from '../types';
import {
  getTopPriceDrivers,
  getCategoryBreakdown,
  getInflationProjection,
  compareWithAverage,
  calculateInflationCostYTD,
} from '../utils/advancedStats';
import { getChronologicalPrices, calculateProductInflation } from '../utils/priceHelpers';
import { getBitcoinPrice, eurToSats, formatSats } from '../services/bitcoin';
import { isFreePremiumPeriod, checkPremiumStatus } from '../services/premiumService';
import CollapsibleSection from '../components/CollapsibleSection';

export default function StatisticsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const [currentInflation, setCurrentInflation] = useState(0);
  const [bitcoinMode, setBitcoinMode] = useState(false);
  const [btcRate, setBtcRate] = useState(null);
  const [showWeightInfo, setShowWeightInfo] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const [prods, userSettings] = await Promise.all([getProducts(), getSettings()]);
      setProducts(prods);
      setSettings(userSettings);
      
      // Bitcoin mode setup
      const isBitcoinMode = userSettings?.bitcoinStandard || false;
      setBitcoinMode(isBitcoinMode);
      
      if (isBitcoinMode) {
        try {
          const rate = await getBitcoinPrice();
          setBtcRate(rate);
        } catch (err) {
          console.error('Failed to load BTC rate:', err);
          setBtcRate(null);
        }
      }
      
      // Calculate current inflation with proper guards
      if (prods.length > 0) {
        let totalWeightedInflation = 0;
        let totalWeight = 0;
        
        prods.forEach(product => {
          const prices = getChronologicalPrices(product);
          const startPrice = prices?.startPrice || parseFloat(product.startPrice) || parseFloat(product.currentPrice) || 0;
          const currentPrice = prices?.currentPrice || parseFloat(product.currentPrice) || 0;
          const weight = parseFloat(product.weight) || 0;
          
          if (startPrice <= 0 || weight <= 0) return;
          
          const priceIncrease = ((currentPrice - startPrice) / startPrice) * 100;
          if (!isFinite(priceIncrease)) return;
          
          totalWeightedInflation += weight * priceIncrease;
          totalWeight += weight;
        });
        
        const inflation = totalWeight > 0 ? totalWeightedInflation / totalWeight : 0;
        setCurrentInflation(isFinite(inflation) ? inflation : 0);
      }
      
      // Check premium status from RevenueCat (not just local settings)
      const premiumStatus = await checkPremiumStatus();
      setIsPremium(premiumStatus);
      console.log('📊 StatisticsScreen - Premium Status from RevenueCat:', premiumStatus);
      console.log('📊 StatisticsScreen - Produkte geladen:', prods.length);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  // Helper functions for Bitcoin mode
  const formatPrice = (eurAmount, includeSign = false) => {
    const sign = includeSign && eurAmount > 0 ? '+' : '';
    
    if (bitcoinMode && btcRate) {
      try {
        const sats = eurToSats(eurAmount, btcRate);
        return sign + formatSats(sats);
      } catch (err) {
        console.error('Error converting to sats:', err);
        return `${sign}€ ${eurAmount.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      }
    }
    return `${sign}€ ${eurAmount.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getInflationColor = (value) => {
    if (bitcoinMode) {
      return value <= 0 ? '#4CAF50' : '#FF6B6B';
    }
    return value >= 0 ? '#FF6B6B' : '#4CAF50';
  };

  // Filter categories based on user selection
  const visibleCategories = CATEGORIES.filter(cat => {
    const selectedCategories = settings?.selectedCategories || [];
    return selectedCategories.length === 0 || selectedCategories.includes(cat.id);
  });

  // Calculate statistics
  const totalProducts = products.length;
  const totalWeight = products.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
  
  // Calculate tracking start date and duration for labels and projections
  const trackingInfo = products.length > 0 
    ? (() => {
        const allStartDates = products.map(p => {
          const prices = getChronologicalPrices(p);
          return prices?.startDate ? new Date(prices.startDate).getTime() : new Date(p.createdAt).getTime();
        });
        const earliestDate = new Date(Math.min(...allStartDates));
        const now = new Date();
        const monthsDiff = (now.getFullYear() - earliestDate.getFullYear()) * 12 + (now.getMonth() - earliestDate.getMonth());
        return {
          formattedDate: earliestDate.toLocaleDateString('de-DE', { month: 'short', year: 'numeric' }),
          months: Math.max(1, monthsDiff),
        };
      })()
    : null;
  const trackingStartDate = trackingInfo?.formattedDate || null;
  const trackingMonths = trackingInfo?.months || 0;
  
  // Advanced statistics (Premium)
  const topDrivers = isPremium && products.length > 0 ? getTopPriceDrivers(products, 5) : [];
  const advancedCategoryStats = isPremium && products.length > 0 ? getCategoryBreakdown(products) : [];
  const totalMonthlyExpenses = products.reduce((sum, p) => sum + p.currentPrice, 0);
  const projections = isPremium && products.length > 0 ? getInflationProjection(totalMonthlyExpenses, currentInflation, 5, trackingMonths) : [];
  const comparison = isPremium && products.length > 0 && settings?.country ? compareWithAverage(products, settings.country) : [];
  const inflationCostYTD = isPremium && products.length > 0 ? calculateInflationCostYTD(products) : null;
  
  // Debug logging for inflation cost feature
  if (isPremium && products.length > 0) {
    console.log('📊 InflationCostYTD result:', inflationCostYTD);
  }
  
  const categoryStats = visibleCategories.map(cat => {
    const categoryProducts = products.filter(p => p.category === cat.id);
    const totalWeight = categoryProducts.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
    return {
      category: cat,
      count: categoryProducts.length,
      weight: totalWeight
    };
  }).filter(item => item.count > 0).sort((a, b) => b.weight - a.weight);

  // Premium Statistics: Price Trends - use calculateProductInflation for proper unit pricing
  const priceChanges = products.map(p => {
    const prices = getChronologicalPrices(p);
    const startPrice = prices?.startPrice || p.startPrice || p.currentPrice;
    const currentPrice = prices?.currentPrice || p.currentPrice;
    // Use calculateProductInflation which respects unit pricing for Lebensmittel
    const change = calculateProductInflation(p) || 0;
    const absoluteChange = currentPrice - startPrice;
    const weight = parseFloat(p.weight) || 0;
    const impact = (weight / 100) * change;
    return {
      id: p.id,
      name: p.name,
      category: p.category,
      change: change,
      startPrice,
      currentPrice,
      absoluteChange,
      weight,
      impact
    };
  }).filter(p => Math.abs(p.change) > 0).sort((a, b) => Math.abs(b.change) - Math.abs(a.change));

  const averagePriceIncrease = products.length > 0
    ? (products.reduce((sum, p) => {
        const change = calculateProductInflation(p) || 0;
        return sum + change;
      }, 0) / products.length)
    : 0;

  // Top 5 price increases and decreases
  const topIncreases = priceChanges.filter(p => p.change > 0).slice(0, 5);
  const topDecreases = priceChanges.filter(p => p.change < 0).slice(0, 5);

  // Calculate category inflation for Free users with proper guards - uses unit pricing for Lebensmittel
  const categoryInflationStats = visibleCategories.map(cat => {
    const categoryProducts = products.filter(p => p.category === cat.id);
    if (categoryProducts.length === 0) return null;
    
    let totalWeightedInflation = 0;
    let totalWeight = 0;
    
    categoryProducts.forEach(product => {
      const weight = parseFloat(product.weight) || 0;
      if (weight <= 0) return;
      
      // Use calculateProductInflation for proper unit pricing support
      const priceIncrease = calculateProductInflation(product);
      if (priceIncrease === null || !isFinite(priceIncrease)) return;
      
      totalWeightedInflation += weight * priceIncrease;
      totalWeight += weight;
    });
    
    const inflation = totalWeight > 0 ? totalWeightedInflation / totalWeight : 0;
    
    return {
      category: cat,
      inflation: isFinite(inflation) ? inflation : 0,
      productCount: categoryProducts.length,
      totalWeight
    };
  }).filter(Boolean).sort((a, b) => b.inflation - a.inflation);

  // Top 3 for Free users, Top 5 for Premium
  const topIncreasesLimit = isPremium ? 5 : 3;
  const topDecreasesLimit = isPremium ? 5 : 3;
  const topIncreasesFree = priceChanges.filter(p => p.change > 0).slice(0, topIncreasesLimit);
  const topDecreasesFree = priceChanges.filter(p => p.change < 0).slice(0, topDecreasesLimit);

  // Bitcoin-Standard Mode: Calculate EUR vs BTC price comparison over time
  // Collects all history entries with btcRate and calculates cumulative price changes
  const btcVsEurData = bitcoinMode && products.length > 0 ? (() => {
    // Collect all history entries with btcRate across all products
    const allEntriesWithBtc = [];
    
    products.forEach(product => {
      if (!product.history || product.history.length === 0) return;
      
      product.history.forEach(entry => {
        if (entry.btcRate && entry.price > 0) {
          // Convert to sats immediately using the entry's own BTC rate
          const priceInSats = (entry.price / entry.btcRate) * 100000000;
          allEntriesWithBtc.push({
            date: new Date(entry.date),
            price: entry.price,
            priceInSats: priceInSats,
            productId: product.id,
            weight: parseFloat(product.weight) || 1,
          });
        }
      });
    });
    
    if (allEntriesWithBtc.length < 2) return null;
    
    // Sort by date
    allEntriesWithBtc.sort((a, b) => a.date.getTime() - b.date.getTime());
    
    // Group by month for cleaner chart
    const monthlyData = {};
    allEntriesWithBtc.forEach(entry => {
      const monthKey = `${entry.date.getFullYear()}-${String(entry.date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { 
          entries: [], 
          date: entry.date,
          label: entry.date.toLocaleDateString('de-DE', { month: 'short', year: '2-digit' })
        };
      }
      monthlyData[monthKey].entries.push(entry);
    });
    
    const months = Object.keys(monthlyData).sort();
    if (months.length < 2) return null;
    
    // Calculate weighted baseline from first month (both EUR and Sats)
    const firstMonthEntries = monthlyData[months[0]].entries;
    const totalFirstWeight = firstMonthEntries.reduce((sum, e) => sum + e.weight, 0);
    const baselineEur = firstMonthEntries.reduce((sum, e) => sum + e.price * e.weight, 0) / totalFirstWeight;
    const baselineSats = firstMonthEntries.reduce((sum, e) => sum + e.priceInSats * e.weight, 0) / totalFirstWeight;
    
    // Calculate percentage change for each month
    const eurData = [];
    const btcData = [];
    
    months.forEach((month, index) => {
      const monthInfo = monthlyData[month];
      const entries = monthInfo.entries;
      const totalWeight = entries.reduce((sum, e) => sum + e.weight, 0);
      
      // Weighted average price in EUR
      const avgEur = entries.reduce((sum, e) => sum + e.price * e.weight, 0) / totalWeight;
      const eurChange = ((avgEur - baselineEur) / baselineEur) * 100;
      
      // Weighted average price in Sats (each entry already converted using its own BTC rate)
      const avgSats = entries.reduce((sum, e) => sum + e.priceInSats * e.weight, 0) / totalWeight;
      const btcChange = ((avgSats - baselineSats) / baselineSats) * 100;
      
      eurData.push({ x: index + 1, y: eurChange, label: monthInfo.label });
      btcData.push({ x: index + 1, y: btcChange, label: monthInfo.label });
    });
    
    return {
      eurData,
      btcData,
      months: months.length,
      startLabel: monthlyData[months[0]].label,
      endLabel: monthlyData[months[months.length - 1]].label,
      entriesCount: allEntriesWithBtc.length,
    };
  })() : null;

  const screenWidth = Dimensions.get('window').width - 64;

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.content}>
        {/* Personal Price Change Card - FOR ALL USERS */}
        <View style={[styles.inflationCard, isDark && styles.inflationCardDark]}>
          <Text style={[styles.inflationLabel, isDark && styles.textDarkMuted]}>
            Deine Preisänderung
          </Text>
          <Text style={[styles.inflationValue, { color: getInflationColor(currentInflation) }]}>
            {currentInflation >= 0 ? '+' : ''}{currentInflation.toFixed(1)}%
          </Text>
          <Text style={[styles.inflationSubtext, isDark && styles.textDarkMuted]}>
            basierend auf {totalProducts} {totalProducts === 1 ? 'Ausgabe' : 'Ausgaben'}
            {trackingStartDate && ` seit ${trackingStartDate}`}
          </Text>
        </View>

        {/* Inflation Cost YTD - PREMIUM ONLY - shows both costs and savings */}
        {isPremium && inflationCostYTD && inflationCostYTD.totalCost !== 0 && (
          <View style={[styles.inflationCostCard, isDark && styles.inflationCostCardDark]}>
            <View style={styles.inflationCostHeader}>
              <Ionicons 
                name={inflationCostYTD.totalCost > 0 ? "flame" : "trending-down"} 
                size={24} 
                color={inflationCostYTD.totalCost > 0 ? "#FF6B6B" : "#4CAF50"} 
              />
              <Text style={[styles.inflationCostTitle, isDark && styles.textDark]}>
                {inflationCostYTD.totalCost > 0 ? 'Teuerung' : 'Ersparnis'} {inflationCostYTD.currentYear} bisher
              </Text>
            </View>
            <Text style={[styles.inflationCostAmount, { color: inflationCostYTD.totalCost > 0 ? '#FF6B6B' : '#4CAF50' }]}>
              {inflationCostYTD.totalCost > 0 ? '+' : ''}{inflationCostYTD.totalCost.toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} €
            </Text>
            <Text style={[styles.inflationCostSubtitle, isDark && styles.textDarkMuted]}>
              {inflationCostYTD.totalCost > 0 
                ? 'Das hat dich die Teuerung dieses Jahr gekostet'
                : 'Das hast du durch niedrigere Preise gespart'}
            </Text>
            <Text style={[styles.inflationCostDetails, isDark && styles.textDarkMuted]}>
              {Math.abs(inflationCostYTD.perMonth).toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} € pro Monat · {Math.abs(inflationCostYTD.perDay).toLocaleString('de-DE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} € pro Tag
            </Text>
            <View style={styles.inflationCostFooter}>
              <Ionicons name="information-circle-outline" size={14} color="#999" />
              <Text style={[styles.inflationCostHint, isDark && styles.textDarkMuted]}>
                {inflationCostYTD.dataQuality === 'insufficient' 
                  ? 'Wird mit mehr Daten genauer'
                  : inflationCostYTD.dataQuality === 'limited' 
                    ? 'Wird mit mehr Daten genauer'
                    : 'Basierend auf deinen Daten'}
              </Text>
            </View>
          </View>
        )}

        {/* Overview Cards */}
        <View style={styles.overviewRow}>
          <View style={[styles.overviewCard, isDark && styles.overviewCardDark]}>
            <Ionicons name="receipt-outline" size={32} color="#4CAF50" />
            <Text style={[styles.overviewNumber, isDark && styles.textDark]}>{totalProducts}</Text>
            <Text style={[styles.overviewLabel, isDark && styles.textDarkMuted]}>Artikel</Text>
          </View>
          <TouchableOpacity 
            style={[styles.overviewCard, isDark && styles.overviewCardDark]}
            onPress={() => setShowWeightInfo(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="help-circle-outline" size={16} color="#999" style={styles.helpIcon} />
            <Ionicons name="pie-chart-outline" size={32} color={totalWeight > 120 || totalWeight < 80 ? '#FF9800' : '#2196F3'} />
            <Text style={[styles.overviewNumber, isDark && styles.textDark, totalWeight > 120 || totalWeight < 80 ? { color: '#FF9800' } : null]}>{totalWeight.toFixed(0)}%</Text>
            <Text style={[styles.overviewLabel, isDark && styles.textDarkMuted]}>Gesamt-Gewichtung</Text>
          </TouchableOpacity>
        </View>

        {/* Weight Info Modal */}
        <Modal
          visible={showWeightInfo}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowWeightInfo(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.infoModalContent, isDark && styles.infoModalContentDark]}>
              <ScrollView style={styles.infoModalScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.infoModalHeader}>
                  <Ionicons name="pie-chart" size={28} color={totalWeight > 120 || totalWeight < 80 ? '#FF9800' : '#2196F3'} />
                  <Text style={[styles.infoModalTitle, isDark && styles.textDark]}>Gesamt-Gewichtung: {totalWeight.toFixed(0)}%</Text>
                </View>
                
                {totalWeight > 120 && (
                  <View style={styles.weightWarningBox}>
                    <Ionicons name="warning" size={20} color="#FF9800" />
                    <Text style={styles.weightWarningText}>
                      Deine Gewichtung liegt bei {totalWeight.toFixed(0)}% - das ist normal, wenn du viele Einzelprodukte trackst (z.B. Milch 3% + Butter 2% + Brot 2% ...).
                    </Text>
                  </View>
                )}
                
                {totalWeight < 80 && (
                  <View style={styles.weightWarningBox}>
                    <Ionicons name="information-circle" size={20} color="#2196F3" />
                    <Text style={styles.weightWarningText}>
                      Deine Gewichtung liegt bei {totalWeight.toFixed(0)}% - du trackst noch nicht alle Ausgabenbereiche.
                    </Text>
                  </View>
                )}
                
                <Text style={[styles.infoModalText, isDark && styles.textDarkMuted]}>
                  Die Gesamt-Gewichtung zeigt, wie viel Prozent deines typischen Monatsbudgets du erfasst hast.
                </Text>
                <Text style={[styles.infoModalText, isDark && styles.textDarkMuted, { marginTop: 10 }]}>
                  <Text style={{ fontWeight: '600' }}>100% = ideal</Text> - dann bilden deine Gewichtungen ein vollständiges Haushaltsbudget ab.
                </Text>
                <Text style={[styles.infoModalText, isDark && styles.textDarkMuted, { marginTop: 10 }]}>
                  <Text style={{ fontWeight: '600' }}>Über 100%?</Text> Das passiert, wenn du viele Lebensmittel einzeln trackst. Die Auto-Gewichtung gibt jedem Produkt einen festen Anteil (Milch 3%, Butter 2%, etc.) - bei vielen Produkten addiert sich das.
                </Text>
                <Text style={[styles.infoModalText, isDark && styles.textDarkMuted, { marginTop: 10 }]}>
                  <Text style={{ fontWeight: '600' }}>Ist das schlimm?</Text> Nein! Deine Inflationsrate wird trotzdem korrekt berechnet. Die Gewichtungen sind relativ zueinander, nicht absolut.
                </Text>
                <Text style={[styles.infoModalHint, isDark && styles.textDarkMuted]}>
                  Tipp: Du kannst einzelne Gewichtungen manuell anpassen, indem du auf ein Produkt tippst und den Wert änderst.
                </Text>
              </ScrollView>
              <TouchableOpacity 
                style={styles.infoModalButton}
                onPress={() => setShowWeightInfo(false)}
              >
                <Text style={styles.infoModalButtonText}>Verstanden</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Bitcoin-Standard: EUR vs BTC Chart - Only visible in Bitcoin Mode */}
        {bitcoinMode && btcVsEurData && (
          <CollapsibleSection 
            title="Teuerung EUR vs. BTC"
            icon="logo-bitcoin" 
            iconColor="#F7931A"
            defaultExpanded={true}
          >
            <Text style={[styles.sectionSubtitle, isDark && styles.textDarkMuted, { marginBottom: 4 }]}>
              Preisentwicklung: Euro vs. Satoshis
            </Text>
            <Text style={[styles.btcChartHint, isDark && styles.textDarkMuted]}>
              {btcVsEurData.startLabel} bis {btcVsEurData.endLabel} ({btcVsEurData.entriesCount} Einträge)
            </Text>
            
            <View style={styles.btcChartContainer}>
              <VictoryChart
                width={screenWidth}
                height={200}
                padding={{ top: 30, bottom: 40, left: 50, right: 20 }}
              >
                <VictoryLegend
                  x={screenWidth / 2 - 80}
                  y={0}
                  orientation="horizontal"
                  gutter={20}
                  style={{
                    labels: { fill: isDark ? '#AAA' : '#666', fontSize: 11 }
                  }}
                  data={[
                    { name: "EUR", symbol: { fill: "#FF6B6B" } },
                    { name: "Satoshis", symbol: { fill: "#F7931A" } }
                  ]}
                />
                <VictoryAxis
                  tickFormat={(t) => btcVsEurData.eurData[t - 1]?.label || ''}
                  style={{
                    axis: { stroke: isDark ? '#555' : '#CCC' },
                    tickLabels: { fill: isDark ? '#AAA' : '#666', fontSize: 10, angle: -30 },
                    grid: { stroke: 'transparent' }
                  }}
                />
                <VictoryAxis
                  dependentAxis
                  tickFormat={(t) => `${t > 0 ? '+' : ''}${t.toFixed(0)}%`}
                  style={{
                    axis: { stroke: isDark ? '#555' : '#CCC' },
                    tickLabels: { fill: isDark ? '#AAA' : '#666', fontSize: 10 },
                    grid: { stroke: isDark ? '#333' : '#EEE', strokeDasharray: '3,3' }
                  }}
                />
                <VictoryLine
                  data={btcVsEurData.eurData}
                  style={{
                    data: { stroke: "#FF6B6B", strokeWidth: 2.5 }
                  }}
                />
                <VictoryLine
                  data={btcVsEurData.btcData}
                  style={{
                    data: { stroke: "#F7931A", strokeWidth: 2.5 }
                  }}
                />
              </VictoryChart>
            </View>
            
            <View style={styles.btcChartExplanation}>
              <Ionicons name="information-circle" size={16} color="#F7931A" />
              <Text style={[styles.btcChartExplanationText, isDark && styles.textDarkMuted]}>
                EUR zeigt Inflation, Satoshis zeigen deflationäre Kaufkraft. Mit jedem Preis-Update wird das Chart genauer.
              </Text>
            </View>
          </CollapsibleSection>
        )}
        
        {/* Bitcoin Mode: Show hint when no BTC data yet */}
        {bitcoinMode && !btcVsEurData && products.length > 0 && (
          <View style={[styles.btcHintCard, isDark && styles.btcHintCardDark]}>
            <Ionicons name="logo-bitcoin" size={24} color="#F7931A" />
            <Text style={[styles.btcHintText, isDark && styles.textDarkMuted]}>
              Teuerung EUR vs. BTC: Wird sichtbar, sobald du neue Preise einträgst. Mit jedem Update wird das Diagramm genauer.
            </Text>
          </View>
        )}

        {/* Price Trends - FOR ALL USERS (Free: Top 3, Premium: Top 5) */}
        <CollapsibleSection 
          title={trackingStartDate ? `Preisentwicklung seit ${trackingStartDate}` : "Preisentwicklung"}
          icon="trending-up" 
          iconColor="#FF9800"
          defaultExpanded={false}
        >
          {priceChanges.length > 0 ? (
            <>
              <View style={styles.statsOverview}>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: getInflationColor(averagePriceIncrease) }]}>
                    {averagePriceIncrease >= 0 ? '+' : ''}{averagePriceIncrease.toFixed(1)}%
                  </Text>
                  <Text style={[styles.statLabel, isDark && styles.textDarkMuted]}>
                    Ø Änderung
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#2196F3' }]}>
                    {priceChanges.length}
                  </Text>
                  <Text style={[styles.statLabel, isDark && styles.textDarkMuted]}>
                    mit Änderungen
                  </Text>
                </View>
              </View>

              {/* Top Price Increases */}
              {topIncreasesFree.length > 0 && (
                <>
                  <Text style={[styles.trendSectionTitle, isDark && styles.textDark]}>
                    Größte Preissteigerungen
                  </Text>
                  {topIncreasesFree.map((item, index) => {
                    const cat = CATEGORIES.find(c => c.id === item.category);
                    return (
                      <TouchableOpacity 
                        key={`inc-${index}`} 
                        style={[styles.trendItem, isDark && styles.trendItemDark, isPremium && styles.trendItemExpanded]}
                        onPress={() => {
                          const category = CATEGORIES.find(c => c.id === item.category);
                          if (category) {
                            navigation.navigate('CategoryDetail', { 
                              category, 
                              viewProductId: item.id 
                            });
                          }
                        }}
                        activeOpacity={0.7}
                      >
                        <View style={styles.trendLeft}>
                          <Ionicons name={cat?.iconName || 'pricetag'} size={20} color={cat?.color || '#999'} />
                          {isPremium ? (
                            <View style={styles.trendTextContainer}>
                              <Text style={[styles.trendNamePremium, isDark && styles.textDark]} numberOfLines={1}>
                                {item.name}
                              </Text>
                              <View style={styles.trendDetails}>
                                <Text style={[styles.trendDetailText, isDark && styles.textDarkMuted]}>
                                  {formatPrice(item.absoluteChange, true)} ({item.impact.toFixed(1)}pp)
                                </Text>
                              </View>
                            </View>
                          ) : (
                            <Text style={[styles.trendName, isDark && styles.textDark]} numberOfLines={1}>
                              {item.name}
                            </Text>
                          )}
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Text style={[styles.trendChange, { color: getInflationColor(item.change) }]}>
                            +{item.change.toFixed(1)}%
                          </Text>
                          <Ionicons name="chevron-forward" size={16} color={isDark ? '#666' : '#999'} style={{ marginLeft: 4 }} />
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </>
              )}

              {/* Top Price Decreases */}
              {topDecreasesFree.length > 0 && (
                <>
                  <Text style={[styles.trendSectionTitle, isDark && styles.textDark, { marginTop: 15 }]}>
                    Größte Preissenkungen
                  </Text>
                  {topDecreasesFree.map((item, index) => {
                    const cat = CATEGORIES.find(c => c.id === item.category);
                    return (
                      <TouchableOpacity 
                        key={`dec-${index}`} 
                        style={[styles.trendItem, isDark && styles.trendItemDark, isPremium && styles.trendItemExpanded]}
                        onPress={() => {
                          const category = CATEGORIES.find(c => c.id === item.category);
                          if (category) {
                            navigation.navigate('CategoryDetail', { 
                              category, 
                              viewProductId: item.id 
                            });
                          }
                        }}
                        activeOpacity={0.7}
                      >
                        <View style={styles.trendLeft}>
                          <Ionicons name={cat?.iconName || 'pricetag'} size={20} color={cat?.color || '#999'} />
                          {isPremium ? (
                            <View style={styles.trendTextContainer}>
                              <Text style={[styles.trendNamePremium, isDark && styles.textDark]} numberOfLines={1}>
                                {item.name}
                              </Text>
                              <View style={styles.trendDetails}>
                                <Text style={[styles.trendDetailText, isDark && styles.textDarkMuted]}>
                                  {formatPrice(item.absoluteChange, true)} ({item.impact.toFixed(1)}pp)
                                </Text>
                              </View>
                            </View>
                          ) : (
                            <Text style={[styles.trendName, isDark && styles.textDark]} numberOfLines={1}>
                              {item.name}
                            </Text>
                          )}
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Text style={[styles.trendChange, { color: getInflationColor(item.change) }]}>
                            {item.change.toFixed(1)}%
                          </Text>
                          <Ionicons name="chevron-forward" size={16} color={isDark ? '#666' : '#999'} style={{ marginLeft: 4 }} />
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </>
              )}
            </>
          ) : (
            <Text style={[styles.emptyText, isDark && styles.textDarkMuted]}>
              Noch keine Preisänderungen erfasst. Aktualisiere deine Ausgaben, um Trends zu sehen!
            </Text>
          )}
        </CollapsibleSection>

        {/* Category Inflation - FOR ALL USERS */}
        {categoryInflationStats.length > 0 && (
          <CollapsibleSection 
            title={trackingStartDate ? `Preisänderung pro Kategorie seit ${trackingStartDate}` : "Preisänderung pro Kategorie"}
            icon="pie-chart" 
            iconColor="#9C27B0"
            defaultExpanded={false}
          >
            {categoryInflationStats.map((stat, index) => (
              <View key={index} style={[styles.categoryInflationRow, isDark && styles.categoryInflationRowDark]}>
                <View style={styles.categoryInflationLeft}>
                  <View style={[styles.categoryIconSmall, { backgroundColor: stat.category.color + '20' }]}>
                    <Ionicons name={stat.category.iconName} size={20} color={stat.category.color} />
                  </View>
                  <View style={styles.categoryInflationInfo}>
                    <Text style={[styles.categoryInflationName, isDark && styles.textDark]}>
                      {stat.category.name}
                    </Text>
                    <Text style={[styles.categoryInflationCount, isDark && styles.textDarkMuted]}>
                      {stat.productCount} {stat.productCount === 1 ? 'Ausgabe' : 'Ausgaben'}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.categoryInflationValue, { color: getInflationColor(stat.inflation) }]}>
                  {stat.inflation >= 0 ? '+' : ''}{stat.inflation.toFixed(1)}%
                </Text>
              </View>
            ))}
          </CollapsibleSection>
        )}

        {/* PREMIUM FEATURES SECTION */}
        {isPremium ? (
          // Premium is enabled - Show advanced statistics
          <>

            {/* 5-Year Projection */}
            {projections.length > 0 && (
              <CollapsibleSection 
                title="5-Jahres-Prognose" 
                icon="calendar" 
                iconColor="#2196F3"
                defaultExpanded={false}
                badge={{ text: 'Premium', color: '#9C27B0' }}
              >
                <Text style={[styles.sectionSubtitle, isDark && styles.textDarkMuted, { marginBottom: 8 }]}>
                  Basierend auf {projections[0]?.annualRate?.toFixed(1)}% jährlicher Preissteigerung
                </Text>
                {trackingMonths < 12 && (
                  <View style={[styles.projectionWarning, { marginBottom: 12 }]}>
                    <Ionicons name="information-circle" size={16} color="#FF9800" />
                    <Text style={styles.projectionWarningText}>
                      Prognose basiert auf {trackingMonths} Monat{trackingMonths !== 1 ? 'en' : ''} Daten - wird mit mehr Daten genauer
                    </Text>
                  </View>
                )}
                
                <View style={styles.projectionCard}>
                  <Text style={[styles.projectionLabel, isDark && styles.textDarkMuted]}>
                    Aktuelle monatliche Ausgaben:
                  </Text>
                  <Text style={[styles.projectionValue, isDark && styles.textDark]}>
                    {formatPrice(totalMonthlyExpenses)}
                  </Text>
                </View>
                
                {projections.map((proj, index) => (
                  <View key={index} style={styles.projectionCard}>
                    <View style={styles.projectionHeader}>
                      <Text style={[styles.projectionYear, isDark && styles.textDark]}>
                        Jahr {proj.year}:
                      </Text>
                      <Text style={[styles.projectionAmount, isDark && styles.textDark]}>
                        {formatPrice(proj.monthlyExpenses)}/Monat
                      </Text>
                    </View>
                    <Text style={styles.projectionIncrease}>
                      {formatPrice(proj.yearlyIncrease, true)}/Monat
                    </Text>
                  </View>
                ))}
                
                <View style={styles.warningBox}>
                  <View style={styles.warningContent}>
                    <View style={styles.warningRow}>
                      <Ionicons name="warning" size={18} color="#FF6B6B" />
                      <Text style={[styles.warningText, isDark && styles.textDark]}>
                        Zusätzlicher Bedarf in 5 Jahren:
                      </Text>
                    </View>
                    <Text style={styles.warningAmount}>
                      {formatPrice(projections[4].yearlyIncrease * 12, true)} / Jahr
                    </Text>
                    <View style={styles.warningDivider} />
                    <Text style={[styles.warningHint, isDark && styles.textDarkMuted]}>
                      Deine Einnahmen müssten jährlich um{' '}
                      <Text style={styles.warningPercentage}>
                        {((Math.pow(projections[4].monthlyExpenses / totalMonthlyExpenses, 1/5) - 1) * 100).toFixed(1).replace('.', ',')}%
                      </Text>{' '}
                      steigen, um deine Kaufkraft zu erhalten.
                    </Text>
                  </View>
                </View>
              </CollapsibleSection>
            )}

            {/* Comparison with Average */}
            {comparison.length > 0 && (
              <CollapsibleSection 
                title={`Vergleich mit Durchschnitt (${settings?.country || 'AT'})`}
                icon="bar-chart" 
                iconColor="#4CAF50"
                defaultExpanded={false}
                badge={{ text: 'Premium', color: '#9C27B0' }}
              >
                <Text style={[styles.sectionSubtitle, isDark && styles.textDarkMuted, { marginBottom: 12 }]}>
                  Wie unterscheidet sich deine Ausgabenstruktur?
                </Text>
                
                {comparison.map((comp, index) => (
                  <View key={index} style={styles.comparisonCard}>
                    <View style={[styles.comparisonDot, { backgroundColor: comp.color }]} />
                    <View style={styles.comparisonContent}>
                      <Text style={[styles.comparisonCategory, isDark && styles.textDark]}>
                        {comp.category}
                      </Text>
                      <View style={styles.comparisonValues}>
                        <Text style={[styles.comparisonText, isDark && styles.textDarkMuted]}>
                          Du: {comp.userWeight}% • Ø: {comp.avgWeight}%
                        </Text>
                        {comp.difference !== 0 && (
                          <Text style={[
                            styles.comparisonDiff,
                            { color: comp.difference > 0 ? '#F44336' : '#4CAF50' }
                          ]}>
                            {comp.difference > 0 ? '+' : ''}{comp.difference}%
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                ))}
              </CollapsibleSection>
            )}

          </>
        ) : (
          // Premium is disabled - Show info card
          <View style={[styles.premiumCard, isDark && styles.premiumCardDark]}>
            <View style={styles.premiumBadge}>
              <Ionicons name="star" size={18} color="#FFF" />
              <Text style={styles.premiumBadgeText}>PREMIUM</Text>
            </View>
            <Text style={[styles.premiumTitle, isDark && styles.textDark]}>
              Erweiterte Analysen
            </Text>
            <Text style={[styles.premiumText, isDark && styles.textDarkMuted]}>
              Schalte Premium frei für:{'\n\n'}
              Top 5 statt Top 3 Preisänderungen{'\n'}
              Top Preistreiber mit Impact-Analyse{'\n'}
              5-Jahres-Budgetprognose{'\n'}
              Vergleich mit Durchschnitt (AT/DE)
            </Text>
            <TouchableOpacity 
              style={styles.premiumButton}
              onPress={() => {
                if (isFreePremiumPeriod()) {
                  navigation.navigate('Settings');
                } else {
                  navigation.navigate('Premium');
                }
              }}
            >
              <Ionicons name={isFreePremiumPeriod() ? "settings-outline" : "star"} size={20} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.premiumButtonText}>{isFreePremiumPeriod() ? 'Zu den Einstellungen' : 'Premium freischalten'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  content: {
    padding: 15,
  },
  inflationCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  inflationCardDark: {
    backgroundColor: '#1e1e1e',
  },
  inflationCostCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  inflationCostCardDark: {
    backgroundColor: '#1e1e1e',
  },
  inflationCostHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inflationCostTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  inflationCostAmount: {
    fontSize: 42,
    fontWeight: '700',
    color: '#FF6B6B',
    marginBottom: 8,
  },
  inflationCostSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  inflationCostDetails: {
    fontSize: 15,
    color: '#888',
    marginBottom: 16,
  },
  inflationCostFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  inflationCostHint: {
    fontSize: 12,
    color: '#999',
    marginLeft: 6,
    fontStyle: 'italic',
  },
  inflationLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  inflationValue: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  inflationSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  headerCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerCardDark: {
    backgroundColor: '#1e1e1e',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  overviewCardDark: {
    backgroundColor: '#1e1e1e',
  },
  overviewNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  overviewLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  weightWarning: {
    fontSize: 10,
    color: '#FF9800',
    marginTop: 4,
    fontWeight: '500',
  },
  weightWarningBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  weightWarningText: {
    flex: 1,
    fontSize: 13,
    color: '#E65100',
    marginLeft: 8,
    lineHeight: 18,
  },
  helpIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  infoModalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 25,
    width: '100%',
    maxWidth: 340,
    maxHeight: '80%',
  },
  infoModalScroll: {
    flexGrow: 0,
  },
  infoModalContentDark: {
    backgroundColor: '#1e1e1e',
  },
  infoModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  infoModalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginLeft: 12,
  },
  infoModalText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
  },
  infoModalHint: {
    fontSize: 13,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  infoModalButton: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  infoModalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionDark: {
    backgroundColor: '#1e1e1e',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  pieContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryRowDark: {
    borderBottomColor: '#333',
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconSmall: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  categoryCount: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  categoryRight: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  categoryWeight: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  progressBarContainer: {
    width: 80,
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  categoryInflationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryInflationRowDark: {
    borderBottomColor: '#333',
  },
  categoryInflationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryInflationInfo: {
    flex: 1,
  },
  categoryInflationName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  categoryInflationCount: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  categoryInflationValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  premiumCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  premiumCardDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#FFA000',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 15,
  },
  premiumBadgeText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 5,
    letterSpacing: 1,
  },
  premiumTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  premiumText: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 20,
  },
  premiumButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginTop: 10,
  },
  premiumButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  premiumActiveHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 10,
  },
  premiumActiveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
    marginLeft: 8,
  },
  premiumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    alignSelf: 'stretch',
  },
  statsOverview: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  trendSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 10,
    marginBottom: 10,
  },
  trendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 8,
  },
  trendItemExpanded: {
    paddingVertical: 12,
  },
  trendItemDark: {
    backgroundColor: '#2a2a2a',
  },
  trendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  trendTextContainer: {
    flex: 1,
    marginLeft: 8,
  },
  trendDetails: {
    marginTop: 2,
  },
  trendDetailText: {
    fontSize: 12,
    color: '#666',
  },
  trendName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginLeft: 10,
    flex: 1,
  },
  trendNamePremium: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  trendChange: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  projectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginTop: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  projectionButtonDark: {
    backgroundColor: '#1e1e1e',
    borderColor: '#FF6B6B',
  },
  projectionButtonContent: {
    flex: 1,
    marginLeft: 15,
  },
  projectionButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  projectionButtonSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  textDark: {
    color: '#e0e0e0',
  },
  textDarkMuted: {
    color: '#999',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  driverCard: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  driverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  driverRank: {
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 10,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  driverCategory: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  driverStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  driverStatItem: {
    flex: 1,
  },
  driverStatLabel: {
    fontSize: 12,
    color: '#666',
  },
  driverStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
  },
  advancedCategoryCard: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  advancedCategoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  advancedCategoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  categoryInflation: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  advancedCategoryDetails: {
    marginLeft: 22,
  },
  advancedCategoryDetailText: {
    fontSize: 13,
    color: '#666',
  },
  projectionWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
  },
  projectionWarningText: {
    flex: 1,
    fontSize: 12,
    color: '#E65100',
    marginLeft: 8,
  },
  projectionCard: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  projectionLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  projectionValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  projectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  projectionYear: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  projectionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  projectionIncrease: {
    fontSize: 13,
    color: '#F44336',
    marginTop: 4,
  },
  warningBox: {
    backgroundColor: '#FF6B6B15',
    padding: 16,
    borderRadius: 12,
    marginTop: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  warningContent: {
    flex: 1,
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  warningText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  warningAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F44336',
    marginBottom: 12,
  },
  warningDivider: {
    height: 1,
    backgroundColor: '#FF6B6B30',
    marginBottom: 12,
  },
  warningHint: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  warningPercentage: {
    fontWeight: 'bold',
    color: '#F44336',
  },
  comparisonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  comparisonDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  comparisonContent: {
    flex: 1,
  },
  comparisonCategory: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  comparisonValues: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  comparisonText: {
    fontSize: 13,
    color: '#666',
  },
  comparisonDiff: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  btcChartHint: {
    fontSize: 12,
    color: '#888',
    marginBottom: 12,
  },
  btcChartContainer: {
    marginHorizontal: -16,
    alignItems: 'center',
  },
  btcChartExplanation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F7931A15',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    gap: 8,
  },
  btcChartExplanationText: {
    flex: 1,
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  btcHintCard: {
    backgroundColor: '#F7931A10',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F7931A30',
  },
  btcHintCardDark: {
    backgroundColor: '#F7931A15',
    borderColor: '#F7931A40',
  },
  btcHintText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
});
