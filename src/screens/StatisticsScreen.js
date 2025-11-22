import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getProducts, getSettings } from '../services/database';
import { CATEGORIES } from '../types';

export default function StatisticsScreen() {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const [prods, userSettings] = await Promise.all([getProducts(), getSettings()]);
      setProducts(prods);
      setSettings(userSettings);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  // Calculate statistics
  const totalProducts = products.length;
  const totalWeight = products.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
  
  const categoryStats = CATEGORIES.map(cat => {
    const categoryProducts = products.filter(p => p.category === cat.id);
    const totalWeight = categoryProducts.reduce((sum, p) => sum + (parseFloat(p.weight) || 0), 0);
    return {
      category: cat,
      count: categoryProducts.length,
      weight: totalWeight
    };
  }).filter(item => item.count > 0).sort((a, b) => b.weight - a.weight);

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.content}>
        {/* Header Card */}
        <View style={[styles.headerCard, isDark && styles.headerCardDark]}>
          <Ionicons name="bar-chart" size={48} color="#FF6B6B" />
          <Text style={[styles.headerTitle, isDark && styles.textDark]}>Statistiken</Text>
          <Text style={[styles.headerSubtitle, isDark && styles.textDarkMuted]}>
            Detaillierte Übersicht deiner Ausgaben
          </Text>
        </View>

        {/* Overview Cards */}
        <View style={styles.overviewRow}>
          <View style={[styles.overviewCard, isDark && styles.overviewCardDark]}>
            <Ionicons name="receipt-outline" size={32} color="#4CAF50" />
            <Text style={[styles.overviewNumber, isDark && styles.textDark]}>{totalProducts}</Text>
            <Text style={[styles.overviewLabel, isDark && styles.textDarkMuted]}>Artikel</Text>
          </View>
          <View style={[styles.overviewCard, isDark && styles.overviewCardDark]}>
            <Ionicons name="pie-chart-outline" size={32} color="#2196F3" />
            <Text style={[styles.overviewNumber, isDark && styles.textDark]}>{totalWeight.toFixed(0)}%</Text>
            <Text style={[styles.overviewLabel, isDark && styles.textDarkMuted]}>Gesamt-Gewichtung</Text>
          </View>
        </View>

        {/* Category Breakdown */}
        <View style={[styles.section, isDark && styles.sectionDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Kategorien-Verteilung
          </Text>
          
          {categoryStats.map((stat) => (
            <View key={stat.category.id} style={[styles.categoryRow, isDark && styles.categoryRowDark]}>
              <View style={styles.categoryLeft}>
                <View style={[styles.categoryIconSmall, { backgroundColor: stat.category.color + '20' }]}>
                  <Ionicons name={stat.category.iconName} size={20} color={stat.category.color} />
                </View>
                <View style={styles.categoryInfo}>
                  <Text style={[styles.categoryName, isDark && styles.textDark]}>
                    {stat.category.name}
                  </Text>
                  <Text style={[styles.categoryCount, isDark && styles.textDarkMuted]}>
                    {stat.count} {stat.count === 1 ? 'Artikel' : 'Artikel'}
                  </Text>
                </View>
              </View>
              <View style={styles.categoryRight}>
                <Text style={[styles.categoryWeight, { color: stat.category.color }]}>
                  {stat.weight.toFixed(0)}%
                </Text>
                <View style={styles.progressBarContainer}>
                  <View 
                    style={[
                      styles.progressBar, 
                      { width: `${Math.min(100, (stat.weight / totalWeight) * 100)}%`, backgroundColor: stat.category.color }
                    ]} 
                  />
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Coming Soon */}
        <View style={[styles.comingSoonCard, isDark && styles.comingSoonCardDark]}>
          <Ionicons name="rocket-outline" size={32} color="#FF6B6B" />
          <Text style={[styles.comingSoonTitle, isDark && styles.textDark]}>
            Mehr Statistiken kommen bald!
          </Text>
          <Text style={[styles.comingSoonText, isDark && styles.textDarkMuted]}>
            • Preisentwicklung über Zeit{'\n'}
            • Inflations-Vergleiche{'\n'}
            • Detaillierte Trends{'\n'}
            • Export-Funktionen
          </Text>
        </View>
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
  comingSoonCard: {
    backgroundColor: '#FFF8E1',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
  },
  comingSoonCardDark: {
    backgroundColor: '#2a2410',
  },
  comingSoonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
    marginBottom: 10,
  },
  comingSoonText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  textDark: {
    color: '#e0e0e0',
  },
  textDarkMuted: {
    color: '#999',
  },
});
