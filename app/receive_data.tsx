import { View, Text, StyleSheet, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useState } from "react";
import { getProjectData, testImportList } from "../api";
import { useRouter } from "expo-router";
import { verifieQRCodeData } from "../utils";
import { FontAwesome6 } from "@expo/vector-icons";
import { colors, shadows, borderRadius, spacing } from "../theme";

export default function ReceiveData() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(true);
  const [isTransmitting, setIsTransmitting] = useState(false);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const receiveData = async (
    ipAddresses: string[],
    port: number,
    projectId: string
  ) => {
    console.log("Démarage du service d'importation...");

    setIsTransmitting(true);
    const baseUrl = await testImportList(ipAddresses, port);
    if (baseUrl) {
      const result = await getProjectData(
        baseUrl,
        projectId
      );
      setIsTransmitting(false);

      if (!result) {
        Alert.alert(
          "Erreur",
          "Une erreur est survenue lors de la réception des données du projet."
        );
        return;
      }
      Alert.alert(
        "Succès",
        "Les données du projet ont été reçues avec succès.",
        [
          {
            text: "OK",
            onPress: () => {
              router.replace("/(tabs)");
            },
          },
        ]
      );
    } else {
      setIsTransmitting(false);
      Alert.alert(
        "Erreur de connexion",
        "Impossible de se connecter au service d'importation."
      );
    }
  };

  const handleQRCodeScanned = async (event: any) => {
    if (!isScanning) return;
    setIsScanning(false);
    const data = event.data ?? event.nativeEvent?.data ?? null;
    if (data) {
      if (verifieQRCodeData(data)) {
        const json = JSON.parse(data);
        await receiveData(json.ipAddresses, json.port, json.projectId);
      } else {
        Alert.alert(
          "Erreur",
          "Le QR code scanné n'est pas valide.",
          [
            {
              text: "Fermer",
              style: "cancel",
              onPress: () => setIsScanning(true),
            },
          ],
          { cancelable: true }
        );
      }
    } else {
      Alert.alert(
        "Erreur",
        "Aucune donnée n'a été trouvée dans le QR code.",
        [
          {
            text: "Fermer",
            style: "cancel",
            onPress: () => setIsScanning(true),
          },
        ],
        { cancelable: true }
      );
    }
  };

  return (
    <View style={styles.container}>
      {isTransmitting ? (
        <View style={styles.transmittingOverlay}>
          <View style={styles.transmittingCard}>
            <View style={styles.spinnerContainer}>
              <FontAwesome6 name="box-archive" size={32} color={colors.secondary} />
            </View>
            <Text style={styles.transmittingTitle}>Réception en cours</Text>
            <Text style={styles.transmittingSubtitle}>Téléchargement des informations du projet...</Text>
          </View>
        </View>
      ) : (
        <>
          <CameraView
            style={styles.camera}
            barcodeScannerSettings={{
              barcodeTypes: ["qr"],
            }}
            facing="back"
            onBarcodeScanned={handleQRCodeScanned}
          />
          <View style={styles.overlay}>
            <View style={styles.scanFrame} />
          </View>
          <View style={styles.instructionContainer}>
            <View style={styles.instructionCard}>
              <FontAwesome6 name="qrcode" size={24} color={colors.secondary} style={{ marginRight: spacing.md }} />
              <View>
                <Text style={styles.instructionTitle}>Scannez le QR code</Text>
                <Text style={styles.instructionText}>Pour récupérer les informations du projet</Text>
              </View>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.textPrimary,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: colors.secondary,
    borderRadius: borderRadius.lg,
    backgroundColor: 'transparent',
  },
  instructionContainer: {
    position: 'absolute',
    bottom: spacing.xxl,
    left: spacing.lg,
    right: spacing.lg,
  },
  instructionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    ...shadows.lg,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  instructionText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  transmittingOverlay: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  transmittingCard: {
    backgroundColor: colors.surface,
    padding: spacing.xxl,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    ...shadows.lg,
  },
  spinnerContainer: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.round,
    backgroundColor: colors.secondaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  transmittingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  transmittingSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});
