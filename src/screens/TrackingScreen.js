import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getProducts } from '../services/database';
import { CATEGORIES } from '../types';
import i18n from '../utils/i18n';

export default function TrackingScreen({ navigation }) {
  const [productCounts, setProductCounts] = useState({});
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadData = async () => {
    try {
      const prods = await getProducts();
      
      // Count products per category
      const counts = {};
      CATEGORIES.forEach(cat => {
        counts[cat.id] = prods.filter(p => p.category === cat.id).length;
      });
      setProductCounts(counts);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleCategoryPress = (category) => {
    navigation.navigate('CategoryDetail', { category });
  };

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.grid}>
        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[styles.categoryCard, isDark && styles.categoryCardDark]}
            onPress={() => handleCategoryPress(category)}
          >
            <Text style={styles.categoryIcon}>{category.icon}</Text>
            <Text style={[styles.categoryName, isDark && styles.textDark]}>
              {category.name}
            </Text>
            <View style={[styles.badge, { backgroundColor: category.color }]}>
              <Text style={styles.badgeText}>
                {productCounts[category.id] || 0}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
      
      {Object.values(productCounts).every(c => c === 0) && (
        <Text style={[styles.hintText, isDark && styles.textDark]}>
          Wähle eine Kategorie und füge deine ersten Ausgaben hinzu
        </Text>
      )}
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 15,
    gap: 15,
  },
  categoryCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryCardDark: {
    backgroundColor: '#1e1e1e',
  },
  categoryIcon: {
    fontSize: 48,
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  textDark: {
    color: '#e0e0e0',
  },
  badge: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 30,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  hintText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
    marginHorizontal: 20,
  },
});
