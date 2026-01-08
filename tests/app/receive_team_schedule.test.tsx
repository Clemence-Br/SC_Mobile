import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

// Mock expo-router
const mockReplace = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
}));

// Mock expo-camera
const mockRequestPermission = jest.fn();
jest.mock('expo-camera', () => ({
  CameraView: ({ children, onBarcodeScanned }: any) => <>{children}</>,
  useCameraPermissions: () => [
    { granted: true },
    mockRequestPermission,
  ],
}));

// Mock API functions
const mockGetTeamSchedule = jest.fn();
const mockTestImportList = jest.fn();
jest.mock('../../api', () => ({
  getTeamSchedule: (...args: any[]) => mockGetTeamSchedule(...args),
  testImportList: (...args: any[]) => mockTestImportList(...args),
}));

// Mock utils
const mockVerifieQRCodeData = jest.fn();
jest.mock('../../utils', () => ({
  verifieQRCodeData: (...args: any[]) => mockVerifieQRCodeData(...args),
}));

// Mock Alert
jest.spyOn(Alert, 'alert');

import ReceiveTeamSchedule from '../../app/receive_team_schedule';

describe('ReceiveTeamSchedule Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    expect(() => render(<ReceiveTeamSchedule />)).not.toThrow();
  });

  it('should request camera permission on mount if not granted', () => {
    const mockRequestPerm = jest.fn();
    jest.spyOn(require('expo-camera'), 'useCameraPermissions')
      .mockReturnValue([{ granted: false }, mockRequestPerm]);

    render(<ReceiveTeamSchedule />);
    
    expect(mockRequestPerm).toHaveBeenCalled();
  });

  it('should show alert when QR code is invalid', async () => {
    mockVerifieQRCodeData.mockReturnValue(false);

    const { UNSAFE_getByType } = render(<ReceiveTeamSchedule />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    fireEvent(cameraView, 'onBarcodeScanned', { data: 'invalid-data' });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Erreur',
        'Le QR code scanné n\'est pas valide.',
        expect.any(Array),
        expect.any(Object)
      );
    });
  });

  it('should show alert when connection to import service fails', async () => {
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue(null);

    const { UNSAFE_getByType } = render(<ReceiveTeamSchedule />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      teamId: 'team123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Erreur de connexion',
        'Impossible de se connecter au service d\'importation.'
      );
    });
  });

  it('should successfully receive team schedule', async () => {
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue('http://192.168.1.1:8080');
    mockGetTeamSchedule.mockResolvedValue(true);

    const { UNSAFE_getByType } = render(<ReceiveTeamSchedule />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      teamId: 'team123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      expect(mockGetTeamSchedule).toHaveBeenCalledWith(
        'http://192.168.1.1:8080',
        'team123'
      );
      expect(Alert.alert).toHaveBeenCalledWith(
        'Succès',
        'Le planning de l\'équipe a été reçu avec succès.',
        expect.any(Array)
      );
    });
  });

  it('should show alert when receiving team schedule fails', async () => {
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue('http://192.168.1.1:8080');
    mockGetTeamSchedule.mockResolvedValue(false);

    const { UNSAFE_getByType } = render(<ReceiveTeamSchedule />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      teamId: 'team123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Erreur',
        'Une erreur est survenue lors de la réception du planning de l\'équipe.'
      );
    });
  });

  it('should show alert when no data found in QR code', async () => {
    const { UNSAFE_getByType } = render(<ReceiveTeamSchedule />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    fireEvent(cameraView, 'onBarcodeScanned', { data: null });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Erreur',
        'Aucune donnée n\'a été trouvée dans le QR code.',
        expect.any(Array),
        expect.any(Object)
      );
    });
  });

  it('should handle QR code data from nativeEvent', async () => {
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue('http://192.168.1.1:8080');
    mockGetTeamSchedule.mockResolvedValue(true);

    const { UNSAFE_getByType } = render(<ReceiveTeamSchedule />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      teamId: 'team123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { 
      nativeEvent: { data: qrData } 
    });

    await waitFor(() => {
      expect(mockGetTeamSchedule).toHaveBeenCalled();
    });
  });

  it('should not process QR code when isScanning is false', async () => {
    mockVerifieQRCodeData.mockReturnValue(true);

    const { UNSAFE_getByType } = render(<ReceiveTeamSchedule />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      teamId: 'team123',
    });

    // First scan
    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });
    
    // Second scan should be ignored because isScanning is now false
    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      // Should only be called once
      expect(mockTestImportList).toHaveBeenCalledTimes(1);
    });
  });
});
