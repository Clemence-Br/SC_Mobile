import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';

// Mock expo-router
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

import ExchangeData from '../../app/exchange_data';

describe('ExchangeData Screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', async () => {
    const { getByText } = render(<ExchangeData />);
    
    await waitFor(() => {
      expect(getByText('Synchronisation des données')).toBeTruthy();
      expect(getByText("Envoyer les points d'intérêt")).toBeTruthy();
      expect(getByText('Récupérer les informations du projet')).toBeTruthy();
      expect(getByText("Récupérer le planning d'équipe")).toBeTruthy();
    });
  });

  it('should navigate to send_data when "Envoyer les points d\'intérêt" is pressed', async () => {
    const { getByText } = render(<ExchangeData />);
    const sendButton = getByText("Envoyer les points d'intérêt");
    
    fireEvent.press(sendButton.parent?.parent || sendButton);
    
    expect(mockPush).toHaveBeenCalledWith('/send_data');
  });

  it('should navigate to receive_data when "Récupérer les informations du projet" is pressed', async () => {
    const { getByText } = render(<ExchangeData />);
    const receiveButton = getByText('Récupérer les informations du projet');
    
    fireEvent.press(receiveButton.parent?.parent || receiveButton);
    
    expect(mockPush).toHaveBeenCalledWith('/receive_data');
  });

  it('should navigate to receive_team_schedule when "Récupérer le planning d\'équipe" is pressed', async () => {
    const { getByText } = render(<ExchangeData />);
    const planningButton = getByText("Récupérer le planning d'équipe");
    
    fireEvent.press(planningButton.parent?.parent || planningButton);
    
    expect(mockPush).toHaveBeenCalledWith('/receive_team_schedule');
  });
});
