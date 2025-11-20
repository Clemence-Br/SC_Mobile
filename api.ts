import { MapMarker } from "react-native-leaflet-view";
import { InterestPoint, InterestPointForUpload } from "./types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { File } from "expo-file-system";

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
      let imageBase64 = "";
      if (point.image) {
        try {
          // Crée une instance File à partir de l'URI retournée par le picker (file://...)
          const file = new File(point.image);
          if (file.exists) {
            imageBase64 = "data:image/jpeg;base64," + (await file.base64());
          } else {
            console.warn("File does not exist:", point.image);
          }
        } catch (error) {
          console.error("Error reading image with new File API:", error);
        }
      }
      return {
        posX: point.lat,
        posY: point.lng,
        comment: point.comment,
        imagesBase64: [imageBase64],
      };
    })
  );
  return formattedPoints;
};

export const getInterestPoints = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem("interestPoints");
    const jsonParse = jsonValue != null ? JSON.parse(jsonValue) : [];
    console.log(jsonParse);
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
    return response.ok;
  } catch (e) {
    console.error("Error sending interest points:", e);
    return false;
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
