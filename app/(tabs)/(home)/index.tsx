import { useAssets } from 'expo-asset';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Pressable, Alert, View, Text, Button } from 'react-native';
import { Geometry, InterestPoint, Project, SecurityMeasure } from '../../../types';
import { getInterestPoints, deleteInterestPoints, getProjectGeometry, getSecurityMeasures, reOrderMarkersAfterDelete, getProject } from '../../../api';
import { useFocusEffect } from 'expo-router';
import { FontAwesome6 } from "@expo/vector-icons";
import * as Location from "expo-location";
import AsyncStorage from '@react-native-async-storage/async-storage';
import MarkerGeometryDetails from '../../../components/MarkerGeometryDetails';
import Map from '../../../components/Map';
import AddMarker from '../../../components/AddMarker';
import { Feature, GeoJsonProperties, Geometry as GeoJsonGeometry} from 'geojson';
import { colors, shadows, borderRadius, spacing } from '../../../theme';

export default function InterestsMap() {
  const [assets] = useAssets([require("../../../assets/tiles/map_strasbourg.mbtiles")]);

  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );

  const [project, setProject] = useState<Project | null>(null);

  const [mapMarkers, setMapMarkers] = useState<Omit<InterestPoint, "images">[]>([]);
  const [securityMeasures, setSecurityMeasures] = useState<SecurityMeasure[]>([]);
  const [geometries, setGeometries] = useState<Geometry[]>([]);

  const [selectedPoint, setSelectedPoint] = useState<Omit<InterestPoint, "images"> | SecurityMeasure | null>(null);
  const [selectedGeometry, setSelectedGeometry] = useState<Geometry | null>(null);

  const [selectedMode, setSelectedMode] = useState<"markers" | "geometries" | "create_marker">("markers");

  const [clickedLocation, setClickedLocation] = useState<{ lat: number; lng: number } | null>(null);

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
    const project = await getProject();
    setProject(project);

    const interestPoints = (await getInterestPoints()) || [];
    setMapMarkers(interestPoints);

    const securityMeasures = (await getSecurityMeasures()) || [];
    setSecurityMeasures(securityMeasures);

    const allPoints = [...interestPoints, ...securityMeasures];
    setSelectedPoint(allPoints.find((point) => point.order === 1) || null);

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
            await reOrderMarkersAfterDelete(selectedPoint?.order || 1);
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
      "Supprimer tous vos points",
      "Voulez vous vraiment supprimer vos les points d'intérêts ?",
      [
        { 
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("interestPoints");
            await reOrderMarkersAfterDelete();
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
    const allMarkers = [...mapMarkers, ...securityMeasures];
    if (selectedMode === "markers" && allMarkers.length > 0) {
      const allPoints = allMarkers.sort((a, b) => (a.order || 1) - (b.order || 1));
      const currentIndex = allPoints.findIndex((point) => point.id === selectedPoint?.id);
      const previousIndex = (currentIndex - 1 + allPoints.length) % allPoints.length;
      setSelectedPoint(allPoints[previousIndex]);
    } else if (selectedMode === "geometries" && geometries && geometries.length > 0) {
      const currentIndex = geometries.findIndex((geom) => geom === selectedGeometry);
      const previousIndex = (currentIndex - 1 + geometries.length) % geometries.length;
      setSelectedGeometry(geometries[previousIndex]);
    }
  };

  const handleNext = () => {
    const allMarkers = [...mapMarkers, ...securityMeasures];
    if (selectedMode === "markers" && allMarkers.length > 0) {
      const allPoints = allMarkers.sort((a, b) => (a.order || 1) - (b.order || 1));
      const currentIndex = allPoints.findIndex((point) => point.id === selectedPoint?.id);
      const nextIndex = (currentIndex + 1) % allPoints.length;
      setSelectedPoint(allPoints[nextIndex]);
    } else if (selectedMode === "geometries" && geometries && geometries.length > 0) {
      const currentIndex = geometries.findIndex((geom) => geom === selectedGeometry);
      const nextIndex = (currentIndex + 1) % geometries.length;
      setSelectedGeometry(geometries[nextIndex]);
    }
  };

  const handleSavePoint = async () => {
    await loadData();
    setSelectedMode("markers");
  };

  useEffect(() => {
    getCurrentLocation();
    loadData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      setSelectedMode("markers");
      loadData();
    }, [])
  );

  const handleClickedLocation = (feature: Feature<GeoJsonGeometry, GeoJsonProperties>) => {
    if(selectedMode !== "create_marker") return;
    if ('coordinates' in feature.geometry) {
      const coordinates = feature.geometry.coordinates as number[];
      const [lng, lat] = coordinates;
      setClickedLocation({ lat, lng });
    } else {
      console.warn('Feature geometry does not have coordinates.');
    }
  };

  if (!assets?.[0].localUri) {
    return null;
  }

  return (
    <>
      {/* <Button title="Delete" onPress={async () => await AsyncStorage.clear()} /> */}
      {project && (
        <View style={styles.projectInfo}>
          <View style={styles.projectHeader}>
            <FontAwesome6 name="calendar-days" size={14} color={colors.primary} />
            <Text style={styles.projectName}>{project.name}</Text>
          </View>
          <View style={styles.projectDates}>
            <Text style={styles.dateText}>
              {new Date(project.beginsAt).toLocaleDateString('fr-FR')} - {new Date(project.endsAt).toLocaleDateString('fr-FR')}
            </Text>
          </View>
        </View>
      )}
      <Map allMarkers={[...mapMarkers, ...securityMeasures]} geometries={geometries} selectedMode={selectedMode} selectedPoint={selectedPoint} selectedGeometry={selectedGeometry} setSelectedPoint={setSelectedPoint} setSelectedMode={setSelectedMode} location={location} hasLocationPermission={hasLocationPermission} clickedLocation={clickedLocation} handleClickedLocation={handleClickedLocation}/>
      
      {mapMarkers.length > 0 && (
        <Pressable 
          style={({ pressed }) => [styles.actionButton, styles.deleteButton, pressed && styles.buttonPressed]} 
          onPress={() => handleDeleteAllPoints()}
        >
          <FontAwesome6 size={18} name="trash" color={colors.danger} />
        </Pressable>
      )}

      <Pressable
        style={({ pressed }) => [
          styles.actionButton, 
          { top: 80 },
          selectedMode === "markers" && styles.buttonActive,
          pressed && styles.buttonPressed
        ]}
        onPress={() => setSelectedMode("markers")}
      >
        <FontAwesome6 size={18} name={"location-dot"} color={selectedMode === "markers" ? colors.textLight : colors.primary} />
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.actionButton, 
          { top: 136 },
          selectedMode === "geometries" && styles.buttonActive,
          pressed && styles.buttonPressed
        ]}
        onPress={() => setSelectedMode("geometries")}
      >
        <FontAwesome6 size={18} name={"shapes"} color={selectedMode === "geometries" ? colors.textLight : colors.secondary} />
      </Pressable>

      {securityMeasures.length === 0 && (
        <Pressable
          style={({ pressed }) => [
            styles.actionButton, 
            { top: 192 },
            selectedMode === "create_marker" && styles.buttonActive,
            pressed && styles.buttonPressed
          ]}
          onPress={() => {
            setSelectedMode("create_marker")
            setClickedLocation(null);
          }}
        >
          <FontAwesome6 size={18} name={"plus"} color={selectedMode === "create_marker" ? colors.textLight : colors.primary} />
        </Pressable>
      )}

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

      {selectedMode === "create_marker" && hasLocationPermission && location && (
        <AddMarker clickedLocation={clickedLocation} handleSavePoint={handleSavePoint} />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  actionButton: {
    position: 'absolute',
    top: 20,
    right: spacing.lg,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    ...shadows.md,
  },
  deleteButton: {
    backgroundColor: colors.dangerLight,
  },
  buttonActive: {
    backgroundColor: colors.primary,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  projectInfo: {
    position: 'absolute',
    top: spacing.xl,
    left: spacing.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    zIndex: 1,
    maxWidth: '60%',
    ...shadows.md,
  },
  projectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  projectName: {
    fontWeight: '600',
    fontSize: 14,
    color: colors.textPrimary,
    marginLeft: spacing.sm,
  },
  projectDates: {
    marginTop: spacing.xs,
  },
  dateText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});