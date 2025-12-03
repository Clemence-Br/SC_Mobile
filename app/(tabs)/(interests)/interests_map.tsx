import { useAssets } from 'expo-asset';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Geometry, InterestPoint } from '../../../types';
import { getInterestPoints, deleteInterestPoints, getProjectGeometry, formatProjectGeometryToGeoJSON } from '../../../api';
import { Camera, FillLayer, LineLayer, MapView, PointAnnotation, ShapeSource, UserLocation } from "@maplibre/maplibre-react-native";
import { useFocusEffect } from 'expo-router';
import { FontAwesome, FontAwesome6 } from "@expo/vector-icons";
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
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );

  const [mapMarkers, setMapMarkers] = useState<Omit<InterestPoint, "image" | "comment">[]>([]);
  const [geometries, setGeometries] = useState<Geometry[] | null>(null);

  const [selectedPoint, setSelectedPoint] = useState<Omit<InterestPoint, "image" | "comment"> | null>(null);
  const [selectedGeometry, setSelectedGeometry] = useState<Geometry | null>(null);

  const [selectedMode, setSelectedMode] = useState<"markers" | "geometry" | null>("markers");

  const getRegionForGeometry = useMemo(() => {
    if (!selectedGeometry || selectedGeometry.data.coordinates.length === 0) {
      return null;
    }

    let points: number[][];

    if (selectedGeometry.type === 'polygon') {
      const polyCoords = [selectedGeometry.data.coordinates as number[][]];
      points = polyCoords[0]; 
    } else {
      points = selectedGeometry.data.coordinates as number[][];
    }

    const lats = points.map(coord => coord[0]);
    const lngs = points.map(coord => coord[1]);

    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: (maxLat - minLat) * 1.5,
      longitudeDelta: (maxLng - minLng) * 1.5,
    };
  }, [selectedGeometry]);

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

  const loadData = async () => {
    const interestPoints = (await getInterestPoints()) || [];
    setMapMarkers(interestPoints);
    setSelectedPoint(interestPoints.find((point) => point.order === 1) || null);

    // Load geometry
    const projectGeometry = (await getProjectGeometry()) || [];
    setGeometries(projectGeometry);
    setSelectedGeometry(projectGeometry.length > 0 ? projectGeometry[0] : null);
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

  const handlePrevious = () => {
    if (selectedMode === "markers" && mapMarkers.length > 0) {
      const currentIndex = mapMarkers.findIndex((point) => point.id === selectedPoint?.id);
      const previousIndex = (currentIndex - 1 + mapMarkers.length) % mapMarkers.length;
      setSelectedPoint(mapMarkers[previousIndex]);
    } else if (selectedMode === "geometry" && geometries && geometries.length > 0) {
      const currentIndex = geometries.findIndex((geom) => geom === selectedGeometry);
      const previousIndex = (currentIndex - 1 + geometries.length) % geometries.length;
      setSelectedGeometry(geometries[previousIndex]);
    }
  };

  const handleNext = () => {
    if (selectedMode === "markers" && mapMarkers.length > 0) {
      const currentIndex = mapMarkers.findIndex((point) => point.id === selectedPoint?.id);
      const nextIndex = (currentIndex + 1) % mapMarkers.length;
      setSelectedPoint(mapMarkers[nextIndex]);
    } else if (selectedMode === "geometry" && geometries && geometries.length > 0) {
      const currentIndex = geometries.findIndex((geom) => geom === selectedGeometry);
      const nextIndex = (currentIndex + 1) % geometries.length;
      setSelectedGeometry(geometries[nextIndex]);
    }
  };

  useEffect(() => {
    getCurrentLocation();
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
          zoomLevel={selectedMode === "geometry" && getRegionForGeometry ? undefined : 16}
          
          bounds={
            selectedMode === "geometry" && getRegionForGeometry
              ? {
                  ne: [
                    getRegionForGeometry.longitude + getRegionForGeometry.longitudeDelta / 2,
                    getRegionForGeometry.latitude + getRegionForGeometry.latitudeDelta / 2,
                  ],
                  sw: [
                    getRegionForGeometry.longitude - getRegionForGeometry.longitudeDelta / 2,
                    getRegionForGeometry.latitude - getRegionForGeometry.latitudeDelta / 2,
                  ],
                  paddingBottom: 20,
                  paddingLeft: 20,
                  paddingRight: 20,
                  paddingTop: 20,
                }
              : undefined
          }
          centerCoordinate={
            selectedMode === "geometry" && getRegionForGeometry
              ? undefined
              : [
                  selectedMode === "markers"
                    ? selectedPoint
                      ? selectedPoint.lng
                      : location
                        ? location.lng
                        : DEFAULT_LOCATION.longitude
                    : location
                      ? location.lng
                      : DEFAULT_LOCATION.longitude,
                  selectedMode === "markers"
                    ? selectedPoint
                      ? selectedPoint.lat
                      : location
                        ? location.lat
                        : DEFAULT_LOCATION.latitude
                    : location
                      ? location.lat
                      : DEFAULT_LOCATION.latitude
                ]
          }
          animationMode="flyTo"
          animationDuration={1000}
        />
        {hasLocationPermission && <UserLocation />}
        {geometries && geometries.length > 0 && (
          <ShapeSource id="routeSource" shape={formatProjectGeometryToGeoJSON(geometries)}>
            {/* 1. Layer pour remplir l'intérieur (Polygone) */}
            <FillLayer
              id="routeFill"
              style={{
                fillColor: ['get', 'fillColor'],
                fillOpacity: ['get', 'fillOpacity'],
              }}
            />
            
            {/* 2. Layer pour tracer le contour (Ligne) */}
            <LineLayer
              id="routeLine"
              style={{
                lineColor: ['get', 'color'],
                lineWidth: ['get', 'weight'],
                lineOpacity: ['get', 'opacity'],
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          </ShapeSource>
        )}
        {mapMarkers.map((loc, index) => (
          <PointAnnotation
            key={loc.id}
            id={loc.id}
            coordinate={[loc.lng, loc.lat]}
            anchor={{ x: 0.5, y: 1 }}
            onSelected={() => {
              setSelectedPoint(loc);
              setSelectedMode("markers");
            }}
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

      <Pressable
        style={[styles.topRightButton, { top: 80 }]}
        onPress={() => setSelectedMode("markers")}
      >
        <FontAwesome size={24} name={"map-marker"} color={selectedMode === "markers" ? "#3b82f6" : "#000"} />
      </Pressable>

      <Pressable
        style={[styles.topRightButton, { top: 140 }]}
        onPress={() => setSelectedMode("geometry")}
      >
        <FontAwesome6 size={24} name={"shapes"} color={selectedMode === "geometry" ? "#3b82f6" : "#000"} />
      </Pressable>

      {((selectedMode === "markers" && selectedPoint) || (selectedMode === "geometry" && selectedGeometry)) && (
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
            onPress={handlePrevious}
          >
            <FontAwesome size={24} name="arrow-left" />
          </Pressable>
          <View style={{ alignItems: 'center', flex: 1, marginHorizontal: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#333' }}>{selectedMode === "markers" 
                  ? `Point ${selectedPoint?.order}` 
                  : `Geometrie ${geometries?.findIndex((geom) => geom === selectedGeometry)}`}</Text>
              {selectedMode === "markers" && <Pressable style={({ pressed }) => [
                {
                  padding: 5,
                  borderRadius: 5,
                  backgroundColor: pressed ? '#ffe5e5' : '#fff0f0',
                },
              ]} onPress={() => handleDeletePoint(selectedPoint?.id || "")}>
                <FontAwesome size={24} name="trash" color="red" />
              </Pressable>}
            </View>
            <Text style={{ marginTop: 5, fontSize: 14, color: '#555', textAlign: 'center' }}>{selectedMode === "markers" 
                ? `Lat: ${selectedPoint?.lat.toFixed(5)}, Lng: ${selectedPoint?.lng.toFixed(5)}` 
                : selectedGeometry?.comment}</Text>
            {selectedMode === "markers" && selectedPoint && <OpenMapButon lat={selectedPoint.lat} lng={selectedPoint.lng} />}
          </View>
          <Pressable
            style={{backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8}}
            onPress={handleNext}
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
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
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