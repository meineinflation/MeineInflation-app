# MeineInflation CSV Import - Anleitung

## Vorlage herunterladen

Die Datei `MeineInflation_Vorlage.csv` enthält Beispiel-Artikel die du anpassen kannst.

## So funktioniert's

1. Lade die CSV-Vorlage herunter
2. Öffne die Datei mit Excel, Numbers oder Google Sheets
3. Passe die Beispiele an deine eigenen Ausgaben an
4. Speichere als CSV (UTF-8)
5. Importiere in der App unter Einstellungen → Daten-Management → CSV Import

## Spalten erklärt

| Spalte | Beschreibung | Beispiel |
|--------|--------------|----------|
| Name | Bezeichnung des Artikels | "Strom" |
| Kategorie | Kategorie-Code (siehe unten) | housing |
| Ausgabentyp | Optional, nur für Energie/Kraftstoff | electricity |
| Startpreis (€) | Erster erfasster Preis | 85.00 |
| Aktueller Preis (€) | Letzter bekannter Preis | 92.00 |
| Gewichtung (%) | Anteil am Budget (0-100) | 5.0 |
| Frequenz | Zahlungsrhythmus | monthly |
| Menge | Optional, für Verbrauchsartikel | 250 |
| Einheit | Optional, Verbrauchseinheit | kWh |
| Preis/Einheit (€) | Wird automatisch berechnet | 0.34 |
| Erstellt am | Datum im Format TT.MM.JJJJ | 01.01.2024 |

## Kategorie-Codes

| Code | Kategorie |
|------|-----------|
| housing | Wohnen |
| food | Lebensmittel |
| mobility | Mobilität |
| insurance | Versicherungen |
| leisure | Freizeit & Bildung |
| health | Gesundheit |
| children | Kinder |
| other | Sonstiges |

## Ausgabentypen (optional)

**Für Wohnen (housing):**
- electricity (Strom)
- gas (Gas)
- water (Wasser)
- heating_oil (Heizöl)
- pellets (Pellets)
- district_heating (Fernwärme)
- firewood (Brennholz)

**Für Mobilität (mobility):**
- petrol (Benzin)
- diesel (Diesel)

## Frequenz-Optionen

| Code | Bedeutung |
|------|-----------|
| monthly | Monatlich |
| quarterly | Vierteljährlich |
| yearly | Jährlich |

## Tipps

- Startpreis und Aktueller Preis können gleich sein wenn du keine historischen Daten hast
- Die Gewichtung sollte in Summe ca. 100% ergeben
- Lasse optionale Felder (Menge, Einheit, Preis/Einheit) leer wenn nicht benötigt
- Texte mit Kommas in Anführungszeichen setzen: "Brot, Semmeln"
