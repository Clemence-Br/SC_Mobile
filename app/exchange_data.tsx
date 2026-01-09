import { useRouter } from 'expo-router';
import { View, Button } from 'react-native';

export default function ExchangeData() {
  const router = useRouter();

  return (
    <View style={{ display: 'flex', gap: 20, padding: 20 }}>
      <Button title="Envoyer les données" onPress={() => { router.push('/send_data')}} />
      <Button title="Récupérer les données" onPress={() => { router.push('/receive_data')}} />
      <Button title="Récupérer le planning d'une équipe" onPress={() => { router.push('/receive_team_schedule')}} />
    </View>
  )
}