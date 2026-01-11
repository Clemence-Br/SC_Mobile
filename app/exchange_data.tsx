import { useRouter } from 'expo-router';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { colors, shadows, borderRadius, spacing } from '../theme';

export default function ExchangeData() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Synchronisation des données</Text>
      
      <Pressable 
        style={({ pressed }) => [
          styles.card,
          pressed && styles.cardPressed
        ]} 
        onPress={() => router.push('/send_data')}
      >
        <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
          <FontAwesome6 name="arrow-up-from-bracket" size={24} color={colors.primary} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Envoyer les points d'intérêt</Text>
          <Text style={styles.cardDescription}>Transférer vos points d'intérêt vers l'application lourde</Text>
        </View>
      </Pressable>

      <Pressable 
        style={({ pressed }) => [
          styles.card,
          pressed && styles.cardPressed
        ]} 
        onPress={() => router.push('/receive_data')}
      >
        <View style={[styles.iconContainer, { backgroundColor: colors.secondaryLight }]}>
          <FontAwesome6 name="box-archive" size={24} color={colors.secondary} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Récupérer les informations du projet</Text>
          <Text style={styles.cardDescription}>Télécharger les informations du projet depuis l'application lourde</Text>
        </View>
      </Pressable>

      <Pressable 
        style={({ pressed }) => [
          styles.card,
          pressed && styles.cardPressed
        ]} 
        onPress={() => router.push('/receive_team_schedule')}
      >
        <View style={[styles.iconContainer, { backgroundColor: colors.warningLight }]}>
          <FontAwesome6 name="calendar-check" size={24} color={colors.warning} />
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>Récupérer le planning d'équipe</Text>
          <Text style={styles.cardDescription}>Récupérer le planning d'une équipe spécifique</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.md,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  cardDescription: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});