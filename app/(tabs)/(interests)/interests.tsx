import { View, Text, StyleSheet, TouchableOpacity, Button } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { InterestPoint } from "../../../types";
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
  DragEndParams,
} from "react-native-draggable-flatlist";
import { getInterestPoints, setInterestPoints } from "../../../api";
import { useFocusEffect, useRouter } from "expo-router";

export default function Interests() {
  const router = useRouter();
  const [data, setData] = useState<InterestPoint[] | null>(null);

  const updateOrder = ({ data }: DragEndParams<InterestPoint>) => {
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
  }: RenderItemParams<InterestPoint>) => {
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
      const data = await getInterestPoints() || [];
      setData(data);
    };

    loadData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const data = await getInterestPoints() || [];
        setData(data);
      };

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
      <Button title="Parcourir les points" onPress={() => router.push("/interests_map")} />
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
