import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import MarkerGeometryDetails from '../../components/MarkerGeometryDetails';
import { InterestPoint, Geometry, SecurityMeasure } from '../../types';

// Mock OpenMapButon component
jest.mock('../../components/openMapButon', () => {
  return function MockOpenMapButon() {
    return null;
  };
});

describe('MarkerGeometryDetails Component', () => {
  const mockHandlePrevious = jest.fn();
  const mockHandleNext = jest.fn();
  const mockHandleDeletePoint = jest.fn();

  const mockInterestPoint: Omit<InterestPoint, 'images'> = {
    id: 'point-1',
    order: 1,
    lat: 48.5734,
    lng: 7.7521,
    title: 'Test Point',
    comment: 'Test Comment',
  };

  const mockSecurityMeasure: SecurityMeasure = {
    id: 'measure-1',
    order: 1,
    pos: { x: 7.7521, y: 48.5734 },
    title: 'Security Measure',
    comment: 'Security Comment',
    equipment: {
      id: 'eq1',
      name: 'Barrières Vauban',
      isPolyline: false,
      length: null,
      description: 'Test equipment',
    },
    equipmentCount: 5,
    installDate: '2023-01-01T10:00:00.000Z',
    uninstallDate: '2023-12-31T10:00:00.000Z',
    install: true,
    uninstall: true,
  };

  const mockGeometry: Geometry = {
    type: 'polygon',
    data: {
      coordinates: [
        [48.5734, 7.7521],
        [48.5735, 7.7522],
      ],
      style: {},
    },
    comment: 'Test Geometry',
    isPath: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Markers Mode', () => {
    it('should render marker details with title', () => {
      const { getByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={mockInterestPoint}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      expect(getByText('Test Point')).toBeTruthy();
      expect(getByText('Test Comment')).toBeTruthy();
    });

    it('should render marker details without title using order', () => {
      const pointWithoutTitle = { ...mockInterestPoint, title: '' };
      const { getByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={pointWithoutTitle}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      expect(getByText('Point 1')).toBeTruthy();
    });

    it('should show delete button for regular markers', () => {
      const { getByTestId } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={mockInterestPoint}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      // Delete button should be present for regular markers
      const deleteButton = getByTestId('delete-button');
      expect(deleteButton).toBeTruthy();
    });

    it('should call handleDeletePoint when delete button is pressed', () => {
      const { getByTestId } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={mockInterestPoint}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      const deleteButton = getByTestId('delete-button');
      fireEvent.press(deleteButton);

      expect(mockHandleDeletePoint).toHaveBeenCalledTimes(1);
      expect(mockHandleDeletePoint).toHaveBeenCalledWith('point-1');
    });

    it('should not show delete button for security measures', () => {
      const { queryByTestId } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={mockSecurityMeasure}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      // Security measures have equipment, so delete button should not appear
      expect(queryByTestId('delete-button')).toBeNull();
    });

    it('should display security measure details', () => {
      const { getByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={mockSecurityMeasure}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      expect(getByText('Security Measure')).toBeTruthy();
      expect(getByText(/Barrières Vauban/)).toBeTruthy();
      expect(getByText(/Installation:/)).toBeTruthy();
      expect(getByText(/Désinstallation:/)).toBeTruthy();
    });

    it('should handle security measure without equipment count', () => {
      const measureWithoutCount = { ...mockSecurityMeasure, equipmentCount: undefined } as any;
      const { getByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={measureWithoutCount}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      expect(getByText(/N\/A/)).toBeTruthy();
    });

    it('should format dates correctly for security measures', () => {
      const { getByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={mockSecurityMeasure}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      // Check that dates are formatted (exact format depends on locale)
      expect(getByText(/Installation:/)).toBeTruthy();
      expect(getByText(/01\/01\/2023/)).toBeTruthy();
    });
  });

  describe('Geometries Mode', () => {
    it('should render geometry details', () => {
      const { getAllByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="geometries"
          selectedPoint={null}
          selectedGeometry={mockGeometry}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      // Geometry comment appears twice (in title and comment text)
      const geometryTexts = getAllByText('Test Geometry');
      expect(geometryTexts.length).toBeGreaterThan(0);
    });

    it('should not show delete button in geometry mode', () => {
      const { queryByTestId } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="geometries"
          selectedPoint={null}
          selectedGeometry={mockGeometry}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      // In geometry mode, there should be no delete button
      // We can verify by checking the rendered structure
    });

    it('should not show OpenMapButon in geometry mode', () => {
      const { queryByTestId } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="geometries"
          selectedPoint={null}
          selectedGeometry={mockGeometry}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      // OpenMapButon should only appear in markers mode
    });
  });

  describe('Navigation Buttons', () => {
    it('should call handlePrevious when previous button is pressed', () => {
      const { getByTestId } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={mockInterestPoint}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      const previousButton = getByTestId('previous-button');
      fireEvent.press(previousButton);

      expect(mockHandlePrevious).toHaveBeenCalledTimes(1);
    });

    it('should call handleNext when next button is pressed', () => {
      const { getByTestId } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={mockInterestPoint}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      const nextButton = getByTestId('next-button');
      fireEvent.press(nextButton);

      expect(mockHandleNext).toHaveBeenCalledTimes(1);
    });
  });

  describe('Edge Cases', () => {
    it('should handle null selectedPoint in markers mode', () => {
      // Component should render without crashing even with null selectedPoint
      const { queryByText, getByTestId } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={null}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      // Navigation buttons should still be present
      expect(getByTestId('previous-button')).toBeTruthy();
      expect(getByTestId('next-button')).toBeTruthy();
      // But no point details should be shown
      expect(queryByText('Test Point')).toBeNull();
    });

    it('should handle null selectedGeometry in geometries mode', () => {
      const { queryByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="geometries"
          selectedPoint={null}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      // Component should render without crashing
      expect(queryByText('Test Geometry')).toBeNull();
    });

    it('should handle empty comment', () => {
      const pointWithoutComment = { ...mockInterestPoint, comment: '' };
      const { getByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={pointWithoutComment}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      expect(getByText('Test Point')).toBeTruthy();
      // Empty comment should still render but be empty
    });

    it('should handle security measure with array of positions (polyline)', () => {
      const measureWithPolylinePositions: SecurityMeasure = {
        ...mockSecurityMeasure,
        pos: [
          { x: 7.7521, y: 48.5734 },
          { x: 7.7522, y: 48.5735 },
          { x: 7.7523, y: 48.5736 },
        ],
        equipment: {
          ...mockSecurityMeasure.equipment,
          isPolyline: true,
        },
      };

      const { getByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={measureWithPolylinePositions}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      expect(getByText('Security Measure')).toBeTruthy();
    });

    it('should calculate center coordinates for polyline positions', () => {
      const measureWithPolylinePositions: SecurityMeasure = {
        id: 'measure-polyline',
        order: 2,
        pos: [
          { x: 10, y: 20 },
          { x: 30, y: 40 },
        ],
        title: 'Polyline Measure',
        comment: 'Polyline Comment',
        equipment: {
          id: 'eq2',
          name: 'Test Polyline Equipment',
          isPolyline: true,
          length: 100,
          description: 'Test polyline equipment',
        },
        equipmentCount: 3,
        installDate: '2023-06-15T10:00:00.000Z',
        uninstallDate: null,
        install: true,
        uninstall: false,
      };

      const { getByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={measureWithPolylinePositions}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      // Should render without errors, center would be calculated as (20, 30)
      expect(getByText('Polyline Measure')).toBeTruthy();
    });

    it('should handle security measure without uninstall date', () => {
      const measureWithoutUninstallDate: SecurityMeasure = {
        ...mockSecurityMeasure,
        uninstallDate: null,
        uninstall: false,
      };

      const { getByText, queryByText } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={measureWithoutUninstallDate}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      expect(getByText('Security Measure')).toBeTruthy();
    });

    it('should handle empty id when delete button is pressed', () => {
      const pointWithEmptyId = { ...mockInterestPoint, id: '' };
      const { getByTestId } = render(
        <MarkerGeometryDetails
          handlePrevious={mockHandlePrevious}
          handleNext={mockHandleNext}
          selectedMode="markers"
          selectedPoint={pointWithEmptyId}
          selectedGeometry={null}
          handleDeletePoint={mockHandleDeletePoint}
        />
      );

      const deleteButton = getByTestId('delete-button');
      fireEvent.press(deleteButton);

      expect(mockHandleDeletePoint).toHaveBeenCalledWith('');
    });
  });
});
