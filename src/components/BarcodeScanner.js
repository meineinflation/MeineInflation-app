import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme, Alert, ActivityIndicator } from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { getProductByBarcode } from '../services/openfoodfacts';

export default function BarcodeScanner({ onClose, onProductScanned }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
    
    // Reset scanner state when component unmounts
    return () => {
      setScanned(false);
      setLoading(false);
    };
  }, []);

  const handleBarCodeScanned = async ({ type, data }) => {
    if (scanned || loading) return;
    
    setScanned(true);
    setLoading(true);
    
    try {
      // Fetch product info from OpenFoodFacts
      const productInfo = await getProductByBarcode(data);
      
      if (productInfo.found) {
        // Product found!
        onProductScanned({
          barcode: data,
          name: productInfo.name,
          unit: productInfo.unit,
        });
        onClose();
      } else if (productInfo.error) {
        // API error - offer retry or manual entry
        Alert.alert(
          'Fehler beim Laden',
          productInfo.errorMessage || 'Produkt konnte nicht geladen werden.',
          [
            { 
              text: 'Erneut versuchen', 
              onPress: () => {
                setScanned(false);
                setLoading(false);
              }
            },
            { 
              text: 'Manuell eingeben', 
              onPress: () => {
                onProductScanned({
                  barcode: data,
                  name: '',
                  unit: '',
                });
                onClose();
              }
            },
            { 
              text: 'Abbrechen', 
              style: 'cancel',
              onPress: () => onClose()
            },
          ]
        );
      } else {
        // Product not found in database, let user enter manually
        Alert.alert(
          'Produkt nicht gefunden',
          `Barcode: ${data}\n\nDieses Produkt ist nicht in der Datenbank. Bitte gib die Produktinformationen manuell ein.`,
          [
            { 
              text: 'Manuell eingeben', 
              onPress: () => {
                onProductScanned({
                  barcode: data,
                  name: '',
                  unit: '',
                });
                onClose();
              }
            },
            { 
              text: 'Erneut scannen', 
              onPress: () => {
                setScanned(false);
                setLoading(false);
              }
            },
            { 
              text: 'Abbrechen', 
              style: 'cancel',
              onPress: () => onClose()
            },
          ]
        );
      }
    } catch (error) {
      console.error('Error processing barcode:', error);
      Alert.alert(
        'Fehler',
        'Barcode konnte nicht verarbeitet werden. Bitte versuche es erneut.',
        [
          { 
            text: 'Erneut versuchen', 
            onPress: () => {
              setScanned(false);
              setLoading(false);
            }
          },
          { 
            text: 'Abbrechen', 
            style: 'cancel',
            onPress: () => onClose()
          },
        ]
      );
    }
  };

  if (hasPermission === null) {
    return (
      <View style={[styles.container, isDark && styles.containerDark]}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={[styles.text, isDark && styles.textDark]}>
          Kamera-Berechtigung wird angefordert...
        </Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={[styles.container, isDark && styles.containerDark]}>
        <Text style={[styles.text, isDark && styles.textDark]}>
          Kamera-Zugriff verweigert
        </Text>
        <Text style={[styles.subtext, isDark && styles.textDark]}>
          Bitte erlaube Kamera-Zugriff in den Einstellungen
        </Text>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeButtonText}>Schließen</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.scannerContainer}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
        }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        <View style={styles.overlay}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeButtonText}>✕ Abbrechen</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.scanArea}>
            <View style={styles.scanBox}>
              <View style={[styles.corner, styles.cornerTopLeft]} />
              <View style={[styles.corner, styles.cornerTopRight]} />
              <View style={[styles.corner, styles.cornerBottomLeft]} />
              <View style={[styles.corner, styles.cornerBottomRight]} />
            </View>
          </View>
          
          <View style={styles.footer}>
            {loading ? (
              <>
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.instructionText}>Produkt wird geladen...</Text>
              </>
            ) : (
              <Text style={styles.instructionText}>
                Richte die Kamera auf einen Barcode
              </Text>
            )}
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  containerDark: {
    backgroundColor: '#121212',
  },
  scannerContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'flex-end',
  },
  closeButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  scanArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanBox: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#FF6B6B',
  },
  cornerTopLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  cornerTopRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  footer: {
    padding: 40,
    alignItems: 'center',
  },
  instructionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
  },
  text: {
    fontSize: 18,
    color: '#333',
    marginBottom: 10,
  },
  textDark: {
    color: '#fff',
  },
  subtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
  },
});
