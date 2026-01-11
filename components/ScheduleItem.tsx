import { View, Text, Pressable } from 'react-native';
import React from 'react';
import { SecurityMeasure } from '../types';
import { getCenterCoordinates } from '../utils';
import OpenMapButon from './openMapButon';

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

  const isInstall = type === 'install';
  const actionLabel = isInstall ? 'Installation' : 'Désinstallation';
  const actionColor = isInstall ? '#4CAF50' : '#F44336';

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#ccc' }}>
      <View style={{ flex: 5 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
          <View style={{ backgroundColor: actionColor, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginRight: 8 }}>
            <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>{actionLabel}</Text>
          </View>
          <Text style={{ fontWeight: 'bold', fontSize: 16, flex: 1 }}>{measure.title}</Text>
        </View>
        <Text>{measure.comment}</Text>
        <Text>{measure.equipment.name} | {measure.equipmentCount}</Text>
        <Text style={{ color: '#666', marginTop: 4 }}>
          Date : {formatDate(date)}
        </Text>
      </View>
      <View style={{ flex: 1, alignItems: 'flex-end', paddingBottom: 10}}>
        <OpenMapButon backgroundColor={'#cdcdcd'} lat={getCenterCoordinates(measure).lat} lng={getCenterCoordinates(measure).lng}/>
      </View>
    </View>
  )
}