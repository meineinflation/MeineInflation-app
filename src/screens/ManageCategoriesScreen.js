import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getSettings, saveSettings } from '../services/database';
import { emitProductsRefresh } from '../services/eventBus';
import { CATEGORIES } from '../types';

export default function ManageCategoriesScreen() {
  const [settings, setSettings] = useState(null);
  const [orderedCategories, setOrderedCategories] = useState([]);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const loadSettings = async () => {
    try {
      const userSettings = await getSettings();
      setSettings(userSettings);
      
      const order = userSettings.categoryOrder || [];
      const ordered = [];
      
      order.forEach(id => {
        const cat = CATEGORIES.find(c => c.id === id);
        if (cat) ordered.push(cat);
      });
      
      CATEGORIES.forEach(cat => {
        if (!order.includes(cat.id)) {
          ordered.push(cat);
        }
      });
      
      setOrderedCategories(ordered);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [])
  );

  const toggleCategory = async (categoryId) => {
    if (!settings) return;
    
    const currentSelected = settings.selectedCategories || [];
    const isSelected = currentSelected.includes(categoryId);
    
    let newSelected;
    if (isSelected) {
      newSelected = currentSelected.filter(id => id !== categoryId);
    } else {
      newSelected = [...currentSelected, categoryId];
    }
    
    const newSettings = {
      ...settings,
      selectedCategories: newSelected,
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
    emitProductsRefresh();
  };

  const moveCategory = async (index, direction) => {
    if (!settings) return;
    
    const newOrder = [...orderedCategories];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex < 0 || newIndex >= newOrder.length) return;
    
    const temp = newOrder[index];
    newOrder[index] = newOrder[newIndex];
    newOrder[newIndex] = temp;
    
    setOrderedCategories(newOrder);
    
    const categoryOrder = newOrder.map(cat => cat.id);
    const newSettings = {
      ...settings,
      categoryOrder,
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
    emitProductsRefresh();
  };

  const isSelected = (categoryId) => {
    const selectedCategories = settings?.selectedCategories || [];
    return selectedCategories.length === 0 || selectedCategories.includes(categoryId);
  };

  if (!settings) {
    return (
      <View style={[styles.container, isDark && styles.containerDark, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>Laden...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.content}>
        <View style={[styles.infoCard, isDark && styles.infoCardDark]}>
          <Ionicons name="information-circle-outline" size={24} color="#FF6B6B" />
          <Text style={[styles.infoText, isDark && styles.textDark]}>
            Wähle die Kategorien aus, die du im Dashboard und Tracking sehen möchtest. 
            Sortiere sie per Drag-Buttons in deine bevorzugte Reihenfolge.
          </Text>
        </View>

        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          Kategorien ({orderedCategories.filter(cat => isSelected(cat.id)).length} aktiv)
        </Text>

        {orderedCategories.map((category, index) => (
          <View
            key={category.id}
            style={[
              styles.categoryCard,
              isDark && styles.categoryCardDark,
              !isSelected(category.id) && styles.categoryCardInactive
            ]}
          >
            <View style={styles.categoryLeft}>
              <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
                <Ionicons name={category.iconName} size={24} color={category.color} />
              </View>
              <Text style={[styles.categoryName, isDark && styles.textDark, !isSelected(category.id) && styles.textMuted]}>
                {category.name}
              </Text>
            </View>

            <View style={styles.categoryRight}>
              <View style={styles.sortButtons}>
                <TouchableOpacity
                  onPress={() => moveCategory(index, 'up')}
                  disabled={index === 0}
                  style={[styles.sortButton, index === 0 && styles.sortButtonDisabled]}
                >
                  <Ionicons
                    name="chevron-up"
                    size={20}
                    color={index === 0 ? '#ccc' : (isDark ? '#fff' : '#333')}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => moveCategory(index, 'down')}
                  disabled={index === orderedCategories.length - 1}
                  style={[styles.sortButton, index === orderedCategories.length - 1 && styles.sortButtonDisabled]}
                >
                  <Ionicons
                    name="chevron-down"
                    size={20}
                    color={index === orderedCategories.length - 1 ? '#ccc' : (isDark ? '#fff' : '#333')}
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => toggleCategory(category.id)}
                style={[styles.checkbox, isSelected(category.id) && styles.checkboxActive]}
              >
                {isSelected(category.id) && (
                  <Ionicons name="checkmark" size={18} color="#fff" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View style={[styles.hintCard, isDark && styles.hintCardDark]}>
          <Ionicons name="bulb-outline" size={20} color="#FFC107" />
          <Text style={[styles.hintText, isDark && styles.textDark]}>
            Wenn keine Kategorie ausgewählt ist, werden alle Kategorien angezeigt.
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
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoCardDark: {
    backgroundColor: '#1e1e1e',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  categoryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryCardDark: {
    backgroundColor: '#1e1e1e',
  },
  categoryCardInactive: {
    opacity: 0.5,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  categoryRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortButtons: {
    flexDirection: 'column',
    marginRight: 12,
  },
  sortButton: {
    padding: 4,
  },
  sortButtonDisabled: {
    opacity: 0.3,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: '#FF6B6B',
    borderColor: '#FF6B6B',
  },
  hintCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF9E6',
    borderRadius: 12,
    padding: 15,
    marginTop: 10,
  },
  hintCardDark: {
    backgroundColor: '#2a2a1a',
  },
  hintText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
    marginLeft: 10,
    lineHeight: 18,
  },
  textDark: {
    color: '#e0e0e0',
  },
  textMuted: {
    color: '#999',
  },
});
