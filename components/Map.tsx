import { Text, View } from 'react-native';
import { useMemo } from 'react';
import { Camera, CircleLayer, FillLayer, LineLayer, MapView, PointAnnotation, ShapeSource, UserLocation } from '@maplibre/maplibre-react-native';
import { formatProjectGeometryToGeoJSON } from '../utils';
import { Geometry, InterestPoint, SecurityMeasure } from '../types';
import { useAssets } from 'expo-asset';
import { Feature, GeoJsonProperties, Geometry as GeoJsonGeometry} from 'geojson';
import { getCenterCoordinates } from '../utils';
import Ionicons from '@expo/vector-icons/Ionicons';

{/* <Ionicons size={24} name="alert-circle-outline" /> */}

// Import measure icons
import BlocsIcon from '../assets/measures/blocs.svg';
import HerasBarrierIcon from '../assets/measures/heras_barrier.svg';
import MachineIcon from '../assets/measures/machine.svg';
import ObstaclesIcon from '../assets/measures/obstacles.svg';
import PlotIcon from '../assets/measures/plot.svg';
import QuestionIcon from '../assets/measures/question.svg';
import SlideIcon from '../assets/measures/slide.svg';
import VaubanBarrierIcon from '../assets/measures/vauban_barrier.svg';
import React from 'react';
import { FontAwesome } from '@expo/vector-icons';

const DEFAULT_LOCATION = {
  latitude: 48.5734053,
  longitude: 7.7521113,
};

interface MapProps {
  // Data
  allMarkers: (Omit<InterestPoint, "images"> | SecurityMeasure)[];
  geometries: Geometry[] | null;

  // State
  selectedMode: "markers" | "geometries" | "create_marker";
  selectedPoint: Omit<InterestPoint, "images"> | SecurityMeasure | null;
  selectedGeometry: Geometry | null;
  setSelectedPoint: React.Dispatch<React.SetStateAction<Omit<InterestPoint, "images"> | SecurityMeasure | null>>;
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

    if (selectedGeometry.type === 'point') {
      const point = selectedGeometry.data.coordinates as number[];
      return {
        latitude: point[0],
        longitude: point[1],
        latitudeDelta: 0.002,
        longitudeDelta: 0.002,
      };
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

  const getRegionForPolyline = useMemo(() => {
    if (!selectedPoint || !('equipment' in selectedPoint) || !selectedPoint.equipment.isPolyline || (selectedPoint.pos as any).length === 0) {
      return null;
    }

    const lats = (selectedPoint.pos as any).map((p: any) => p.y);
    const lngs = (selectedPoint.pos as any).map((p: any) => p.x);

    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLng + maxLng) / 2,
      latitudeDelta: (maxLat - minLat) * 6,
      longitudeDelta: (maxLng - minLng) * 6,
    };
  }, [selectedPoint]);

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
            : selectedMode === "markers" && getRegionForPolyline
            ? {
                ne: [
                  getRegionForPolyline.longitude + getRegionForPolyline.longitudeDelta / 2,
                  getRegionForPolyline.latitude + getRegionForPolyline.latitudeDelta / 2,
                ],
                sw: [
                  getRegionForPolyline.longitude - getRegionForPolyline.longitudeDelta / 2,
                  getRegionForPolyline.latitude - getRegionForPolyline.latitudeDelta / 2,
                ],
                paddingBottom: 20,
                paddingLeft: 20,
                paddingRight: 20,
                paddingTop: 20,
              }
            : undefined
        }
        centerCoordinate={
          (selectedMode === "geometries" && getRegionForGeometry) || (selectedMode === "markers" && getRegionForPolyline)
            ? undefined
            : selectedMode === "create_marker" && clickedLocation
            ? [clickedLocation.lng, clickedLocation.lat-0.001]
            : [
                selectedMode === "markers"
                  ? selectedPoint
                    ? getCenterCoordinates(selectedPoint).lng
                    : location
                    ? location.lng
                    : DEFAULT_LOCATION.longitude
                  : location
                  ? location.lng
                  : DEFAULT_LOCATION.longitude,
                selectedMode === "markers"
                  ? selectedPoint
                    ? getCenterCoordinates(selectedPoint).lat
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
        <ShapeSource id="routeSource" shape={formatProjectGeometryToGeoJSON(geometries.filter(geom => geom.type === 'polygon' || geom.type === 'line'))}>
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
          <CircleLayer
            id="routePoint"
            filter={['==', '$type', 'Point']}
            style={{
              circleColor: ['get', 'fillColor'],
              circleRadius: ['get', 'weight'],
              circleOpacity: ['get', 'opacity'],
              circleStrokeColor: ['get', 'color'],
              circleStrokeWidth: 1,
            }}
          />
        </ShapeSource>
      )}
      {/* Affichage d'un  de départ et d'arrivée pour les geometries de parcours */}
      {geometries && geometries.length > 0 && geometries.filter(geom => geom.type === 'line' && geom.isPath).map((geom, index) => {
        const lineCoords = geom.data.coordinates as number[][];
        const startCoords = lineCoords[0];
        const endCoords = lineCoords[lineCoords.length - 1];
        return (
          <React.Fragment key={`geometry-path-${index}`}>
            <PointAnnotation
              key={`geometry-path-start-${index}`}
              id={`geometry-path-start-${index}`}
              coordinate={[startCoords[1], startCoords[0]]}
            >
              <FontAwesome size={24} name="circle-o" color={geom.data.style?.color} />
            </PointAnnotation>
            <PointAnnotation
              key={`geometry-path-end-${index}`}
              id={`geometry-path-end-${index}`}
              coordinate={[endCoords[1], endCoords[0]]}
            >
              <Ionicons size={24} name="flag" />
            </PointAnnotation>
          </React.Fragment>
        );
      })}
      {/* Affichage d'un logo pour les geometries de point */}
      {geometries && geometries.length > 0 && geometries.filter(geom => geom.type === 'point').map((geom, index) => {
        const coords = geom.data.coordinates as number[];
        return (
          <PointAnnotation
            key={`geometry-point-${index}`}
            id={`geometry-point-${index}`}
            coordinate={[coords[1], coords[0]]}
          >
            <Ionicons size={24} name="alert-circle-outline" color={geom.data.style?.color} />
          </PointAnnotation>
        );
      })}
      {allMarkers.filter((loc) => 'equipment' in loc && loc.equipment.isPolyline).length > 0 && (
        <ShapeSource
          id="polylineMeasuresSource"
          shape={{
            type: "FeatureCollection",
            features: allMarkers
              .filter((loc) => 'equipment' in loc && loc.equipment.isPolyline)
              .map((loc) => {
                const coords = (loc as any).pos.map((p: any) => [p.x, p.y]);
                return {
                  type: "Feature",
                  properties: {
                    id: loc.id,
                  },
                  geometry: {
                    type: "LineString",
                    coordinates: coords,
                  },
                };
              }),
          }}
        >
          <LineLayer
            id="polylineMeasuresLine"
            style={{
              lineColor: "#0000ff",
              lineWidth: 4,
              lineOpacity: 0.7,
              lineCap: "round",
              lineJoin: "round",
            }}
          />
        </ShapeSource>
      )}
      {allMarkers.map((loc, index) => {
        const coords = getCenterCoordinates(loc);
        return (
          <PointAnnotation
            key={loc.id}
            id={loc.id}
            coordinate={[coords.lng, coords.lat]}
            anchor={{ x: 0.5, y: 1 }}
            onSelected={() => {
              setSelectedPoint(loc);
              setSelectedMode("markers");
            }}
          >
            {'equipment' in loc ? (
              <View 
                style={{ width: 40, height: 40 }} 
                collapsable={false}
              >
                <View style={{ 
                  position: 'absolute', 
                  bottom: 0, 
                  left: 5,
                  zIndex: 1 
                }}>
                  {getMarkerIcon(loc.equipment.name)}
                </View>
                <View style={{
                  position: 'absolute',
                  top: 5,
                  right: 0,
                  backgroundColor: '#3b82f6',
                  borderRadius: 10,
                  minWidth: 18,
                  height: 18,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderWidth: 1.5,
                  borderColor: 'white',
                  zIndex: 2,
                  elevation: 5
                }}>
                  <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>
                    {loc.equipmentCount}
                  </Text>
                </View>
              </View>
            ) : <Text style={{fontSize: 20}}>📍</Text>}
          </PointAnnotation>
        );
      })}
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