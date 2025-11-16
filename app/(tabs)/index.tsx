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
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { Asset } from "expo-asset";
import * as FileSystem from "expo-file-system";
import { LeafletView, MapMarker } from "react-native-leaflet-view";
import {
  formatDataMarkers,
  getInterestPoints,
  saveInterestPoint,
} from "../../api";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";

const DEFAULT_LOCATION = {
  latitude: 48.5734053,
  longitude: 7.7521113,
};

export default function Home() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );

  const [image, setImage] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([]);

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

  const getCurrentLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      return null;
    }

    const location = await Location.getCurrentPositionAsync({});
    setLocation({
      lat: location.coords.latitude,
      lng: location.coords.longitude,
    });
    return { lat: location.coords.latitude, lng: location.coords.longitude };
  };

  const loadData = async () => {
    const currentLocation = location || (await getCurrentLocation());
    const interestPoints = await getInterestPoints();
    const markers = formatDataMarkers(interestPoints || []);
    markers.push({
      position: {
        lat: currentLocation?.lat || DEFAULT_LOCATION.latitude,
        lng: currentLocation?.lng || DEFAULT_LOCATION.longitude,
      },
      icon: "🔵",
      size: [24, 24],
      title: "Vous êtes ici",
    });
    setMapMarkers(markers);
  };

  const savePoint = async () => {
    // Function to save the point of interest
    console.log("Point saved!");

    await saveInterestPoint({
      id: "",
      order: 0,
      lat: location?.lat || DEFAULT_LOCATION.latitude,
      lng: location?.lng || DEFAULT_LOCATION.longitude,
      comment,
      image: image || "",
    });
    setComment("");
    setImage(null);
    await loadData();
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadHtml = async () => {
      try {
        const path = require("../../assets/leaflet.html");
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
    <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <View style={styles.container}>
        <View
          style={{
            height: 300,
            width: 300,
            borderRadius: 8,
            overflow: "hidden",
          }}
        >
          {location == null ? (
            <ActivityIndicator size="large" />
          ) : (
            <LeafletView
              doDebug={false}
              source={{ html: webViewContent }}
              mapMarkers={mapMarkers}
              mapCenterPosition={{
                lat: location?.lat || DEFAULT_LOCATION.latitude,
                lng: location?.lng || DEFAULT_LOCATION.longitude,
              }}
            />
          )}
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

        {/* <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            width: "80%",
          }}
        >
          <Button
            title="Remove all"
            onPress={async () => await AsyncStorage.clear()}
          />
          <Button
            title="Log all"
            onPress={async () => console.log(await getInterestPoints())}
          />
          <Button title="Ajouter" onPress={savePoint} />
        </View> */}

        <Button title="Ajouter" onPress={savePoint} />
      </View>
    </ScrollView>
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
    margin: 20,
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
    margin: 20,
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
