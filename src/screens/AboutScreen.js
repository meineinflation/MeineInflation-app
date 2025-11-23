import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import Constants from 'expo-constants';

export default function AboutScreen({ navigation }) {
  const { isDark } = useTheme();

  const openLink = (url, title) => {
    if (!url) {
      Alert.alert('Hinweis', `${title} folgt in Kürze`);
      return;
    }
    Linking.openURL(url);
  };

  const openEmail = () => {
    Linking.openURL('mailto:app@meineinflation.at');
  };

  const LinkItem = ({ icon, title, subtitle, url, onPress, disabled }) => (
    <TouchableOpacity 
      style={[
        styles.linkItem, 
        isDark && styles.linkItemDark,
        disabled && styles.linkItemDisabled
      ]}
      onPress={onPress || (() => openLink(url, title))}
      disabled={disabled}
    >
      <View style={styles.linkContent}>
        <Ionicons 
          name={icon} 
          size={24} 
          color={disabled ? '#ccc' : '#FF6B6B'} 
          style={styles.linkIcon} 
        />
        <View style={styles.linkTextContainer}>
          <Text style={[
            styles.linkTitle, 
            isDark && styles.textDark,
            disabled && styles.textDisabled
          ]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[
              styles.linkSubtitle, 
              isDark && styles.textDarkMuted,
              disabled && styles.textDisabled
            ]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      <Ionicons 
        name="chevron-forward" 
        size={24} 
        color={disabled ? '#ccc' : (isDark ? '#666' : '#999')} 
      />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.header}>
        <View style={styles.appIconContainer}>
          <Ionicons name="trending-up" size={60} color="#FF6B6B" />
        </View>
        <Text style={[styles.appName, isDark && styles.textDark]}>
          MeineInflation
        </Text>
        <Text style={[styles.version, isDark && styles.textDarkMuted]}>
          Version {Constants.expoConfig?.version || '1.0.0'}
        </Text>
        <Text style={[styles.tagline, isDark && styles.textDarkMuted]}>
          Deine persönliche Inflationsrate
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          Kontakt & Support
        </Text>
        
        <LinkItem
          icon="globe-outline"
          title="Website"
          subtitle="meineinflation.at & meineinflation.de"
          url="https://meineinflation.at"
        />
        
        <LinkItem
          icon="mail-outline"
          title="Support & Feedback"
          subtitle="app@meineinflation.at"
          onPress={openEmail}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          Rechtliches
        </Text>
        
        <LinkItem
          icon="document-text-outline"
          title="Nutzungsbedingungen"
          subtitle="Geschäftsbedingungen & AGB"
          url="https://meineinflation.at/nutzungsbedingungen/"
        />
        
        <LinkItem
          icon="shield-checkmark-outline"
          title="Datenschutzerklärung"
          subtitle="Wie wir deine Daten schützen"
          url="https://meineinflation.at/datenschutz/"
        />
        
        <LinkItem
          icon="information-circle-outline"
          title="Impressum"
          subtitle="Folgt in Kürze"
          disabled={true}
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
          Transparenz
        </Text>
        
        <LinkItem
          icon="server-outline"
          title="Datenquellen & Lizenzen"
          subtitle="Statistik Austria, Destatis, CoinGecko, OpenFoodFacts"
          onPress={() => navigation.navigate('DataSources')}
        />
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, isDark && styles.textDarkMuted]}>
          © 2025 MeineInflation
        </Text>
        <Text style={[styles.footerText, isDark && styles.textDarkMuted]}>
          Entwickelt mit ❤️ in Österreich
        </Text>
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
  header: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  appIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 22,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  version: {
    fontSize: 16,
    color: '#999',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
  },
  section: {
    marginTop: 8,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    marginLeft: 4,
  },
  linkItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  linkItemDark: {
    backgroundColor: '#1a1a1a',
  },
  linkItemDisabled: {
    opacity: 0.5,
  },
  linkContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  linkIcon: {
    marginRight: 12,
  },
  linkTextContainer: {
    flex: 1,
  },
  linkTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  linkSubtitle: {
    fontSize: 13,
    color: '#666',
  },
  textDark: {
    color: '#fff',
  },
  textDarkMuted: {
    color: '#999',
  },
  textDisabled: {
    color: '#ccc',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 13,
    color: '#999',
    marginBottom: 4,
  },
});
