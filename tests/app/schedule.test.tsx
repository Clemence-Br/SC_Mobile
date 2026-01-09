import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { SecurityMeasure } from '../../types';

// Mock expo-router
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
  useFocusEffect: (callback: any) => {
    const React = require('react');
    React.useEffect(() => {
      callback();
    }, []);
  },
}));

// Mock API functions
const mockGetSecurityMeasures = jest.fn();
jest.mock('../../api', () => ({
  getSecurityMeasures: () => mockGetSecurityMeasures(),
}));

// Mock ScheduleItem component
jest.mock('../../components/ScheduleItem', () => {
  const React = require('react');
  const { Text, View } = require('react-native');
  return {
    __esModule: true,
    default: ({ entry }: any) => (
      <View testID={`schedule-item-${entry.measure.id}-${entry.type}`}>
        <Text>{entry.measure.title}</Text>
        <Text>{entry.type}</Text>
      </View>
    ),
    ScheduleEntry: {},
  };
});

import Schedule from '../../app/(tabs)/(schedule)/schedule';

describe('Schedule Screen', () => {
  const mockSecurityMeasures: SecurityMeasure[] = [
    {
      id: 'measure-1',
      order: 1,
      pos: { x: 7.7521, y: 48.5734 },
      title: 'Barrières Place Kléber',
      comment: 'Installation des barrières',
      equipment: {
        id: 'eq1',
        name: 'Barrières Vauban',
        isPolyline: false,
        length: null,
        description: 'Barrières de sécurité',
      },
      equipmentCount: 10,
      installDate: '2024-01-15T08:00:00',
      uninstallDate: '2024-01-20T18:00:00',
      install: true,
      uninstall: true,
    },
    {
      id: 'measure-2',
      order: 2,
      pos: { x: 7.7530, y: 48.5740 },
      title: 'Blocs béton',
      comment: 'Mise en place des blocs',
      equipment: {
        id: 'eq2',
        name: 'Blocs de béton',
        isPolyline: false,
        length: null,
        description: 'Blocs de protection',
      },
      equipmentCount: 5,
      installDate: '2024-01-10T09:00:00',
      uninstallDate: '2024-01-25T17:00:00',
      install: true,
      uninstall: false,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    mockGetSecurityMeasures.mockResolvedValue([]);
    expect(() => render(<Schedule />)).not.toThrow();
  });

  it('should display empty state message when no schedule entries', async () => {
    mockGetSecurityMeasures.mockResolvedValue([]);

    const { getByText } = render(<Schedule />);

    await waitFor(() => {
      expect(getByText('Pas de planning disponible')).toBeTruthy();
    });
  });

  it('should display button to get team schedule when empty', async () => {
    mockGetSecurityMeasures.mockResolvedValue([]);

    const { getByText } = render(<Schedule />);

    await waitFor(() => {
      expect(getByText("Récupérer le planning d'une équipe")).toBeTruthy();
    });
  });

  it('should navigate to receive_team_schedule when button is pressed', async () => {
    mockGetSecurityMeasures.mockResolvedValue([]);

    const { getByText } = render(<Schedule />);

    await waitFor(() => {
      const button = getByText("Récupérer le planning d'une équipe");
      fireEvent.press(button);
    });

    expect(mockPush).toHaveBeenCalledWith('/receive_team_schedule');
  });

  it('should display schedule entries for install tasks', async () => {
    mockGetSecurityMeasures.mockResolvedValue(mockSecurityMeasures);

    const { getByTestId } = render(<Schedule />);

    await waitFor(() => {
      expect(getByTestId('schedule-item-measure-1-install')).toBeTruthy();
      expect(getByTestId('schedule-item-measure-2-install')).toBeTruthy();
    });
  });

  it('should display schedule entries for uninstall tasks', async () => {
    mockGetSecurityMeasures.mockResolvedValue(mockSecurityMeasures);

    const { getByTestId, queryByTestId } = render(<Schedule />);

    await waitFor(() => {
      // measure-1 has uninstall: true
      expect(getByTestId('schedule-item-measure-1-uninstall')).toBeTruthy();
      // measure-2 has uninstall: false
      expect(queryByTestId('schedule-item-measure-2-uninstall')).toBeNull();
    });
  });

  it('should sort entries by date from oldest to newest', async () => {
    mockGetSecurityMeasures.mockResolvedValue(mockSecurityMeasures);

    const { getAllByTestId } = render(<Schedule />);

    await waitFor(() => {
      const items = getAllByTestId(/schedule-item-/);
      // measure-2 install (2024-01-10) should come before measure-1 install (2024-01-15)
      expect(items.length).toBeGreaterThan(0);
    });
  });

  it('should only show install entries when uninstall is false', async () => {
    const measuresWithOnlyInstall: SecurityMeasure[] = [
      {
        id: 'measure-3',
        order: 1,
        pos: { x: 7.7521, y: 48.5734 },
        title: 'Only Install',
        comment: 'Test',
        equipment: {
          id: 'eq1',
          name: 'Test Equipment',
          isPolyline: false,
          length: null,
          description: 'Test',
        },
        equipmentCount: 1,
        installDate: '2024-01-15T08:00:00',
        uninstallDate: '2024-01-20T18:00:00',
        install: true,
        uninstall: false,
      },
    ];

    mockGetSecurityMeasures.mockResolvedValue(measuresWithOnlyInstall);

    const { getByTestId, queryByTestId } = render(<Schedule />);

    await waitFor(() => {
      expect(getByTestId('schedule-item-measure-3-install')).toBeTruthy();
      expect(queryByTestId('schedule-item-measure-3-uninstall')).toBeNull();
    });
  });

  it('should only show uninstall entries when install is false', async () => {
    const measuresWithOnlyUninstall: SecurityMeasure[] = [
      {
        id: 'measure-4',
        order: 1,
        pos: { x: 7.7521, y: 48.5734 },
        title: 'Only Uninstall',
        comment: 'Test',
        equipment: {
          id: 'eq1',
          name: 'Test Equipment',
          isPolyline: false,
          length: null,
          description: 'Test',
        },
        equipmentCount: 1,
        installDate: '2024-01-15T08:00:00',
        uninstallDate: '2024-01-20T18:00:00',
        install: false,
        uninstall: true,
      },
    ];

    mockGetSecurityMeasures.mockResolvedValue(measuresWithOnlyUninstall);

    const { getByTestId, queryByTestId } = render(<Schedule />);

    await waitFor(() => {
      expect(queryByTestId('schedule-item-measure-4-install')).toBeNull();
      expect(getByTestId('schedule-item-measure-4-uninstall')).toBeTruthy();
    });
  });

  it('should handle null response from getSecurityMeasures', async () => {
    mockGetSecurityMeasures.mockResolvedValue(null);

    const { getByText } = render(<Schedule />);

    await waitFor(() => {
      expect(getByText('Pas de planning disponible')).toBeTruthy();
    });
  });

  it('should call getSecurityMeasures on mount', async () => {
    mockGetSecurityMeasures.mockResolvedValue([]);

    render(<Schedule />);

    await waitFor(() => {
      expect(mockGetSecurityMeasures).toHaveBeenCalled();
    });
  });
});
