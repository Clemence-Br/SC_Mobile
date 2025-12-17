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
const mockGetProjectData = jest.fn();
const mockTestImportList = jest.fn();
jest.mock('../../api', () => ({
  getProjectData: (...args: any[]) => mockGetProjectData(...args),
  testImportList: (...args: any[]) => mockTestImportList(...args),
}));

// Mock utils
const mockVerifieQRCodeData = jest.fn();
jest.mock('../../utils', () => ({
  verifieQRCodeData: (...args: any[]) => mockVerifieQRCodeData(...args),
}));

// Mock Alert
jest.spyOn(Alert, 'alert');

import ReceiveData from '../../app/receive_data';

describe('ReceiveData Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    expect(() => render(<ReceiveData />)).not.toThrow();
  });

  it('should request camera permission on mount if not granted', () => {
    const mockRequestPerm = jest.fn();
    jest.spyOn(require('expo-camera'), 'useCameraPermissions')
      .mockReturnValue([{ granted: false }, mockRequestPerm]);

    render(<ReceiveData />);
    
    expect(mockRequestPerm).toHaveBeenCalled();
  });

  it('should show alert when QR code is invalid', async () => {
    mockVerifieQRCodeData.mockReturnValue(false);

    const { UNSAFE_getByType } = render(<ReceiveData />);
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

    const { UNSAFE_getByType } = render(<ReceiveData />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      projectId: 'project123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Erreur de connexion',
        'Impossible de se connecter au service d\'importation.'
      );
    });
  });

  it('should successfully receive project data', async () => {
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue('http://192.168.1.1:8080');
    mockGetProjectData.mockResolvedValue(true);

    const { UNSAFE_getByType } = render(<ReceiveData />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      projectId: 'project123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      expect(mockGetProjectData).toHaveBeenCalledWith(
        'http://192.168.1.1:8080',
        'project123'
      );
      expect(Alert.alert).toHaveBeenCalledWith(
        'Succès',
        'Les données du projet ont été reçues avec succès.',
        expect.any(Array)
      );
    });
  });

  it('should show alert when receiving project data fails', async () => {
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue('http://192.168.1.1:8080');
    mockGetProjectData.mockResolvedValue(false);

    const { UNSAFE_getByType } = render(<ReceiveData />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      projectId: 'project123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Erreur',
        'Une erreur est survenue lors de la réception des données du projet.'
      );
    });
  });

  it('should show alert when no data found in QR code', async () => {
    const { UNSAFE_getByType } = render(<ReceiveData />);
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
    mockGetProjectData.mockResolvedValue(true);

    const { UNSAFE_getByType } = render(<ReceiveData />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      projectId: 'project123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { 
      nativeEvent: { data: qrData } 
    });

    await waitFor(() => {
      expect(mockGetProjectData).toHaveBeenCalled();
    });
  });
});
