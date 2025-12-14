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
const mockGetInterestPoints = jest.fn();
const mockSendInterestPoints = jest.fn();
const mockTestImportList = jest.fn();
jest.mock('../../api', () => ({
  getInterestPoints: () => mockGetInterestPoints(),
  sendInterestPoints: (...args: any[]) => mockSendInterestPoints(...args),
  testImportList: (...args: any[]) => mockTestImportList(...args),
}));

// Mock utils
const mockRightProject = jest.fn();
const mockVerifieQRCodeData = jest.fn();
jest.mock('../../utils', () => ({
  rightProject: (...args: any[]) => mockRightProject(...args),
  verifieQRCodeData: (...args: any[]) => mockVerifieQRCodeData(...args),
}));

// Mock Alert
jest.spyOn(Alert, 'alert');

import SendData from '../../app/send_data';

describe('SendData Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    expect(() => render(<SendData />)).not.toThrow();
  });

  it('should request camera permission on mount if not granted', () => {
    const mockRequestPerm = jest.fn();
    jest.spyOn(require('expo-camera'), 'useCameraPermissions')
      .mockReturnValue([{ granted: false }, mockRequestPerm]);

    render(<SendData />);
    
    expect(mockRequestPerm).toHaveBeenCalled();
  });

  it('should show alert when no interest points to send', async () => {
    mockGetInterestPoints.mockResolvedValue([]);
    mockVerifieQRCodeData.mockReturnValue(true);

    const { UNSAFE_getByType } = render(<SendData />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      projectId: 'project123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Aucun point d\'intérêt',
        'Il n\'y a pas de points à envoyer.'
      );
    });
  });

  it('should show alert when QR code is invalid', async () => {
    mockVerifieQRCodeData.mockReturnValue(false);

    const { UNSAFE_getByType } = render(<SendData />);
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
    mockGetInterestPoints.mockResolvedValue([{ id: '1', title: 'Test' }]);
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue(null);

    const { UNSAFE_getByType } = render(<SendData />);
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

  it('should show alert when project ID does not match', async () => {
    mockGetInterestPoints.mockResolvedValue([{ id: '1', title: 'Test' }]);
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue('http://192.168.1.1:8080');
    mockRightProject.mockResolvedValue(false);

    const { UNSAFE_getByType } = render(<SendData />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      projectId: 'project123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Erreur de projet',
        'Le projet scanné ne correspond pas au projet actuel de l\'application.'
      );
    });
  });

  it('should successfully send interest points', async () => {
    mockGetInterestPoints.mockResolvedValue([{ id: '1', title: 'Test' }]);
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue('http://192.168.1.1:8080');
    mockRightProject.mockResolvedValue(true);
    mockSendInterestPoints.mockResolvedValue(true);

    const { UNSAFE_getByType } = render(<SendData />);
    const cameraView = UNSAFE_getByType(require('expo-camera').CameraView);

    const qrData = JSON.stringify({
      ipAddresses: ['192.168.1.1'],
      port: 8080,
      projectId: 'project123',
    });

    fireEvent(cameraView, 'onBarcodeScanned', { data: qrData });

    await waitFor(() => {
      expect(mockSendInterestPoints).toHaveBeenCalledWith(
        'http://192.168.1.1:8080',
        'project123',
        [{ id: '1', title: 'Test' }]
      );
      expect(Alert.alert).toHaveBeenCalledWith(
        'Succès',
        'Les points d\'intérêt ont été envoyés avec succès.',
        expect.any(Array)
      );
    });
  });

  it('should show alert when sending interest points fails', async () => {
    mockGetInterestPoints.mockResolvedValue([{ id: '1', title: 'Test' }]);
    mockVerifieQRCodeData.mockReturnValue(true);
    mockTestImportList.mockResolvedValue('http://192.168.1.1:8080');
    mockRightProject.mockResolvedValue(true);
    mockSendInterestPoints.mockResolvedValue(false);

    const { UNSAFE_getByType } = render(<SendData />);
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
        'Une erreur est survenue lors de l\'envoi des points d\'intérêt.'
      );
    });
  });
});
