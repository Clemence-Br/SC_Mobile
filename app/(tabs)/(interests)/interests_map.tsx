import { useAssets } from 'expo-asset';
import { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { InterestPoint } from '../../../types';
import { getInterestPoints, deleteInterestPoints } from '../../../api';
import { Camera, MapView, PointAnnotation, UserLocation } from "@maplibre/maplibre-react-native";
import { useFocusEffect } from 'expo-router';
import { FontAwesome } from "@expo/vector-icons";
import * as Location from "expo-location";
import AsyncStorage from '@react-native-async-storage/async-storage';
import OpenMapButon from '../../../components/openMapButon';

const DEFAULT_LOCATION = {
  latitude: 48.5734053,
  longitude: 7.7521113,
};

export default function InterestsMap() {
  const [assets] = useAssets([require("../../../assets/tiles/map_strasbourg.mbtiles")]);

  const [hasLocationPermission, setHasLocationPermission] = useState(false);

  const [mapMarkers, setMapMarkers] = useState<Omit<InterestPoint, "image" | "comment">[]>([]);

  const [selectedPoint, setSelectedPoint] = useState<Omit<InterestPoint, "image" | "comment"> | null>(null);

  const loadLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setHasLocationPermission(true);
      } else {
        setHasLocationPermission(false);
      }
    } catch (error) {
      console.error("Error requesting location permission:", error);
      setHasLocationPermission(false);
    }
  }

  const loadData = async () => {
    const interestPoints = (await getInterestPoints()) || [];
    setMapMarkers(interestPoints);
    setSelectedPoint(interestPoints.find((point) => point.order === 1) || null);
  };

  const handleDeletePoint = async (pointId: string) => {
    Alert.alert(
      "Supprimer le point",
      "Voulez vous vraiment supprimer ce point ?",
      [
        { 
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            await deleteInterestPoints(pointId);
            await loadData();
          },
        },
        {
          text: "Annuler",
          style: "cancel",
        }
      ],
      { cancelable: true }
    );
  };

  const handleDeleteAllPoints = async () => {
    Alert.alert(
      "Supprimer tous les points",
      "Voulez vous vraiment supprimer tous les points d'intérêts ?",
      [
        { 
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear()
            await loadData();
          }
        },
        {
          text: "Annuler",
          style: "cancel",
        }
      ],
      { cancelable: true }
    );
  };

  useEffect(() => {
    loadLocationPermission();
    loadData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  if (!assets?.[0].localUri) {
    return null;
  }

  return (
    <>

      <MapView
        style={{ flex: 1 }}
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
                "background-color": "#f8f4f0",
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
                "fill-color": "#a0c8f0",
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
              minzoom: 14,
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
              type: "symbol",
              source: "mbtiles",
              "source-layer": "place_labels",
              layout: {
                "text-field": ["get", "name"],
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
        <Camera
          zoomLevel={16}
          centerCoordinate={[
            selectedPoint ? selectedPoint.lng : DEFAULT_LOCATION.longitude,
            selectedPoint ? selectedPoint.lat : DEFAULT_LOCATION.latitude,
          ]}
        />
        {hasLocationPermission && <UserLocation />}
        {mapMarkers.map((loc, index) => (
          <PointAnnotation
            key={loc.id}
            id={loc.id}
            coordinate={[loc.lng, loc.lat]}
            anchor={{ x: 0.5, y: 1 }}
            onSelected={() => setSelectedPoint(loc)}
          >
            <Text style={styles.markerEmoji}>📍</Text>
          </PointAnnotation>
        ))}
      </MapView>
      {mapMarkers.length > 0 && (
        <Pressable style={styles.topRightButton} onPress={() => handleDeleteAllPoints()}>
          <FontAwesome size={24} name="trash" color="red" />
        </Pressable>
      )}

      {selectedPoint && (
        <View
          style={{
            position: 'absolute',
            flexDirection: 'row',
            bottom: 20,
            left: 20,
            right: 20,
            backgroundColor: '#ffffff',
            padding: 15,
            borderRadius: 15,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 6,
            elevation: 6,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Pressable
            style={{backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8}}
            onPress={() => {
              const currentIndex = mapMarkers.findIndex((point) => point.id === selectedPoint.id);
              const nextIndex = (currentIndex - 1 + mapMarkers.length) % mapMarkers.length;
              setSelectedPoint(mapMarkers[nextIndex]);
            }}
          >
            <FontAwesome size={24} name="arrow-left" />
          </Pressable>
          <View style={{ alignItems: 'center', flex: 1, marginHorizontal: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#333' }}>{`Point ${selectedPoint.order}`}</Text>
              <Pressable style={({ pressed }) => [
                {
                  padding: 5,
                  borderRadius: 5,
                  backgroundColor: pressed ? '#ffe5e5' : '#fff0f0',
                },
              ]} onPress={() => handleDeletePoint(selectedPoint.id)}>
                <FontAwesome size={24} name="trash" color="red" />
              </Pressable>
            </View>
            <Text style={{ marginTop: 5, fontSize: 14, color: '#555' }}>{`Lat: ${selectedPoint.lat.toFixed(5)}, Lng: ${selectedPoint.lng.toFixed(5)}`}</Text>
            <OpenMapButon lat={selectedPoint.lat} lng={selectedPoint.lng} />
          </View>
          <Pressable
            style={{backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8}}
            onPress={() => {
              const currentIndex = mapMarkers.findIndex((point) => point.id === selectedPoint.id);
              const nextIndex = (currentIndex + 1) % mapMarkers.length;
              setSelectedPoint(mapMarkers[nextIndex]);
            }}
          >
            <FontAwesome size={24} name="arrow-right" />
          </Pressable>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  topRightButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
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