import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { act } from 'react-dom/test-utils';
import EmailVerification from '../components/auth/EmailVerification';

// Mock the useAuth hook
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    verifyEmail: vi.fn().mockResolvedValue({
      user: { email_verified: true }
    }),
  }),
}));

// Mock the useSearchParams hook for different scenarios
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useSearchParams: vi.fn(() => [
      {
        get: (param: string) => {
          // This simulates only having token in URL
          if (param === 'token') return 'test-token';
          return null;
        }
      },
    ]),
    useNavigate: () => vi.fn(),
  };
});

// Mock the useToast hook
vi.mock('../hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn()
  })
}));

describe('EmailVerification with only token', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows email input form when only token is provided', async () => {
    render(
      <BrowserRouter>
        <EmailVerification />
      </BrowserRouter>
    );

    // Should show the email input form
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
    });
    expect(screen.getByText('Verify My Email')).toBeInTheDocument();
  });

  it('allows user to submit their email for verification', async () => {
    const { verifyEmail } = require('../context/AuthContext').useAuth();

    render(
      <BrowserRouter>
        <EmailVerification />
      </BrowserRouter>
    );

    // Fill in the email input
    const emailInput = await screen.findByPlaceholderText('Enter your email');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    
    // Submit the form
    const submitButton = screen.getByText('Verify My Email');
    fireEvent.click(submitButton);

    // Verify the API was called with correct parameters
    await waitFor(() => {
      expect(verifyEmail).toHaveBeenCalledWith({
        email: 'test@example.com',
        token: 'test-token',
      });
    });
  });
});
