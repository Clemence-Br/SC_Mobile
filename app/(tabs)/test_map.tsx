import React from "react";
import MapView, { LocalTile, PROVIDER_DEFAULT } from "react-native-maps";
import { StyleSheet, View } from "react-native";

export default function TestMap() {
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          latitude: 48.5734053,
          longitude: 7.7521113,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <LocalTile pathTemplate="assets/tiles/{z}/{x}/{y}.png" tileSize={256} />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: "100%",
    height: "100%",
  },
});
