import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { act } from 'react-dom/test-utils';
import EmailVerification from '../components/auth/EmailVerification';
import { AuthProvider } from '../context/AuthContext';

// Mock the useSearchParams hook
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useSearchParams: () => [
      {
        get: (param: string) => {
          if (param === 'email') return 'test@example.com';
          if (param === 'token') return 'valid-token';
          return null;
        }
      },
      () => {}
    ],
    useNavigate: () => vi.fn()
  };
});

// Mock the useAuth hook
vi.mock('../context/AuthContext', async () => {
  const actual = await vi.importActual('../context/AuthContext');
  return {
    ...actual,
    useAuth: () => ({
      verifyEmail: vi.fn().mockResolvedValue({ 
        user: { 
          id: 1, 
          name: 'Test User',
          email: 'test@example.com',
          role: 'teacher',
          email_verified: true
        } 
      }),
      isLoading: false
    })
  };
});

// Mock the useToast hook
vi.mock('../hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn()
  })
}));

describe('EmailVerification Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state initially', async () => {
    await act(async () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <EmailVerification />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    expect(screen.getByText('Verifying your email address...')).toBeInTheDocument();
  });

  it('shows success message after verification', async () => {
    await act(async () => {
      render(
        <BrowserRouter>
          <AuthProvider>
            <EmailVerification />
          </AuthProvider>
        </BrowserRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Your email has been verified successfully. You can now access your dashboard.')).toBeInTheDocument();
    });

    expect(screen.getByText('Go to dashboard')).toBeInTheDocument();
  });
});
