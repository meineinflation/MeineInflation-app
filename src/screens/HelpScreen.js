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
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Auto-Gewichtung (Toggle)</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Schalte den Toggle AN (Standard): Die App schlägt automatisch passende Gewichtungen vor – basierend auf 60+ Keyword-Mustern. "Milch" → 3%, "Strom" → 8%, "Miete" → 30%. Du kannst jederzeit akzeptieren oder manuell anpassen!
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Manuelle Kontrolle</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Schalte den Toggle AUS: Du gibst die Gewichtung komplett selbst ein. Jederzeit änderbar – einfach auf den Stift-Icon neben dem Produkt klicken!
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Auto-Anpassung (nach 10 Updates)</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Nach 10 Preis-Updates berechnet die App deine Gewichtungen neu – basierend auf deinen echten Ausgaben. Du bekommst eine Benachrichtigung mit der größten Änderung!
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Tipp: </Text>
              Nutze Auto-Gewichtung (Toggle AN) – die App kennt 60+ Muster wie "Miete", "Strom", "Milch" usw. Nach 10 Trackings optimiert sie automatisch!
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
              In deiner persönlichen Inflationsberechnung lohnt es sich, Energie und Netzgebühren getrennt zu tracken – so siehst du genau, wo die Inflation "wehtut" und kannst gezielt sparen.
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
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Netzgebühren:</Text> 30-40% (ca. 60€) – verbrauchsabhängig und reguliert.{'\n'}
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
        onPress={() => toggleSection('bitcoin')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="logo-bitcoin" 
            size={24} 
            color="#F7931A" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Bitcoin-Standard: Was ist das?
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.bitcoin ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.bitcoin && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was ist der Bitcoin-Standard?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Der Bitcoin-Standard ist eine alternative Perspektive auf Inflation: Statt Preise nur in Euro (Fiat-Währung) zu betrachten, kannst du sie in <Text style={styles.highlight}>Satoshis (kleinste Bitcoin-Einheit)</Text> anzeigen lassen.{'\n\n'}
              1 Bitcoin = 100.000.000 Satoshis (abgekürzt: 丰)
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Warum in Satoshis anzeigen?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Bitcoin ist auf 21 Millionen Coins begrenzt – es kann nicht beliebig nachgedruckt werden wie Fiat-Geld. Viele Nutzer beobachten daher:
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="trending-down" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Deflation statt Inflation:</Text> Preise in Satoshis sinken langfristig (z. B. Milch kostet weniger Sats als letztes Jahr), während EUR-Preise steigen.
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="shield-checkmark" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Kaufkraft-Schutz:</Text> Dein Bitcoin-Vermögen behält langfristig seine Kaufkraft besser als Sparguthaben in Euro.
                </Text>
              </View>
            </View>
            <Text style={[styles.text, isDark && styles.textDark, { marginTop: 10 }]}>
              Der Bitcoin-Standard-Modus zeigt dir, <Text style={styles.highlight}>wie viel günstiger dein Leben in Sats wird</Text> – auch wenn EUR-Preise steigen.
            </Text>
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
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Aktivierung</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Gehe zu "Einstellungen" → aktiviere "Bitcoin-Standard"-Toggle (orange). Die App speichert ab jetzt den BTC/EUR-Kurs bei jedem Preis-Update.
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Anzeige</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Alle Preise werden jetzt in Satoshis (丰-Symbol) angezeigt. Deine Daten bleiben in Euro gespeichert – die App rechnet nur für die Anzeige um.
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Dashboard-Deflation</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Statt "Inflation" siehst du "Deflation (₿)" – grüne Zahlen zeigen, dass deine Ausgaben in Sats günstiger werden.
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Beispiel: Milch im Bitcoin-Standard
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="calendar-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Januar 2024:</Text> Milch kostet 1,50€{'\n'}
                  BTC-Kurs: 40.000€/BTC → <Text style={styles.formula}>3,750 Sats</Text>
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="calendar-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>November 2024:</Text> Milch kostet 1,60€ (+6,7% Inflation){'\n'}
                  BTC-Kurs: 80.000€/BTC → <Text style={styles.formula}>2,000 Sats (-46,7% Deflation!)</Text>
                </Text>
              </View>
            </View>
            <Text style={[styles.text, isDark && styles.textDark, { marginTop: 10 }]}>
              Obwohl der EUR-Preis stieg, wurde Milch in Bitcoin <Text style={styles.highlight}>fast 50% günstiger</Text>. Das ist die Kraft des Bitcoin-Standards.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Technische Details
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="server-outline" size={20} color="#666" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Datenquelle:</Text> CoinGecko API (kostenlos, kein Account nötig)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="time-outline" size={20} color="#666" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Caching:</Text> BTC-Kurs wird 1 Stunde zwischengespeichert (spart Daten & Rate-Limits)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="shield-checkmark-outline" size={20} color="#666" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Datenschutz:</Text> Keine BTC-Wallets, keine persönlichen Daten – nur Umrechnung für Anzeige
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="cloud-offline-outline" size={20} color="#666" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Offline-Fallback:</Text> Bei API-Fehler wird letzter gespeicherter Kurs verwendet
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Wichtig: </Text>
              Du kannst jederzeit zwischen EUR und Satoshis wechseln. Deine Daten bleiben immer in Euro gespeichert – der Bitcoin-Standard ist nur eine Anzeige-Option.
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('prozentpunkte')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="speedometer-outline" 
            size={24} 
            color="#FF6B6B" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Was bedeutet "pp" bei Top-Preistreibern?
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.prozentpunkte ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.prozentpunkte && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was sind Prozentpunkte (pp)?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              "pp" steht für <Text style={styles.highlight}>Prozentpunkte</Text> – das ist eine Maßeinheit für die <Text style={styles.highlight}>absolute Differenz zwischen zwei Prozentsätzen</Text>.{'\n\n'}
              Prozentpunkte sind NICHT dasselbe wie Prozent!
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Der Unterschied: Prozent vs. Prozentpunkte
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Prozent (%):</Text> Relative Änderung eines Werts{'\n'}
                  Beispiel: "Milch ist um 10% teurer geworden" (von 1€ auf 1,10€)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Prozentpunkte (pp):</Text> Absolute Differenz zwischen zwei Prozentsätzen{'\n'}
                  Beispiel: "Inflation stieg von 2% auf 5%" = <Text style={styles.highlight}>+3 Prozentpunkte</Text>
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Wie funktioniert's bei Top-Preistreibern?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Die erweiterte Statistik zeigt dir, <Text style={styles.highlight}>welche Produkte am meisten zu deiner Gesamt-Inflation beitragen</Text>. Der "Einfluss" wird in Prozentpunkten (pp) gemessen.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Beispiel aus der App
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="calculator-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Deine Gesamt-Inflation:</Text> 5,0%
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="home-outline" size={20} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Miete:</Text> Einfluss = 2,5pp{'\n'}
                  Bedeutung: Miete trägt <Text style={styles.highlight}>2,5 Prozentpunkte</Text> zu den 5% Gesamt-Inflation bei (also die Hälfte!)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="flash-outline" size={20} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Strom:</Text> Einfluss = 1,5pp{'\n'}
                  Bedeutung: Strom trägt 1,5 Prozentpunkte bei (30% der Gesamt-Inflation)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="cafe-outline" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Milch:</Text> Einfluss = 0,5pp{'\n'}
                  Bedeutung: Milch trägt nur 0,5 Prozentpunkte bei (10% der Gesamt-Inflation)
                </Text>
              </View>
            </View>
            <Text style={[styles.text, isDark && styles.textDark, { marginTop: 10 }]}>
              <Text style={styles.formula}>Summe: 2,5 + 1,5 + 0,5 = 4,5pp (von 5,0% Gesamt-Inflation)</Text>
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Die Formel
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Der Einfluss eines Produkts wird so berechnet:{'\n\n'}
              <Text style={styles.formula}>Einfluss (pp) = Preissteigerung (%) × Gewichtung (%) / 100</Text>{'\n\n'}
              Beispiel: Miete stieg um 10%, Gewichtung 25%{'\n'}
              → Einfluss = 10% × 25% / 100 = <Text style={styles.highlight}>2,5pp</Text>
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Warum ist das wichtig?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Die Prozentpunkte zeigen dir, <Text style={styles.highlight}>wo dein Geld wirklich verschwindet</Text>:{'\n'}
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="trending-up" size={20} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  Hoher Einfluss (2-3pp): Hier lohnt sich Sparen oder Anbieterwechsel!
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="remove-outline" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  Niedriger Einfluss (0,1-0,5pp): Preisänderung fällt kaum ins Gewicht
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Merksatz: </Text>
              Prozentpunkte (pp) = absoluter Beitrag zur Gesamt-Inflation. Prozent (%) = relative Preissteigerung eines einzelnen Produkts.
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
              Der einfache Ansatz in Meine Inflation
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Um deine Energie-Inflation präzise zu tracken, ohne Doppelzählung, folge diesem Ansatz:{'\n\n'}
              Trage Vorauszahlungen monatlich ein und korrigiere am Jahresende mit der Differenz als Preis-Update – so bleibt dein Score realistisch.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              So machst du's Schritt für Schritt
            </Text>
            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Monatlich tracken</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Gib deine Vorauszahlung ein (z. B. 50€ für Strom). Aktualisiere diesen Wert monatlich, wenn sich die Vorauszahlung ändert.
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Jahresabrechnung erhalten</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Berechne die Differenz zwischen tatsächlichem Verbrauch und deinen Vorauszahlungen.{'\n'}
                    Formel: <Text style={styles.formula}>Differenz = Jahresabrechnung - (Vorauszahlung × 12)</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Differenz eintragen</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Trage die Differenz als neuen Preis-Update-Betrag ein: Bei Nachzahlung gibst du +100€ ein, bei Rückzahlung -50€. Deine Inflationsrate passt sich automatisch an.
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Beispiel (bei 50€ monatlicher Vorauszahlung)
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Monatlich getrackt:</Text> 50€ Vorauszahlung pro Monat
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Jahresabrechnung kommt:</Text> Gesamt 700€ Verbrauch{'\n'}
                  Differenz: 700€ - (50€ × 12) = +100€ Nachzahlung
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="ellipse" size={8} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Preis-Update:</Text> Trage +100€ als neuen Preis ein (die Differenz). Die App berechnet deine Inflationsrate automatisch basierend auf der gesamten Historie.
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Bei Rückzahlung: </Text>
              Minus eingeben für genaue Ersparnis.
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('datenschutz')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="shield-checkmark-outline" 
            size={24} 
            color="#FF6B6B" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Datenschutz & Privatsphäre
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.datenschutz ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.datenschutz && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Alle Daten bleiben auf deinem Gerät
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Meine Inflation speichert <Text style={styles.highlight}>alle persönlichen Daten ausschließlich lokal</Text> auf deinem Smartphone. Es gibt keine Cloud-Speicherung, keine Nutzer-Accounts und keine Datenübertragung an Server.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was wird lokal gespeichert?
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Ausgaben & Preise:</Text> Alle Produkte, Kategorien, Preisverlauf
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Gewichtungen:</Text> Automatische und manuelle Budget-Anteile
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Einstellungen:</Text> Land (AT/DE), Benachrichtigungen, Onboarding-Status
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Gecachte Daten:</Text> Letzte offizielle Inflationsraten (für Offline-Nutzung)
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Externe Verbindungen (ohne persönliche Daten)
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="cloud-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Offizielle Inflation:</Text> Abruf von Statistik Austria / Destatis (nur öffentliche Zahlen, keine deiner Daten)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="barcode-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Barcode-Scanner:</Text> OpenFoodFacts-Abfrage (nur Barcode-Nummer, keine Preise)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="notifications-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Push-Token:</Text> Expo Notifications (nur für lokale Erinnerungen, keine Inhalte)
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Offline-Funktionalität
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Die App funktioniert <Text style={styles.highlight}>komplett offline</Text>. Nur beim Abrufen der aktuellen offiziellen Inflationsraten ist eine Internetverbindung nötig – alle deine Ausgaben und Berechnungen bleiben davon unberührt.
            </Text>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="information-circle" size={20} color="#2196F3" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Datenschutz by Design: </Text>
              Keine Registrierung, keine Cloud, keine Weitergabe. Deine Finanzen bleiben privat.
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
    fontSize: 17,
    fontWeight: '600',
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
