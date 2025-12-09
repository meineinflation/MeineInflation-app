import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  getCalibrationProgress, 
  CalibrationProgress, 
  excludeCalibrationItem, 
  markCurrentHintAsShown,
  shouldShowHint 
} from '../services/calibrationService';
import { Product, CATEGORIES } from '../types';

interface CalibrationCardProps {
  products: Product[];
  onNavigateToCategory?: (categoryId: string) => void;
  onNavigateToHelp?: () => void;
}

export default function CalibrationCard({ products, onNavigateToCategory, onNavigateToHelp }: CalibrationCardProps) {
  const [progress, setProgress] = useState<CalibrationProgress | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintExpanded, setHintExpanded] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    loadProgress();
  }, [products]);

  const loadProgress = async () => {
    const prog = await getCalibrationProgress(products);
    setProgress(prog);
    
    if (prog.nextHint) {
      const should = await shouldShowHint();
      setShowHint(should);
    } else {
      setShowHint(false);
    }
  };

  const handleHintPress = () => {
    setHintExpanded(!hintExpanded);
  };

  const handleNavigateToCategory = async () => {
    if (progress?.nextHint && onNavigateToCategory) {
      await markCurrentHintAsShown(progress.nextHint.item.id);
      onNavigateToCategory(progress.nextHint.item.category);
    }
  };

  const handleDismissHint = async () => {
    if (progress?.nextHint) {
      await markCurrentHintAsShown(progress.nextHint.item.id);
      setShowHint(false);
      loadProgress();
    }
  };

  const handleExcludeItem = async () => {
    if (!progress?.nextHint) return;
    
    const item = progress.nextHint.item;
    const excludeText = item.excludeQuestion || 'Nicht relevant';
    
    Alert.alert(
      'Hinweis ausblenden',
      `Soll "${item.name}" dauerhaft ausgeblendet werden?`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        { 
          text: excludeText, 
          onPress: async () => {
            await excludeCalibrationItem(item.id);
            await markCurrentHintAsShown(item.id);
            loadProgress();
          }
        },
      ]
    );
  };

  if (!progress || progress.percentage >= 100) {
    return null;
  }

  const getProgressColor = () => {
    if (progress.percentage < 25) return '#FF9800';
    if (progress.percentage < 50) return '#FFC107';
    if (progress.percentage < 90) return '#8BC34A';
    return '#4CAF50';
  };

  const category = progress.nextHint 
    ? CATEGORIES.find(c => c.id === progress.nextHint?.item.category)
    : null;

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF' }]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="analytics-outline" size={20} color={isDark ? '#FFF' : '#333'} />
          <Text style={[styles.title, { color: isDark ? '#FFF' : '#333' }]}>
            Warenkorb-Genauigkeit
          </Text>
        </View>
        <TouchableOpacity onPress={onNavigateToHelp} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="help-circle-outline" size={22} color={isDark ? '#AAA' : '#666'} />
        </TouchableOpacity>
      </View>

      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { backgroundColor: isDark ? '#333' : '#E0E0E0' }]}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${progress.percentage}%`, backgroundColor: getProgressColor() }
            ]} 
          />
        </View>
        <View style={styles.progressLabels}>
          <Text style={[styles.levelText, { color: getProgressColor() }]}>
            {progress.levelText}
          </Text>
          <Text style={[styles.percentageText, { color: isDark ? '#AAA' : '#666' }]}>
            {progress.percentage}%
          </Text>
        </View>
      </View>

      <Text style={[styles.description, { color: isDark ? '#AAA' : '#666' }]}>
        {progress.description}
      </Text>

      {showHint && progress.nextHint && (
        <View style={[styles.hintContainer, { backgroundColor: isDark ? '#2A2A2A' : '#FFF0F0' }]}>
          <TouchableOpacity style={styles.hintContent} onPress={handleHintPress} activeOpacity={0.7}>
            <View style={[styles.hintIconContainer, { backgroundColor: category?.color || '#FF6B6B' }]}>
              <Ionicons 
                name={(category?.iconName as any) || 'add-circle'} 
                size={18} 
                color="#FFF" 
              />
            </View>
            <View style={styles.hintTextContainer}>
              <Text style={[styles.hintText, { color: isDark ? '#DDD' : '#444' }]} numberOfLines={hintExpanded ? undefined : 2}>
                {progress.nextHint.message}
              </Text>
              {!hintExpanded && (
                <Text style={[styles.expandHint, { color: isDark ? '#888' : '#999' }]}>
                  Tippen zum Erweitern
                </Text>
              )}
            </View>
          </TouchableOpacity>
          
          {hintExpanded && (
            <TouchableOpacity 
              style={[styles.navigateButton, { backgroundColor: category?.color || '#FF6B6B' }]}
              onPress={handleNavigateToCategory}
            >
              <Ionicons name="add-circle-outline" size={18} color="#FFF" />
              <Text style={styles.navigateButtonText}>Jetzt hinzufügen</Text>
            </TouchableOpacity>
          )}
          
          <View style={styles.hintActions}>
            {progress.nextHint.item.excludeQuestion && (
              <TouchableOpacity 
                style={styles.hintActionButton} 
                onPress={handleExcludeItem}
                hitSlop={{ top: 10, bottom: 10, left: 5, right: 5 }}
              >
                <Text style={[styles.hintActionText, { color: isDark ? '#888' : '#999' }]}>
                  {progress.nextHint.item.excludeQuestion}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity 
              style={styles.hintDismissButton} 
              onPress={handleDismissHint}
              hitSlop={{ top: 10, bottom: 10, left: 5, right: 5 }}
            >
              <Ionicons name="close" size={18} color={isDark ? '#888' : '#999'} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  levelText: {
    fontSize: 13,
    fontWeight: '600',
  },
  percentageText: {
    fontSize: 13,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  hintContainer: {
    marginTop: 12,
    borderRadius: 8,
    padding: 12,
  },
  hintContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  hintIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hintTextContainer: {
    flex: 1,
  },
  hintText: {
    fontSize: 13,
    lineHeight: 18,
  },
  expandHint: {
    fontSize: 11,
    marginTop: 4,
    fontStyle: 'italic',
  },
  navigateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  navigateButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  hintActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 8,
    gap: 12,
  },
  hintActionButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  hintActionText: {
    fontSize: 12,
  },
  hintDismissButton: {
    padding: 4,
  },
});
