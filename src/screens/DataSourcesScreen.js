import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

export default function DataSourcesScreen() {
  const { isDark } = useTheme();

  const openLink = (url) => {
    Linking.openURL(url);
  };

  const DataSource = ({ title, attribution, licenseText, url, urlText }) => (
    <View style={[styles.sourceCard, isDark && styles.sourceCardDark]}>
      <Text style={[styles.sourceTitle, isDark && styles.textDark]}>{title}</Text>
      <Text style={[styles.attribution, isDark && styles.textDark]}>{attribution}</Text>
      {licenseText && (
        <Text style={[styles.license, isDark && styles.licenseDark]}>{licenseText}</Text>
      )}
      {url && (
        <TouchableOpacity 
          style={styles.linkButton}
          onPress={() => openLink(url)}
        >
          <Text style={styles.linkText}>{urlText || url}</Text>
          <Ionicons name="open-outline" size={16} color="#FF6B6B" style={styles.linkIcon} />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.header}>
        <Text style={[styles.headerText, isDark && styles.textDark]}>
          Diese App verwendet Daten von folgenden Quellen:
        </Text>
      </View>

      <DataSource
        title="Statistik Austria"
        attribution="Data source: Statistics Austria — data.statistik.gv.at"
        licenseText="Lizenz: Creative Commons Attribution 4.0 International (CC BY 4.0)"
        url="https://data.statistik.gv.at"
        urlText="data.statistik.gv.at"
      />

      <DataSource
        title="Destatis (Deutschland)"
        attribution="© Statistisches Bundesamt (Destatis), Genesis-Online"
        licenseText="Lizenz: Data Licence Germany – Namensnennung – Version 2.0"
        url="https://www.destatis.de"
        urlText="destatis.de"
      />

      <DataSource
        title="Open Food Facts"
        attribution="© Open Food Facts contributors"
        licenseText="Lizenz: Open Database License (ODbL)"
        url="https://world.openfoodfacts.org"
        urlText="openfoodfacts.org"
      />

      <DataSource
        title="CoinGecko"
        attribution="Data provided by CoinGecko"
        licenseText="Bitcoin-Preisdaten für Bitcoin-Standard Modus"
        url="https://www.coingecko.com/en/api"
        urlText="coingecko.com"
      />

      <View style={styles.footer}>
        <Text style={[styles.footerText, isDark && styles.footerTextDark]}>
          Alle Datenquellen erlauben kommerzielle Nutzung unter Einhaltung der Namensnennung.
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
    padding: 20,
    paddingBottom: 10,
  },
  headerText: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
  },
  textDark: {
    color: '#ccc',
  },
  sourceCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sourceCardDark: {
    backgroundColor: '#1a1a1a',
    shadowColor: '#000',
    shadowOpacity: 0.3,
  },
  sourceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  attribution: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
  },
  license: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  licenseDark: {
    color: '#999',
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  linkText: {
    fontSize: 14,
    color: '#FF6B6B',
    fontWeight: '500',
  },
  linkIcon: {
    marginLeft: 6,
  },
  footer: {
    padding: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  footerText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
  footerTextDark: {
    color: '#666',
  },
});
