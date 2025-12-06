import { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  useColorScheme, 
  ActivityIndicator,
  Image,
  Alert,
  TextInput,
  Modal,
  Linking,
} from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { scanReceipt, getTabscannerApiKey, loadTabscannerApiKey, setTabscannerApiKey, canScan, incrementScanUsage } from '../services/tabscanner';

export default function ReceiptScannerScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [hasApiKey, setHasApiKey] = useState(false);
  const [scanQuota, setScanQuota] = useState({ remaining: 0, limit: 50 });
  const cameraRef = useRef(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    (async () => {
      const [cameraStatus, apiKey, quota] = await Promise.all([
        Camera.requestCameraPermissionsAsync(),
        loadTabscannerApiKey(),
        canScan(),
      ]);
      setHasPermission(cameraStatus.status === 'granted');
      setHasApiKey(!!apiKey);
      setScanQuota(quota);
      
      if (!apiKey) {
        setShowApiKeyModal(true);
      }
    })();
  }, []);

  const handleSaveApiKey = async () => {
    if (!apiKeyInput.trim()) {
      Alert.alert('Fehler', 'Bitte gib einen API-Schlüssel ein.');
      return;
    }
    
    const success = await setTabscannerApiKey(apiKeyInput.trim());
    if (success) {
      setHasApiKey(true);
      setShowApiKeyModal(false);
      setApiKeyInput('');
    } else {
      Alert.alert('Fehler', 'API-Schlüssel konnte nicht gespeichert werden.');
    }
  };

  const takePicture = async () => {
    if (!cameraRef.current || isCapturing) return;
    
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
      });
      setCapturedImage(photo.uri);
    } catch (error) {
      console.error('Error taking picture:', error);
      Alert.alert('Fehler', 'Foto konnte nicht aufgenommen werden');
    } finally {
      setIsCapturing(false);
    }
  };

  const retakePicture = () => {
    setCapturedImage(null);
  };

  const processReceipt = async () => {
    if (!capturedImage) return;

    const apiKey = getTabscannerApiKey();
    if (!apiKey) {
      setShowApiKeyModal(true);
      return;
    }

    const scanStatus = await canScan();
    if (!scanStatus.allowed) {
      Alert.alert(
        'Monatliches Limit erreicht',
        `Du hast dein Limit von ${scanStatus.limit} Scans pro Monat erreicht. Das Limit wird am 1. des nächsten Monats zurückgesetzt.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
      return;
    }

    setIsProcessing(true);
    setProcessingStatus('Beleg wird hochgeladen...');

    try {
      setProcessingStatus('Beleg wird analysiert...');
      const result = await scanReceipt(capturedImage);

      if (result.success) {
        await incrementScanUsage();
        setIsProcessing(false);
        navigation.replace('ReceiptReview', {
          receiptData: result.result,
          imageUri: capturedImage,
        });
      } else {
        setIsProcessing(false);
        Alert.alert(
          'Fehler bei der Erkennung',
          result.error || 'Der Beleg konnte nicht verarbeitet werden.',
          [
            { text: 'Nochmal', onPress: retakePicture },
            { text: 'Abbrechen', onPress: () => navigation.goBack() },
          ]
        );
      }
    } catch (error) {
      setIsProcessing(false);
      console.error('Receipt processing error:', error);
      Alert.alert('Fehler', error.message || 'Unbekannter Fehler');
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
        <Ionicons name="camera-off" size={64} color="#FF6B6B" />
        <Text style={[styles.text, isDark && styles.textDark]}>
          Kamera-Zugriff verweigert
        </Text>
        <Text style={[styles.subtext, isDark && styles.textDark]}>
          Bitte erlaube den Kamera-Zugriff in den Einstellungen
        </Text>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.closeButtonText}>Schliessen</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isProcessing) {
    return (
      <View style={[styles.container, isDark && styles.containerDark]}>
        <ActivityIndicator size="large" color="#FF6B6B" />
        <Text style={[styles.processingText, isDark && styles.textDark]}>
          {processingStatus}
        </Text>
        <Text style={[styles.processingHint, isDark && styles.textDarkMuted]}>
          Dies kann einige Sekunden dauern...
        </Text>
      </View>
    );
  }

  if (capturedImage) {
    return (
      <View style={[styles.container, isDark && styles.containerDark]}>
        <Image source={{ uri: capturedImage }} style={styles.preview} />
        
        <View style={styles.previewActions}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.retakeButton]}
            onPress={retakePicture}
          >
            <Ionicons name="refresh" size={24} color="#fff" />
            <Text style={styles.actionButtonText}>Nochmal</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.processButton]}
            onPress={processReceipt}
          >
            <Ionicons name="scan" size={24} color="#fff" />
            <Text style={styles.actionButtonText}>Scannen</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
      >
        <View style={styles.overlay}>
          <View style={styles.topOverlay}>
            <View style={styles.quotaBadge}>
              <Text style={styles.quotaText}>
                {scanQuota.remaining}/{scanQuota.limit} Scans
              </Text>
            </View>
            <TouchableOpacity 
              style={styles.closeIcon}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="close" size={32} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          
          <View style={styles.bottomOverlay}>
            <Text style={styles.hint}>
              Halte den Beleg ins Bild
            </Text>
            
            <TouchableOpacity 
              style={[styles.captureButton, isCapturing && styles.captureButtonDisabled]}
              onPress={takePicture}
              disabled={isCapturing}
            >
              {isCapturing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <View style={styles.captureButtonInner} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>

      <Modal
        visible={showApiKeyModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowApiKeyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <Text style={[styles.modalTitle, isDark && styles.textDark]}>
              Tabscanner API-Schlüssel
            </Text>
            
            <Text style={[styles.modalDescription, isDark && styles.textDarkMuted]}>
              Um Belege zu scannen, benötigst du einen kostenlosen API-Schlüssel von Tabscanner (200 Scans/Monat gratis).
            </Text>
            
            <TouchableOpacity 
              style={styles.linkButton}
              onPress={() => Linking.openURL('https://tabscanner.com')}
            >
              <Ionicons name="open-outline" size={16} color="#FF6B6B" />
              <Text style={styles.linkButtonText}>tabscanner.com besuchen</Text>
            </TouchableOpacity>
            
            <TextInput
              style={[styles.apiKeyInput, isDark && styles.apiKeyInputDark]}
              placeholder="API-Schlüssel eingeben..."
              placeholderTextColor="#999"
              value={apiKeyInput}
              onChangeText={setApiKeyInput}
              autoCapitalize="none"
              autoCorrect={false}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowApiKeyModal(false);
                  if (!hasApiKey) {
                    navigation.goBack();
                  }
                }}
              >
                <Text style={styles.modalCancelButtonText}>Abbrechen</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.modalSaveButton}
                onPress={handleSaveApiKey}
              >
                <Text style={styles.modalSaveButtonText}>Speichern</Text>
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
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  containerDark: {
    backgroundColor: '#1a1a1a',
  },
  camera: {
    flex: 1,
    width: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topOverlay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  quotaBadge: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  quotaText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '500',
  },
  closeIcon: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  scanFrame: {
    flex: 1,
    marginHorizontal: 30,
    marginVertical: 20,
    borderWidth: 0,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#FF6B6B',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 8,
  },
  bottomOverlay: {
    padding: 30,
    alignItems: 'center',
  },
  hint: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF6B6B',
  },
  text: {
    fontSize: 18,
    color: '#fff',
    marginTop: 20,
    textAlign: 'center',
  },
  textDark: {
    color: '#fff',
  },
  textDarkMuted: {
    color: '#999',
  },
  subtext: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  closeButton: {
    marginTop: 30,
    paddingVertical: 12,
    paddingHorizontal: 30,
    backgroundColor: '#FF6B6B',
    borderRadius: 8,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  preview: {
    flex: 1,
    width: '100%',
    resizeMode: 'contain',
  },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingVertical: 30,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  retakeButton: {
    backgroundColor: '#666',
  },
  processButton: {
    backgroundColor: '#FF6B6B',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  processingText: {
    fontSize: 18,
    color: '#fff',
    marginTop: 20,
    textAlign: 'center',
  },
  processingHint: {
    fontSize: 14,
    color: '#999',
    marginTop: 10,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 360,
  },
  modalContentDark: {
    backgroundColor: '#2a2a2a',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginBottom: 16,
  },
  linkButtonText: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  apiKeyInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#333',
    marginBottom: 20,
  },
  apiKeyInputDark: {
    backgroundColor: '#333',
    color: '#fff',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    marginRight: 8,
    alignItems: 'center',
  },
  modalCancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
  modalSaveButton: {
    flex: 1,
    backgroundColor: '#FF6B6B',
    paddingVertical: 14,
    borderRadius: 10,
    marginLeft: 8,
    alignItems: 'center',
  },
  modalSaveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
