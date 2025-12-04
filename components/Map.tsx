import { Text, Image, StyleSheet } from 'react-native';
import { useMemo } from 'react';
import { Camera, FillLayer, LineLayer, MapView, PointAnnotation, ShapeSource, UserLocation } from '@maplibre/maplibre-react-native';
import { formatProjectGeometryToGeoJSON } from '../utils';
import { Geometry, InterestPoint } from '../types';
import { useAssets } from 'expo-asset';
import { Feature, GeoJsonProperties, Geometry as GeoJsonGeometry} from 'geojson';

// Import measure icons
import BlocsIcon from '../assets/measures/blocs.svg';
import HerasBarrierIcon from '../assets/measures/heras_barrier.svg';
import MachineIcon from '../assets/measures/machine.svg';
import ObstaclesIcon from '../assets/measures/obstacles.svg';
import PlotIcon from '../assets/measures/plot.svg';
import QuestionIcon from '../assets/measures/question.svg';
import SlideIcon from '../assets/measures/slide.svg';
import VaubanBarrierIcon from '../assets/measures/vauban_barrier.svg';

const DEFAULT_LOCATION = {
  latitude: 48.5734053,
  longitude: 7.7521113,
};

interface MapProps {
  // Data
  allMarkers: Omit<InterestPoint, "images">[];
  geometries: Geometry[] | null;

  // State
  selectedMode: "markers" | "geometries" | "create_marker";
  selectedPoint: Omit<InterestPoint, "images"> | null;
  selectedGeometry: Geometry | null;
  setSelectedPoint: React.Dispatch<React.SetStateAction<Omit<InterestPoint, "images"> | null>>;
  setSelectedMode: React.Dispatch<React.SetStateAction<"markers" | "geometries" | "create_marker">>;

  // Location
  location: { lat: number; lng: number } | null;
  hasLocationPermission: boolean;

  // New prop to control AddMarker component
  clickedLocation: { lat: number; lng: number } | null;
  handleClickedLocation: (feature: Feature<GeoJsonGeometry, GeoJsonProperties>) => void;
}

export default function Map({
  allMarkers,
  geometries,
  selectedMode,
  selectedPoint,
  selectedGeometry,
  setSelectedPoint,
  setSelectedMode,
  location,
  hasLocationPermission,
  clickedLocation,
  handleClickedLocation
}: MapProps) {
  const [assets] = useAssets([require("../assets/tiles/map_strasbourg.mbtiles")]);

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

  const getMarkerIcon = (type: string) => {
    const iconProps = { width: 30, height: 30 };

    switch (type) {
      case "Glissières béton armé (GBA)":
        return <SlideIcon {...iconProps} />;
      case "Barrières Vauban":
        return <VaubanBarrierIcon {...iconProps} />;
      case "Barrières Héras":
        return <HerasBarrierIcon {...iconProps} />;
      case "Engins de blocage":
        return <MachineIcon {...iconProps} />;
      case "Blocs de béton":
        return <BlocsIcon {...iconProps} />;
      case "Obstacles":
        return <ObstaclesIcon {...iconProps} />;
      default:
        return <PlotIcon {...iconProps} />;
    }
  };

  if (!assets?.[0].localUri) {
    return null;
  }

  return (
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
      attributionEnabled={false}
      onLongPress={handleClickedLocation}
    >
      <Camera
        zoomLevel={selectedMode === "geometries" && getRegionForGeometry ? undefined : 16}
        bounds={
          selectedMode === "geometries" && getRegionForGeometry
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
          selectedMode === "geometries" && getRegionForGeometry
            ? undefined
            : selectedMode === "create_marker" && clickedLocation
            ? [clickedLocation.lng, clickedLocation.lat-0.001]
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
                  : DEFAULT_LOCATION.latitude,
              ]
        }
        animationMode="flyTo"
        animationDuration={1000}
      />
      {hasLocationPermission && <UserLocation />}
      {geometries && geometries.length > 0 && (
        <ShapeSource id="routeSource" shape={formatProjectGeometryToGeoJSON(geometries)}>
          <FillLayer
            id="routeFill"
            filter={['==', '$type', 'Polygon']}
            style={{
              fillColor: ['get', 'fillColor'],
              fillOpacity: ['get', 'fillOpacity'],
            }}
          />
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
      {allMarkers.map((loc, index) => (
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
          { (loc as any).equipmentType ? getMarkerIcon((loc as any).equipmentType) : <Text style={{fontSize: 20}}>📍</Text> }
        </PointAnnotation>
      ))}
      {clickedLocation && selectedMode === "create_marker" && (
        <PointAnnotation
          key="clicked-location"
          id="clicked-location"
          coordinate={[clickedLocation.lng, clickedLocation.lat]}
          anchor={{ x: 0.5, y: 1 }}
        >
          <Text style={{fontSize: 20}}>❌</Text>
        </PointAnnotation>
      )}
    </MapView>
  );
}