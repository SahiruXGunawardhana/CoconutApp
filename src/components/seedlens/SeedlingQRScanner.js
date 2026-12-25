import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from '../PrimaryButton';
import { decodePassportQrPayload } from '../../utils/seedLensHelpers';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';

// In-screen QR camera scanner modal overlay using expo-camera (Expo Go compatible).
// Validates SeedLens QR payloads, locks against duplicate scan events, and handles denied permissions.
export default function SeedlingQRScanner({ visible, onClose, onPassportScanned }) {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanError, setScanError] = useState('');
  const [locked, setLocked] = useState(false);
  const scanLockRef = useRef(false);

  // Clean up scan lock whenever modal opens or closes.
  useEffect(() => {
    if (visible) {
      scanLockRef.current = false;
      setLocked(false);
      setScanError('');
    }
    return () => {
      scanLockRef.current = false;
    };
  }, [visible]);

  const handleBarcodeScanned = ({ data }) => {
    if (scanLockRef.current) return;
    scanLockRef.current = true;
    setLocked(true);

    const decoded = decodePassportQrPayload(data);
    if (!decoded.ok) {
      setScanError(decoded.error);
      return;
    }

    setScanError('');
    onPassportScanned(decoded.record);
  };

  const handleRetry = () => {
    scanLockRef.current = false;
    setLocked(false);
    setScanError('');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        {/* Top bar */}
        <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
          <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={10} accessibilityLabel="Close scanner">
            <Ionicons name="close" size={22} color="#fff" />
          </Pressable>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.title}>Scan Seedling Passport</Text>
            <Text style={styles.sub}>Point camera at a SeedLens QR code</Text>
          </View>
        </View>

        {/* Camera / Permission states */}
        {!permission ? (
          <View style={styles.center}>
            <Ionicons name="camera-outline" size={42} color={colors.gold} />
            <Text style={styles.centerText}>Checking camera permission…</Text>
          </View>
        ) : !permission.granted ? (
          <View style={styles.center}>
            <View style={styles.permIcon}>
              <Ionicons name="camera-outline" size={34} color={colors.gold} />
            </View>
            <Text style={styles.permTitle}>Camera Access Needed</Text>
            <Text style={styles.permText}>
              SeedLens uses your Android camera only to scan Seedling Passport QR codes locally on your device.
            </Text>
            <PrimaryButton
              label="Allow Camera Access"
              icon="camera-outline"
              variant="gold"
              onPress={requestPermission}
              style={{ width: '100%', marginTop: 22 }}
            />
            <PrimaryButton
              label="Cancel"
              variant="outline"
              onPress={onClose}
              style={{ width: '100%', marginTop: 10 }}
            />
          </View>
        ) : (
          <View style={styles.cameraWrap}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={locked ? undefined : handleBarcodeScanned}
            />

            {/* Viewfinder frame */}
            <View style={styles.finderOverlay} pointerEvents="none">
              <View style={styles.finderBox}>
                <View style={[styles.corner, styles.cTL]} />
                <View style={[styles.corner, styles.cTR]} />
                <View style={[styles.corner, styles.cBL]} />
                <View style={[styles.corner, styles.cBR]} />
              </View>
              <Text style={styles.finderHint}>Align the SeedLens QR code inside the frame</Text>
            </View>

            {/* Error state if an unsupported/invalid QR was scanned */}
            {scanError ? (
              <View style={[styles.errorCard, { bottom: Math.max(insets.bottom, 16) + 12 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <Ionicons name="alert-circle" size={22} color={colors.alert} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.errorTitle}>Could Not Read Passport</Text>
                    <Text style={styles.errorText}>{scanError}</Text>
                  </View>
                </View>
                <PrimaryButton label="Scan Again" icon="refresh-outline" onPress={handleRetry} style={{ marginTop: 14 }} />
              </View>
            ) : (
              <View style={[styles.bottomTip, { paddingBottom: Math.max(insets.bottom, 14) + 10 }]}>
                <Ionicons name="qr-code-outline" size={16} color={colors.gold} />
                <Text style={styles.bottomTipText}>
                  Works offline across two phones running CocoPulse AI.
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.forestDeep },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: colors.forestDeep,
    zIndex: 10,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.extrabold, fontSize: 17, color: '#fff' },
  sub: { ...type.caption, color: 'rgba(255,255,255,0.72)' },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  centerText: { ...type.body, color: '#fff', marginTop: 14 },
  permIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  permTitle: { ...type.h2, color: '#fff', textAlign: 'center' },
  permText: { ...type.body, color: 'rgba(255,255,255,0.78)', textAlign: 'center', marginTop: 8 },

  cameraWrap: { flex: 1, overflow: 'hidden' },
  finderOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8,26,21,0.32)',
  },
  finderBox: { width: 246, height: 246, position: 'relative' },
  corner: { position: 'absolute', width: 34, height: 34, borderColor: colors.gold },
  cTL: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 14 },
  cTR: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 14 },
  cBL: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 14 },
  cBR: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 14 },
  finderHint: {
    marginTop: 22,
    fontFamily: fonts.bold,
    fontSize: 13,
    color: '#fff',
    backgroundColor: 'rgba(11,42,34,0.75)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },

  errorCard: {
    position: 'absolute',
    left: 18,
    right: 18,
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
  },
  errorTitle: { fontFamily: fonts.extrabold, fontSize: 15.5, color: colors.text },
  errorText: { ...type.caption, color: colors.textSecondary, marginTop: 3, lineHeight: 18 },

  bottomTip: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,42,34,0.85)',
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  bottomTipText: { ...type.caption, color: 'rgba(255,255,255,0.85)', marginLeft: 8 },
});
