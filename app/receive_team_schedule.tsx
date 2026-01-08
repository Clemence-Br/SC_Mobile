import { View, Text, Button, StyleSheet, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useState } from "react";
import { getTeamSchedule, testImportList } from "../api";
import { useRouter } from "expo-router";
import { verifieQRCodeData } from "../utils";

export default function ReceiveTeamSchedule() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(true);
  const [isTransmitting, setIsTransmitting] = useState(false);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const receiveSchedule = async (
    ipAddresses: string[],
    port: number,
    teamId: string
  ) => {
    console.log("Démarage du service d'importation...");

    setIsTransmitting(true);
    const baseUrl = await testImportList(ipAddresses, port);
    if (baseUrl) {
      const result = await getTeamSchedule(
        baseUrl,
        teamId
      );
      setIsTransmitting(false);

      if (!result) {
        Alert.alert(
          "Erreur",
          "Une erreur est survenue lors de la réception du planning de l'équipe."
        );
        return;
      }
      Alert.alert(
        "Succès",
        "Le planning de l'équipe a été reçu avec succès.",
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
        await receiveSchedule(json.ipAddresses, json.port, json.teamId);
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
          <Text style={styles.transmittingText}>Transmission en cours...</Text>
        </View>
      ) : (
        <CameraView
          style={{ width: "100%", height: "100%" }}
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
          facing="back"
          onBarcodeScanned={handleQRCodeScanned}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  transmittingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "black",
    justifyContent: "center",
    alignItems: "center",
  },
  transmittingText: {
    color: "white",
    fontSize: 18,
  },
});