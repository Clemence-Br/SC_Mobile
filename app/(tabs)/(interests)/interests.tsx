import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { InterestPoint, SecurityMeasure } from "../../../types";
import DraggableFlatList, {
  RenderItemParams,
  ScaleDecorator,
  DragEndParams,
} from "react-native-draggable-flatlist";
import { getInterestPoints, getSecurityMeasures, setInterestPoints, setSecurityMeasures } from "../../../api";
import { useFocusEffect } from "expo-router";
import { FontAwesome6 } from "@expo/vector-icons";
import { colors, shadows, borderRadius, spacing } from "../../../theme";

export default function Interests() {
  const [data, setData] = useState<(InterestPoint | SecurityMeasure)[] | null>(null);

  const updateOrder = ({ data }: DragEndParams<InterestPoint | SecurityMeasure>) => {
    const newDataWithNewOrder = data.map((item, index) => ({
      ...item,
      order: index + 1,
    }));

    setData(newDataWithNewOrder);
    const dataWithoutSecurityMeasures = newDataWithNewOrder.filter((marker: any) => !marker.equipment);
    const securityMeasures = newDataWithNewOrder.filter((marker: any) => marker.equipment);
    setInterestPoints(dataWithoutSecurityMeasures as InterestPoint[]);
    setSecurityMeasures(securityMeasures as SecurityMeasure[]);
  };

  const renderItem = ({
    item,
    drag,
    isActive,
  }: RenderItemParams<InterestPoint | SecurityMeasure>) => {
    const isSecurityMeasure = (item as any).equipment;
    
    return (
      <ScaleDecorator>
        <TouchableOpacity
          onLongPress={drag}
          disabled={isActive}
          style={[
            styles.item,
            isActive && styles.itemActive,
            isSecurityMeasure && styles.itemSecurityMeasure,
          ]}
        >
          <View style={styles.itemContent}>
            <View style={[
              styles.orderBadge,
              isSecurityMeasure ? styles.orderBadgeSecurityMeasure : styles.orderBadgeInterest
            ]}>
              <Text style={styles.orderText}>{item.order}</Text>
            </View>
            <View style={styles.itemInfo}>
              <Text style={styles.itemTitle}>{item.title || `Point ${item.order}`}</Text>
              {item.comment && (
                <Text style={styles.itemComment} numberOfLines={1}>{item.comment}</Text>
              )}
            </View>
            <FontAwesome6 name="grip-vertical" size={18} color={colors.textMuted} />
          </View>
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
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      ) : data.length === 0 ? (
        <View style={styles.emptyContainer}>
          <FontAwesome6 name="map-pin" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Aucun point d'intérêt</Text>
          <Text style={styles.emptyDescription}>
            Ajoutez des points depuis la carte pour les voir apparaître ici
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{data.length} point{data.length > 1 ? 's' : ''}</Text>
            <Text style={styles.headerSubtitle}>Maintenez pour réorganiser</Text>
          </View>
          <DraggableFlatList
            data={data}
            onDragEnd={updateOrder}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },
  listContent: {
    padding: spacing.md,
  },
  item: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    ...shadows.sm,
  },
  itemActive: {
    ...shadows.lg,
    transform: [{ scale: 1.02 }],
  },
  itemSecurityMeasure: {
    borderLeftColor: colors.secondary,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  orderBadge: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.round,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  orderBadgeInterest: {
    backgroundColor: colors.primaryLight,
  },
  orderBadgeSecurityMeasure: {
    backgroundColor: colors.secondaryLight,
  },
  orderText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  itemComment: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: spacing.lg,
  },
  emptyDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
