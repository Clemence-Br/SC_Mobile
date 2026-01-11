// Mock Linking before importing the component
const mockOpenURL = jest.fn(() => Promise.resolve());
jest.mock('react-native/Libraries/Linking/Linking', () => ({
  default: {
    openURL: mockOpenURL,
  },
  openURL: mockOpenURL,
}));

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Platform } from 'react-native';
import OpenMapButon from '../../components/openMapButon';

// Mock console.error
global.console.error = jest.fn();

describe('OpenMapButon Component', () => {
  const mockLat = 48.5734;
  const mockLng = 7.7521;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render button with map marker icon', () => {
      const { getByTestId } = render(<OpenMapButon lat={mockLat} lng={mockLng} />);

      const pressable = getByTestId('open-map-button');
      expect(pressable).toBeTruthy();
    });
  });

  describe('iOS Navigation', () => {
    beforeEach(() => {
      Platform.OS = 'ios';
    });

    it('should open iOS Maps with correct URL', () => {
      const { getByTestId } = render(<OpenMapButon lat={mockLat} lng={mockLng} />);

      const button = getByTestId('open-map-button');
      fireEvent.press(button);

      expect(mockOpenURL).toHaveBeenCalledWith(
        `maps:?daddr=${mockLat},${mockLng}&dirflg=d&t=m`
      );
    });

    it('should handle navigation with different coordinates', () => {
      const customLat = 45.7640;
      const customLng = 4.8357;
      const { getByTestId } = render(<OpenMapButon lat={customLat} lng={customLng} />);

      const button = getByTestId('open-map-button');
      fireEvent.press(button);

      expect(mockOpenURL).toHaveBeenCalledWith(
        `maps:?daddr=${customLat},${customLng}&dirflg=d&t=m`
      );
    });
  });

  describe('Android Navigation', () => {
    it('should open Google Maps with correct URL', () => {
      // Mock Platform.select to return Android URL
      const originalSelect = Platform.select;
      Platform.select = jest.fn((obj: any) => obj.android);

      const { getByTestId } = render(<OpenMapButon lat={mockLat} lng={mockLng} />);

      const button = getByTestId('open-map-button');
      fireEvent.press(button);

      expect(mockOpenURL).toHaveBeenCalledWith(
        `google.navigation:q=${mockLat},${mockLng}&mode=d`
      );

      // Restore
      Platform.select = originalSelect;
    });

    it('should handle navigation with different coordinates', () => {
      const customLat = 45.7640;
      const customLng = 4.8357;

      // Mock Platform.select to return Android URL
      const originalSelect = Platform.select;
      Platform.select = jest.fn((obj: any) => obj.android);

      const { getByTestId } = render(<OpenMapButon lat={customLat} lng={customLng} />);

      const button = getByTestId('open-map-button');
      fireEvent.press(button);

      expect(mockOpenURL).toHaveBeenCalledWith(
        `google.navigation:q=${customLat},${customLng}&mode=d`
      );

      // Restore
      Platform.select = originalSelect;
    });
  });

  describe('Error Handling', () => {
    it('should handle Linking.openURL errors', async () => {
      const mockError = new Error('Navigation failed');
      mockOpenURL.mockRejectedValueOnce(mockError);

      const { getByTestId } = render(<OpenMapButon lat={mockLat} lng={mockLng} />);

      const button = getByTestId('open-map-button');
      fireEvent.press(button);

      // Wait for the promise to reject
      await new Promise(resolve => setTimeout(resolve, 0));

      expect(console.error).toHaveBeenCalledWith(
        'Impossible de lancer la navigation',
        mockError
      );
    });

    it('should not crash when openURL fails', () => {
      mockOpenURL.mockRejectedValueOnce(new Error('Failed'));

      const { getByTestId } = render(<OpenMapButon lat={mockLat} lng={mockLng} />);

      const button = getByTestId('open-map-button');
      
      // Should not throw
      expect(() => fireEvent.press(button)).not.toThrow();
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero coordinates', () => {
      Platform.OS = 'ios';
      const { getByTestId } = render(<OpenMapButon lat={0} lng={0} />);

      const button = getByTestId('open-map-button');
      fireEvent.press(button);

      expect(mockOpenURL).toHaveBeenCalledWith('maps:?daddr=0,0&dirflg=d&t=m');
    });

    it('should handle negative coordinates', () => {
      // Mock Platform.select to return Android URL
      const originalSelect = Platform.select;
      Platform.select = jest.fn((obj: any) => obj.android);

      const { getByTestId } = render(<OpenMapButon lat={-33.8688} lng={151.2093} />);

      const button = getByTestId('open-map-button');
      fireEvent.press(button);

      expect(mockOpenURL).toHaveBeenCalledWith(
        'google.navigation:q=-33.8688,151.2093&mode=d'
      );

      // Restore
      Platform.select = originalSelect;
    });

    it('should handle very precise coordinates', () => {
      Platform.OS = 'ios';
      const preciseLat = 48.573405123456;
      const preciseLng = 7.752111123456;
      const { getByTestId } = render(<OpenMapButon lat={preciseLat} lng={preciseLng} />);

      const button = getByTestId('open-map-button');
      fireEvent.press(button);

      expect(mockOpenURL).toHaveBeenCalledWith(
        `maps:?daddr=${preciseLat},${preciseLng}&dirflg=d&t=m`
      );
    });
  });

  describe('Platform Handling', () => {
    it('should not call openURL if platform URL is undefined', () => {
      // Mock Platform.select to return undefined
      const originalSelect = Platform.select;
      Platform.select = jest.fn(() => undefined);

      const { getByTestId } = render(<OpenMapButon lat={mockLat} lng={mockLng} />);

      const button = getByTestId('open-map-button');
      fireEvent.press(button);

      expect(mockOpenURL).not.toHaveBeenCalled();

      // Restore
      Platform.select = originalSelect;
    });
  });

  describe('Button Interaction', () => {
    it('should be pressable multiple times', () => {
      Platform.OS = 'ios';
      const { getByTestId } = render(<OpenMapButon lat={mockLat} lng={mockLng} />);

      const button = getByTestId('open-map-button');
      
      fireEvent.press(button);
      fireEvent.press(button);
      fireEvent.press(button);

      expect(mockOpenURL).toHaveBeenCalledTimes(3);
    });

    it('should have correct styling', () => {
      const { getByTestId } = render(<OpenMapButon lat={mockLat} lng={mockLng} />);

      const button = getByTestId('open-map-button');
      
      // Verify button has style props
      expect(button.props.style).toBeDefined();
      // Le style utilise maintenant les valeurs du thème
      expect(button.props.style[0]).toMatchObject({
        padding: 8,
        backgroundColor: '#BBDEFB',
        borderRadius: 8,
        width: 40,
        height: 40,
      });
    });
  });
});
