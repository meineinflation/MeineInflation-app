import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import DraggableFlatList from 'react-native-draggable-flatlist';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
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

  const onDragEnd = async ({ data }) => {
    if (!settings) return;
    
    setOrderedCategories(data);
    
    const categoryOrder = data.map(cat => cat.id);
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

  const renderItem = ({ item: category, drag, isActive }) => {
    return (
      <View
        style={[
          styles.categoryCard,
          isDark && styles.categoryCardDark,
          !isSelected(category.id) && styles.categoryCardInactive,
          isActive && styles.categoryCardDragging
        ]}
      >
        <TouchableOpacity
          onLongPress={drag}
          style={styles.dragHandle}
          activeOpacity={0.8}
        >
          <Ionicons
            name="reorder-three-outline"
            size={28}
            color={isDark ? '#999' : '#666'}
          />
        </TouchableOpacity>

        <View style={styles.categoryLeft}>
          <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
            <Ionicons name={category.iconName} size={24} color={category.color} />
          </View>
          <Text style={[styles.categoryName, isDark && styles.textDark, !isSelected(category.id) && styles.textMuted]}>
            {category.name}
          </Text>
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
    );
  };

  return (
    <GestureHandlerRootView style={[styles.container, isDark && styles.containerDark]}>
      <View style={[styles.infoCard, isDark && styles.infoCardDark, styles.header]}>
        <Ionicons name="information-circle-outline" size={24} color="#FF6B6B" />
        <Text style={[styles.infoText, isDark && styles.textDark]}>
          Wähle die Kategorien aus, die du im Dashboard und Tracking sehen möchtest. 
          Sortiere sie per Drag & Drop in deine bevorzugte Reihenfolge.
        </Text>
      </View>

      <Text style={[styles.sectionTitle, isDark && styles.textDark, styles.header]}>
        Kategorien ({orderedCategories.filter(cat => isSelected(cat.id)).length} aktiv)
      </Text>

      <DraggableFlatList
        data={orderedCategories}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        onDragEnd={onDragEnd}
        contentContainerStyle={styles.listContent}
      />

      <View style={[styles.hintCard, isDark && styles.hintCardDark, styles.footer]}>
        <Ionicons name="bulb-outline" size={20} color="#FFC107" />
        <Text style={[styles.hintText, isDark && styles.textDark]}>
          Wenn keine Kategorie ausgewählt ist, werden alle Kategorien angezeigt.
        </Text>
      </View>
    </GestureHandlerRootView>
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
  header: {
    marginHorizontal: 15,
    marginTop: 15,
  },
  footer: {
    marginHorizontal: 15,
    marginBottom: 15,
  },
  listContent: {
    paddingHorizontal: 15,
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
  categoryCardDragging: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  dragHandle: {
    marginRight: 10,
    padding: 5,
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
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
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
