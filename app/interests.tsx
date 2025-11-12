import { View, Text, StyleSheet } from "react-native";
import React from "react";

export default function Interests() {
  return (
    <View style={styles.container}>
      <Text>Interests Page</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
