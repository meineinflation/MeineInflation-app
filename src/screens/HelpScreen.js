import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';

export default function HelpScreen() {
  const route = useRoute();
  const scrollViewRef = useRef(null);
  const [expandedSections, setExpandedSections] = useState({});
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    const scrollToArticle = route.params?.scrollToArticle;
    if (scrollToArticle) {
      setExpandedSections(prev => ({ ...prev, [scrollToArticle]: true }));
    }
  }, [route.params?.scrollToArticle]);

  const toggleSection = (section) => {
    setExpandedSections({
      ...expandedSections,
      [section]: !expandedSections[section]
    });
  };

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      {/* Berechnung & Vergleichbarkeit - TOP ARTICLE */}
      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('berechnung')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="calculator-outline" 
            size={24} 
            color="#FF6B6B" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Berechnung & Vergleichbarkeit
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.berechnung ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.berechnung && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Wie berechnet MeineInflation deine Preisänderung?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Deine persönliche Preisänderung zeigt, wie sich die Preise deiner erfassten Ausgaben <Text style={styles.highlight}>seit dem ersten Eintrag</Text> verändert haben.{'\n\n'}
              Jedes Produkt wird nach seiner Gewichtung (Anteil am Budget) berücksichtigt. Produkte mit höherer Gewichtung beeinflussen deine Gesamtrate stärker.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Wie berechnet Statistik Austria / Destatis die offizielle Inflation?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Die offizielle VPI-Rate (Verbraucherpreisindex) ist ein <Text style={styles.highlight}>Jahresvergleich</Text>: Sie vergleicht die Preise des aktuellen Monats mit dem gleichen Monat des Vorjahres.{'\n\n'}
              Beispiel: Die VPI-Rate für November 2025 vergleicht die Preise von November 2025 mit November 2024.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Warum sind die Werte anfangs nicht vergleichbar?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Wenn du die App erst seit 3 Monaten nutzt, vergleichst du eine 3-Monats-Änderung mit einer 12-Monats-Rate.{'\n\n'}
              Das wäre wie Äpfel mit Birnen zu vergleichen:{'\n'}
              - <Text style={styles.highlight}>Deine Rate:</Text> Preisänderung über 3 Monate{'\n'}
              - <Text style={styles.highlight}>Offizielle Rate:</Text> Preisänderung über 12 Monate{'\n\n'}
              Die Werte werden erst vergleichbar, wenn du mindestens 12 Monate lang Daten gesammelt hast.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Warum nicht die monatliche Inflation vergleichen?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Monatliche Preisänderungen schwanken stark und sind schwer zu interpretieren:{'\n\n'}
              - <Text style={styles.highlight}>Saisonale Effekte:</Text> Obst ist im Sommer billiger, Heizkosten steigen im Winter{'\n'}
              - <Text style={styles.highlight}>Angebote & Aktionen:</Text> Einzelne Rabatte verzerren das Bild{'\n'}
              - <Text style={styles.highlight}>Statistisches Rauschen:</Text> Kleine Preisschwankungen wirken dramatischer{'\n\n'}
              Deshalb verwenden Statistikämter weltweit den Jahresvergleich - er glättet saisonale Schwankungen und zeigt den echten Trend.
            </Text>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipHighlight}>Tipp:</Text> Tracke konsequent weiter! Nach 12 Monaten kannst du deine persönliche Rate direkt mit der offiziellen VPI-Rate vergleichen - oder trage ältere Rechnungen aus den letzten Jahren ein.
            </Text>
          </View>
        </View>
      )}

      {/* Warenkorb-Kalibrierung - CALIBRATION GUIDE */}
      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('calibration-guide')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="analytics-outline" 
            size={24} 
            color="#FF6B6B" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Die optimalen 50 Artikel
          </Text>
        </View>
        <Ionicons 
          name={expandedSections['calibration-guide'] ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections['calibration-guide'] && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Warenkorb-Kalibrierung
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              In der Free-Version kannst du bis zu <Text style={styles.highlight}>50 Artikel</Text> tracken. Mit der richtigen Auswahl erzielst du trotzdem ein aussagekräftiges Ergebnis.{'\n\n'}
              Der <Text style={styles.highlight}>Warenkorb-Genauigkeitsbalken</Text> auf dem Dashboard zeigt dir, wie vollständig dein persönlicher Warenkorb ist.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Empfohlene Artikel pro Kategorie
            </Text>
            
            <View style={[styles.calibrationCategory, { marginTop: 8 }]}>
              <View style={styles.calibrationHeader}>
                <Ionicons name="home" size={18} color="#FF6B6B" />
                <Text style={[styles.calibrationCategoryTitle, isDark && styles.textDark]}>Wohnen (4 Artikel)</Text>
              </View>
              <Text style={[styles.text, isDark && styles.textDark]}>
                Miete/Kreditrate, Strom, Gas/Heizung, Wasser
              </Text>
            </View>

            <View style={styles.calibrationCategory}>
              <View style={styles.calibrationHeader}>
                <Ionicons name="nutrition" size={18} color="#4CAF50" />
                <Text style={[styles.calibrationCategoryTitle, isDark && styles.textDark]}>Lebensmittel (15 Artikel)</Text>
              </View>
              <Text style={[styles.text, isDark && styles.textDark]}>
                Milch, Butter, Brot, Eier, Fleisch, Käse, 5-6 Gemüsesorten (Kartoffel, Zwiebel, Tomate...), 3-4 Obstsorten (Apfel, Banane...)
              </Text>
            </View>

            <View style={styles.calibrationCategory}>
              <View style={styles.calibrationHeader}>
                <Ionicons name="car" size={18} color="#2196F3" />
                <Text style={[styles.calibrationCategoryTitle, isDark && styles.textDark]}>Mobilität (3 Artikel)</Text>
              </View>
              <Text style={[styles.text, isDark && styles.textDark]}>
                Treibstoff, ÖV-Ticket/Jahreskarte, KFZ-Versicherung
              </Text>
            </View>

            <View style={styles.calibrationCategory}>
              <View style={styles.calibrationHeader}>
                <Ionicons name="shield-checkmark" size={18} color="#9C27B0" />
                <Text style={[styles.calibrationCategoryTitle, isDark && styles.textDark]}>Versicherungen (3 Artikel)</Text>
              </View>
              <Text style={[styles.text, isDark && styles.textDark]}>
                Hausrat, Haftpflicht, Kranken-Zusatz
              </Text>
            </View>

            <View style={styles.calibrationCategory}>
              <View style={styles.calibrationHeader}>
                <Ionicons name="game-controller" size={18} color="#FF9800" />
                <Text style={[styles.calibrationCategoryTitle, isDark && styles.textDark]}>Freizeit (3 Artikel)</Text>
              </View>
              <Text style={[styles.text, isDark && styles.textDark]}>
                Streaming-Dienst, Fitness, Restaurant
              </Text>
            </View>

            <View style={styles.calibrationCategory}>
              <View style={styles.calibrationHeader}>
                <Ionicons name="medkit" size={18} color="#E91E63" />
                <Text style={[styles.calibrationCategoryTitle, isDark && styles.textDark]}>Gesundheit (2 Artikel)</Text>
              </View>
              <Text style={[styles.text, isDark && styles.textDark]}>
                Arztbesuch, Medikamente
              </Text>
            </View>

            <View style={styles.calibrationCategory}>
              <View style={styles.calibrationHeader}>
                <Ionicons name="happy" size={18} color="#00BCD4" />
                <Text style={[styles.calibrationCategoryTitle, isDark && styles.textDark]}>Kinder (2 Artikel)</Text>
              </View>
              <Text style={[styles.text, isDark && styles.textDark]}>
                Kindergarten/Schule, Kinderkleidung
              </Text>
            </View>

            <View style={styles.calibrationCategory}>
              <View style={styles.calibrationHeader}>
                <Ionicons name="cube" size={18} color="#607D8B" />
                <Text style={[styles.calibrationCategoryTitle, isDark && styles.textDark]}>Sonstiges (3 Artikel)</Text>
              </View>
              <Text style={[styles.text, isDark && styles.textDark]}>
                Friseur, Handyvertrag, Internet
              </Text>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Summe: ~35 Kern-Artikel + 15 individuelle
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Mit den oben genannten Artikeln deckst du die wichtigsten Ausgaben ab. Die restlichen ~15 Artikel kannst du für deine persönlichen Schwerpunkte nutzen:{'\n\n'}
              - Lieblings-Markenprodukte{'\n'}
              - Spezielle Hobbys oder Interessen{'\n'}
              - Ausgaben die bei dir besonders ins Gewicht fallen
            </Text>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipHighlight}>Tipp:</Text> Fokussiere dich auf regelmäßige Ausgaben! Ein Produkt das du wöchentlich kaufst (Milch, Brot) ist wertvoller für deine Statistik als ein Jahreseinkauf.
            </Text>
          </View>
        </View>
      )}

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
            Was bedeutet "pp" bei Preissteigerungen?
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
              Wie funktioniert's bei Preissteigerungen?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Die erweiterte Statistik zeigt dir bei jeder Preissteigerung, <Text style={styles.highlight}>wie stark sie zu deiner Gesamt-Inflation beiträgt</Text>. Der "Einfluss" wird in Prozentpunkten (pp) gemessen.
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
        onPress={() => toggleSection('premium')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="star-outline" 
            size={24} 
            color="#FFD700" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Premium: Free vs. Premium Features
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.premium ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.premium && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was ist Premium?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              MeineInflation bietet zwei Versionen: Eine <Text style={styles.highlight}>kostenlose Free-Version</Text> mit allen Basis-Features und eine <Text style={styles.highlight}>Premium-Version</Text> mit erweiterten Funktionen für Power-User.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Free Version (Kostenlos)
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Bis zu 50 Artikel:</Text> Tracke deine wichtigsten Ausgaben
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Persönliche Inflation:</Text> Alle 8 Kategorien mit Gewichtung
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Offizielle Inflation:</Text> Vergleich mit AT/DE Statistik
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Bitcoin-Standard:</Text> Preise in Satoshis anzeigen
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Auto-Gewichtung:</Text> Smarte Vorschläge für Budget-Anteile
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Kategorie-Management:</Text> Ausblenden & Sortieren
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Rechnungsscanner:</Text> 2 Scans pro Monat (ab 2026)
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Premium Version
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="star" size={20} color="#FFD700" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Unbegrenzte Artikel:</Text> Tracke so viele Produkte wie du möchtest
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="star" size={20} color="#FFD700" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Barcode-Scanner:</Text> Lebensmittel einfach scannen (OpenFoodFacts)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="star" size={20} color="#FFD700" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>CSV Export & Import:</Text> Daten sichern und auf andere Geräte übertragen
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="star" size={20} color="#FFD700" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Erweiterte Statistiken:</Text> Detaillierte Preisanalysen, 5-Jahres-Prognose
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="star" size={20} color="#FFD700" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Rechnungsscanner:</Text> 25 Scans pro Monat (statt 2)
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Für wen lohnt sich Premium?
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="people-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Familien:</Text> Viele Produkte tracken (Lebensmittel, Windeln, Schulmaterial)
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="analytics-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Detailverliebte:</Text> Präzise Statistiken & Daten-Backups
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="cart-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Power-Shopper:</Text> Schnelles Tracking mit Barcode-Scanner
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Tipp: </Text>
              Starte mit der Free-Version und teste die App. Wenn du mehr als 50 Artikel brauchst, den Barcode-Scanner oder mehr Rechnungsscans benötigst, kannst du jederzeit upgraden!
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('kategorien')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="grid-outline" 
            size={24} 
            color="#FF6B6B" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Kategorien verwalten & anpassen
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.kategorien ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.kategorien && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was kannst du anpassen?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              MeineInflation gibt dir volle Kontrolle über deine 8 Kategorien. Du kannst nicht benötigte Kategorien ausblenden und die Reihenfolge nach deinen Wünschen anpassen.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Kategorien ausblenden
            </Text>
            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Einstellungen öffnen</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Gehe zum Settings-Tab (Zahnrad-Symbol unten rechts)
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Kategorien verwalten</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Tippe auf "Kategorien verwalten" → hier siehst du alle 8 Kategorien
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Ein/Ausblenden</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Toggle für nicht benötigte Kategorien ausschalten (z. B. "Kinder" wenn du keine hast)
                  </Text>
                </View>
              </View>
            </View>
            <Text style={[styles.text, isDark && styles.textDark, { marginTop: 10 }]}>
              Ausgeblendete Kategorien erscheinen <Text style={styles.highlight}>nicht mehr im Dashboard, Tracking-Screen und der Kategorie-Auswahl</Text> – für ein aufgeräumtes Interface.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Reihenfolge ändern (Drag & Drop)
            </Text>
            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Kategorien verwalten öffnen</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Settings → "Kategorien verwalten"
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Halten & Ziehen</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Halte eine Kategorie lange gedrückt (Haptic Feedback) und ziehe sie an die gewünschte Position
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Automatische Speicherung</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Die neue Reihenfolge wird sofort gespeichert und in Dashboard & Tracking angezeigt
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Wo wirkt sich das aus?
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="home-outline" size={20} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Dashboard:</Text> Kategorien in deiner Reihenfolge, ausgeblendete verschwinden
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="add-circle-outline" size={20} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Tracking-Screen:</Text> Kategorie-Grid zeigt nur sichtbare Kategorien
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="stats-chart-outline" size={20} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Statistiken:</Text> Berechnungen berücksichtigen nur sichtbare Kategorien
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Tipp: </Text>
              Sortiere deine wichtigsten Kategorien nach oben (z. B. Lebensmittel & Wohnen) – so hast du sie im Dashboard sofort im Blick!
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('csvexport')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="document-text-outline" 
            size={24} 
            color="#FFD700" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            CSV Export & Import (Premium)
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.csvexport ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.csvexport && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was ist CSV Export & Import?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Mit CSV Export & Import (Premium) kannst du deine kompletten Tracking-Daten als CSV-Datei exportieren und auf anderen Geräten importieren. Perfekt für <Text style={styles.highlight}>Backups, Gerätewechsel oder Datenanalyse</Text> in Excel/Google Sheets.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Daten exportieren
            </Text>
            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Daten-Management öffnen</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Settings → "Daten-Management" (nur mit aktivem Premium)
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>CSV exportieren</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Tippe auf "CSV exportieren" → die App erstellt eine Datei mit allen Produkten, Preisen und Historie
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Teilen oder Speichern</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Wähle "In Dateien speichern" für iCloud/Dropbox oder teile per E-Mail/AirDrop
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Daten importieren
            </Text>
            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>CSV-Datei bereithalten</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Stelle sicher, dass die CSV-Datei auf deinem neuen Gerät verfügbar ist (iCloud, E-Mail, AirDrop)
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Import starten</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Settings → "Daten-Management" → "CSV importieren" → wähle deine Datei aus
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Daten übernehmen</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Die App importiert alle Produkte, Preise und Historie – deine Inflationsrate wird automatisch neu berechnet
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was wird exportiert?
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Alle Produkte:</Text> Name, Kategorie, aktuelle Preise
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Preishistorie:</Text> Alle Preis-Updates mit Datum
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Gewichtungen:</Text> Budget-Anteile für jedes Produkt
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Metadaten:</Text> Zahlungsfrequenz, Notizen, Barcodes
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Anwendungsfälle
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="phone-portrait-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Gerätewechsel:</Text> Von iPhone zu iPad oder neuem Smartphone
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="cloud-upload-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Backup:</Text> Monatliches Backup in iCloud/Dropbox
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="analytics-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Datenanalyse:</Text> CSV in Excel öffnen für eigene Auswertungen
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="warning" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Wichtig: </Text>
              Beim Import werden alle bestehenden Daten überschrieben! Exportiere vorher ein Backup, falls du die alten Daten behalten möchtest.
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('barcode')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="barcode-outline" 
            size={24} 
            color="#FFD700" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Barcode-Scanner nutzen (Premium)
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.barcode ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.barcode && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was ist der Barcode-Scanner?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Der Barcode-Scanner (Premium) erkennt EAN-Codes von Lebensmitteln und lädt automatisch Produktinformationen aus der <Text style={styles.highlight}>OpenFoodFacts-Datenbank</Text>. So sparst du Zeit beim Eintragen neuer Artikel!
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Wichtig: Nur für Lebensmittel
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Der Scanner funktioniert <Text style={styles.highlight}>ausschließlich in der Kategorie "Lebensmittel"</Text>. Andere Kategorien (Wohnen, Mobilität, etc.) unterstützen keinen Barcode-Scan, da hierfür keine öffentlichen Datenbanken verfügbar sind.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              So funktioniert's
            </Text>
            <View style={styles.stepsList}>
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Lebensmittel-Kategorie öffnen</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Gehe zum Tracking-Screen und wähle "Lebensmittel" aus
                  </Text>
                </View>
              </View>
              
              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Scanner starten</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Tippe auf das Barcode-Symbol oben rechts → Kamera öffnet sich
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Barcode scannen</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Halte die Kamera über den EAN-Code des Produkts – die App erkennt automatisch
                  </Text>
                </View>
              </View>

              <View style={styles.stepItem}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>4</Text>
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isDark && styles.stepTitleDark]}>Produktinfo & Preis</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>
                    Name wird automatisch ausgefüllt (z. B. "Milch 3,5% Bio") – du gibst nur noch den Preis ein
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was wird automatisch ausgefüllt?
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Produktname:</Text> Z. B. "Milch 3,5% Frisch, 1L"
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Marke:</Text> Wenn verfügbar (z. B. "Weihenstephan")
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-circle" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Barcode:</Text> Für spätere Scans desselben Produkts
                </Text>
              </View>
            </View>
            <Text style={[styles.text, isDark && styles.textDark, { marginTop: 10 }]}>
              <Text style={styles.highlight}>Den Preis musst du manuell eingeben</Text> – die OpenFoodFacts-Datenbank enthält keine Preisinformationen.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Vorteile des Scanners
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="time-outline" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Schneller:</Text> Kein Tippen, Name wird automatisch erkannt
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="checkmark-done-outline" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Genauer:</Text> Exakte Produktnamen ohne Tippfehler
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="cart-outline" size={20} color="#4CAF50" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  <Text style={[styles.exampleProduct, isDark && styles.exampleProductDark]}>Bequem:</Text> Direkt beim Einkaufen scannen & tracken
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was passiert, wenn ein Barcode nicht erkannt wird?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Nicht alle Produkte sind in der OpenFoodFacts-Datenbank (v.a. regionale Marken). In diesem Fall:
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <Ionicons name="create-outline" size={20} color="#FF6B6B" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  Du kannst den Namen manuell eingeben – der Barcode wird trotzdem gespeichert für spätere Scans
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="cloud-upload-outline" size={20} color="#2196F3" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  Du kannst das Produkt auf openfoodfacts.org eintragen – hilft der Community!
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Tipp: </Text>
              Scanne Produkte direkt beim Einkaufen! So vergisst du nichts und hast immer aktuelle Preise.
            </Text>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={[styles.sectionHeader, isDark && styles.sectionHeaderDark]}
        onPress={() => toggleSection('rechnungsscanner')}
      >
        <View style={styles.sectionHeaderContent}>
          <Ionicons 
            name="scan-outline" 
            size={24} 
            color="#FF6B6B" 
            style={styles.sectionIcon}
          />
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Rechnungsscanner
          </Text>
        </View>
        <Ionicons 
          name={expandedSections.rechnungsscanner ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={isDark ? '#999' : '#666'} 
        />
      </TouchableOpacity>

      {expandedSections.rechnungsscanner && (
        <View style={[styles.sectionContent, isDark && styles.sectionContentDark]}>
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was macht der Rechnungsscanner?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Der Rechnungsscanner erkennt automatisch alle Artikel auf deinem Kassenbon. Du fotografierst die Rechnung, und die App liest:{'\n\n'}
              - <Text style={styles.highlight}>Händlername</Text> (z.B. SPAR, BILLA){'\n'}
              - <Text style={styles.highlight}>Artikelnamen</Text> und Preise{'\n'}
              - <Text style={styles.highlight}>Mengenangaben</Text> falls vorhanden{'\n'}
              - <Text style={styles.highlight}>Datum</Text> der Rechnung
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Warum wird der Händlername übernommen?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Der Händlername (z.B. "SPAR") wird automatisch vor jeden Artikel gesetzt:{'\n\n'}
              <Text style={styles.formula}>"SPAR - Milch" statt nur "Milch"</Text>{'\n\n'}
              Das hat zwei Vorteile:{'\n'}
              - <Text style={styles.highlight}>Eindeutigkeit:</Text> Du siehst sofort, wo du eingekauft hast{'\n'}
              - <Text style={styles.highlight}>Preisvergleich:</Text> Du kannst SPAR-Milch mit BILLA-Milch vergleichen{'\n\n'}
              Du kannst das Präfix oben mit dem Button "Präfix AN/AUS" ein- oder ausschalten.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Kann ich Artikelnamen bearbeiten?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Ja! Jeder Artikelname ist frei editierbar. Du kannst:{'\n\n'}
              - Kürzel und Abkürzungen korrigieren (z.B. "VB MILCH 3,5%" → "Vollmilch 3,5%"){'\n'}
              - Händler-Präfix anpassen oder entfernen{'\n'}
              - Den Namen komplett ändern
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Was ist die Match-Funktion?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Die App vergleicht gescannte Artikel automatisch mit deinen bestehenden Produkten. So vermeidest du Duplikate!{'\n\n'}
              Wenn ein ähnliches Produkt gefunden wird, siehst du ein farbiges Badge mit der Übereinstimmung:
            </Text>
            <View style={[styles.matchLegend, isDark && styles.matchLegendDark]}>
              <View style={styles.matchLegendItem}>
                <View style={[styles.matchDot, { backgroundColor: '#4CAF50' }]} />
                <View style={styles.matchLegendText}>
                  <Text style={[styles.highlight, { marginBottom: 2 }]}>Exakt (90%+):</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>Sehr hohe Übereinstimmung</Text>
                </View>
              </View>
              <View style={styles.matchLegendItem}>
                <View style={[styles.matchDot, { backgroundColor: '#8BC34A' }]} />
                <View style={styles.matchLegendText}>
                  <Text style={[styles.highlight, { marginBottom: 2 }]}>Sehr ähnlich (70-90%):</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>Wahrscheinlich dasselbe Produkt</Text>
                </View>
              </View>
              <View style={styles.matchLegendItem}>
                <View style={[styles.matchDot, { backgroundColor: '#FF9800' }]} />
                <View style={styles.matchLegendText}>
                  <Text style={[styles.highlight, { marginBottom: 2 }]}>Ähnlich (55-70%):</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>Könnte passen, prüfe manuell</Text>
                </View>
              </View>
              <View style={styles.matchLegendItem}>
                <View style={[styles.matchDot, { backgroundColor: '#9E9E9E' }]} />
                <View style={styles.matchLegendText}>
                  <Text style={[styles.highlight, { marginBottom: 2 }]}>Möglich (40-55%):</Text>
                  <Text style={[styles.text, isDark && styles.textDark]}>Geringe Übereinstimmung</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Wie verwende ich die Match-Funktion?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Bei jedem Artikel mit Match siehst du drei Aktionen:
            </Text>
            <View style={styles.examplesList}>
              <View style={styles.exampleItem}>
                <View style={[styles.matchBadgeExample, { backgroundColor: '#4CAF50' }]}>
                  <Ionicons name="checkmark-circle" size={12} color="#fff" />
                  <Text style={styles.matchBadgeExampleText}>Match</Text>
                </View>
                <Text style={[styles.text, isDark && styles.textDark, { flex: 1 }]}>
                  Tippe auf das Badge um zwischen "Aktualisieren" und "Neu anlegen" zu wechseln
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="swap-horizontal" size={22} color="#666" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  Öffnet eine Liste aller Produkte zum manuellen Zuordnen
                </Text>
              </View>
              <View style={styles.exampleItem}>
                <Ionicons name="close-circle" size={22} color="#999" style={styles.bullet} />
                <Text style={[styles.text, isDark && styles.textDark]}>
                  Entfernt den Match (Artikel wird neu angelegt)
                </Text>
              </View>
            </View>
            <Text style={[styles.text, isDark && styles.textDark, { marginTop: 8 }]}>
              Artikel mit aktivem Match haben einen grünen Rand links.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Muss ich Mengen nachtragen?
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Oft ja. Der Scanner erkennt Mengen nicht immer zuverlässig (z.B. "500g" oder "1L").{'\n\n'}
              Du kannst Mengenangaben jederzeit nachträglich hinzufügen:{'\n'}
              - Öffne das Produkt in der Kategorieübersicht{'\n'}
              - Tippe auf das Stift-Icon bei einem Preis-Eintrag{'\n'}
              - Trage Menge und Einheit ein (z.B. "500 g"){'\n\n'}
              Mengenangaben sind wichtig für die korrekte Einheitspreis-Berechnung bei Lebensmitteln.
            </Text>
          </View>

          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, isDark && styles.subsectionTitleDark]}>
              Scan-Limits
            </Text>
            <Text style={[styles.text, isDark && styles.textDark]}>
              Während der Beta-Phase (bis 31.12.2025) hat jeder Nutzer 5 Scans pro Monat.{'\n\n'}
              Ab 2026:{'\n'}
              - <Text style={styles.highlight}>Kostenlos:</Text> 2 Scans/Monat{'\n'}
              - <Text style={styles.highlight}>Premium:</Text> 25 Scans/Monat
            </Text>
          </View>

          <View style={[styles.tipBox, isDark && styles.tipBoxDark]}>
            <Ionicons name="bulb" size={20} color="#FF9800" style={styles.tipIcon} />
            <Text style={[styles.tipText, isDark && styles.textDark]}>
              <Text style={styles.tipTitle}>Tipp: </Text>
              Für beste Ergebnisse halte den Kassenbon flach und gut beleuchtet. Vermeide Schatten und Knicke.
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
    marginLeft: 8,
  },
  tipTitle: {
    fontWeight: '600',
    color: '#FF9800',
  },
  tipHighlight: {
    fontWeight: '600',
    color: '#FF9800',
  },
  matchLegend: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  matchLegendDark: {
    backgroundColor: '#333',
  },
  matchLegendItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  matchDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
    marginTop: 4,
  },
  matchLegendText: {
    flex: 1,
  },
  matchBadgeExample: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 10,
    gap: 4,
  },
  matchBadgeExampleText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  calibrationCategory: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  calibrationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  calibrationCategoryTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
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
