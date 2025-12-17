import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';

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

  it('should render without crashing', () => {
    const { getByText } = render(<ExchangeData />);
    expect(getByText('Envoyer les données')).toBeTruthy();
    expect(getByText('Récupérer les données')).toBeTruthy();
  });

  it('should navigate to send_data when "Envoyer les données" is pressed', () => {
    const { getByText } = render(<ExchangeData />);
    const sendButton = getByText('Envoyer les données');
    
    fireEvent.press(sendButton);
    
    expect(mockPush).toHaveBeenCalledWith('/send_data');
  });

  it('should navigate to receive_data when "Récupérer les données" is pressed', () => {
    const { getByText } = render(<ExchangeData />);
    const receiveButton = getByText('Récupérer les données');
    
    fireEvent.press(receiveButton);
    
    expect(mockPush).toHaveBeenCalledWith('/receive_data');
  });

  it('should render both buttons', () => {
    const { getByText } = render(<ExchangeData />);
    
    expect(getByText('Envoyer les données')).toBeTruthy();
    expect(getByText('Récupérer les données')).toBeTruthy();
  });
});
