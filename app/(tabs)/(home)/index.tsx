import { useAssets } from 'expo-asset';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Geometry, InterestPoint } from '../../../types';
import { getInterestPoints, deleteInterestPoints, getProjectGeometry } from '../../../api';
import { formatProjectGeometryToGeoJSON } from '../../../utils';
import { Camera, FillLayer, LineLayer, MapView, PointAnnotation, ShapeSource, UserLocation } from "@maplibre/maplibre-react-native";
import { useFocusEffect } from 'expo-router';
import { FontAwesome, FontAwesome6 } from "@expo/vector-icons";
import * as Location from "expo-location";
import AsyncStorage from '@react-native-async-storage/async-storage';
import MarkerGeometryDetails from '../../../components/MarkerGeometryDetails';
import Map from '../../../components/Map';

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

  const [selectedMode, setSelectedMode] = useState<"markers" | "geometries">("markers");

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
    } else if (selectedMode === "geometries" && geometries && geometries.length > 0) {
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
    } else if (selectedMode === "geometries" && geometries && geometries.length > 0) {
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
      <Map mapMarkers={mapMarkers} geometries={geometries} selectedMode={selectedMode} selectedPoint={selectedPoint} selectedGeometry={selectedGeometry} setSelectedPoint={setSelectedPoint} setSelectedMode={setSelectedMode} location={location} hasLocationPermission={hasLocationPermission} />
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
        onPress={() => setSelectedMode("geometries")}
      >
        <FontAwesome6 size={24} name={"shapes"} color={selectedMode === "geometries" ? "#3b82f6" : "#000"} />
      </Pressable>

      {((selectedMode === "markers" && selectedPoint) || (selectedMode === "geometries" && selectedGeometry)) && (
        <MarkerGeometryDetails
          handlePrevious={handlePrevious}
          handleNext={handleNext}
          selectedMode={selectedMode!}
          selectedPoint={selectedPoint}
          selectedGeometry={selectedGeometry}
          handleDeletePoint={handleDeletePoint}
        />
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