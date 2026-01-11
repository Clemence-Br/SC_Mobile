import { FontAwesome6 } from '@expo/vector-icons'
import { View, Text, Pressable, StyleSheet } from 'react-native'
import OpenMapButon from './openMapButon'
import { Geometry, InterestPoint, SecurityMeasure } from '../types';
import { getCenterCoordinates } from '../utils';
import { colors, shadows, borderRadius, spacing } from '../theme';

interface MarkerGeometryDetailsProps {
  handlePrevious: () => void;
  handleNext: () => void;
  selectedMode: "markers" | "geometries";
  selectedPoint: Omit<InterestPoint, "images"> | SecurityMeasure | null;
  selectedGeometry: Geometry | null;
  handleDeletePoint: (id: string) => void;
}

export default function MarkerGeometryDetails({handlePrevious, handleNext, selectedMode, selectedPoint, selectedGeometry, handleDeletePoint}: MarkerGeometryDetailsProps) {
  const isSecurityMeasure = selectedPoint && (selectedPoint as any).equipment;
  
  return (
    <View style={styles.container}>
      <Pressable
        testID="previous-button"
        style={({ pressed }) => [styles.navButton, pressed && styles.navButtonPressed]}
        onPress={handlePrevious}
      >
        <FontAwesome6 size={20} name="chevron-left" color={colors.textPrimary} />
      </Pressable>
      
      <View style={styles.content}>
        <View style={styles.headerRow}>
            <Text style={[styles.title, selectedMode === "geometries" && styles.textAlign]} numberOfLines={1}>
            {selectedMode === "markers"
              ? selectedPoint?.title ? selectedPoint.title : `Point ${selectedPoint?.order}`
              : selectedGeometry?.comment}
          </Text>
          {selectedMode === "markers" && selectedPoint && !isSecurityMeasure && (
            <Pressable 
              testID="delete-button"
              style={({ pressed }) => [styles.deleteButton, pressed && styles.deleteButtonPressed]}
              onPress={() => handleDeletePoint(selectedPoint?.id || "")}
            >
              <FontAwesome6 size={16} name="trash" color={colors.danger} />
            </Pressable>
          )}
        </View>
        
        {selectedMode === "markers" && selectedPoint && selectedPoint.comment && (
          <Text style={[styles.comment, styles.textAlign]} numberOfLines={2}>{selectedPoint.comment}</Text>
        )}
        
        {selectedMode === "markers" && isSecurityMeasure && (
          <View style={styles.securityInfo}>
            <View style={styles.infoRow}>
              <FontAwesome6 name="toolbox" size={12} color={colors.textSecondary} />
              <Text style={styles.infoText}>
                {(selectedPoint as any)?.equipment.name} • {(selectedPoint as any)?.equipmentCount || 'N/A'}
              </Text>
            </View>
            <View style={styles.dateRow}>
              <View style={styles.dateItem}>
                <View style={[styles.dateBadge, { backgroundColor: colors.primaryLight }]}>
                  <FontAwesome6 name="screwdriver-wrench" size={10} color={colors.primary} />
                </View>
                <Text style={styles.dateLabel}>
                  {(selectedPoint as any)?.installDate 
                    ? new Date((selectedPoint as any)?.installDate).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
                    : 'N/A'}
                </Text>
              </View>
              <View style={styles.dateItem}>
                <View style={[styles.dateBadge, { backgroundColor: colors.dangerLight }]}>
                  <FontAwesome6 name="box-archive" size={10} color={colors.danger} />
                </View>
                <Text style={styles.dateLabel}>
                  {(selectedPoint as any)?.uninstallDate 
                    ? new Date((selectedPoint as any)?.uninstallDate).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
                    : 'N/A'}
                </Text>
              </View>
            </View>
          </View>
        )}
        
        {selectedMode === "markers" && selectedPoint && (
          <View style={styles.navigationContainer}>
            <OpenMapButon 
              lat={'lat' in selectedPoint ? selectedPoint.lat : getCenterCoordinates(selectedPoint).lat}
              lng={'lng' in selectedPoint ? selectedPoint.lng : getCenterCoordinates(selectedPoint).lng}
            />
          </View>
        )}
      </View>
      
      <Pressable
        testID="next-button"
        style={({ pressed }) => [styles.navButton, pressed && styles.navButtonPressed]}
        onPress={handleNext}
      >
        <FontAwesome6 size={20} name="chevron-right" color={colors.textPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    flexDirection: 'row',
    bottom: spacing.xl,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    ...shadows.lg,
  },
  navButton: {
    backgroundColor: colors.background,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonPressed: {
    backgroundColor: colors.border,
  },
  content: {
    flex: 1,
    marginHorizontal: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  textAlign: {
    textAlign: 'center',
  },
  deleteButton: {
    padding: spacing.xs,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.dangerLight,
    marginLeft: spacing.sm,
  },
  deleteButtonPressed: {
    opacity: 0.7,
  },
  comment: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  securityInfo: {
    marginTop: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  infoText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  dateRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateBadge: {
    width: 20,
    height: 20,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  dateLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  navigationContainer: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
});