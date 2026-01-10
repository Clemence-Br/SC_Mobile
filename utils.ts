import AsyncStorage from "@react-native-async-storage/async-storage";
import { Geometry, InterestPoint, SecurityMeasure } from "./types";
import { FeatureCollection } from "geojson";

export const verifieQRCodeData = (data: string) => {
  let json;
  try {
    json = JSON.parse(data);
  } catch (error) {
    return false;
  }

  const correctIpAddresses =
    json.ipAddresses &&
    Array.isArray(json.ipAddresses) && json.ipAddresses.length > 0 &&
    json.ipAddresses.every((ip: any) => typeof ip === "string");
  const correctPort = json.port && typeof json.port === "number";
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const correctId =
    (json.projectId &&
    typeof json.projectId === "string") ||
    (json.teamId &&
    typeof json.teamId === "string");
  console.log("Vérification du QR Code:", {
    correctIpAddresses,
    correctPort,
    correctId,
  });
  if (correctIpAddresses && correctPort && correctId) {
    return true;
  }
  return false;
};

export const rightProject = async (
  projetctId: string
): Promise<boolean> => {
  try {
    const project = await AsyncStorage.getItem("project");
    if (project === null) {
      console.warn("No project found in storage.");
      return false;
    }
    return JSON.parse(project).id === projetctId;
  } catch (e) {
    console.error("Error checking project ID from storage", e);
    return false;
  }
};

export const formatProjectGeometryToGeoJSON = (data: Geometry[]): FeatureCollection => {
  return {
    type: "FeatureCollection",
    features: data.map((geom) => {
      let geometryObject: any;

      if (geom.type === "point") {
        const rawCoords = geom.data.coordinates as number[];
        geometryObject = {
          type: "Point",
          coordinates: [rawCoords[1], rawCoords[0]],
        };
      } else {
        const rawCoords = geom.data.coordinates as number[][];
        const swappedCoords = rawCoords.map(coord => [coord[1], coord[0]]);

        if (geom.type === "polygon") {
          if (swappedCoords.length > 0) {
            const first = swappedCoords[0];
            const last = swappedCoords[swappedCoords.length - 1];
          
            if (first[0] !== last[0] || first[1] !== last[1]) {
              swappedCoords.push(first);
            }
          }
        
          geometryObject = {
            type: "Polygon",
            coordinates: [swappedCoords],
          };
        } else {
          geometryObject = {
            type: "LineString",
            coordinates: swappedCoords,
          };
        }
      }

      return {
        type: "Feature",
        properties: {
          comment: geom.comment,
          fillColor: geom.data.style?.fillColor || "#000000",
          color: geom.data.style?.color || "#000000",
          weight: geom.data.style?.weight || 1,
          opacity: geom.data.style?.opacity || 0.5,
          fillOpacity: geom.data.style?.fillOpacity || 0.2,
        },
        geometry: geometryObject,
      };
    }),
  };
};

export const formatSecurityMeasures = (unformatedMeasures: Omit<SecurityMeasure, "order">[]): SecurityMeasure[] => {
  return unformatedMeasures.map((measure, index: number) => {
    let newPos;
    if (Array.isArray(measure.pos)) {
      newPos = measure.pos.map((p) => ({ x: p.y, y: p.x }));
    } else {
      newPos = { x: measure.pos.y, y: measure.pos.x };
    }

    return {
      ...measure,
      pos: newPos,
      order: index + 1,
    };
  });
};

export const getCenterCoordinates = (point: Omit<InterestPoint, "images"> | SecurityMeasure): { lat: number; lng: number } => {
  if ('lat' in point && 'lng' in point) {
    return { lat: point.lat, lng: point.lng };
  } else if ('pos' in point) {
    let pos;
    if(Array.isArray(point.pos)) {
      // Take the center position if multiple positions are provided
      const latSum = point.pos.reduce((sum, p) => sum + p.y, 0);
      const lngSum = point.pos.reduce((sum, p) => sum + p.x, 0);
      pos = { y: latSum / point.pos.length, x: lngSum / point.pos.length };
    } else {
      pos = point.pos;
    }
    return { lat: pos.y, lng: pos.x };
  }
  return { lat: 0, lng: 0 };
};