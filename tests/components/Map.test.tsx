import React from 'react';
import { render } from '@testing-library/react-native';
import { InterestPoint, Geometry, SecurityMeasure } from '../../types';

// Mock expo-asset
jest.mock('expo-asset', () => ({
  useAssets: jest.fn(() => [
    [{ localUri: 'file:///path/to/map.mbtiles' }],
  ]),
}));

// Mock .mbtiles file to prevent Jest parse error
jest.mock('../../assets/tiles/map_strasbourg.mbtiles', () => 'mocked-mbtiles-file', { virtual: true });

// Mock MapLibre components - return simple View components
jest.mock('@maplibre/maplibre-react-native', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  
  return {
    MapView: ({ children, ...props }: any) => <View testID="map-view" {...props}>{children}</View>,
    Camera: (props: any) => <View testID="camera" {...props} />,
    UserLocation: () => <View testID="user-location" />,
    ShapeSource: ({ children, ...props }: any) => <View testID="shape-source" {...props}>{children}</View>,
    FillLayer: (props: any) => <View testID="fill-layer" {...props} />,
    LineLayer: (props: any) => <View testID="line-layer" {...props} />,
    CircleLayer: (props: any) => <View testID="circle-layer" {...props} />,
    PointAnnotation: ({ children, ...props }: any) => <View testID={`point-annotation-${props.id}`} {...props}>{children}</View>,
  };
});

// Mock SVG icons - return React components directly
jest.mock('../../assets/measures/blocs.svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="svg-icon-blocs" {...props} />;
});
jest.mock('../../assets/measures/heras_barrier.svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="svg-icon-heras" {...props} />;
});
jest.mock('../../assets/measures/machine.svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="svg-icon-machine" {...props} />;
});
jest.mock('../../assets/measures/obstacles.svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="svg-icon-obstacles" {...props} />;
});
jest.mock('../../assets/measures/plot.svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="svg-icon-plot" {...props} />;
});
jest.mock('../../assets/measures/question.svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="svg-icon-question" {...props} />;
});
jest.mock('../../assets/measures/slide.svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="svg-icon-slide" {...props} />;
});
jest.mock('../../assets/measures/vauban_barrier.svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props: any) => <View testID="svg-icon-vauban" {...props} />;
});

// Mock utils
jest.mock('../../utils', () => ({
  formatProjectGeometryToGeoJSON: jest.fn(() => ({
    type: 'FeatureCollection',
    features: [],
  })),
  getCenterCoordinates: jest.fn((point: any) => {
    if ('lat' in point && 'lng' in point) {
      return { lat: point.lat, lng: point.lng };
    } else if ('pos' in point) {
      if (Array.isArray(point.pos)) {
        const latSum = point.pos.reduce((sum: number, p: any) => sum + p.y, 0);
        const lngSum = point.pos.reduce((sum: number, p: any) => sum + p.x, 0);
        return { lat: latSum / point.pos.length, lng: lngSum / point.pos.length };
      }
      return { lat: point.pos.y, lng: point.pos.x };
    }
    return { lat: 0, lng: 0 };
  }),
}));

import Map from '../../components/Map';

describe('Map Component', () => {
  const mockSetSelectedPoint = jest.fn();
  const mockSetSelectedMode = jest.fn();
  const mockHandleClickedLocation = jest.fn();

  const defaultProps = {
    allMarkers: [] as Omit<InterestPoint, 'images'>[],
    geometries: null,
    selectedMode: 'markers' as const,
    selectedPoint: null,
    selectedGeometry: null,
    setSelectedPoint: mockSetSelectedPoint,
    setSelectedMode: mockSetSelectedMode,
    location: null,
    hasLocationPermission: false,
    clickedLocation: null,
    handleClickedLocation: mockHandleClickedLocation,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      const result = render(<Map {...defaultProps} />);
      expect(result).toBeDefined();
    });

    it('should accept all required props', () => {
      expect(() => render(<Map {...defaultProps} />)).not.toThrow();
    });

    it('should render MapView component', () => {
      const { getByTestId } = render(<Map {...defaultProps} />);
      expect(getByTestId('map-view')).toBeTruthy();
    });

    it('should return null when assets are not loaded', () => {
      const useAssets = require('expo-asset').useAssets;
      useAssets.mockReturnValueOnce([[{ localUri: null }]]);

      const { queryByTestId } = render(<Map {...defaultProps} />);
      expect(queryByTestId('map-view')).toBeNull();
    });
  });

  describe('User Location', () => {
    it('should render UserLocation when permission is granted', () => {
      const { getByTestId } = render(
        <Map {...defaultProps} hasLocationPermission={true} />
      );
      expect(getByTestId('user-location')).toBeTruthy();
    });

    it('should not render UserLocation when permission is not granted', () => {
      const { queryByTestId } = render(
        <Map {...defaultProps} hasLocationPermission={false} />
      );
      expect(queryByTestId('user-location')).toBeNull();
    });
  });

  describe('Markers', () => {
    it('should render markers for interest points', () => {
      const markers: Omit<InterestPoint, 'images'>[] = [
        {
          id: 'marker-1',
          order: 1,
          lat: 48.5734,
          lng: 7.7521,
          title: 'Test Marker',
          comment: 'Test Comment',
        },
        {
          id: 'marker-2',
          order: 2,
          lat: 48.5735,
          lng: 7.7522,
          title: 'Test Marker 2',
          comment: 'Test Comment 2',
        },
      ];

      const { getByTestId } = render(
        <Map {...defaultProps} allMarkers={markers} />
      );

      expect(getByTestId('point-annotation-marker-1')).toBeTruthy();
      expect(getByTestId('point-annotation-marker-2')).toBeTruthy();
    });

    it('should render default marker icon for regular points', () => {
      const markers: Omit<InterestPoint, 'images'>[] = [
        {
          id: 'marker-1',
          order: 1,
          lat: 48.5734,
          lng: 7.7521,
          title: 'Test Marker',
          comment: 'Test Comment',
        },
      ];

      const { getByText } = render(
        <Map {...defaultProps} allMarkers={markers} />
      );

      expect(getByText('📍')).toBeTruthy();
    });

    it('should render security measure with icon', () => {
      const securityMeasure: SecurityMeasure = {
        id: 'measure-1',
        order: 1,
        pos: { x: 7.7521, y: 48.5734 },
        title: 'Security Measure',
        comment: 'Test Comment',
        equipment: {
          id: 'eq1',
          name: 'Barrières Vauban',
          isPolyline: false,
          length: null,
          description: 'Test equipment',
        },
        equipmentCount: 5,
        installDate: '2023-01-01',
        uninstallDate: '2023-12-31',
        install: true,
        uninstall: true,
      };

      const { getByTestId } = render(
        <Map {...defaultProps} allMarkers={[securityMeasure]} />
      );

      expect(getByTestId('point-annotation-measure-1')).toBeTruthy();
      expect(getByTestId('svg-icon-vauban')).toBeTruthy();
    });

    it('should handle empty markers array', () => {
      const { queryByTestId } = render(
        <Map {...defaultProps} allMarkers={[]} />
      );

      expect(queryByTestId('point-annotation-marker-1')).toBeNull();
    });
  });

  describe('Geometries', () => {
    const mockGeometries: Geometry[] = [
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
        comment: 'Test Polygon',
        isPath: false,
      },
    ];

    it('should render ShapeSource when geometries are provided', () => {
      const { getByTestId } = render(
        <Map {...defaultProps} geometries={mockGeometries} />
      );

      expect(getByTestId('shape-source')).toBeTruthy();
    });

    it('should not render ShapeSource when geometries are null', () => {
      const { queryByTestId } = render(
        <Map {...defaultProps} geometries={null} />
      );

      expect(queryByTestId('shape-source')).toBeNull();
    });

    it('should not render ShapeSource when geometries array is empty', () => {
      const { queryByTestId } = render(
        <Map {...defaultProps} geometries={[]} />
      );

      expect(queryByTestId('shape-source')).toBeNull();
    });

    it('should call formatProjectGeometryToGeoJSON with geometries', () => {
      const formatFn = require('../../utils').formatProjectGeometryToGeoJSON;
      
      render(<Map {...defaultProps} geometries={mockGeometries} />);

      expect(formatFn).toHaveBeenCalledWith(mockGeometries);
    });

    it('should render FillLayer and LineLayer', () => {
      const { getByTestId } = render(
        <Map {...defaultProps} geometries={mockGeometries} />
      );

      expect(getByTestId('fill-layer')).toBeTruthy();
      expect(getByTestId('line-layer')).toBeTruthy();
    });
  });

  describe('Create Marker Mode', () => {
    it('should render clicked location marker in create_marker mode', () => {
      const clickedLocation = { lat: 48.5734, lng: 7.7521 };

      const { getByText } = render(
        <Map
          {...defaultProps}
          selectedMode="create_marker"
          clickedLocation={clickedLocation}
        />
      );

      expect(getByText('❌')).toBeTruthy();
    });

    it('should not render clicked location marker when not in create_marker mode', () => {
      const clickedLocation = { lat: 48.5734, lng: 7.7521 };

      const { queryByText } = render(
        <Map
          {...defaultProps}
          selectedMode="markers"
          clickedLocation={clickedLocation}
        />
      );

      expect(queryByText('❌')).toBeNull();
    });

    it('should not render clicked location marker when clickedLocation is null', () => {
      const { queryByText } = render(
        <Map {...defaultProps} selectedMode="create_marker" clickedLocation={null} />
      );

      expect(queryByText('❌')).toBeNull();
    });
  });

  describe('Props handling', () => {
    it('should handle different selectedMode values', () => {
      expect(() => render(<Map {...defaultProps} selectedMode="markers" />)).not.toThrow();
      expect(() => render(<Map {...defaultProps} selectedMode="geometries" />)).not.toThrow();
      expect(() => render(<Map {...defaultProps} selectedMode="create_marker" />)).not.toThrow();
    });

    it('should handle location prop', () => {
      const location = { lat: 48.5734, lng: 7.7521 };
      expect(() => render(<Map {...defaultProps} location={location} />)).not.toThrow();
    });

    it('should handle selectedPoint prop', () => {
      const selectedPoint = {
        id: 'point-1',
        order: 1,
        lat: 48.5734,
        lng: 7.7521,
        title: 'Selected Point',
        comment: 'Test Comment',
      };
      expect(() => render(<Map {...defaultProps} selectedPoint={selectedPoint} />)).not.toThrow();
    });

    it('should handle selectedGeometry prop', () => {
      const selectedGeometry: Geometry = {
        type: 'polygon',
        data: {
          coordinates: [[48.5734, 7.7521], [48.5735, 7.7522]],
          style: {},
        },
        comment: 'Test Geometry',
        isPath: false,
      };
      expect(() => render(<Map {...defaultProps} selectedGeometry={selectedGeometry} />)).not.toThrow();
    });
  });
});

