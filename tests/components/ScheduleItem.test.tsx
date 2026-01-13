import React from 'react';
import { render, act } from '@testing-library/react-native';
import ScheduleItem, { ScheduleEntry } from '../../components/ScheduleItem';
import { SecurityMeasure } from '../../types';

// Helper to check if style array contains expected properties
const styleContains = (style: any, expected: Record<string, any>): boolean => {
  const flatStyle = Array.isArray(style) 
    ? style.reduce((acc, s) => ({ ...acc, ...s }), {}) 
    : style;
  return Object.entries(expected).every(([key, value]) => flatStyle[key] === value);
};

// Mock the openMapButon component
jest.mock('../../components/openMapButon', () => {
  const { View } = require('react-native');
  return function MockOpenMapButton() {
    return <View testID="open-map-button" />;
  };
});

// Mock the theme
jest.mock('../../theme', () => ({
  colors: {
    surface: '#ffffff',
    primary: '#3b82f6',
    danger: '#ef4444',
    primaryLight: '#dbeafe',
    dangerLight: '#fee2e2',
    textPrimary: '#1f2937',
    textSecondary: '#6b7280',
    textMuted: '#9ca3af',
    background: '#f3f4f6',
    border: '#e5e7eb',
  },
  shadows: {
    sm: {},
  },
  borderRadius: {
    lg: 12,
    sm: 6,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
  },
}));

// Mock utils
jest.mock('../../utils', () => ({
  getCenterCoordinates: jest.fn(() => ({ lat: 48.5734, lng: 7.7521 })),
}));

describe('ScheduleItem Component', () => {
  const mockEquipment = {
    id: 'equip-1',
    name: 'Barrière',
    isPolyline: false,
    length: null,
    description: 'Une barrière de sécurité',
  };

  const mockMeasure: SecurityMeasure = {
    id: 'measure-1',
    title: 'Installation barrière zone A',
    pos: { x: 48.5734, y: 7.7521 },
    comment: 'Attention au passage piéton',
    equipment: mockEquipment,
    installDate: '2026-01-15T10:00:00.000Z',
    uninstallDate: '2026-01-16T18:00:00.000Z',
    equipmentCount: 3,
    install: true,
    uninstall: true,
    order: 1,
  };

  const createEntry = (overrides: Partial<ScheduleEntry> = {}): ScheduleEntry => ({
    measure: mockMeasure,
    type: 'install',
    date: '2026-01-15T10:00:00.000Z',
    ...overrides,
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-01-13T12:00:00.000Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Rendering', () => {
    it('should render install entry correctly', () => {
      const entry = createEntry({ type: 'install' });
      const { getByText } = render(<ScheduleItem entry={entry} />);

      expect(getByText('Installation')).toBeTruthy();
      expect(getByText('Installation barrière zone A')).toBeTruthy();
      expect(getByText('Attention au passage piéton')).toBeTruthy();
      expect(getByText(/Barrière • 3 unités/)).toBeTruthy();
      expect(getByText('#1')).toBeTruthy();
    });

    it('should render uninstall entry correctly', () => {
      const entry = createEntry({ type: 'uninstall' });
      const { getByText } = render(<ScheduleItem entry={entry} />);

      expect(getByText('Désinstallation')).toBeTruthy();
    });

    it('should render "Non définie" when date is null', () => {
      const entry = createEntry({ date: null });
      const { getByText } = render(<ScheduleItem entry={entry} />);

      expect(getByText('Non définie')).toBeTruthy();
    });

    it('should not render comment when it is empty', () => {
      const measureWithoutComment = { ...mockMeasure, comment: '' };
      const entry = createEntry({ measure: measureWithoutComment });
      const { queryByText } = render(<ScheduleItem entry={entry} />);

      expect(queryByText('Attention au passage piéton')).toBeNull();
    });

    it('should render singular unit when equipmentCount is 1', () => {
      const measureWithOneUnit = { ...mockMeasure, equipmentCount: 1 };
      const entry = createEntry({ measure: measureWithOneUnit });
      const { getByText } = render(<ScheduleItem entry={entry} />);

      expect(getByText(/Barrière • 1 unité$/)).toBeTruthy();
    });
  });

  describe('getTimeStyle - Time-based styling', () => {
    it('should show muted color for future dates (more than 10 minutes away)', () => {
      // Date is 2026-01-15T10:00:00.000Z, current time is 2026-01-13T12:00:00.000Z
      // More than 10 minutes in the future
      const entry = createEntry({ date: '2026-01-15T10:00:00.000Z' });
      const { getByText } = render(<ScheduleItem entry={entry} />);

      const dateText = getByText(/15\/01\/2026/);
      // The text should have the muted color style (default)
      expect(styleContains(dateText.props.style, { color: '#9ca3af', fontWeight: 'normal' })).toBe(true);
    });

    it('should show orange color when date is within 10 minutes', () => {
      // Set current time to 5 minutes before the date
      jest.setSystemTime(new Date('2026-01-15T09:55:00.000Z'));
      
      const entry = createEntry({ date: '2026-01-15T10:00:00.000Z' });
      const { getByText } = render(<ScheduleItem entry={entry} />);

      const dateText = getByText(/15\/01\/2026/);
      expect(styleContains(dateText.props.style, { color: '#f97316', fontWeight: 'normal' })).toBe(true);
    });

    it('should show red color with bold font when date is in the past', () => {
      // Set current time to after the date
      jest.setSystemTime(new Date('2026-01-15T11:00:00.000Z'));
      
      const entry = createEntry({ date: '2026-01-15T10:00:00.000Z' });
      const { getByText } = render(<ScheduleItem entry={entry} />);

      const dateText = getByText(/15\/01\/2026/);
      expect(styleContains(dateText.props.style, { color: '#fb2c36', fontWeight: 'bold' })).toBe(true);
    });
  });

  describe('Timer functionality - getTimeStyle recalculation', () => {
    it('should update time style when timer fires and date becomes past', () => {
      // Start with date in the future (more than 10 minutes)
      jest.setSystemTime(new Date('2026-01-15T09:45:00.000Z'));
      
      const entry = createEntry({ date: '2026-01-15T10:00:00.000Z' });
      const { getByText, rerender } = render(<ScheduleItem entry={entry} />);

      // Initially should be muted (15 minutes away)
      let dateText = getByText(/15\/01\/2026/);
      expect(styleContains(dateText.props.style, { color: '#9ca3af', fontWeight: 'normal' })).toBe(true);

      // Advance time to within 10 minutes of the date
      act(() => {
        jest.setSystemTime(new Date('2026-01-15T09:52:00.000Z'));
        jest.advanceTimersByTime(60 * 1000); // Trigger the interval
      });

      // Rerender to get updated styles
      rerender(<ScheduleItem entry={entry} />);
      dateText = getByText(/15\/01\/2026/);
      expect(styleContains(dateText.props.style, { color: '#f97316', fontWeight: 'normal' })).toBe(true);
    });

    it('should update to red when time passes the scheduled date', () => {
      // Start 2 minutes before the date
      jest.setSystemTime(new Date('2026-01-15T09:58:00.000Z'));
      
      const entry = createEntry({ date: '2026-01-15T10:00:00.000Z' });
      const { getByText, rerender } = render(<ScheduleItem entry={entry} />);

      // Initially should be orange (within 10 minutes)
      let dateText = getByText(/15\/01\/2026/);
      expect(styleContains(dateText.props.style, { color: '#f97316', fontWeight: 'normal' })).toBe(true);

      // Advance time past the scheduled date
      act(() => {
        jest.setSystemTime(new Date('2026-01-15T10:01:00.000Z'));
        jest.advanceTimersByTime(60 * 1000); // Trigger the interval
      });

      rerender(<ScheduleItem entry={entry} />);
      dateText = getByText(/15\/01\/2026/);
      expect(styleContains(dateText.props.style, { color: '#fb2c36', fontWeight: 'bold' })).toBe(true);
    });

    it('should set up interval on mount and clear on unmount', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');

      const entry = createEntry();
      const { unmount } = render(<ScheduleItem entry={entry} />);

      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 60 * 1000);

      unmount();

      expect(clearIntervalSpy).toHaveBeenCalled();

      setIntervalSpy.mockRestore();
      clearIntervalSpy.mockRestore();
    });

    it('should recalculate every minute', () => {
      // Start at 11 minutes before (outside 10 min threshold)
      jest.setSystemTime(new Date('2026-01-15T09:49:00.000Z'));
      
      const entry = createEntry({ date: '2026-01-15T10:00:00.000Z' });
      const { getByText, rerender } = render(<ScheduleItem entry={entry} />);

      // Check initial state - muted (11 minutes away, outside threshold)
      let dateText = getByText(/15\/01\/2026/);
      expect(styleContains(dateText.props.style, { color: '#9ca3af' })).toBe(true);

      // Advance by 2 minutes to be within 10 minutes of the date
      act(() => {
        jest.setSystemTime(new Date('2026-01-15T09:51:00.000Z'));
        jest.advanceTimersByTime(60 * 1000);
      });

      rerender(<ScheduleItem entry={entry} />);
      dateText = getByText(/15\/01\/2026/);
      // Now orange at 9 minutes (within 10 min threshold)
      expect(styleContains(dateText.props.style, { color: '#f97316' })).toBe(true);
    });
  });

  describe('Date formatting', () => {
    it('should format date in French locale', () => {
      const entry = createEntry({ date: '2026-01-15T10:30:00.000Z' });
      const { getByText } = render(<ScheduleItem entry={entry} />);

      // The date should be formatted as DD/MM/YYYY HH:MM in French locale
      expect(getByText(/15\/01\/2026/)).toBeTruthy();
    });
  });
});
