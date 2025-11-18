import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme, RefreshControl, Share, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { VictoryPie } from 'victory-native';
import { getProducts } from '../services/database';
import { getInflationData, getInflationColor } from '../services/inflation';
import { CATEGORIES } from '../types';
import i18n from '../utils/i18n';

export default function DashboardScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [inflationData, setInflationData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [country, setCountry] = useState('AT');
  const [categoryData, setCategoryData] = useState([]);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const settings = await require('../services/database').getSettings();
      setCountry(settings.country);
      
      const prods = await getProducts();
      setProducts(prods);
      
      if (prods.length > 0) {
        const data = await getInflationData(prods, settings.country);
        setInflationData(data);
        
        // Calculate category breakdown
        const catData = CATEGORIES.map(cat => {
          const categoryProducts = prods.filter(p => p.category === cat.id);
          const totalWeight = categoryProducts.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
          return {
            category: cat,
            weight: totalWeight,
            count: categoryProducts.length
          };
        }).filter(item => item.weight > 0); // Only show categories with weight > 0
        
        setCategoryData(catData);
      } else {
        setCategoryData([]);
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
        {inflationData && (
          <Text style={[styles.differenceText, isDark && styles.textDark]}>
            {inflationData.personalRate > inflationData.officialRate 
              ? `${i18n.t('dashboard.higherThanOfficial')} ${(inflationData.personalRate - inflationData.officialRate).toFixed(1)}%`
              : inflationData.personalRate < inflationData.officialRate
              ? `${i18n.t('dashboard.lowerThanOfficial')} ${(inflationData.officialRate - inflationData.personalRate).toFixed(1)}%`
              : i18n.t('dashboard.sameAsOfficial')}
          </Text>
        )}
      </View>

      <TouchableOpacity 
        style={styles.shareButton}
        onPress={handleShare}
        disabled={!inflationData}
      >
        <Text style={styles.shareButtonText}>{i18n.t('common.share')}</Text>
      </TouchableOpacity>

      <View style={styles.breakdown}>
        <Text style={[styles.breakdownTitle, isDark && styles.textDark]}>
          Kategorien-Übersicht
        </Text>
        {categoryData.length === 0 ? (
          <Text style={[styles.noProducts, isDark && styles.textDark]}>
            {i18n.t('dashboard.noProducts')}
          </Text>
        ) : (
          <>
            <View style={styles.pieContainer}>
              <VictoryPie
                data={categoryData.map(item => ({
                  x: item.category.name,
                  y: item.weight,
                  category: item.category
                }))}
                colorScale={categoryData.map(item => item.category.color)}
                width={Dimensions.get('window').width - 40}
                height={280}
                innerRadius={60}
                labelRadius={({ innerRadius }) => innerRadius + 40}
                style={{
                  labels: { 
                    fontSize: 14, 
                    fill: isDark ? '#e0e0e0' : '#333',
                    fontWeight: 'bold'
                  }
                }}
                labels={({ datum }) => `${datum.x}\n${datum.y.toFixed(0)}%`}
                events={[{
                  target: "data",
                  eventHandlers: {
                    onPress: (event, props) => {
                      const category = categoryData[props.index].category;
                      navigation.navigate('Ausgaben', {
                        screen: 'CategoryDetail',
                        params: { category }
                      });
                      return [];
                    }
                  }
                }]}
              />
            </View>
            <View style={styles.legendContainer}>
              {categoryData.map((item, index) => (
                <TouchableOpacity
                  key={item.category.id}
                  style={[styles.legendItem, isDark && styles.legendItemDark]}
                  onPress={() => navigation.navigate('Ausgaben', {
                    screen: 'CategoryDetail',
                    params: { category: item.category }
                  })}
                >
                  <View style={[styles.legendColor, { backgroundColor: item.category.color }]} />
                  <Text style={[styles.legendText, isDark && styles.textDark]}>
                    {item.category.icon} {item.category.name}
                  </Text>
                  <Text style={[styles.legendWeight, isDark && styles.textDark]}>
                    {item.weight.toFixed(0)}% ({item.count})
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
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
  differenceText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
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
  pieContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  legendContainer: {
    marginTop: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 8,
  },
  legendItemDark: {
    backgroundColor: '#1e1e1e',
  },
  legendColor: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 12,
  },
  legendText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  legendWeight: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
  },
});
