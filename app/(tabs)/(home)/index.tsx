import { useCallback, useEffect, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { Camera, MapView, PointAnnotation, UserLocation } from "@maplibre/maplibre-react-native";
import { StyleSheet, View, Text, ActivityIndicator, TextInput, TouchableOpacity, Image, Alert, Button, ScrollView, Pressable } from "react-native";
import { useAssets } from "expo-asset";
import * as Location from "expo-location";
import { InterestPoint } from "../../../types";
import { getInterestPoints, saveInterestPoint } from "../../../api";
import { useFocusEffect } from "expo-router";

const DEFAULT_LOCATION = {
  latitude: 48.5734053,
  longitude: 7.7521113,
};

export default function Home() {
  const [images, setImages] = useState<string[]>([]);
  const [comment, setComment] = useState("");

  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  
  const [assets] = useAssets([require("../../../assets/tiles/map_strasbourg.mbtiles")]);

  const [mapMarkers, setMapMarkers] = useState<Omit<InterestPoint, "image" | "comment" | "order">[]>([]);

  const showImageOptions = () => {
    Alert.alert(
      "Ajouter une image",
      "Que souhaitez-vous faire ?",
      [
        { text: "Annuler", style: "cancel" },
        { text: "Prendre une photo", onPress: takePhotos },
        { text: "Choisir dans la galerie", onPress: pickImages },
      ],
      { cancelable: true }
    );
  };

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      aspect: [1, 1],
      quality: 1,
    });
  
    if (!result.canceled) {
      setImages(prev => [...prev, ...result.assets.map(asset => asset.uri)]);
    }
  };

  const takePhotos = async () => {
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      allowsMultipleSelection: true, // Note: Camera usually takes one at a time, but consistent API
      aspect: [1, 1],
      quality: 1,
    });
  
    if (!result.canceled) {
      setImages(prev => [...prev, ...result.assets.map(asset => asset.uri)]);
    }
  };

  const getCurrentLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      console.log('Permission to access location was denied');
      setHasLocationPermission(false);
      return;
    }

    setHasLocationPermission(true);

    const loc = await Location.getCurrentPositionAsync({});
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
      images: images || [],
    });
    setComment("");
    setImages([]);
    await loadData();
  };

  const loadData = async () => {
    const currentLocation = location || (await getCurrentLocation());
    if (!currentLocation) {
      console.log('Current location is undefined');
      return;
    }

    const interestPoints = (await getInterestPoints()) || [];
    setMapMarkers(interestPoints);
  }

  useEffect(() => {
    loadData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      //console.log("Focus Index")
      loadData();
    }, [])
  );
  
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
          {hasLocationPermission && <UserLocation />}
          {location && mapMarkers.map((loc, index) => 
            <PointAnnotation key={loc.id} id={loc.id} coordinate={[loc.lng, loc.lat]} anchor={{ x: 0.5, y: 1 }}>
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
      {images.length > 0 ? (
        <View style={{ height: 120, marginBottom: 12, marginRight: 12, marginLeft: 12 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center' }}>
            {images.map((uri, index) => (
              <Image
                key={index}
                source={{ uri: uri }}
                style={styles.thumbnail}
              />
            ))}
            <Pressable
              style={styles.addMoreButton}
              onPress={showImageOptions}
            >
              <Text style={{ fontSize: 24, color: '#666' }}>+</Text>
            </Pressable>
          </ScrollView>
        </View>
      ) : (
        <Pressable
          style={styles.imagePlaceholder}
          onPress={showImageOptions}
        >
          <Text style={{ color: "#999", textAlign: "center" }}>
            Appuyez pour ajouter des images
          </Text>
        </Pressable>
      )}
      <Button title="Ajouter" onPress={savePoint} />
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
  thumbnail: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginRight: 10,
  },
  addMoreButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fafafa',
    marginRight: 10,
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
