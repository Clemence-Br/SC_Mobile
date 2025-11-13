import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import React, { useEffect, useState } from "react";
import { interestPoint } from "./utils/types";
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
  DragEndParams,
} from "react-native-draggable-flatlist";
import { getInterestPoints, setInterestPoints } from "../api";

export default function Interests() {
  const [data, setData] = useState<interestPoint[] | null>(null);

  const updateOrder = ({ data }: DragEndParams<interestPoint>) => {
    const newDataWithNewOrder = data.map((item, index) => ({
      ...item,
      order: index + 1,
    }));

    setData(newDataWithNewOrder);
    setInterestPoints(newDataWithNewOrder);
  };

  const renderItem = ({
    item,
    drag,
    isActive,
  }: RenderItemParams<interestPoint>) => {
    return (
      <ScaleDecorator>
        <TouchableOpacity
          onLongPress={drag}
          disabled={isActive}
          style={styles.item}
        >
          <Text>{`📍 (${item.lat} - ${item.lng}) --- ${item.order}`}</Text>
        </TouchableOpacity>
      </ScaleDecorator>
    );
  };

  useEffect(() => {
    const loadData = async () => {
      const data = await getInterestPoints();
      setData(data);
    };

    loadData();
  }, []);

  return (
    <View style={styles.container}>
      <DraggableFlatList
        data={data}
        onDragEnd={updateOrder}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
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
