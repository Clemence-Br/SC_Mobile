import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Text, View, StyleSheet, Button } from "react-native";
import { getSecurityMeasures } from "../../../api";
import ScheduleItem, { ScheduleEntry } from "../../../components/ScheduleItem";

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
        <>
          <Text>Pas de planning disponible</Text>
          <Button title="Récupérer le planning d'une équipe" onPress={() => { router.push('/receive_team_schedule')}} />
        </>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item, index) => `${item.measure.id}-${item.type}-${index}`}
          renderItem={({ item }) => <ScheduleItem entry={item} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: 10,
  },
});
