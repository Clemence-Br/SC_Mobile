import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Text, View, StyleSheet, Pressable } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { getSecurityMeasures } from "../../../api";
import ScheduleItem, { ScheduleEntry } from "../../../components/ScheduleItem";
import { colors, shadows, borderRadius, spacing } from "../../../theme";

export default function Schedule() {
  const router = useRouter();
  const [entries, setEntries] = useState<ScheduleEntry[]>([]);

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
            <Text style={styles.headerTitle}>{entries.length} tâche{entries.length > 1 ? 's' : ''}</Text>
          </View>
          <FlatList
            data={entries}
            keyExtractor={(item, index) => `${item.measure.id}-${item.type}-${index}`}
            renderItem={({ item }) => <ScheduleItem entry={item} />}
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
