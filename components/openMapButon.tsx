import { FontAwesome6 } from '@expo/vector-icons';
import { Platform, Linking, Pressable, StyleSheet } from 'react-native';
import { colors, shadows, borderRadius, spacing } from '../theme';

const startNavigation = (lat: number, lng: number) => {
  const latLng = `${lat},${lng}`;

  const url = Platform.select({
    ios: `maps:?daddr=${latLng}&dirflg=d&t=m`,
    // daddr = Destination Address
    // dirflg=d = Driving (voiture)
    // t=m = Map view (standard)
    
    android: `google.navigation:q=${latLng}&mode=d`,
    // google.navigation: force le mode navigation
    // mode=d = Driving
  });

  if(!url) return;

  Linking.openURL(url).catch(err => console.error('Impossible de lancer la navigation', err));
};

export default function OpenMapButon({lat, lng}: {lat: number, lng: number}) {
  return (
    <Pressable 
      testID="open-map-button"
      style={({ pressed }) => [
        styles.button,
        pressed && styles.buttonPressed
      ]}
      onPress={() => startNavigation(lat, lng)}
    >
      <FontAwesome6 size={18} name="diamond-turn-right" color={colors.secondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: spacing.sm,
    backgroundColor: colors.secondaryLight,
    borderRadius: borderRadius.md,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
});