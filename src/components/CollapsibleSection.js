import { useState, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withTiming,
  interpolate,
} from 'react-native-reanimated';

export default function CollapsibleSection({ 
  title, 
  icon, 
  iconColor = '#666',
  children, 
  defaultExpanded = false,
  badge = null,
  scrollViewRef = null,
  scrollOffset = 20,
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const viewRef = useRef(null);
  const layoutY = useRef(0);
  
  const rotation = useSharedValue(defaultExpanded ? 1 : 0);
  
  const handleLayout = useCallback((event) => {
    layoutY.current = event.nativeEvent.layout.y;
  }, []);
  
  const toggleExpanded = () => {
    const willExpand = !expanded;
    rotation.value = withTiming(expanded ? 0 : 1, { duration: 200 });
    setExpanded(willExpand);
    
    if (willExpand && scrollViewRef?.current && viewRef.current) {
      setTimeout(() => {
        viewRef.current.measureInWindow((x, y, width, height) => {
          if (y !== undefined && y !== null && scrollViewRef.current) {
            const scrollAmount = y - scrollOffset;
            if (scrollAmount > 0) {
              scrollViewRef.current.scrollResponderScrollTo({ 
                y: scrollAmount, 
                animated: true 
              });
            }
          }
        });
      }, 100);
    }
  };
  
  const chevronStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${interpolate(rotation.value, [0, 1], [0, 180])}deg` }],
    };
  });

  return (
    <View 
      ref={viewRef}
      onLayout={handleLayout}
      collapsable={false}
      style={[styles.container, isDark && styles.containerDark]}
    >
      <TouchableOpacity 
        style={styles.header} 
        onPress={toggleExpanded}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          {icon && (
            <Ionicons name={icon} size={22} color={iconColor} style={styles.icon} />
          )}
          <Text style={[styles.title, isDark && styles.titleDark]}>{title}</Text>
          {badge && (
            <View style={[styles.badge, { backgroundColor: badge.color || '#FF6B6B' }]}>
              <Text style={styles.badgeText}>{badge.text}</Text>
            </View>
          )}
        </View>
        <Animated.View style={chevronStyle}>
          <Ionicons 
            name="chevron-down" 
            size={22} 
            color={isDark ? '#888' : '#666'} 
          />
        </Animated.View>
      </TouchableOpacity>
      
      {expanded && (
        <View style={styles.content}>
          {children}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  containerDark: {
    backgroundColor: '#1e1e1e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  titleDark: {
    color: '#fff',
  },
  badge: {
    marginLeft: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
