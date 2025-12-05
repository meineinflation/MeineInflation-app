import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useColorScheme, ActivityIndicator, Modal } from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { getProductByBarcode as getProductFromOpenFoodFacts } from '../services/openfoodfacts';
import { getProductByBarcode as getLocalProductByBarcode } from '../services/database';

export default function BarcodeScanner({ onClose, onProductScanned }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alertData, setAlertData] = useState(null);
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
      // First check local database for previously scanned products
      const localProduct = await getLocalProductByBarcode(data);
      
      if (localProduct) {
        // Product found in local database - return it for price update
        onProductScanned({
          barcode: data,
          name: localProduct.name,
          unit: localProduct.unit,
          existingProduct: localProduct, // Pass the full product for editing
        });
        onClose();
        return;
      }
      
      // Not found locally, try OpenFoodFacts
      const productInfo = await getProductFromOpenFoodFacts(data);
      
      if (productInfo.found) {
        // Product found in OpenFoodFacts!
        onProductScanned({
          barcode: data,
          name: productInfo.name,
          unit: productInfo.unit,
        });
        onClose();
      } else if (productInfo.error) {
        // API error - offer retry or manual entry
        setLoading(false);
        setAlertData({
          title: 'Fehler beim Laden',
          message: productInfo.errorMessage || 'Produkt konnte nicht geladen werden.',
          barcode: data,
        });
      } else {
        // Product not found anywhere, let user enter manually
        setLoading(false);
        setAlertData({
          title: 'Produkt nicht gefunden',
          message: `Barcode: ${data}\n\nDieses Produkt ist nicht in der Datenbank. Bitte gib die Produktinformationen manuell ein.`,
          barcode: data,
        });
      }
    } catch (error) {
      console.error('Error processing barcode:', error);
      setLoading(false);
      setAlertData({
        title: 'Fehler',
        message: 'Barcode konnte nicht verarbeitet werden. Bitte versuche es erneut.',
        barcode: data,
      });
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

  const handleManualEntry = () => {
    if (alertData) {
      onProductScanned({
        barcode: alertData.barcode,
        name: '',
        unit: '',
      });
      setAlertData(null);
      onClose();
    }
  };

  const handleRetry = () => {
    setAlertData(null);
    setScanned(false);
  };

  const handleCancel = () => {
    setAlertData(null);
    onClose();
  };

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

      {/* Custom Alert Modal - replaces Alert.alert which doesn't work well with Camera */}
      <Modal
        visible={alertData !== null}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.alertOverlay}>
          <View style={[styles.alertBox, isDark && styles.alertBoxDark]}>
            <Text style={[styles.alertTitle, isDark && styles.alertTitleDark]}>
              {alertData?.title}
            </Text>
            <Text style={[styles.alertMessage, isDark && styles.alertMessageDark]}>
              {alertData?.message}
            </Text>
            <View style={styles.alertButtons}>
              <TouchableOpacity 
                style={[styles.alertButton, styles.alertButtonPrimary]} 
                onPress={handleManualEntry}
              >
                <Text style={styles.alertButtonTextPrimary}>Manuell eingeben</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.alertButton, styles.alertButtonSecondary, isDark && styles.alertButtonSecondaryDark]} 
                onPress={handleRetry}
              >
                <Text style={[styles.alertButtonTextSecondary, isDark && styles.alertButtonTextSecondaryDark]}>Erneut scannen</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.alertButton, styles.alertButtonCancel]} 
                onPress={handleCancel}
              >
                <Text style={styles.alertButtonTextCancel}>Abbrechen</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  alertBox: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    width: '100%',
    maxWidth: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  alertBoxDark: {
    backgroundColor: '#2c2c2e',
  },
  alertTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
    marginBottom: 10,
  },
  alertTitleDark: {
    color: '#fff',
  },
  alertMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  alertMessageDark: {
    color: '#aaa',
  },
  alertButtons: {
    gap: 10,
  },
  alertButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  alertButtonPrimary: {
    backgroundColor: '#FF6B6B',
  },
  alertButtonTextPrimary: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  alertButtonSecondary: {
    backgroundColor: '#f0f0f0',
  },
  alertButtonSecondaryDark: {
    backgroundColor: '#3a3a3c',
  },
  alertButtonTextSecondary: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
  alertButtonTextSecondaryDark: {
    color: '#fff',
  },
  alertButtonCancel: {
    backgroundColor: 'transparent',
  },
  alertButtonTextCancel: {
    color: '#999',
    fontSize: 16,
  },
});
