import { View, Text, StyleSheet, TouchableOpacity, Button } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { InterestPoint, SecurityMeasure } from "../../../types";
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
  DragEndParams,
} from "react-native-draggable-flatlist";
import { getInterestPoints, getSecurityMeasures, setInterestPoints, setSecurityMeasures } from "../../../api";
import { useFocusEffect } from "expo-router";

export default function Interests() {
  const [data, setData] = useState<(InterestPoint | SecurityMeasure)[] | null>(null);

  const updateOrder = ({ data }: DragEndParams<InterestPoint | SecurityMeasure>) => {
    const newDataWithNewOrder = data.map((item, index) => ({
      ...item,
      order: index + 1,
    }));

    setData(newDataWithNewOrder);
    const dataWithoutSecurityMeasures = newDataWithNewOrder.filter((marker: any) => !marker.equipmentType);
    const securityMeasures = newDataWithNewOrder.filter((marker: any) => marker.equipmentType);
    setInterestPoints(dataWithoutSecurityMeasures as InterestPoint[]);
    setSecurityMeasures(securityMeasures as SecurityMeasure[]);
  };

  const renderItem = ({
    item,
    drag,
    isActive,
  }: RenderItemParams<InterestPoint | SecurityMeasure>) => {
    return (
      <ScaleDecorator>
        <TouchableOpacity
          onLongPress={drag}
          disabled={isActive}
          style={styles.item}
        >
          <Text>{`📍 ${item.title} - ${item.order}`}</Text>
        </TouchableOpacity>
      </ScaleDecorator>
    );
  };

  const loadData = async () => {
    const interestPoints = await getInterestPoints() || [];
    const securityMeasures = await getSecurityMeasures() || [];
    setData(interestPoints.concat(securityMeasures as any).sort((a, b) => a.order - b.order));
  };

  useEffect(() => {
    loadData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  return (
    <View style={styles.container}>
      {data === null ? (
        <Text>Loading...</Text>
      ) : (
        <DraggableFlatList
          data={data}
          onDragEnd={updateOrder}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: 10,
  },
  item: {
    padding: 15,
    marginBottom: 10,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    borderLeftWidth: 5,
    borderLeftColor: "#007AFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
});
