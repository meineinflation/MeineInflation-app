import { View, Text, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PremiumPaywallProps {
  title: string;
  features: string[];
  onUpgrade?: () => void;
}

export default function PremiumPaywall({ title, features, onUpgrade }: PremiumPaywallProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.iconContainer}>
        <Ionicons name="lock-closed" size={48} color="#FF6B6B" />
      </View>
      
      <Text style={[styles.title, isDark && styles.textDark]}>{title}</Text>
      
      <View style={styles.featuresContainer}>
        {features.map((feature, index) => (
          <View key={index} style={styles.featureRow}>
            <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
            <Text style={[styles.featureText, isDark && styles.textDark]}>{feature}</Text>
          </View>
        ))}
      </View>
      
      <TouchableOpacity 
        style={styles.upgradeButton}
        onPress={onUpgrade}
      >
        <Text style={styles.upgradeButtonText}>Premium freischalten</Text>
        <Text style={styles.priceText}>2,99€/Monat</Text>
      </TouchableOpacity>
      
      <Text style={[styles.disclaimer, isDark && styles.textDark]}>
        Während der Beta-Phase ist die gesamte App komplett kostenlos. Premium-Features kannst du jederzeit in den Einstellungen aktivieren.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FF6B6B20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  textDark: {
    color: '#fff',
  },
  featuresContainer: {
    width: '100%',
    marginBottom: 30,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 10,
  },
  featureText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 10,
    flex: 1,
  },
  upgradeButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginBottom: 15,
    minWidth: 200,
    alignItems: 'center',
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  priceText: {
    color: '#fff',
    fontSize: 14,
    marginTop: 4,
    opacity: 0.9,
  },
  disclaimer: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    maxWidth: 300,
  },
});
