import { FontAwesome } from '@expo/vector-icons'
import { View, Text, Pressable } from 'react-native'
import OpenMapButon from './openMapButon'
import { Geometry, InterestPoint, SecurityMeasure } from '../types';

interface MarkerGeometryDetailsProps {
  handlePrevious: () => void;
  handleNext: () => void;
  selectedMode: "markers" | "geometries";
  selectedPoint: Omit<InterestPoint, "images"> | SecurityMeasure | null;
  selectedGeometry: Geometry | null;
  handleDeletePoint: (id: string) => void;
}

const getCoordinates = (point: Omit<InterestPoint, "images"> | SecurityMeasure): { lat: number; lng: number } => {
  if ('lat' in point && 'lng' in point) {
    return { lat: point.lat, lng: point.lng };
  } else if ('pos' in point) {
    let pos;
    if(Array.isArray(point.pos)) {
      // Take the center position if multiple positions are provided
      const latSum = point.pos.reduce((sum, p) => sum + p.y, 0);
      const lngSum = point.pos.reduce((sum, p) => sum + p.x, 0);
      pos = { y: latSum / point.pos.length, x: lngSum / point.pos.length };
    } else {
      pos = point.pos;
    }
    return { lat: pos.y, lng: pos.x };
  }
  return { lat: 0, lng: 0 };
};

export default function MarkerGeometryDetails({handlePrevious, handleNext, selectedMode, selectedPoint, selectedGeometry, handleDeletePoint}: MarkerGeometryDetailsProps) {
  return (
    <View
    style={{
      position: 'absolute',
      flexDirection: 'row',
      bottom: 20,
      left: 20,
      right: 20,
      backgroundColor: '#ffffff',
      padding: 15,
      borderRadius: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 6,
      alignItems: 'center',
      justifyContent: 'space-between',
    }}
  >
    <Pressable
      testID="previous-button"
      style={{backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8}}
      onPress={handlePrevious}
    >
      <FontAwesome size={24} name="arrow-left" />
    </Pressable>
    <View style={{ alignItems: 'center', flex: 1, marginHorizontal: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#333' }}>{selectedMode === "markers" 
            ?  selectedPoint?.title ? selectedPoint.title : `Point ${selectedPoint?.order}`
            : selectedGeometry?.comment}
        </Text>
        {selectedMode === "markers" && selectedPoint && !(selectedPoint as any).equipment && <Pressable 
          testID="delete-button"
          style={({ pressed }) => [
          {
            padding: 5,
            borderRadius: 5,
            backgroundColor: pressed ? '#ffe5e5' : '#fff0f0',
          },
        ]} onPress={() => handleDeletePoint(selectedPoint?.id || "")}>
          <FontAwesome size={24} name="trash" color="red" />
        </Pressable>}
      </View>
      <Text style={{ marginTop: 5, fontSize: 14, color: '#555', textAlign: 'center' }}>{selectedMode === "markers" 
          ? selectedPoint?.comment
          : selectedGeometry?.comment}</Text>
      {selectedMode === "markers" && selectedPoint && (selectedPoint as any).equipment &&
        <>
          <Text style={{ marginTop: 5, fontSize: 14, color: '#555', textAlign: 'center' }}>
            {(selectedPoint as any)?.equipment.name} | {(selectedPoint as any)?.equipmentCount ? (selectedPoint as any)?.equipmentCount : 'N/A'}
          </Text>
          <Text style={{ marginTop: 5, fontSize: 14, color: '#555', textAlign: 'center' }}>
            Installation: {(selectedPoint as any)?.installDate ? new Date((selectedPoint as any)?.installDate).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }): 'N/A'}
          </Text>
          <Text style={{ marginTop: 5, fontSize: 14, color: '#555', textAlign: 'center' }}>
            Désinstallation: {(selectedPoint as any)?.uninstallDate ? new Date((selectedPoint as any)?.uninstallDate).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }): 'N/A'}
          </Text>
        </>
      }
      {selectedMode === "markers" && selectedPoint && <OpenMapButon 
        lat={'lat' in selectedPoint ? selectedPoint.lat : getCoordinates(selectedPoint).lat}
        lng={'lng' in selectedPoint ? selectedPoint.lng : getCoordinates(selectedPoint).lng}
      />}
    </View>
    <Pressable
      testID="next-button"
      style={{backgroundColor: '#f0f0f0', padding: 10, borderRadius: 8}}
      onPress={handleNext}
    >
      <FontAwesome size={24} name="arrow-right" />
    </Pressable>
  </View>
  )
}