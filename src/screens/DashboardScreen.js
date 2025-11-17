import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme, RefreshControl, Share } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getProducts } from '../services/database';
import { getInflationData, getInflationColor } from '../services/inflation';
import i18n from '../utils/i18n';

export default function DashboardScreen() {
  const [products, setProducts] = useState([]);
  const [inflationData, setInflationData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [country, setCountry] = useState('AT');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const settings = await require('../services/database').getSettings();
      console.log('[Dashboard] Settings loaded:', settings.country);
      setCountry(settings.country);
      
      const prods = await getProducts();
      setProducts(prods);
      
      if (prods.length > 0) {
        const data = await getInflationData(prods, settings.country);
        console.log('[Dashboard] Inflation data loaded:', data.country, data.officialRate);
        setInflationData(data);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleShare = async () => {
    if (!inflationData) return;
    
    const countryLabel = country === 'AT' ? 'AT' : 'DE';
    const shareText = `Meine persönliche Inflationsrate: ${inflationData.personalRate.toFixed(1)}%\nOffizielle ${countryLabel}-Rate: ${inflationData.officialRate.toFixed(1)}%\n\nTracke deine Inflation mit MeineInflation!`;
    
    try {
      await Share.share({
        message: shareText,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };


  return (
    <ScrollView 
      style={[styles.container, isDark && styles.containerDark]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.scoreContainer}>
        <Text style={[styles.scoreLabel, isDark && styles.textDark]}>
          {i18n.t('dashboard.yourInflation')}
        </Text>
        <Text 
          style={[
            styles.scoreValue, 
            { color: inflationData ? getInflationColor(inflationData.personalRate) : '#999' }
          ]}
        >
          {inflationData ? `${inflationData.personalRate.toFixed(1)}%` : '—'}
        </Text>
        <Text style={[styles.officialRate, isDark && styles.textDark]}>
          Offiziell {country}: {inflationData ? `${inflationData.officialRate.toFixed(1)}%` : '—'}
        </Text>
      </View>

      {inflationData && (
        <View style={[styles.comparisonContainer, isDark && styles.comparisonContainerDark]}>
          <Text style={[styles.comparisonTitle, isDark && styles.textDark]}>
            {i18n.t('dashboard.comparison')}
          </Text>
          <View style={styles.comparisonRow}>
            <View style={styles.comparisonItem}>
              <Text style={[styles.comparisonLabel, isDark && styles.textDark]}>
                {i18n.t('dashboard.yourInflation')}
              </Text>
              <Text style={[styles.comparisonValue, { color: getInflationColor(inflationData.personalRate) }]}>
                {inflationData.personalRate.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.comparisonDivider} />
            <View style={styles.comparisonItem}>
              <Text style={[styles.comparisonLabel, isDark && styles.textDark]}>
                {i18n.t('dashboard.officialRate')}
              </Text>
              <Text style={[styles.comparisonValue, { color: getInflationColor(inflationData.officialRate) }]}>
                {inflationData.officialRate.toFixed(1)}%
              </Text>
            </View>
          </View>
          <View style={styles.differenceContainer}>
            <Text style={[styles.differenceText, isDark && styles.textDark]}>
              {inflationData.personalRate > inflationData.officialRate 
                ? `${i18n.t('dashboard.higherThanOfficial')} ${(inflationData.personalRate - inflationData.officialRate).toFixed(1)}%`
                : inflationData.personalRate < inflationData.officialRate
                ? `${i18n.t('dashboard.lowerThanOfficial')} ${(inflationData.officialRate - inflationData.personalRate).toFixed(1)}%`
                : i18n.t('dashboard.sameAsOfficial')}
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity 
        style={styles.shareButton}
        onPress={handleShare}
        disabled={!inflationData}
      >
        <Text style={styles.shareButtonText}>{i18n.t('common.share')}</Text>
      </TouchableOpacity>

      <View style={styles.breakdown}>
        <Text style={[styles.breakdownTitle, isDark && styles.textDark]}>
          {i18n.t('dashboard.breakdown')}
        </Text>
        {products.length === 0 ? (
          <Text style={[styles.noProducts, isDark && styles.textDark]}>
            {i18n.t('dashboard.noProducts')}
          </Text>
        ) : (
          products.map(product => {
            const inflation = ((product.currentPrice / product.startPrice) - 1) * 100;
            return (
              <View key={product.id} style={[styles.productItem, isDark && styles.productItemDark]}>
                <View style={styles.productInfo}>
                  <Text style={[styles.productName, isDark && styles.textDark]}>{product.name}</Text>
                  <Text style={[styles.productPrice, isDark && styles.textDark]}>
                    €{product.currentPrice.toFixed(2)} ({product.unit})
                  </Text>
                </View>
                <Text style={[styles.productInflation, { color: getInflationColor(inflation) }]}>
                  {inflation >= 0 ? '+' : ''}{inflation.toFixed(1)}%
                </Text>
              </View>
            );
          })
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
  scoreContainer: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  scoreLabel: {
    fontSize: 18,
    color: '#666',
    marginBottom: 10,
  },
  scoreValue: {
    fontSize: 64,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  officialRate: {
    fontSize: 16,
    color: '#999',
  },
  textDark: {
    color: '#e0e0e0',
  },
  comparisonContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10,
    padding: 20,
  },
  comparisonContainerDark: {
    backgroundColor: '#1e1e1e',
  },
  comparisonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 15,
  },
  comparisonItem: {
    flex: 1,
    alignItems: 'center',
  },
  comparisonDivider: {
    width: 1,
    height: 60,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 15,
  },
  comparisonLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  comparisonValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  differenceContainer: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  differenceText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  shareButton: {
    backgroundColor: '#FF6B6B',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  breakdown: {
    padding: 20,
  },
  breakdownTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  noProducts: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
  },
  productItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
  },
  productItemDark: {
    backgroundColor: '#1e1e1e',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    color: '#666',
  },
  productInflation: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
