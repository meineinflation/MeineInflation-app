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
} from 'react-native';
import { Camera, CameraView } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { scanReceipt, canScan } from '../services/tabscanner';

export default function ReceiptScannerScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [scanQuota, setScanQuota] = useState({ remaining: 25, limit: 25 });
  const [showRetryOption, setShowRetryOption] = useState(false);
  const cameraRef = useRef(null);
  const retryTimerRef = useRef(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    (async () => {
      const [cameraStatus, quota] = await Promise.all([
        Camera.requestCameraPermissionsAsync(),
        canScan(),
      ]);
      setHasPermission(cameraStatus.status === 'granted');
      setScanQuota(quota);
    })();
  }, []);

  const takePicture = async () => {
    if (!cameraRef.current || isCapturing) return;
    
    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1,
        base64: false,
        skipProcessing: false,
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
    setShowRetryOption(false);
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
    }
  };

  const cancelProcessing = () => {
    setIsProcessing(false);
    setShowRetryOption(false);
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
    }
    retakePicture();
  };

  const processReceipt = async () => {
    if (!capturedImage) return;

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
    setShowRetryOption(false);
    setProcessingStatus('Beleg wird hochgeladen...');

    // Show retry option after 20 seconds
    retryTimerRef.current = setTimeout(() => {
      setShowRetryOption(true);
    }, 20000);

    try {
      setProcessingStatus('Beleg wird analysiert...');
      const result = await scanReceipt(capturedImage);
      
      // Clear timer on success
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
      }

      if (result.success) {
        setIsProcessing(false);
        navigation.replace('ReceiptReview', {
          receiptData: result.result,
          imageUri: capturedImage,
        });
      } else {
        setIsProcessing(false);
        
        if (result.limitReached) {
          Alert.alert(
            'Monatliches Limit erreicht',
            'Du hast dein Scan-Limit für diesen Monat erreicht.',
            [{ text: 'OK', onPress: () => navigation.goBack() }]
          );
        } else {
          Alert.alert(
            'Fehler bei der Erkennung',
            result.error || 'Der Beleg konnte nicht verarbeitet werden.',
            [
              { text: 'Nochmal', onPress: retakePicture },
              { text: 'Abbrechen', onPress: () => navigation.goBack() },
            ]
          );
        }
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
          {showRetryOption 
            ? 'Die Erkennung dauert länger als erwartet...' 
            : 'Dies kann einige Sekunden dauern...'}
        </Text>
        {showRetryOption && (
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={cancelProcessing}
          >
            <Ionicons name="refresh" size={20} color="#fff" />
            <Text style={styles.retryButtonText}>Nochmal scannen</Text>
          </TouchableOpacity>
        )}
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
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30,
    paddingVertical: 14,
    paddingHorizontal: 24,
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    gap: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
