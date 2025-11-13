import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Image,
  TouchableOpacity,
  Alert,
  Button,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { Asset } from "expo-asset";
import * as FileSystem from "expo-file-system";
import { LatLng, LeafletView, MapMarker } from "react-native-leaflet-view";
import { getMarkers } from "../api";

const DEFAULT_LOCATION = {
  latitude: 48.5734053,
  longitude: 7.7521113,
};

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([]);
  const [location, setLocation] = useState<LatLng>({
    lat: DEFAULT_LOCATION.latitude,
    lng: DEFAULT_LOCATION.longitude,
  });

  const [webViewContent, setWebViewContent] = useState<string | null>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  useEffect(() => {
    const markers = getMarkers();
    markers.push({
      position: { lat: location.lat, lng: location.lng },
      icon: "🔵",
      size: [24, 24],
      title: "Vous êtes ici",
    });
    setMapMarkers(markers);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadHtml = async () => {
      try {
        const path = require("../assets/leaflet.html");
        const asset = Asset.fromModule(path);
        await asset.downloadAsync();
        const file = new FileSystem.File(asset.localUri!);
        const htmlContent = await file.text();

        if (isMounted) {
          setWebViewContent(htmlContent);
        }
      } catch (error) {
        Alert.alert("Error loading HTML", JSON.stringify(error));
        console.error("Error loading HTML:", error);
      }
    };

    loadHtml();

    return () => {
      isMounted = false;
    };
  }, []);

  if (!webViewContent) {
    return <ActivityIndicator size="large" />;
  }

  return (
    <View style={styles.container}>
      <View
        style={{
          height: 300,
          width: 300,
          borderRadius: 8,
          overflow: "hidden",
        }}
      >
        <LeafletView
          source={{ html: webViewContent }}
          mapMarkers={mapMarkers}
          mapCenterPosition={{
            lat: DEFAULT_LOCATION.latitude,
            lng: DEFAULT_LOCATION.longitude,
          }}
        />
      </View>
      <Text style={styles.label}>Commentaire</Text>
      <TextInput
        style={styles.input}
        placeholder="Votre commentaire"
        value={comment}
        onChangeText={setComment}
        multiline
        textAlignVertical="top"
      />
      <TouchableOpacity
        style={[image ? styles.imageContainer : styles.imagePlaceholder]}
        onPress={() =>
          Alert.alert(
            "Choisir une image",
            "Que souhaitez-vous faire ?",
            [
              { text: "Annuler", style: "cancel" },
              { text: "Prendre une photo", onPress: takePhoto },
              { text: "Choisir dans la galerie", onPress: pickImage },
            ],
            { cancelable: true }
          )
        }
      >
        {image ? (
          <Image
            source={{ uri: image }}
            resizeMode="cover"
            style={styles.image}
          />
        ) : (
          <Text style={{ color: "#999", textAlign: "center" }}>
            Appuyez pour ajouter une image
          </Text>
        )}
      </TouchableOpacity>
      <Button
        title="Ajouter"
        onPress={() =>
          console.log(`Commentaire : ${comment}\n Image : ${image}`)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
  },
  label: {
    fontWeight: "bold",
    fontSize: 16,
    alignSelf: "flex-start",
    marginLeft: "10%",
  },
  input: {
    height: 100,
    borderColor: "gray",
    borderWidth: 1,
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: "80%",
    borderRadius: 6,
  },
  imageContainer: {
    marginTop: 20,
    width: 200,
    height: 200,
    borderWidth: 2,
    borderColor: "#666",
    borderStyle: "solid",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  imagePlaceholder: {
    marginTop: 20,
    width: 200,
    height: 200,
    borderWidth: 2,
    borderColor: "#ccc",
    borderStyle: "dashed",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    backgroundColor: "#fafafa",
  },
  image: {
    width: 200,
    height: 200,
  },
});
