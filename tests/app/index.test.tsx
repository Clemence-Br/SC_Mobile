import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { InterestPoint, SecurityMeasure, Geometry } from '../../types';

// Mock expo-router
jest.mock('expo-router', () => ({
  useFocusEffect: (callback: any) => {
    // Use React.useEffect to prevent infinite re-renders
    const React = require('react');
    React.useEffect(() => {
      const cleanup = callback();
      return cleanup;
    }, []);
  },
}));

// Mock expo-location
const mockRequestForegroundPermissionsAsync = jest.fn();
const mockGetCurrentPositionAsync = jest.fn();
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: () => mockRequestForegroundPermissionsAsync(),
  getCurrentPositionAsync: () => mockGetCurrentPositionAsync(),
}));

// Mock expo-asset
jest.mock('expo-asset', () => ({
  useAssets: jest.fn(() => [[{ localUri: 'file:///path/to/map.mbtiles' }]]),
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

// Mock API functions
const mockGetInterestPoints = jest.fn();
const mockGetSecurityMeasures = jest.fn();
const mockGetProjectGeometry = jest.fn();
const mockDeleteInterestPoints = jest.fn();
const mockReOrderMarkersAfterDelete = jest.fn();
const mockGetProject = jest.fn();
jest.mock('../../api', () => ({
  getInterestPoints: () => mockGetInterestPoints(),
  getSecurityMeasures: () => mockGetSecurityMeasures(),
  getProjectGeometry: () => mockGetProjectGeometry(),
  deleteInterestPoints: (...args: any[]) => mockDeleteInterestPoints(...args),
  reOrderMarkersAfterDelete: (...args: any[]) => mockReOrderMarkersAfterDelete(...args),
  getProject: () => mockGetProject(),
}));

// Mock components
jest.mock('../../components/Map', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="map-component" {...props} />;
});

jest.mock('../../components/MarkerGeometryDetails', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="marker-geometry-details" {...props} />;
});

jest.mock('../../components/AddMarker', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="add-marker" {...props} />;
});

// Mock FontAwesome icons
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    FontAwesome: ({ name, ...props }: any) => <View testID={`icon-${name}`} {...props} />,
    FontAwesome6: ({ name, ...props }: any) => <View testID={`icon6-${name}`} {...props} />,
  };
});

// Mock Alert
jest.spyOn(Alert, 'alert');

import InterestsMap from '../../app/(tabs)/(home)/index';

describe('InterestsMap Screen', () => {
  const mockInterestPoints: Omit<InterestPoint, 'images'>[] = [
    {
      id: '1',
      title: 'Point 1',
      lat: 48.5734,
      lng: 7.7521,
      order: 1,
      comment: 'Comment 1',
    },
  ];

  const mockSecurityMeasures: SecurityMeasure[] = [
    {
      id: '2',
      order: 2,
      pos: {x: 48.5735, y: 7.7522},
      title: 'Security Measure',
      comment: 'Security Comment',
      equipment: {
        id: 'eq1',
        name: 'Barrières Vauban',
        isPolyline: false,
        length: null,
        description: 'Description of the equipment',
      },
      equipmentCount: 1,
      installDate: '2024-01-01',
      uninstallDate: '2024-12-31',
      install: true,
      uninstall: false,
    },
  ];

  const mockGeometries: Geometry[] = [
    {
      type: 'polygon',
      comment: 'Test zone',
      data: {
        coordinates: [
          [7.7521, 48.5734],
          [7.7522, 48.5735],
          [7.7523, 48.5736],
          [7.7521, 48.5734],
        ],
        style: { color: '#FF0000', fillColor: '#FFAAAA', fillOpacity: 0.5 },
      },
      isPath: false,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockRequestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    mockGetCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: 48.5734, longitude: 7.7521 },
    });
    mockGetInterestPoints.mockResolvedValue([]);
    mockGetSecurityMeasures.mockResolvedValue([]);
    mockGetProjectGeometry.mockResolvedValue([]);
    mockGetProject.mockResolvedValue(null);
  });

  it('should render without crashing', () => {
    expect(() => render(<InterestsMap />)).not.toThrow();
  });

  it('should return null when assets are not loaded', () => {
    jest.spyOn(require('expo-asset'), 'useAssets').mockReturnValueOnce([null]);
    
    const { UNSAFE_root } = render(<InterestsMap />);
    expect(UNSAFE_root.children.length).toBe(0);
  });

  it('should request location permission on mount', async () => {
    render(<InterestsMap />);

    await waitFor(() => {
      expect(mockRequestForegroundPermissionsAsync).toHaveBeenCalled();
    });
  });

  it('should load interest points on mount', async () => {
    mockGetInterestPoints.mockResolvedValue(mockInterestPoints);

    render(<InterestsMap />);

    await waitFor(() => {
      expect(mockGetInterestPoints).toHaveBeenCalled();
    });
  });

  it('should load security measures on mount', async () => {
    mockGetSecurityMeasures.mockResolvedValue(mockSecurityMeasures);

    render(<InterestsMap />);

    await waitFor(() => {
      expect(mockGetSecurityMeasures).toHaveBeenCalled();
    });
  });

  it('should load geometries on mount', async () => {
    mockGetProjectGeometry.mockResolvedValue(mockGeometries);

    render(<InterestsMap />);

    await waitFor(() => {
      expect(mockGetProjectGeometry).toHaveBeenCalled();
    });
  });

  it('should handle location permission denied', async () => {
    mockRequestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' });

    render(<InterestsMap />);

    await waitFor(() => {
      expect(mockRequestForegroundPermissionsAsync).toHaveBeenCalled();
    });
  });

  it('should get current location after permission granted', async () => {
    mockRequestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    mockGetCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: 48.5734, longitude: 7.7521 },
    });

    render(<InterestsMap />);

    await waitFor(() => {
      expect(mockGetCurrentPositionAsync).toHaveBeenCalled();
    });
  });

  it('should call API functions on mount', async () => {
    render(<InterestsMap />);

    await waitFor(() => {
      expect(mockGetInterestPoints).toHaveBeenCalled();
      expect(mockGetSecurityMeasures).toHaveBeenCalled();
      expect(mockGetProjectGeometry).toHaveBeenCalled();
    });
  });

  it('should render Map component', async () => {
    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByTestId('map-component')).toBeTruthy();
    });
  });

  it('should render project info when project exists', async () => {
    const mockProject = {
      id: 'project-1',
      name: 'Test Project',
      beginsAt: '2024-01-01T00:00:00.000Z',
      endsAt: '2024-12-31T23:59:59.000Z',
    };
    mockGetProject.mockResolvedValue(mockProject);

    const { getByText } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByText('Test Project')).toBeTruthy();
    });
  });

  it('should render trash button when interest points exist', async () => {
    mockGetInterestPoints.mockResolvedValue(mockInterestPoints);

    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByTestId('icon6-trash')).toBeTruthy();
    });
  });

  it('should show delete all alert when trash button is pressed', async () => {
    mockGetInterestPoints.mockResolvedValue(mockInterestPoints);

    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByTestId('icon6-trash')).toBeTruthy();
    });

    const trashButton = getByTestId('icon6-trash').parent?.parent;
    if (trashButton) {
      fireEvent.press(trashButton);
    }

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Supprimer tous vos points',
        expect.any(String),
        expect.any(Array),
        expect.any(Object)
      );
    });
  });

  it('should render marker mode button', async () => {
    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByTestId('icon6-location-dot')).toBeTruthy();
    });
  });

  it('should render geometry mode button', async () => {
    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByTestId('icon6-shapes')).toBeTruthy();
    });
  });

  it('should render add marker button when no security measures exist', async () => {
    mockGetSecurityMeasures.mockResolvedValue([]);

    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByTestId('icon6-plus')).toBeTruthy();
    });
  });

  it('should not render add marker button when security measures exist', async () => {
    mockGetSecurityMeasures.mockResolvedValue(mockSecurityMeasures);

    const { queryByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(queryByTestId('icon6-plus')).toBeNull();
    });
  });

  it('should render MarkerGeometryDetails when point is selected', async () => {
    mockGetInterestPoints.mockResolvedValue(mockInterestPoints);

    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByTestId('marker-geometry-details')).toBeTruthy();
    });
  });

  it('should switch to geometry mode when geometry button is pressed', async () => {
    mockGetProjectGeometry.mockResolvedValue(mockGeometries);

    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByTestId('icon6-shapes')).toBeTruthy();
    });

    const geometryButton = getByTestId('icon6-shapes').parent?.parent;
    if (geometryButton) {
      fireEvent.press(geometryButton);
    }

    await waitFor(() => {
      expect(getByTestId('marker-geometry-details')).toBeTruthy();
    });
  });

  it('should switch to markers mode when marker button is pressed', async () => {
    mockGetInterestPoints.mockResolvedValue(mockInterestPoints);

    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      const markerButton = getByTestId('icon6-location-dot').parent?.parent;
      if (markerButton) {
        fireEvent.press(markerButton);
      }
    });

    await waitFor(() => {
      expect(getByTestId('marker-geometry-details')).toBeTruthy();
    });
  });

  it('should switch to create marker mode when plus button is pressed', async () => {
    mockGetSecurityMeasures.mockResolvedValue([]);
    mockRequestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' });
    mockGetCurrentPositionAsync.mockResolvedValue({
      coords: { latitude: 48.5734, longitude: 7.7521 },
    });

    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      expect(getByTestId('icon6-plus')).toBeTruthy();
    });

    const plusButton = getByTestId('icon6-plus').parent?.parent;
    if (plusButton) {
      fireEvent.press(plusButton);
    }

    await waitFor(() => {
      expect(getByTestId('add-marker')).toBeTruthy();
    });
  });

  it('should select first point when data is loaded', async () => {
    mockGetInterestPoints.mockResolvedValue(mockInterestPoints);

    const { getByTestId } = render(<InterestsMap />);

    await waitFor(() => {
      const markerDetails = getByTestId('marker-geometry-details');
      expect(markerDetails).toBeTruthy();
    });
  });

  it('should select first geometry when geometries are loaded', async () => {
    mockGetProjectGeometry.mockResolvedValue(mockGeometries);
    mockGetInterestPoints.mockResolvedValue([]);

    const { getByTestId, queryByTestId } = render(<InterestsMap />);

    // Switch to geometry mode
    await waitFor(() => {
      expect(getByTestId('icon6-shapes')).toBeTruthy();
    });

    const geometryButton = getByTestId('icon6-shapes').parent?.parent;
    if (geometryButton) {
      fireEvent.press(geometryButton);
    }

    await waitFor(() => {
      expect(getByTestId('marker-geometry-details')).toBeTruthy();
    });
  });
});
