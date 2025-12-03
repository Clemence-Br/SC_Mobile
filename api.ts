import { MapMarker } from "react-native-leaflet-view";
import { InterestPoint, InterestPointForUpload, Geometry } from "./types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { File } from "expo-file-system";
import { FeatureCollection } from "geojson";

export const formatDataMarkers = (
  interestPoints: InterestPoint[]
): MapMarker[] => {
  const markers: MapMarker[] = interestPoints.map((point) => ({
    position: { lat: point.lat, lng: point.lng },
    icon: "📍",
    size: [32, 32],
    title: `Marqueur ${point.order}`,
  }));
  return markers;
};

const formatDataForUpload = async (
  interestPoints: InterestPoint[]
): Promise<InterestPointForUpload[]> => {
  const formattedPoints = await Promise.all(
    interestPoints.map(async (point: InterestPoint) => {
      const imagesBase64: string[] = [];
      if (point.images && point.images.length > 0) {
        const imagesPromises = point.images.map(async (imageUri: string) => {
          try {
            const file = new File(imageUri);
            if (file.exists) {
              console.log("Image file exists:", imageUri);
              const base64Data = await file.base64();
              imagesBase64.push("data:image/jpeg;base64," + base64Data);
            } else {
              console.warn("File does not exist:", imageUri);
            }
          } catch (e) {
            console.error(
              `Error reading image file at ${imageUri} for interest point ${point.id}:`,
              e
            );
          }
        });
        await Promise.all(imagesPromises);
      }
      console.log(`Formatted point ${point.id} with ${imagesBase64.length} images.`);
      return {
        posX: point.lat,
        posY: point.lng,
        comment: point.comment,
        imagesBase64
      };
    })
  );
  return formattedPoints;
};

export const getInterestPoints = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem("interestPoints");
    const jsonParse = jsonValue != null ? JSON.parse(jsonValue) : [];
    //console.log(jsonParse);
    return jsonParse as InterestPoint[];
  } catch (e) {
    console.error("Error reading interest points from storage", e);
    return null;
  }
};

export const setInterestPoints = async (points: InterestPoint[]) => {
  try {
    const jsonValue = JSON.stringify(points);
    await AsyncStorage.setItem("interestPoints", jsonValue);
  } catch (e) {
    console.error("Error saving interest points to storage", e);
  }
};

export const saveInterestPoint = async (point: InterestPoint) => {
  try {
    const existingPoints = (await getInterestPoints()) || [];
    const order = existingPoints.length + 1;
    const pointWithId = { ...point, id: Crypto.randomUUID(), order };
    existingPoints.push(pointWithId);
    await setInterestPoints(existingPoints);
  } catch (e) {
    console.error("Error saving interest point to storage", e);
  }
};

const testImportService = async (
  ip: string,
  port: number,
  timeoutMs: number = 3000
) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    console.log(`Testing import service at http://${ip}:${port}/test`);
    const response = await fetch(`http://${ip}:${port}/test`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!response.ok) return false;
    const data = await response.text();
    return data === "stras_code_test_ok";
  } catch (error: any) {
    return false;
  }
};

export const testImportList = async (
  ipAddresses: string[],
  port: number
): Promise<string | null> => {
  for (const ip of ipAddresses) {
    try {
      const isCorrect = await testImportService(ip, port);
      if (isCorrect) {
        console.log(`Import service found at http://${ip}:${port}`);
        return `http://${ip}:${port}`;
      }
    } catch (e) {
      // ignore and continue with next IP
    }
  }
  return null;
};

export const sendInterestPoints = async (
  baseUrl: string,
  projetctId: string,
  interestPoints: InterestPoint[]
): Promise<boolean> => {
  try {
    console.log(`Sending interest points to ${baseUrl}/push/${projetctId}`);
    const formattedData = await formatDataForUpload(interestPoints);
    const response = await fetch(`${baseUrl}/push/${projetctId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formattedData),
    });

    if (response.ok) {
      // Clear local interest points after successful upload
      await AsyncStorage.clear();
    }
    return response.ok;
  } catch (e) {
    console.error("Error sending interest points:", e);
    return false;
  }
};

export const getProjectData = async (
  baseUrl: string,
  projetctId: string,
): Promise<boolean> => {
  try {
    // Clear exitsting data before receiving new data
    await AsyncStorage.clear();
    console.log(`Receiving project data from ${baseUrl}/pull/${projetctId}`);
    const response = await fetch(`${baseUrl}/pull/${projetctId}`);
    
    if (!response.ok) {
      return false;
    }

    const data = await response.json();

    await AsyncStorage.setItem("geometries", JSON.stringify(data.geometries));
    await AsyncStorage.setItem("projectId", JSON.stringify(data.id));
    return true;
  } catch (e) {
    console.error("Error receiving project data:", e);
    return true;
  }
};

export const deleteInterestPoints = async (pointId: string) => {
  try {
    const existingPoints = (await getInterestPoints()) || [];
    const filteredPoints = existingPoints.filter(
      (point) => point.id !== pointId
    );
    // Reorder remaining points
    const reorderedPoints = filteredPoints.map((point, index) => ({
      ...point,
      order: index + 1,
    }));
    await setInterestPoints(reorderedPoints);
  } catch (e) {
    console.error("Error deleting interest point from storage", e);
  }
};

export const getProjectGeometry = async (): Promise<Geometry[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem("geometries");
    const jsonParse = jsonValue != null ? JSON.parse(jsonValue) : [];
    return jsonParse as Geometry[];
  } catch (e) {
    console.error("Error reading project geometry from storage", e);
    return [];
  }
};

export const formatProjectGeometryToGeoJSON = (data: Geometry[]): FeatureCollection => {
  return {
    type: "FeatureCollection",
    features: data.map((geom) => {
      const rawCoords = geom.data.coordinates as number[][];
      const swappedCoords = rawCoords.map(coord => [coord[1], coord[0]]);

      let geometryObject: any;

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

export const rightProject = async (
  projetctId: string
): Promise<boolean> => {
  try {
    const storedProjectId = await AsyncStorage.getItem("projectId");
    if (storedProjectId === null) {
      console.warn("No project ID found in storage.");
      return false;
    }
    return storedProjectId === JSON.stringify(projetctId);
  } catch (e) {
    console.error("Error checking project ID from storage", e);
    return false;
  }
};
