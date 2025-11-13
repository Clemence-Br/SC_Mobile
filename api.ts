import { MapMarker } from "react-native-leaflet-view";

export const getMarkers = (): MapMarker[] => {
  return [
    {
      position: { lat: 48.5834053, lng: 7.7621113 },
      icon: "📍",
      size: [32, 32],
      title: "Marqueur Test 1",
    },
    {
      position: { lat: 48.5634053, lng: 7.7421113 },
      icon: "📍",
      size: [32, 32],
      title: "Marqueur Test 2",
    },
  ];
};
