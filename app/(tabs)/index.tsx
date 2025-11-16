import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme, RefreshControl, Share } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getProducts } from '../../src/services/database';
import { getInflationData, getInflationColor } from '../../src/services/inflation';
import { Product, InflationData } from '../../src/types';
import i18n from '../../src/utils/i18n';
import { VictoryLine, VictoryChart, VictoryTheme, VictoryAxis } from 'victory-native';

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [inflationData, setInflationData] = useState<InflationData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const prods = await getProducts();
      setProducts(prods);
      
      if (prods.length > 0) {
        const data = await getInflationData(prods);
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
    
    const shareText = `Meine persönliche Inflationsrate: ${inflationData.personalRate.toFixed(1)}%\nOffizielle AT-Rate: ${inflationData.officialRate.toFixed(1)}%\n\nTracke deine Inflation mit MeineInflation!`;
    
    try {
      await Share.share({
        message: shareText,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const getChartData = () => {
    if (products.length === 0) return [];
    
    const dateInflationMap = new Map<string, { totalWeightedInflation: number; totalWeight: number }>();
    
    products.forEach(product => {
      product.history.forEach(historyPoint => {
        const inflation = ((historyPoint.price / product.startPrice) - 1) * 100;
        const weightedInflation = inflation * product.weight;
        
        const existing = dateInflationMap.get(historyPoint.date);
        if (existing) {
          existing.totalWeightedInflation += weightedInflation;
          existing.totalWeight += product.weight;
        } else {
          dateInflationMap.set(historyPoint.date, {
            totalWeightedInflation: weightedInflation,
            totalWeight: product.weight,
          });
        }
      });
    });
    
    const sortedDates = Array.from(dateInflationMap.entries())
      .map(([date, data]) => ({
        date,
        inflation: data.totalWeight > 0 ? data.totalWeightedInflation / data.totalWeight : 0,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-30);
    
    return sortedDates.map((point, index) => ({
      x: index,
      y: point.inflation,
    }));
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
          {i18n.t('dashboard.officialRate')}: {inflationData ? `${inflationData.officialRate.toFixed(1)}%` : '—'}
        </Text>
      </View>

      {products.length > 0 && getChartData().length > 0 && (
        <View style={[styles.chartContainer, isDark && styles.chartContainerDark]}>
          <VictoryChart 
            theme={VictoryTheme.material}
            height={200}
            padding={{ top: 20, bottom: 40, left: 50, right: 20 }}
          >
            <VictoryAxis 
              style={{
                axis: { stroke: isDark ? '#666' : '#ccc' },
                tickLabels: { fill: isDark ? '#ccc' : '#666', fontSize: 10 },
              }}
            />
            <VictoryAxis 
              dependentAxis
              style={{
                axis: { stroke: isDark ? '#666' : '#ccc' },
                tickLabels: { fill: isDark ? '#ccc' : '#666', fontSize: 10 },
              }}
            />
            <VictoryLine
              data={getChartData()}
              style={{
                data: { stroke: '#FF6B6B', strokeWidth: 2 },
              }}
            />
          </VictoryChart>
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
  chartContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10,
    padding: 10,
  },
  chartContainerDark: {
    backgroundColor: '#1e1e1e',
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
