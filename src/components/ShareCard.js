import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { VictoryLine, VictoryChart, VictoryTheme } from 'victory-native';
import { Ionicons } from '@expo/vector-icons';

export default function ShareCard({ personalRate, officialRate, country, chartData }) {
  const countryLabel = country === 'at' ? 'AT' : 'DE';
  
  // Format rate with German comma
  const formatRate = (rate) => {
    if (rate === null || rate === undefined) return '-';
    return rate.toFixed(1).replace('.', ',');
  };

  // Prepare chart data (show trend over time)
  const lineData = chartData && chartData.length > 0 
    ? chartData.map((point, index) => ({ x: index + 1, y: point.rate }))
    : [{ x: 1, y: personalRate }];

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="stats-chart" size={32} color="#FF6B6B" />
        <Text style={styles.appName}>MeineInflation</Text>
      </View>

      {/* Main Content */}
      <View style={styles.mainContent}>
        <Text style={styles.label}>MEINE PREISÄNDERUNG</Text>
        <Text style={styles.mainRate}>{formatRate(personalRate)}%</Text>

        {/* Mini Chart */}
        {chartData && chartData.length > 1 && (
          <View style={styles.chartContainer}>
            <VictoryChart
              theme={VictoryTheme.material}
              height={120}
              width={300}
              padding={{ top: 10, bottom: 20, left: 30, right: 30 }}
            >
              <VictoryLine
                data={lineData}
                style={{
                  data: { 
                    stroke: "#FF6B6B",
                    strokeWidth: 3
                  }
                }}
              />
            </VictoryChart>
          </View>
        )}
      </View>

      {/* Official Rate Comparison */}
      <View style={styles.comparisonSection}>
        <View style={styles.comparisonBox}>
          <Text style={styles.comparisonLabel}>Offizielle {countryLabel}-Rate</Text>
          <Text style={styles.comparisonRate}>{formatRate(officialRate)}%</Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Tracke deine Preisänderungen mit MeineInflation!</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 1080,
    height: 1080,
    backgroundColor: '#FFFFFF',
    padding: 60,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 40,
  },
  appName: {
    fontSize: 42,
    fontWeight: '700',
    color: '#000',
  },
  mainContent: {
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    borderRadius: 24,
    padding: 50,
    borderWidth: 4,
    borderColor: '#FF6B6B',
  },
  label: {
    fontSize: 32,
    fontWeight: '600',
    color: '#666',
    letterSpacing: 2,
    marginBottom: 20,
  },
  mainRate: {
    fontSize: 120,
    fontWeight: '800',
    color: '#FF6B6B',
    marginBottom: 20,
  },
  chartContainer: {
    marginTop: 10,
    alignItems: 'center',
  },
  comparisonSection: {
    marginTop: 40,
  },
  comparisonBox: {
    backgroundColor: '#F5F5F5',
    borderRadius: 16,
    padding: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  comparisonLabel: {
    fontSize: 32,
    color: '#666',
    fontWeight: '500',
  },
  comparisonRate: {
    fontSize: 42,
    fontWeight: '700',
    color: '#333',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 36,
    color: '#666',
    fontWeight: '500',
  },
});
