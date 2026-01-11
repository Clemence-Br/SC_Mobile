import { View, Text, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useState } from "react";
import { getInterestPoints, sendInterestPoints, testImportList } from "../api";
import { useRouter } from "expo-router";
import { rightProject, verifieQRCodeData } from "../utils";
import { FontAwesome6 } from "@expo/vector-icons";
import { colors, shadows, borderRadius, spacing } from "../theme";
import { Alert } from "react-native";

export default function SendData() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(true);
  const [isTransmitting, setIsTransmitting] = useState(false);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const sendData = async (
    ipAddresses: string[],
    port: number,
    projectId: string
  ) => {
    console.log("Envoi des données au service d'importation...");
    const interestPoints = await getInterestPoints();

    if (!interestPoints || interestPoints.length === 0) {
      Alert.alert("Aucun point d'intérêt", "Il n'y a pas de points à envoyer.");
      return;
    }
    setIsTransmitting(true);
    const baseUrl = await testImportList(ipAddresses, port);
    if (baseUrl) {
      const isRightProject = await rightProject(projectId);

      if (!isRightProject) {
        setIsTransmitting(false);
        Alert.alert(
          "Erreur de projet",
          "Le projet scanné ne correspond pas au projet actuel de l'application."
        );
        return;
      }
      const result = await sendInterestPoints(
        baseUrl,
        projectId,
        interestPoints
      );
      setIsTransmitting(false);

      if (!result) {
        Alert.alert(
          "Erreur",
          "Une erreur est survenue lors de l'envoi des points d'intérêt."
        );
        return;
      }
      Alert.alert(
        "Succès",
        "Les points d'intérêt ont été envoyés avec succès.",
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
        await sendData(json.ipAddresses, json.port, json.projectId);
        //Alert.alert("Succès", "Le QR code a été scanné avec succès.");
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
              <FontAwesome6 name="arrow-up-from-bracket" size={32} color={colors.primary} />
            </View>
            <Text style={styles.transmittingTitle}>Transmission en cours</Text>
            <Text style={styles.transmittingSubtitle}>Envoi des points d'intérêt...</Text>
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
              <FontAwesome6 name="qrcode" size={24} color={colors.primary} style={{ marginRight: spacing.md }} />
              <View>
                <Text style={styles.instructionTitle}>Scannez le QR code</Text>
                <Text style={styles.instructionText}>Pour envoyer les points d'intérêt</Text>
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
    borderColor: colors.primary,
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
    backgroundColor: colors.primaryLight,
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
