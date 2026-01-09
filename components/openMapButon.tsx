import { FontAwesome } from '@expo/vector-icons';
import { Platform, Linking, Pressable } from 'react-native';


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

export default function OpenMapButon({lat, lng, backgroundColor}: {lat: number, lng: number, backgroundColor?: string}) {
  return (
    <Pressable 
      testID="open-map-button"
      style={{marginTop: 10, padding: 10, backgroundColor: backgroundColor || '#f0f0f0', borderRadius: 8, width: 45, height: 45, justifyContent: 'center', alignItems: 'center'}} 
      onPress={() => startNavigation(lat, lng)}
    >
      <FontAwesome size={24} name="map-marker" />
    </Pressable>
  );
}