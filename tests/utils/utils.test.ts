import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  verifieQRCodeData,
  rightProject,
  formatProjectGeometryToGeoJSON,
  formatSecurityMeasures,
} from '../../utils';
import { Geometry } from '../../types';

describe('Utils Functions', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  afterEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllTimers();
  });

  describe('verifieQRCodeData', () => {
    it('should return true for valid QR code data', () => {
      const validData = JSON.stringify({
        ipAddresses: ['192.168.1.1', '192.168.1.2'],
        port: 3000,
        projectId: '123e4567-e89b-12d3-a456-426614174000',
      });

      expect(verifieQRCodeData(validData)).toBe(true);
    });

    it('should return false for invalid JSON', () => {
      const invalidData = 'not a json string';
      expect(verifieQRCodeData(invalidData)).toBe(false);
    });

    it('should return false when ipAddresses is missing', () => {
      const invalidData = JSON.stringify({
        port: 3000,
        projectId: '123e4567-e89b-12d3-a456-426614174000',
      });

      expect(verifieQRCodeData(invalidData)).toBe(false);
    });

    it('should return false when ipAddresses is not an array', () => {
      const invalidData = JSON.stringify({
        ipAddresses: '192.168.1.1',
        port: 3000,
        projectId: '123e4567-e89b-12d3-a456-426614174000',
      });

      expect(verifieQRCodeData(invalidData)).toBe(false);
    });

    it('should return false when ipAddresses contains non-string values', () => {
      const invalidData = JSON.stringify({
        ipAddresses: ['192.168.1.1', 123],
        port: 3000,
        projectId: '123e4567-e89b-12d3-a456-426614174000',
      });

      expect(verifieQRCodeData(invalidData)).toBe(false);
    });

    it('should return false when port is missing', () => {
      const invalidData = JSON.stringify({
        ipAddresses: ['192.168.1.1'],
        projectId: '123e4567-e89b-12d3-a456-426614174000',
      });

      expect(verifieQRCodeData(invalidData)).toBe(false);
    });

    it('should return false when port is not a number', () => {
      const invalidData = JSON.stringify({
        ipAddresses: ['192.168.1.1'],
        port: '3000',
        projectId: '123e4567-e89b-12d3-a456-426614174000',
      });

      expect(verifieQRCodeData(invalidData)).toBe(false);
    });

    it('should return false when projectId is missing', () => {
      const invalidData = JSON.stringify({
        ipAddresses: ['192.168.1.1'],
        port: 3000,
      });

      expect(verifieQRCodeData(invalidData)).toBe(false);
    });

    it('should return false when projectId is not a string', () => {
      const invalidData = JSON.stringify({
        ipAddresses: ['192.168.1.1'],
        port: 3000,
        projectId: 123456,
      });

      expect(verifieQRCodeData(invalidData)).toBe(false);
    });

    it('should accept any string as projectId', () => {
      const validData = JSON.stringify({
        ipAddresses: ['192.168.1.1'],
        port: 3000,
        projectId: 'simple-project-id',
      });

      expect(verifieQRCodeData(validData)).toBe(true);
    });

    it('should return false for empty ipAddresses array', () => {
      const invalidData = JSON.stringify({
        ipAddresses: [],
        port: 3000,
        projectId: 'project-123',
      });

      expect(verifieQRCodeData(invalidData)).toBe(false);
    });
  });

  describe('rightProject', () => {
    it('should return true when project IDs match', async () => {
      const projectId = 'test-project-123';
      await AsyncStorage.setItem('project', JSON.stringify({ id: projectId, name: 'Test Project' }));

      const result = await rightProject(projectId);
      expect(result).toBe(true);
    });

    it('should return false when project IDs do not match', async () => {
      const storedId = 'project-1';
      const checkId = 'project-2';
      await AsyncStorage.setItem('project', JSON.stringify({ id: storedId, name: 'Test Project' }));

      const result = await rightProject(checkId);
      expect(result).toBe(false);
    });

    it('should return false when no project ID is stored', async () => {
      const result = await rightProject('test-project');
      expect(result).toBe(false);
    });

    it('should handle storage errors gracefully', async () => {
      jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('Storage error'));

      const result = await rightProject('test-project');
      expect(result).toBe(false);
    });
  });

  describe('formatProjectGeometryToGeoJSON', () => {
    it('should convert polygon geometry to GeoJSON with closed coordinates', () => {
      const geometry: Geometry[] = [
        {
          type: 'polygon',
          data: {
            coordinates: [
              [48.5734, 7.7521],
              [48.5735, 7.7522],
              [48.5736, 7.7523],
            ],
            style: {
              fillColor: '#ff0000',
              color: '#000000',
              weight: 2,
              opacity: 0.8,
              fillOpacity: 0.4,
            },
          },
          comment: 'Test Polygon',
        },
      ];

      const result = formatProjectGeometryToGeoJSON(geometry);

      expect(result.type).toBe('FeatureCollection');
      expect(result.features).toHaveLength(1);
      expect(result.features[0].geometry.type).toBe('Polygon');
      expect(result.features[0].properties!.comment).toBe('Test Polygon');
      expect(result.features[0].properties!.fillColor).toBe('#ff0000');

      // Verify coordinates are swapped [lat, lng] -> [lng, lat]
      const coords = (result.features[0].geometry as any).coordinates[0];
      expect(coords[0]).toEqual([7.7521, 48.5734]); // [lng, lat]

      // Verify polygon is closed (first point equals last point)
      expect(coords[0]).toEqual(coords[coords.length - 1]);
    });

    it('should convert line geometry to GeoJSON', () => {
      const geometry: Geometry[] = [
        {
          type: 'line',
          data: {
            coordinates: [
              [48.5734, 7.7521],
              [48.5735, 7.7522],
            ],
            style: {
              color: '#0000ff',
              weight: 3,
              opacity: 1.0,
            },
          },
          comment: 'Test Line',
        },
      ];

      const result = formatProjectGeometryToGeoJSON(geometry);

      expect(result.features[0].geometry.type).toBe('LineString');
      expect(result.features[0].properties!.comment).toBe('Test Line');
      expect(result.features[0].properties!.color).toBe('#0000ff');
      expect(result.features[0].properties!.weight).toBe(3);

      // Verify coordinates are swapped
      const coords = (result.features[0].geometry as any).coordinates;
      expect(coords[0]).toEqual([7.7521, 48.5734]); // [lng, lat]
    });

    it('should handle empty geometry array', () => {
      const result = formatProjectGeometryToGeoJSON([]);

      expect(result.type).toBe('FeatureCollection');
      expect(result.features).toHaveLength(0);
    });

    it('should use default style values when style properties are missing', () => {
      const geometry: Geometry[] = [
        {
          type: 'polygon',
          data: {
            coordinates: [
              [48.5734, 7.7521],
              [48.5735, 7.7522],
              [48.5736, 7.7523],
              [48.5734, 7.7521],
            ],
            style: {},
          },
          comment: 'Polygon with defaults',
        },
      ];

      const result = formatProjectGeometryToGeoJSON(geometry);

      expect(result.features[0].properties!.fillColor).toBe('#000000');
      expect(result.features[0].properties!.color).toBe('#000000');
      expect(result.features[0].properties!.weight).toBe(1);
      expect(result.features[0].properties!.opacity).toBe(0.5);
      expect(result.features[0].properties!.fillOpacity).toBe(0.2);
    });

    it('should not close polygon if already closed', () => {
      const geometry: Geometry[] = [
        {
          type: 'polygon',
          data: {
            coordinates: [
              [48.5734, 7.7521],
              [48.5735, 7.7522],
              [48.5736, 7.7523],
              [48.5734, 7.7521], // Already closed
            ],
            style: {},
          },
          comment: 'Already closed polygon',
        },
      ];

      const result = formatProjectGeometryToGeoJSON(geometry);
      const coords = (result.features[0].geometry as any).coordinates[0];

      // Should have 4 points (not 5)
      expect(coords).toHaveLength(4);
      expect(coords[0]).toEqual(coords[coords.length - 1]);
    });

    it('should handle multiple geometries', () => {
      const geometry: Geometry[] = [
        {
          type: 'polygon',
          data: {
            coordinates: [
              [48.5734, 7.7521],
              [48.5735, 7.7522],
              [48.5736, 7.7523],
            ],
            style: {},
          },
          comment: 'Polygon 1',
        },
        {
          type: 'line',
          data: {
            coordinates: [
              [48.5737, 7.7524],
              [48.5738, 7.7525],
            ],
            style: {},
          },
          comment: 'Line 1',
        },
      ];

      const result = formatProjectGeometryToGeoJSON(geometry);

      expect(result.features).toHaveLength(2);
      expect(result.features[0].geometry.type).toBe('Polygon');
      expect(result.features[1].geometry.type).toBe('LineString');
    });
  });

  describe('formatSecurityMeasures', () => {
    it('should format security measures correctly', () => {
      const unformattedMeasures: any[] = [
        {
          id: 'm1',
          title: 'Measure 1',
          pos: { x: 48.5734, y: 7.7521 },
          equipment: {
            id: 'eq1',
            name: 'Barrières Vauban',
            isPolyline: false,
            length: null,
            description: 'Test equipment',
          },
          comment: 'Test measure 1',
          installDate: '2023-01-01',
          uninstallDate: null,
          equipmentCount: 1,
          install: true,
          uninstall: false,
        },
        {
          id: 'm2',
          title: 'Measure 2',
          pos: { x: 48.5735, y: 7.7522 },
          equipment: {
            id: 'eq2',
            name: 'Barrières Héras',
            isPolyline: false,
            length: null,
            description: 'Test equipment 2',
          },
          comment: 'Test measure 2',
          installDate: '2023-01-02',
          uninstallDate: null,
          equipmentCount: 2,
          install: true,
          uninstall: false,
        },
      ];

      const result = formatSecurityMeasures(unformattedMeasures);

      expect(result).toHaveLength(2);
      // pos coordinates are swapped (x becomes y, y becomes x)
      expect(result[0].pos).toEqual({ x: 7.7521, y: 48.5734 });
      expect(result[0].order).toBe(1);
      expect(result[0].comment).toBe('Test measure 1');

      expect(result[1].pos).toEqual({ x: 7.7522, y: 48.5735 });
      expect(result[1].order).toBe(2);
    });

    it('should handle empty array', () => {
      const result = formatSecurityMeasures([]);
      expect(result).toHaveLength(0);
    });

    it('should preserve all properties and add order', () => {
      const unformattedMeasures: any[] = [
        {
          id: 'measure-1',
          title: 'Test Title',
          pos: { x: 48.5734, y: 7.7521 },
          equipment: {
            id: 'eq1',
            name: 'Barrières Vauban',
            isPolyline: false,
            length: null,
            description: 'Test',
          },
          comment: 'Test',
          installDate: '2023-01-01',
          uninstallDate: null,
          equipmentCount: 1,
          install: true,
          uninstall: false,
        },
      ];

      const result = formatSecurityMeasures(unformattedMeasures);

      expect(result[0].id).toBe('measure-1');
      expect(result[0].title).toBe('Test Title');
      expect(result[0].installDate).toBe('2023-01-01');
      expect(result[0].uninstallDate).toBeNull();
      expect(result[0].equipment.name).toBe('Barrières Vauban');
      expect(result[0].order).toBe(1);
    });

    it('should assign sequential order numbers starting from 1', () => {
      const unformattedMeasures: any[] = [
        {
          id: 'm1',
          title: 'M1',
          pos: { x: 48.5734, y: 7.7521 },
          equipment: { id: 'eq1', name: 'Type 1', isPolyline: false, length: null, description: '' },
          comment: '',
          installDate: null,
          uninstallDate: null,
          equipmentCount: 1,
          install: true,
          uninstall: false,
        },
        {
          id: 'm2',
          title: 'M2',
          pos: { x: 48.5735, y: 7.7522 },
          equipment: { id: 'eq2', name: 'Type 2', isPolyline: false, length: null, description: '' },
          comment: '',
          installDate: null,
          uninstallDate: null,
          equipmentCount: 1,
          install: true,
          uninstall: false,
        },
        {
          id: 'm3',
          title: 'M3',
          pos: { x: 48.5736, y: 7.7523 },
          equipment: { id: 'eq3', name: 'Type 3', isPolyline: false, length: null, description: '' },
          comment: '',
          installDate: null,
          uninstallDate: null,
          equipmentCount: 1,
          install: true,
          uninstall: false,
        },
      ];

      const result = formatSecurityMeasures(unformattedMeasures);

      expect(result[0].order).toBe(1);
      expect(result[1].order).toBe(2);
      expect(result[2].order).toBe(3);
    });

    it('should handle array of positions', () => {
      const unformattedMeasures: any[] = [
        {
          id: 'm1',
          title: 'M1',
          pos: [{ x: 48.5734, y: 7.7521 }, { x: 48.5735, y: 7.7522 }],
          equipment: { id: 'eq1', name: 'Type 1', isPolyline: true, length: 100, description: '' },
          comment: '',
          installDate: null,
          uninstallDate: null,
          equipmentCount: 1,
          install: true,
          uninstall: false,
        },
      ];

      const result = formatSecurityMeasures(unformattedMeasures);

      expect(result[0].pos).toEqual([
        { x: 7.7521, y: 48.5734 },
        { x: 7.7522, y: 48.5735 }
      ]);
      expect(result[0].order).toBe(1);
    });
  });
});
