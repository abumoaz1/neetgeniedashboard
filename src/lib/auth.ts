import { api } from '@/lib/api';
import { handleApiError } from '@/lib/errorHandler';

// Types for authentication
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  created_at: string;
  email_verified?: boolean;
  is_active?: boolean;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface SignUpData {
  name: string;
  email: string;
  password: string;
  role?: 'student' | 'teacher' | 'admin';
}

export interface VerifyEmailData {
  email: string;
  token: string;
}

export interface ResendVerificationData {
  email: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface ChangeRoleData {
  user_id: number;
  new_role: 'student' | 'teacher' | 'admin';
}

// Auth service functions
const authService = {
  /**
   * Create a new user account
   */  signUp: async (userData: SignUpData): Promise<AuthResponse> => {
    try {
      return await api.post('/auth/signup', userData);
    } catch (error) {
      throw new Error(handleApiError(error, 'Registration failed'));
    }
  },
  
  /**
   * Verify a user's email with the token
   */  verifyEmail: async (data: VerifyEmailData): Promise<AuthResponse> => {
    try {
      return await api.post('/auth/verify-email', data);
    } catch (error) {
      throw new Error(handleApiError(error, 'Email verification failed'));
    }
  },

  /**
   * Resend verification email
   */  resendVerification: async (data: ResendVerificationData): Promise<{ message: string }> => {
    try {
      return await api.post('/auth/resend-verification', data);
    } catch (error) {
      throw new Error(handleApiError(error, 'Couldn\'t resend verification email'));
    }
  },

  /**
   * Check if user email is verified
   */
  isEmailVerified: (): boolean => {
    const user = authService.getUserFromStorage();
    return user?.email_verified === true;
  },
  /**
   * Log in an existing teacher or admin
   */  login: async (credentials: LoginData): Promise<AuthResponse> => {
    try {
      const response = await api.post('/auth/login', credentials);
      
      // Verify if the authenticated user is a teacher or admin
      if (response.user.role !== 'teacher' && response.user.role !== 'admin') {
        const errorMessage = 'Access denied. Only teachers and administrators can access this dashboard.';
        handleApiError(errorMessage, 'Login failed');
        throw new Error(errorMessage);
      }
      
      return response;
    } catch (error) {
      throw new Error(handleApiError(error, 'Login failed'));
    }
  },

  /**
   * Change a user's role (admin only)
   */  changeRole: async (data: ChangeRoleData): Promise<{ message: string; user: User }> => {
    try {
      return await api.post('/auth/change-role', data);
    } catch (error) {
      throw new Error(handleApiError(error, 'Failed to change user role'));
    }
  },

  /**
   * Get current user from token
   */
  getCurrentUser: async (): Promise<User | null> => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    try {
      // You'll need to implement a /auth/me endpoint in your backend
      // or use JWT token decoding on the client side
      const user = await api.get('/auth/me');
      return user;
    } catch (error) {
      localStorage.removeItem('token');
      return null;
    }
  },

  /**
   * Log out current user
   */
  logout: (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('token');
  },
  /**
   * Store auth data in local storage
   * Only allows teacher and admin roles to be stored
   */
  storeAuthData: (authData: AuthResponse): void => {
    if (authData.user.role !== 'teacher' && authData.user.role !== 'admin') {
      throw new Error('Access denied. Only teachers and administrators can access this dashboard.');
    }
    
    localStorage.setItem('token', authData.token);
    localStorage.setItem('user', JSON.stringify(authData.user));
  },

  /**
   * Get user data from local storage
   */
  getUserFromStorage: (): User | null => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr) as User;
    } catch (error) {
      return null;
    }
  },
  /**
   * Check if user has specific role
   * In teacher/admin dashboard, students should never be allowed access
   */  hasRole: (requiredRole: 'teacher' | 'admin'): boolean => {
    const user = authService.getUserFromStorage();
    if (!user) return false;
    
    // Student role is not allowed in teacher/admin dashboard
    if (user.role === 'student') return false;
    
    // Admin has access to everything
    if (user.role === 'admin') return true;
    
    // Teacher has access only to teacher pages
    if (user.role === 'teacher' && requiredRole === 'teacher') return true;
    
    return false;
  }
};

export default authService;
