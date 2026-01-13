import { View, Text, StyleSheet } from 'react-native';
import React, { useState, useEffect } from 'react';
import { FontAwesome6 } from '@expo/vector-icons';
import { Checkbox } from 'expo-checkbox';
import { SecurityMeasure } from '../types';
import { getCenterCoordinates } from '../utils';
import OpenMapButon from './openMapButon';
import { colors, shadows, borderRadius, spacing } from '../theme';
import { getSecurityMeasureById, updateCompleteMeasure } from '../api';

export interface ScheduleEntry {
  measure: SecurityMeasure;
  type: 'install' | 'uninstall';
  date: string | null;
}

interface ScheduleItemProps {
  entry: ScheduleEntry;
}

export default function ScheduleItem({ entry }: ScheduleItemProps) {
  const { measure, type, date } = entry;
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [isComplete, setIsComplete] = useState<boolean | null>(null);

  const isInstall = type === 'install';
  const actionLabel = isInstall ? 'Installation' : 'Désinstallation';
  const actionColor = isInstall ? colors.primary : colors.danger;
  const actionBgColor = isInstall ? colors.primaryLight : colors.dangerLight;
  const actionIcon = isInstall ? 'screwdriver-wrench' : 'box-archive';

  useEffect(() => {
    const fetchSecurityMeasure = async () => {
      const securityMeasure = await getSecurityMeasureById(measure.id);
      setIsComplete(isInstall ? securityMeasure?.installComplete || false : securityMeasure?.uninstallComplete || false);
    };
    fetchSecurityMeasure();
  }, [measure.id]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60 * 1000); // Recalcule chaque minute

    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Non définie';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimeStyle = (time: Date): { color: string; fontWeight: 'bold' | 'normal' } => {
    if (currentTime > time.getTime()) {
      return { color: "#fb2c36", fontWeight: 'bold'};
    }
    if((time.getTime() - currentTime) <= 10 * 60 * 1000) {
      return { color: "#f97316", fontWeight: 'normal' };
    }
    return { color: colors.textMuted, fontWeight: 'normal' };
  };

  const handleUpdateComplete = async (newValue: boolean) => {
    setIsComplete(newValue);
    await updateCompleteMeasure(measure.id, isInstall ? 'install' : 'uninstall', newValue);
  };

  return (
    <View style={isComplete ? styles.cardComplete : styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Checkbox
            style={styles.checkbox}
            value={isComplete || false}
            onValueChange={handleUpdateComplete}
            color={isComplete ? '#3b82f6' : undefined}
          />
          <View style={[styles.badge, { backgroundColor: actionBgColor }]}>
            <FontAwesome6 name={actionIcon} size={12} color={actionColor} style={{ marginRight: 6 }} />
            <Text style={[styles.badgeText, { color: actionColor }]}>{actionLabel}</Text>
          </View>
        </View>
        <View style={styles.dateContainer}>
          <FontAwesome6 name="clock" size={12} color={getTimeStyle(new Date(date || '')).color} style={{ marginRight: 4 }} />
          <Text style={[styles.dateText, { color: getTimeStyle(new Date(date || '')).color, fontWeight: getTimeStyle(new Date(date || '')).fontWeight }]}>{formatDate(date)}</Text>
        </View>
      </View>
      
      <Text style={styles.title}>{measure.title}</Text>
      
      {measure.comment && (
        <Text style={styles.comment}>{measure.comment}</Text>
      )}
      
      <View style={styles.equipmentRow}>
        <FontAwesome6 name="toolbox" size={14} color={colors.textSecondary} />
        <Text style={styles.equipmentText}>
          {measure.equipment.name} • {measure.equipmentCount} unité{measure.equipmentCount > 1 ? 's' : ''}
        </Text>
      </View>
      
      <View style={styles.footer}>
        <View style={styles.orderBadge}>
          <Text style={styles.orderText}>#{measure.order}</Text>
        </View>
        <OpenMapButon 
          lat={getCenterCoordinates(measure).lat} 
          lng={getCenterCoordinates(measure).lng}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  cardComplete: {
    backgroundColor: '#f0f0f0',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    color: colors.textMuted,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  comment: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  checkbox: {
    width: 20,
    height: 20,
  },
  equipmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  equipmentText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  orderBadge: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  orderText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});