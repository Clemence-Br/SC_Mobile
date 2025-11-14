import { MapMarker } from "react-native-leaflet-view";
import { InterestPoint } from "./types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";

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
