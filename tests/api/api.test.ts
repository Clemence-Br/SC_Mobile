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
  getProject,
  getTeamSchedule,
} from '../../api';
import { InterestPoint, Geometry, SecurityMeasure, Project } from '../../types';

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
          pos: { x: 48.5734, y: 7.7521 },
          equipment: {
            id: 'eq1',
            name: 'Barrières Vauban',
            isPolyline: false,
            length: null,
            description: 'Test equipment',
          },
          equipmentCount: 1,
          title: 'Measure 1',
          comment: 'Comment 1',
          installDate: new Date('2023-01-01').toISOString(),
          uninstallDate: null,
          install: true,
          uninstall: false,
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
          pos: { x: 48.5734, y: 7.7521 },
          equipment: {
            id: 'eq1',
            name: 'Barrières Vauban',
            isPolyline: false,
            length: null,
            description: 'Test equipment',
          },
          equipmentCount: 1,
          title: 'Measure 1',
          comment: '',
          installDate: new Date().toISOString(),
          uninstallDate: null,
          install: true,
          uninstall: false,
        },
        {
          id: '2',
          order: 2,
          pos: { x: 48.5735, y: 7.7522 },
          equipment: {
            id: 'eq2',
            name: 'Barrières Héras',
            isPolyline: false,
            length: null,
            description: 'Test equipment 2',
          },
          equipmentCount: 1,
          title: 'Measure 2',
          comment: '',
          installDate: new Date().toISOString(),
          uninstallDate: null,
          install: true,
          uninstall: false,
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
          pos: { x: 48.5735, y: 7.7522 },
          equipment: {
            id: 'eq1',
            name: 'Barrières Vauban',
            isPolyline: false,
            length: null,
            description: 'Test equipment',
          },
          equipmentCount: 1,
          title: 'Measure 1',
          comment: '',
          installDate: new Date().toISOString(),
          uninstallDate: null,
          install: true,
          uninstall: false,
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

  describe('Project', () => {
    it('should retrieve project from storage', async () => {
      const mockProject: Project = {
        id: 'p1',
        name: 'Project 1',
        beginsAt: '2024-01-01T00:00:00.000Z',
        endsAt: '2024-12-31T23:59:59.000Z'
      };

      await AsyncStorage.setItem('project', JSON.stringify(mockProject));
      const project = await getProject();
      expect(project).toEqual(mockProject);
    });

    it('should return null when no project exists', async () => {
      const project = await getProject();
      expect(project).toBeNull();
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
        name: 'Test Project',
        beginsAt: '2024-01-01T00:00:00.000Z',
        endsAt: '2024-12-31T23:59:59.000Z',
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
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockProjectData,
      });

      const result = await getProjectData('http://localhost:3000', 'project-123');
      expect(result).toBe(true);

      const savedGeometries = await AsyncStorage.getItem('geometries');
      expect(JSON.parse(savedGeometries!)).toEqual(mockProjectData.geometries);
      
      const savedProject = await AsyncStorage.getItem('project');
      expect(JSON.parse(savedProject!)).toEqual({
        id: mockProjectData.id,
        name: mockProjectData.name,
        beginsAt: mockProjectData.beginsAt,
        endsAt: mockProjectData.endsAt
      });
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

  describe('Team Schedule', () => {
    it('should get team schedule successfully', async () => {
      const mockTeamData = {
        project: {
          id: 'project-123',
          name: 'Test Project',
          beginsAt: '2024-01-01T00:00:00.000Z',
          endsAt: '2024-12-31T23:59:59.000Z',
        },
        measures: [
          {
            id: 'm1',
            title: 'Measure 1',
            pos: { x: 48.5734, y: 7.7521 },
            comment: 'Test measure',
            equipment: {
              id: 'eq1',
              name: 'Barrières Vauban',
              isPolyline: false,
              length: null,
              description: 'Test equipment',
            },
            installDate: '2024-01-01T00:00:00.000Z',
            uninstallDate: null,
            equipmentCount: 1,
            install: true,
            uninstall: false,
          },
        ],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockTeamData,
      });

      const result = await getTeamSchedule('http://localhost:3000', 'team-123');
      expect(result).toBe(true);

      const savedMeasures = await AsyncStorage.getItem('securityMeasures');
      expect(savedMeasures).not.toBeNull();
      const parsedMeasures = JSON.parse(savedMeasures!);
      expect(parsedMeasures).toHaveLength(1);
      expect(parsedMeasures[0].order).toBe(1);

      const savedProject = await AsyncStorage.getItem('project');
      expect(JSON.parse(savedProject!)).toEqual({
        id: mockTeamData.project.id,
        name: mockTeamData.project.name,
        beginsAt: mockTeamData.project.beginsAt,
        endsAt: mockTeamData.project.endsAt,
      });
    });

    it('should handle failed team schedule fetch', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      });

      const result = await getTeamSchedule('http://localhost:3000', 'team-123');
      expect(result).toBe(false);
    });

    it('should handle network error on team schedule fetch', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await getTeamSchedule('http://localhost:3000', 'team-123');
      expect(result).toBe(true); // Function returns true on error (as per implementation)
    });

    it('should handle team schedule with polyline positions', async () => {
      const mockTeamData = {
        project: {
          id: 'project-456',
          name: 'Test Project 2',
          beginsAt: '2024-02-01T00:00:00.000Z',
          endsAt: '2024-11-30T23:59:59.000Z',
        },
        measures: [
          {
            id: 'm2',
            title: 'Polyline Measure',
            pos: [
              { x: 48.5734, y: 7.7521 },
              { x: 48.5735, y: 7.7522 },
            ],
            comment: 'Test polyline measure',
            equipment: {
              id: 'eq2',
              name: 'Barrières Héras',
              isPolyline: true,
              length: 100,
              description: 'Test equipment',
            },
            installDate: '2024-02-01T00:00:00.000Z',
            uninstallDate: '2024-02-15T00:00:00.000Z',
            equipmentCount: 5,
            install: true,
            uninstall: true,
          },
        ],
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockTeamData,
      });

      const result = await getTeamSchedule('http://localhost:3000', 'team-456');
      expect(result).toBe(true);

      const savedMeasures = await AsyncStorage.getItem('securityMeasures');
      const parsedMeasures = JSON.parse(savedMeasures!);
      expect(parsedMeasures[0].pos).toEqual([
        { x: 7.7521, y: 48.5734 },
        { x: 7.7522, y: 48.5735 },
      ]);
    });
  });

  describe('testImportList edge cases', () => {
    it('should return null when response is not ok', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        text: async () => 'error',
      });

      const result = await testImportList(['192.168.1.1'], 3000);
      expect(result).toBeNull();
    });

    it('should return null when response text is incorrect', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        text: async () => 'wrong_response',
      });

      const result = await testImportList(['192.168.1.1'], 3000);
      expect(result).toBeNull();
    });

    it('should handle empty IP list', async () => {
      const result = await testImportList([], 3000);
      expect(result).toBeNull();
    });
  });

  describe('sendInterestPoints edge cases', () => {
    it('should return false when response is not ok', async () => {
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
        ok: false,
      });

      const result = await sendInterestPoints('http://localhost:3000', 'project-123', mockPoints);
      expect(result).toBe(false);
    });
  });

  describe('reOrderMarkersAfterDelete edge cases', () => {
    it('should do nothing when deletedOrder is undefined and interest points exist', async () => {
      const mockPoints: InterestPoint[] = [
        { id: '1', order: 1, lat: 48.5734, lng: 7.7521, title: 'Point 1', comment: '', images: [] },
        { id: '2', order: 2, lat: 48.5735, lng: 7.7522, title: 'Point 2', comment: '', images: [] },
      ];

      await setInterestPoints(mockPoints);
      await reOrderMarkersAfterDelete(undefined);

      const points = await getInterestPoints();
      expect(points).toHaveLength(2);
      expect(points![0].order).toBe(1);
      expect(points![1].order).toBe(2);
    });

    it('should not modify points with order less than deletedOrder', async () => {
      const mockPoints: InterestPoint[] = [
        { id: '1', order: 1, lat: 48.5734, lng: 7.7521, title: 'Point 1', comment: '', images: [] },
        { id: '2', order: 2, lat: 48.5735, lng: 7.7522, title: 'Point 2', comment: '', images: [] },
        { id: '3', order: 4, lat: 48.5736, lng: 7.7523, title: 'Point 3', comment: '', images: [] },
      ];

      const mockMeasures: SecurityMeasure[] = [
        {
          id: 'm1',
          order: 3,
          pos: { x: 48.5735, y: 7.7522 },
          equipment: {
            id: 'eq1',
            name: 'Barrières Vauban',
            isPolyline: false,
            length: null,
            description: 'Test equipment',
          },
          equipmentCount: 1,
          title: 'Measure 1',
          comment: '',
          installDate: new Date().toISOString(),
          uninstallDate: null,
          install: true,
          uninstall: false,
        },
        {
          id: 'm2',
          order: 5,
          pos: { x: 48.5736, y: 7.7523 },
          equipment: {
            id: 'eq2',
            name: 'Barrières Héras',
            isPolyline: false,
            length: null,
            description: 'Test equipment 2',
          },
          equipmentCount: 2,
          title: 'Measure 2',
          comment: '',
          installDate: new Date().toISOString(),
          uninstallDate: null,
          install: true,
          uninstall: false,
        },
      ];

      await setInterestPoints(mockPoints);
      await setSecurityMeasures(mockMeasures);
      await reOrderMarkersAfterDelete(3);

      const reorderedPoints = await getInterestPoints();
      const reorderedMeasures = await getSecurityMeasures();

      // Points with order <= 3 should remain unchanged
      expect(reorderedPoints?.find(p => p.id === '1')?.order).toBe(1);
      expect(reorderedPoints?.find(p => p.id === '2')?.order).toBe(2);
      // Point with order > 3 should be decremented
      expect(reorderedPoints?.find(p => p.id === '3')?.order).toBe(3);

      // Measure with order <= 3 should remain unchanged (actually order 3 stays because it's not > 3)
      expect(reorderedMeasures?.find(m => m.id === 'm1')?.order).toBe(3);
      // Measure with order > 3 should be decremented
      expect(reorderedMeasures?.find(m => m.id === 'm2')?.order).toBe(4);
    });
  });
});