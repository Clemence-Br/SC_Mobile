import { View, Text, Button, StyleSheet, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useEffect, useState } from "react";
import { getInterestPoints, sendInterestPoints, testImportList } from "../api";
import { useRouter } from "expo-router";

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

  const verifieQRCodeData = (data: string) => {
    let json;
    try {
      json = JSON.parse(data);
    } catch (error) {
      return false;
    }

    const correctIpAddresses =
      json.ipAddresses &&
      Array.isArray(json.ipAddresses) &&
      json.ipAddresses.every((ip: any) => typeof ip === "string");
    const correctPort = json.port && typeof json.port === "number";
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const correctProjetId =
      json.projectId &&
      typeof json.projectId === "string"
    console.log("Vérification du QR Code:", {
      correctIpAddresses,
      correctPort,
      correctProjetId,
    });
    if (correctIpAddresses && correctPort && correctProjetId) {
      return true;
    }
    return false;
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
