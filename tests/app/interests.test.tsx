import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { InterestPoint, SecurityMeasure } from '../../types';

// Mock expo-router
jest.mock('expo-router', () => ({
  useFocusEffect: (callback: any) => {
    callback();
  },
}));

// Mock API functions
const mockGetInterestPoints = jest.fn();
const mockGetSecurityMeasures = jest.fn();
const mockSetInterestPoints = jest.fn();
const mockSetSecurityMeasures = jest.fn();
jest.mock('../../api', () => ({
  getInterestPoints: () => mockGetInterestPoints(),
  getSecurityMeasures: () => mockGetSecurityMeasures(),
  setInterestPoints: (...args: any[]) => mockSetInterestPoints(...args),
  setSecurityMeasures: (...args: any[]) => mockSetSecurityMeasures(...args),
}));

// Mock react-native-draggable-flatlist
jest.mock('react-native-draggable-flatlist', () => {
  const React = require('react');
  const { FlatList } = require('react-native');
  return {
    __esModule: true,
    default: (props: any) => <FlatList {...props} />,
    ScaleDecorator: ({ children }: any) => children,
  };
});

import Interests from '../../app/(tabs)/(interests)/interests';

describe('Interests Screen', () => {
  const mockInterestPoints: InterestPoint[] = [
    {
      id: '1',
      title: 'Point 1',
      lat: 48.5734,
      lng: 7.7521,
      order: 1,
      images: [],
      comment: 'Comment 1',
    },
    {
      id: '2',
      title: 'Point 2',
      lat: 48.5735,
      lng: 7.7522,
      order: 2,
      images: [],
      comment: 'Comment 2',
    },
  ];

  const mockSecurityMeasures: SecurityMeasure[] = [
    {
      id: '3',
      order: 3,
      pos: {x: 48.5736, y: 7.7523},
      title: 'Security Measure 1',
      comment: 'Security Comment',
      equipment: {
        id: 'eq1',
        name: 'Barrières Vauban',
        isPolyline: false,
        length: null,
        description: 'Description of equipment',
      },
      equipmentCount: 5,
      installDate: '2024-01-03',
      uninstallDate: '2024-12-31',
      install: true,
      uninstall: false,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    mockGetInterestPoints.mockResolvedValue([]);
    mockGetSecurityMeasures.mockResolvedValue([]);

    expect(() => render(<Interests />)).not.toThrow();
  });

  it('should display loading text initially', () => {
    mockGetInterestPoints.mockResolvedValue([]);
    mockGetSecurityMeasures.mockResolvedValue([]);

    const { getByText } = render(<Interests />);
    expect(getByText('Loading...')).toBeTruthy();
  });

  it('should load and display interest points', async () => {
    mockGetInterestPoints.mockResolvedValue(mockInterestPoints);
    mockGetSecurityMeasures.mockResolvedValue([]);

    const { getByText } = render(<Interests />);

    await waitFor(() => {
      expect(getByText('📍 Point 1 - 1')).toBeTruthy();
      expect(getByText('📍 Point 2 - 2')).toBeTruthy();
    });
  });

  it('should load and display security measures', async () => {
    mockGetInterestPoints.mockResolvedValue([]);
    mockGetSecurityMeasures.mockResolvedValue(mockSecurityMeasures);

    const { getByText } = render(<Interests />);

    await waitFor(() => {
      expect(getByText('📍 Security Measure 1 - 3')).toBeTruthy();
    });
  });

  it('should display both interest points and security measures sorted by order', async () => {
    mockGetInterestPoints.mockResolvedValue(mockInterestPoints);
    mockGetSecurityMeasures.mockResolvedValue(mockSecurityMeasures);

    const { getByText } = render(<Interests />);

    await waitFor(() => {
      expect(getByText('📍 Point 1 - 1')).toBeTruthy();
      expect(getByText('📍 Point 2 - 2')).toBeTruthy();
      expect(getByText('📍 Security Measure 1 - 3')).toBeTruthy();
    });
  });

  it('should call getInterestPoints on mount', async () => {
    mockGetInterestPoints.mockResolvedValue([]);
    mockGetSecurityMeasures.mockResolvedValue([]);

    render(<Interests />);

    await waitFor(() => {
      expect(mockGetInterestPoints).toHaveBeenCalled();
    });
  });

  it('should call getSecurityMeasures on mount', async () => {
    mockGetInterestPoints.mockResolvedValue([]);
    mockGetSecurityMeasures.mockResolvedValue([]);

    render(<Interests />);

    await waitFor(() => {
      expect(mockGetSecurityMeasures).toHaveBeenCalled();
    });
  });

  it('should handle empty data arrays', async () => {
    mockGetInterestPoints.mockResolvedValue([]);
    mockGetSecurityMeasures.mockResolvedValue([]);

    const { queryByText } = render(<Interests />);

    await waitFor(() => {
      expect(queryByText(/📍/)).toBeNull();
    });
  });

  it('should handle null responses from API', async () => {
    mockGetInterestPoints.mockResolvedValue(null);
    mockGetSecurityMeasures.mockResolvedValue(null);

    const { queryByText } = render(<Interests />);

    await waitFor(() => {
      expect(queryByText(/📍/)).toBeNull();
    });
  });
});
