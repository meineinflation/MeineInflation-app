import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function HelpScreen() {
  const [expandedSections, setExpandedSections] = useState({});
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const toggleSection = (section) => {
    setExpandedSections({
      ...expandedSections,
      [section]: !expandedSections[section]
    });
  };

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <Text style={[styles.pageTitle, isDark && styles.textDark]}>
        Hilfe & Tipps
      </Text>

      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('gewichtung')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="scale-outline" 
            size={24} 
            color="#FF6B6B" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Was ist Gewichtung?
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.gewichtung ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.gewichtung && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Definition
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Der Anteil eines Produkts/Kategorie an deinem gesamten Budget (in %). Z. B. Milch = 5%, wenn sie 100€ von 2.000€ monatlichen Ausgaben ausmacht.{'\n\n'}
              <Text style={styles.highlight}>Kein Einkommen nötig – nur deine Trackings!</Text>
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Warum?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Macht deine persönliche Inflation realistisch: Starke Posten (z. B. Strom 10%) wiegen mehr als Kleines (Bananen 2%).{'\n\n'}
              <Text style={styles.formula}>Formel: Gesamt-Score = Summe (Produkt-Änderung × Gewichtung)</Text>
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Beispiele (für AT-Haushalt)
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Milch:</Text> 3-5% (täglich, ~80-100€/Monat)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Butter:</Text> 1-2% (wöchentlich, ~20-40€/Monat)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Strom:</Text> 8-12% (Rechnung, 150€/Monat)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Benzin:</Text> 5-7% (Tank, 80€/Woche)
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Wie funktioniert's in der App?
            </Text>
            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Initial</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Schätze grob (Vorschlag: 5% für Milch) oder "Auto" (basierend auf AT-Durchschnitt)
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Dynamisch</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Passt sich an nach 10 Trackings (z. B. "Milch jetzt 6% – Notification!")
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Tipp: </Text>
              Auto-Update reduziert Aufwand – starte mit Schätzung, lass die App lernen.
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('energie')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="flash-outline" 
            size={24} 
            color="#FF6B6B" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Warum Energie und Netzgebühren trennen?
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.energie ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.energie && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.text, isDark && styles.textDark]}>
              In deiner persönlichen Inflationsberechnung lohnt es sich, Energie (Arbeitspreis) und Netzgebühren (Fixkosten) getrennt zu tracken – so siehst du genau, wo die Inflation "wehtut" und kannst gezielt sparen.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Unterschiedliche Einflüsse
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Energie (z. B. kWh-Preis):</Text> Schwankt stark durch Marktpreise (z. B. +15-30%/Jahr bei Gas-Krise)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Netzgebühren:</Text> Reguliert (E-Control in AT), steigen langsamer (+5-10%/Jahr), machen aber 30-40% deiner Rechnung aus
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Präziser Score
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Getrennt erkennst du Trends (z. B. Energie +25% vs. Netz +8%) und bekommst Tipps (z. B. "Tarifwechsel für Energie spart 20%!").
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Beispiel (bei 200€ monatlicher Rechnung)
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Energie:</Text> 50-60% (ca. 100€) – hoch volatil, Markt-abhängig.{'\n'}
                  <Text style={styles.formula}>Tipp: Vergleiche Anbieter via Verivox</Text>
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Netzgebühren:</Text> 30-40% (ca. 60€) – fix und reguliert.{'\n'}
                  <Text style={styles.formula}>Tipp: Jährlich prüfen, oft unbemerkt</Text>
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>In der App: </Text>
              Trage sie aus deiner Rechnung separat ein (z. B. via Scan) – die Gewichtung passt sich auto an. So ist dein Score genauer als offizielle Zahlen!
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('abrechnungen')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="receipt-outline" 
            size={24} 
            color="#FF6B6B" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Vorauszahlungen & Jahresabrechnungen
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.abrechnungen ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.abrechnungen && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Das Problem: Doppelzählung
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Wenn du monatliche Vorauszahlungen einträgst (z. B. 50€) UND die volle Jahresabrechnung (z. B. 700€), wird dein Inflations-Score verzerrt – die Vorauszahlungen würden "doppelt" gezählt.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Die Lösung: Nur die Differenz eingeben
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Trage bei der Jahresabrechnung nur die <Text style={styles.highlight}>Nach- oder Rückzahlung</Text> ein – das korrigiert deinen tatsächlichen Verbrauch.{'\n\n'}
              <Text style={styles.formula}>Differenz = Abrechnung - (Vorauszahlung × 12)</Text>
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Beispiel: Strom-Abrechnung
            </Text>
            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Monatlich tracken</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    50€ Vorauszahlung × 12 Monate = 600€
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Jahresabrechnung kommt</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Tatsächlicher Verbrauch: 700€{'\n'}
                    Differenz: 700€ - 600€ = <Text style={styles.highlight}>+100€ Nachzahlung</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Nur Differenz eingeben</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Gib nur die 100€ Nachzahlung als "Preisupdate" ein{'\n'}
                    → Dein echter Monatsschnitt: (600€ + 100€) / 12 = <Text style={styles.formula}>58,33€/Monat</Text>
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Warum nur die Differenz?
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Präzision:</Text> Vorauszahlungen sind Schätzungen – die Abrechnung ist der echte Wert
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Reale Inflation:</Text> Siehst du echte Veränderungen (z. B. +15% durch höheren Verbrauch)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Vermeide Fehler:</Text> Ohne das würde die App fiktive Monatswerte summieren
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Tipp: </Text>
              Bei Rückzahlungen (z. B. -50€) gib einen negativen Wert ein – so wird dein Jahresverbrauch nach unten korrigiert!
            </Text>
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <Text style={[styles.footerText, isDark && styles.textDark]}>
          Weitere Hilfethemen folgen in Kürze!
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
  pageTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    padding: 20,
    paddingBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 10,
    marginVertical: 5,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeaderDark: {
    backgroundColor: '#1e1e1e',
  },
  sectionHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionIcon: {
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  sectionContent: {
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginBottom: 10,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sectionContentDark: {
    backgroundColor: '#1e1e1e',
  },
  subsection: {
    marginBottom: 20,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  subsectionTitleDark: {
    color: '#e0e0e0',
  },
  text: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
  },
  textDark: {
    color: '#e0e0e0',
  },
  highlight: {
    fontWeight: '600',
    color: '#FF6B6B',
  },
  formula: {
    fontStyle: 'italic',
    fontWeight: '500',
    color: '#2196F3',
  },
  examplesList: {
    marginTop: 8,
  },
  exampleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bullet: {
    marginRight: 8,
    marginTop: 7,
  },
  exampleProduct: {
    fontWeight: '600',
    color: '#333',
  },
  exampleProductDark: {
    color: '#e0e0e0',
  },
  stepsList: {
    marginTop: 8,
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  stepTitleDark: {
    color: '#e0e0e0',
  },
  tipBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  tipBoxDark: {
    backgroundColor: '#2a2200',
    borderLeftColor: '#FFB74D',
  },
  tipIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  tipTitle: {
    fontWeight: '600',
    color: '#FF9800',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
});
