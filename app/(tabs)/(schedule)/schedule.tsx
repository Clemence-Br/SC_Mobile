import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Text, View, StyleSheet, Pressable } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { getSecurityMeasures } from "../../../api";
import ScheduleItem, { ScheduleEntry } from "../../../components/ScheduleItem";
import { colors, shadows, borderRadius, spacing } from "../../../theme";

type FilterType = 'all' | 'pending' | 'completed';

export default function Schedule() {
  const router = useRouter();
  const [entries, setEntries] = useState<ScheduleEntry[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');

  const loadData = async () => {
    const securityMeasures = await getSecurityMeasures() || [];

    const scheduleEntries: ScheduleEntry[] = [];

    securityMeasures.forEach(measure => {
      // Ajouter une entrée pour l'installation si l'équipe en est responsable
      if (measure.install) {
        scheduleEntries.push({
          measure,
          type: 'install',
          date: measure.installDate,
        });
      }
      // Ajouter une entrée pour la désinstallation si l'équipe en est responsable
      if (measure.uninstall) {
        scheduleEntries.push({
          measure,
          type: 'uninstall',
          date: measure.uninstallDate,
        });
      }
    });

    // Trier par date, de la plus ancienne à la plus récente
    const sortedEntries = scheduleEntries.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateA - dateB;
    });
    setEntries(sortedEntries);
  };

  const getFilteredEntries = () => {
    if (filter === 'all') return entries;
    
    return entries.filter(entry => {
      const isComplete = entry.type === 'install' 
        ? entry.measure.installComplete 
        : entry.measure.uninstallComplete;
      
      if (filter === 'completed') return isComplete;
      if (filter === 'pending') return !isComplete;
      return true;
    });
  };

  const filteredEntries = getFilteredEntries();

  useEffect(() => {
    loadData();
  }, []);
  
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const FilterButton = ({ type, label, icon }: { type: FilterType; label: string; icon: string }) => (
    <Pressable
      style={[
        styles.filterButton,
        filter === type && styles.filterButtonActive
      ]}
      onPress={() => setFilter(type)}
    >
      <FontAwesome6 
        name={icon} 
        size={14} 
        color={filter === type ? colors.primary : colors.textSecondary} 
      />
      <Text style={[
        styles.filterButtonText,
        filter === type && styles.filterButtonTextActive
      ]}>
        {label}
      </Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      {entries.length === 0 ? (
        <View style={styles.emptyContainer}>
          <FontAwesome6 name="calendar-xmark" size={48} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>Pas de planning disponible</Text>
          <Text style={styles.emptyDescription}>
            Récupérez le planning de votre équipe pour voir les tâches à effectuer
          </Text>
          <Pressable 
            style={styles.primaryButton}
            onPress={() => router.push('/receive_team_schedule')}
          >
            <FontAwesome6 name="qrcode" size={18} color={colors.textLight} style={{ marginRight: 8 }} />
            <Text style={styles.primaryButtonText}>Récupérer le planning</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{filteredEntries.length} tâche{filteredEntries.length > 1 ? 's' : ''}</Text>
          </View>
          <View style={styles.filterContainer}>
            <FilterButton type="all" label="Toutes" icon="list" />
            <FilterButton type="pending" label="À faire" icon="clock" />
            <FilterButton type="completed" label="Terminées" icon="check-circle" />
          </View>
          {filteredEntries.length === 0 ? (
            <View style={styles.noResultsContainer}>
              <FontAwesome6 
                name={filter === 'completed' ? 'clipboard-check' : 'clipboard-list'} 
                size={32} 
                color={colors.textMuted} 
              />
              <Text style={styles.noResultsText}>
                {filter === 'completed' 
                  ? 'Aucune tâche terminée' 
                  : 'Aucune tâche à faire'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredEntries}
              keyExtractor={(item, index) => `${item.measure.id}-${item.type}-${index}`}
              renderItem={({ item }) => <ScheduleItem entry={item} reloadData={loadData} />}
              contentContainerStyle={styles.listContent}
            />
          )}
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
    gap: spacing.xs,
  },
  filterButtonActive: {
    backgroundColor: colors.primaryLight,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  filterButtonTextActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  noResultsContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  noResultsText: {
    fontSize: 16,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  listContent: {
    padding: spacing.md,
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
    marginBottom: spacing.xl,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.md,
    ...shadows.md,
  },
  primaryButtonText: {
    color: colors.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
});
