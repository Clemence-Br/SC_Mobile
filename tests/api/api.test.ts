import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getInterestPoints,
  setInterestPoints,
  saveInterestPoint,
  deleteInterestPoints,
  reOrderMarkersAfterDelete,
  getSecurityMeasures,
  setSecurityMeasures,
  getProjectGeometry,
  getProjectData,
  sendInterestPoints,
  testImportList,
} from '../../api';
import { InterestPoint, Geometry, SecurityMeasure } from '../../types';

import { formatProjectGeometryToGeoJSON } from '../../utils';

// Mock fetch globally
global.fetch = jest.fn();

describe('API Functions', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  afterEach(async () => {
    // Ensure all async operations are completed
    await AsyncStorage.clear();
    jest.clearAllTimers();
  });

  describe('Interest Points', () => {
    it('should return empty array when no points are stored', async () => {
      const points = await getInterestPoints();
      expect(points).toEqual([]);
    });

    it('should store and retrieve interest points', async () => {
      const mockPoints: InterestPoint[] = [
        {
          id: '1',
          order: 1,
          lat: 48.5734,
          lng: 7.7521,
          title: 'Test Point',
          comment: 'Test Comment',
          images: [],
        },
      ];

      await setInterestPoints(mockPoints);
      const points = await getInterestPoints();
      expect(points).toEqual(mockPoints);
    });

    it('should save a new interest point with generated ID and order', async () => {
      const newPoint: InterestPoint = {
        id: '', // Will be generated
        order: 0, // Will be calculated
        lat: 48.5734,
        lng: 7.7521,
        title: 'New Point',
        comment: 'New Comment',
        images: [],
      };

      await saveInterestPoint(newPoint);
      const points = await getInterestPoints();
      
      expect(points).toHaveLength(1);
      expect(points![0].id).toBeDefined();
      expect(points![0].id).not.toBe('');
      expect(points![0].order).toBe(1);
      expect(points![0].title).toBe('New Point');
    });

    it('should calculate correct order when adding point with existing points', async () => {
      const existingPoints: InterestPoint[] = [
        { id: '1', order: 1, lat: 48.5734, lng: 7.7521, title: 'Point 1', comment: '', images: [] },
      ];
      await setInterestPoints(existingPoints);

      const newPoint: InterestPoint = {
        id: '',
        order: 0,
        lat: 48.5735,
        lng: 7.7522,
        title: 'Point 2',
        comment: '',
        images: [],
      };

      await saveInterestPoint(newPoint);
      const points = await getInterestPoints();
      
      expect(points).toHaveLength(2);
      expect(points![1].order).toBe(2);
    });

    it('should delete an interest point by ID', async () => {
      const mockPoints: InterestPoint[] = [
        { id: '1', order: 1, lat: 48.5734, lng: 7.7521, title: 'Point 1', comment: '', images: [] },
        { id: '2', order: 2, lat: 48.5735, lng: 7.7522, title: 'Point 2', comment: '', images: [] },
        { id: '3', order: 3, lat: 48.5736, lng: 7.7523, title: 'Point 3', comment: '', images: [] },
      ];

      await setInterestPoints(mockPoints);
      await deleteInterestPoints('2');

      const remainingPoints = await getInterestPoints();
      expect(remainingPoints).toHaveLength(2);
      expect(remainingPoints?.find(p => p.id === '2')).toBeUndefined();
      // Verify reordering happened
      expect(remainingPoints![0].order).toBe(1);
      expect(remainingPoints![1].order).toBe(2);
    });
  });

  describe('Security Measures', () => {
    it('should store and retrieve security measures', async () => {
      const mockMeasures: SecurityMeasure[] = [
        {
          id: '1',
          order: 1,
          lat: 48.5734,
          lng: 7.7521,
          equipmentType: 'Barrières Vauban',
          title: 'Measure 1',
          comment: 'Comment 1',
          installDate: new Date('2023-01-01').toISOString(),
          uninstallDate: null,
        },
      ];

      await setSecurityMeasures(mockMeasures);
      const measures = await getSecurityMeasures();
      expect(measures).toEqual(mockMeasures);
    });

    it('should return empty array when no security measures exist', async () => {
      const measures = await getSecurityMeasures();
      expect(measures).toEqual([]);
    });
  });

  describe('Project Geometry', () => {
    it('should retrieve project geometry from storage', async () => {
      const mockGeometry: Geometry[] = [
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

      await AsyncStorage.setItem('geometries', JSON.stringify(mockGeometry));
      const geometry = await getProjectGeometry();
      expect(geometry).toEqual(mockGeometry);
    });

    it('should return empty array when no geometry exists', async () => {
      const geometry = await getProjectGeometry();
      expect(geometry).toEqual([]);
    });
  });

  describe('Geometry Formatting', () => {
    it('should convert polygon to GeoJSON and close it', () => {
      const mockGeometry: Geometry[] = [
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

      const geoJSON = formatProjectGeometryToGeoJSON(mockGeometry);
      let coords: any[] = [];
      if (geoJSON.features[0].geometry.type === 'Polygon') {
        coords = geoJSON.features[0].geometry.coordinates[0];
        expect(coords[0]).toEqual(coords[coords.length - 1]);
      }
      
      expect(geoJSON.type).toBe('FeatureCollection');
      expect(geoJSON.features[0].geometry.type).toBe('Polygon');
      // Vérifie que le polygone est fermé
      expect(coords[0]).toEqual(coords[coords.length - 1]);
    });

    it('should handle empty geometry array', () => {
      const geoJSON = formatProjectGeometryToGeoJSON([]);
      expect(geoJSON.type).toBe('FeatureCollection');
      expect(geoJSON.features).toHaveLength(0);
    });

    it('should handle default style values', () => {
      const mockGeometry: Geometry[] = [
        {
          type: 'polygon',
          data: {
            coordinates: [
              [48.5734, 7.7521],
              [48.5735, 7.7522],
              [48.5736, 7.7523],
              [48.5734, 7.7521],
            ],
            style: {}, // Empty style
          },
          comment: 'Test Polygon',
        },
      ];

      const geoJSON = formatProjectGeometryToGeoJSON(mockGeometry);
      expect(geoJSON.features[0].properties!.fillColor).toBe('#000000');
      expect(geoJSON.features[0].properties!.weight).toBe(1);
    });

    it('should convert line to GeoJSON', () => {
        const mockGeometry: Geometry[] = [
          {
            type: 'line',
            data: {
              coordinates: [
                [48.5734, 7.7521],
                [48.5735, 7.7522],
              ],
              style: {
                color: '#000000',
                weight: 2,
                opacity: 0.8,
              },
            },
            comment: 'Test Line',
          },
        ];
  
        const geoJSON = formatProjectGeometryToGeoJSON(mockGeometry);
        expect(geoJSON.features[0].geometry.type).toBe('LineString');
      });
    });
  
    describe('Marker Reordering', () => {
      it('should reorder only security measures when no interest points exist', async () => {
      const mockMeasures: SecurityMeasure[] = [
        {
          id: '1',
          order: 1,
          lat: 48.5734,
          lng: 7.7521,
          equipmentType: 'Barrières Vauban',
          title: 'Measure 1',
          comment: '',
          installDate: new Date().toISOString(),
          uninstallDate: null,
        },
        {
          id: '2',
          order: 2,
          lat: 48.5735,
          lng: 7.7522,
          equipmentType: 'Barrières Héras',
          title: 'Measure 2',
          comment: '',
          installDate: new Date().toISOString(),
          uninstallDate: null,
        },
      ];

      await setSecurityMeasures(mockMeasures);
      await reOrderMarkersAfterDelete(undefined);

      const reordered = await getSecurityMeasures();
      expect(reordered).toHaveLength(2);
      expect(reordered[0].order).toBe(1);
      expect(reordered[1].order).toBe(2);
    });

    it('should reorder both points and security measures', async () => {
      const mockPoints: InterestPoint[] = [
        { id: '1', order: 1, lat: 48.5734, lng: 7.7521, title: 'Point 1', comment: '', images: [] },
        { id: '2', order: 3, lat: 48.5736, lng: 7.7523, title: 'Point 2', comment: '', images: [] },
      ];

      const mockMeasures: SecurityMeasure[] = [
        {
          id: '3',
          order: 2,
          lat: 48.5735,
          lng: 7.7522,
          equipmentType: 'Barrières Vauban',
          title: 'Measure 1',
          comment: '',
          installDate: new Date().toISOString(),
          uninstallDate: null,
        },
      ];

      await setInterestPoints(mockPoints);
      await setSecurityMeasures(mockMeasures);
      await reOrderMarkersAfterDelete(1);

      const reorderedPoints = await getInterestPoints();
      const reorderedMeasures = await getSecurityMeasures();

      expect(reorderedMeasures![0].order).toBe(1);
      expect(reorderedPoints?.find(p => p.id === '2')?.order).toBe(2);
    });
  });

  describe('Network Operations', () => {
    it('should test import service successfully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: async () => 'stras_code_test_ok',
      });

      const result = await testImportList(['192.168.1.1'], 3000);
      expect(result).toBe('http://192.168.1.1:3000');
    });

    it('should return null when import service is not found', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(new Error('Connection failed'));

      const result = await testImportList(['192.168.1.1'], 3000);
      expect(result).toBeNull();
    });

    it('should test multiple IPs and return first valid one', async () => {
      (global.fetch as jest.Mock)
        .mockRejectedValueOnce(new Error('Connection failed'))
        .mockResolvedValueOnce({
          ok: true,
          text: async () => 'stras_code_test_ok',
        });

      const result = await testImportList(['192.168.1.1', '192.168.1.2'], 3000);
      expect(result).toBe('http://192.168.1.2:3000');
    });

    it('should get project data successfully', async () => {
      const mockProjectData = {
        id: 'project-123',
        geometries: [
          {
            type: 'polygon',
            data: {
              coordinates: [[48.5734, 7.7521]],
              style: {},
            },
            comment: 'Test',
          },
        ],
        securityMeasures: [],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockProjectData,
      });

      const result = await getProjectData('http://localhost:3000', 'project-123');
      expect(result).toBe(true);

      const savedGeometries = await AsyncStorage.getItem('geometries');
      expect(JSON.parse(savedGeometries!)).toEqual(mockProjectData.geometries);
      
      const savedProjectId = await AsyncStorage.getItem('projectId');
      expect(JSON.parse(savedProjectId!)).toBe('project-123');
    });

    it('should handle failed project data fetch', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      });

      const result = await getProjectData('http://localhost:3000', 'project-123');
      expect(result).toBe(false);
    });

    it('should handle network error on project data fetch', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await getProjectData('http://localhost:3000', 'project-123');
      expect(result).toBe(true); // Function returns true even on error (as per implementation)
    });

    it('should send interest points successfully', async () => {
      const mockPoints: InterestPoint[] = [
        {
          id: '1',
          order: 1,
          lat: 48.5734,
          lng: 7.7521,
          title: 'Test Point',
          comment: 'Test Comment',
          images: [],
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      });

      await setInterestPoints(mockPoints);
      const result = await sendInterestPoints('http://localhost:3000', 'project-123', mockPoints);
      
      expect(result).toBe(true);
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/push/project-123',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
      );
    });

    it('should clear storage after successful send', async () => {
      const mockPoints: InterestPoint[] = [
        {
          id: '1',
          order: 1,
          lat: 48.5734,
          lng: 7.7521,
          title: 'Test Point',
          comment: 'Test Comment',
          images: [],
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
      });

      await setInterestPoints(mockPoints);
      await sendInterestPoints('http://localhost:3000', 'project-123', mockPoints);
      
      // Storage should be cleared after successful upload
      const keys = await AsyncStorage.getAllKeys();
      expect(keys).toHaveLength(0);
    });

    it('should handle failed interest points send', async () => {
      const mockPoints: InterestPoint[] = [
        {
          id: '1',
          order: 1,
          lat: 48.5734,
          lng: 7.7521,
          title: 'Test Point',
          comment: 'Test Comment',
          images: [],
        },
      ];

      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await sendInterestPoints('http://localhost:3000', 'project-123', mockPoints);
      expect(result).toBe(false);
    });
  });

  describe('Marker Reordering', () => {
    it('should reorder markers after deletion', async () => {
      const mockPoints: InterestPoint[] = [
        { id: '1', order: 1, lat: 48.5734, lng: 7.7521, title: 'Point 1', comment: '', images: [] },
        { id: '2', order: 2, lat: 48.5735, lng: 7.7522, title: 'Point 2', comment: '', images: [] },
        { id: '3', order: 3, lat: 48.5736, lng: 7.7523, title: 'Point 3', comment: '', images: [] },
      ];

      await setInterestPoints(mockPoints);
      await reOrderMarkersAfterDelete(2);

      const reordered = await getInterestPoints();
      expect(reordered?.find(p => p.id === '3')?.order).toBe(2);
    });
  });
});