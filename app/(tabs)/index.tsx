import { useEffect, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { Camera, MapView, PointAnnotation, UserLocation } from "@maplibre/maplibre-react-native";
import { StyleSheet, View, Text, ActivityIndicator, TextInput, TouchableOpacity, Image, Alert, Button } from "react-native";
import { useAssets } from "expo-asset";
import * as Location from "expo-location";
import { InterestPoint } from "../../types";
import { getInterestPoints, saveInterestPoint } from "../../api";
import AsyncStorage from "@react-native-async-storage/async-storage";

const DEFAULT_LOCATION = {
  latitude: 48.5734053,
  longitude: 7.7521113,
};

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [comment, setComment] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  
  const [assets] = useAssets([require("../../assets/tiles/map_strasbourg.mbtiles")]);

  const [mapMarkers, setMapMarkers] = useState<Omit<InterestPoint, "image" | "comment" | "order">[]>([]);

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
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      console.log('Permission to access location was denied');
      return;
    }

    let loc = await Location.getCurrentPositionAsync({});
    setLocation({
      lat: loc.coords.latitude,
      lng: loc.coords.longitude
    });
    return { lat: loc.coords.latitude, lng: loc.coords.longitude };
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

  const loadData = async () => {
    const currentLocation = location || (await getCurrentLocation());
    if (!currentLocation) {
      console.log('Current location is undefined');
      return;
    }

    const interestPoints = (await getInterestPoints()) || [];
    console.log("Interest Points:", interestPoints);
    setMapMarkers(interestPoints);
  }

  useEffect(() => {
    loadData();
  }, []);
  
  if(!assets?.[0].localUri) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.mapContainer}>
        <MapView
          style={{ height: 300, width: 300, borderColor: '#000', borderWidth: 1 }}
          mapStyle={{
            name: "MapLibre",
            version: 8,
            glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
            sources: {
              mbtiles: {
                url: assets[0].localUri.replace("file://", "mbtiles://"),
                type: "vector",
              },
            },
            layers: [
              {
                id: "background",
                type: "background",
                paint: {
                  "background-color": "#f8f4f0", // Une couleur de fond plus neutre
                },
              },
              {
                id: "land",
                type: "fill",
                source: "mbtiles",
                "source-layer": "land",
                paint: {
                  "fill-color": "#f8f4f0",
                },
              },
              {
                id: "water_polygons",
                type: "fill",
                source: "mbtiles",
                "source-layer": "water_polygons",
                paint: {
                  "fill-color": "#a0c8f0", // Couleur pour l'eau
                },
              },
              {
                id: "boundaries",
                type: "line",
                source: "mbtiles",
                "source-layer": "boundaries",
                paint: {
                  "line-color": "#a9a9a9",
                  "line-dasharray": [2, 2],
                },
              },
              {
                id: "streets",
                type: "line",
                source: "mbtiles",
                "source-layer": "streets",
                paint: {
                  "line-color": "#d4d4d4",
                  "line-width": 1.5,
                },
              },
              {
                id: "buildings",
                type: "fill",
                source: "mbtiles",
                "source-layer": "buildings",
                minzoom: 14, // N'afficher les bâtiments qu'à partir du zoom 14
                paint: {
                  "fill-color": "#dcdcdc",
                  "fill-outline-color": "#c0c0c0",
                },
              },
              {
                id: "pois",
                type: "symbol",
                source: "mbtiles",
                "source-layer": "pois",
                minzoom: 16,
                layout: {
                  "text-field": ["get", "name"],
                  "text-size": 10,
                  "text-anchor": "top",
                  "text-offset": [0, 0.5],
                },
                paint: {
                  "text-color": "#666",
                  "text-halo-color": "#fff",
                  "text-halo-width": 0.5,
                },
              },
              {
                id: "street_labels",
                type: "symbol",
                source: "mbtiles",
                "source-layer": "street_labels",
                minzoom: 15,
                layout: {
                  "symbol-placement": "line",
                  "text-field": ["get", "name"],
                  "text-size": 10,
                },
                paint: {
                  "text-color": "#767676",
                  "text-halo-color": "#fff",
                  "text-halo-width": 1,
                },
              },
              {
                id: "place_labels",
                type: "symbol", // Utiliser 'symbol' pour le texte
                source: "mbtiles",
                "source-layer": "place_labels",
                layout: {
                  "text-field": ["get", "name"], // Affiche le contenu du champ 'name'
                  "text-size": 12,
                },
                paint: {
                  "text-color": "#333333",
                  "text-halo-color": "#ffffff",
                  "text-halo-width": 1,
                },
              },
            ],
          }}
        >
          <Camera zoomLevel={16} centerCoordinate={[location ? location.lng : DEFAULT_LOCATION.longitude, location ? location.lat : DEFAULT_LOCATION.latitude]} />
          <UserLocation />
          {location && mapMarkers.map((loc, index) => 
            <PointAnnotation key={loc.id} id={loc.id} coordinate={[loc.lng, loc.lat]} anchor={{ x: 0.5, y: 1 }} onSelected={() => console.log(`Test ${loc.lng}, ${loc.lat}`)}>
              <Text style={styles.markerEmoji}>📍</Text>
            </PointAnnotation>
          )}
        </MapView>
        {!location && (
          <View style={styles.loadingOverlay}>
            <Text>Chargement de la localisation</Text>
            <ActivityIndicator size="large" />
          </View>
        )}
      </View>
      <Text style={styles.label}>Commentaire</Text>
      <TextInput
        style={styles.input}
        placeholder="Votre commentaire"
        placeholderTextColor="#999"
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
      <View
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
      </View>
      {/*<Button title="Ajouter" onPress={savePoint} /> */}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapContainer: {
    height: 300,
    width: 300,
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
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerEmoji: {
    fontSize: 24,
  },
});
