import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import authService, { User, LoginData, SignUpData, VerifyEmailData, ResendVerificationData } from '@/lib/auth';

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginData) => Promise<any>;
  signUp: (userData: SignUpData) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
  verifyEmail: (verifyData: VerifyEmailData) => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Use useCallback to memoize the checkAuth function to prevent infinite renders
  const checkAuth = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      const storedUser = authService.getUserFromStorage();
      
      if (storedUser && authService.isAuthenticated()) {
        // Additional check to ensure user is teacher or admin
        if (storedUser.role !== 'teacher' && storedUser.role !== 'admin') {
          console.error('Access denied: User is not a teacher or admin');
          setUser(null);
          setIsAuthenticated(false);
          setIsLoading(false);
          
          // Clear invalid user data
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          return false;
        }
        
        setUser(storedUser);
        setIsAuthenticated(true);
        setIsLoading(false);
        return true;
      } else {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);
      return false;
    }
  }, []); // No dependencies to ensure stability
  
  // Effect to check auth on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);
  
  const login = async (credentials: LoginData): Promise<any> => {
    setIsLoading(true);
    try {
      const response = await authService.login(credentials);
      
      // Extra validation to ensure only teachers and admins can log in
      if (response.user.role !== 'teacher' && response.user.role !== 'admin') {
        throw new Error('Access denied. Only teachers and administrators can access this dashboard.');
      }
      
      authService.storeAuthData(response);
      setUser(response.user);
      setIsAuthenticated(true);
      return response; // Return the response for additional handling in the form
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  
  const signUp = async (userData: SignUpData): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.signUp(userData);
      // Don't set authenticated right away - user needs to verify email
      setIsLoading(false);
    } catch (error) {
      console.error('Sign up failed:', error);
      setIsLoading(false);
      throw error;
    }
  };
  
  const verifyEmail = async (verifyData: VerifyEmailData): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await authService.verifyEmail(verifyData);
      authService.storeAuthData(response);
      setUser(response.user);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Email verification failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  
  const resendVerification = async (email: string): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.resendVerification({ email });
    } catch (error) {
      console.error('Resend verification failed:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };
  
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        signUp,
        logout,
        checkAuth,
        verifyEmail,
        resendVerification
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};