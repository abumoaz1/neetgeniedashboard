// Error handling utilities for API requests
import { toast } from '@/hooks/use-toast';

/**
 * Standard error response from the backend
 */
export interface ApiErrorResponse {
  message?: string;
  error?: string;
  statusCode?: number;
  errors?: Array<{ message: string; field?: string }>;
}

/**
 * Extract a user-friendly error message from an API error response
 */
export const getErrorMessage = (error: unknown): string => {
  // Case 1: Error is an API response with a message
  if (typeof error === 'object' && error !== null) {
    const err = error as any;
    
    // Try to get message from standard API error format
    if (err.response?.data?.message) {
      return err.response.data.message;
    }
    
    // Try to get message from standard API error format (error field)
    if (err.response?.data?.error) {
      return err.response.data.error;
    }
    
    // Try to get message from errors array
    if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
      const errorMessages = err.response.data.errors
        .map((e: any) => e.message || e.error || String(e))
        .filter(Boolean);
      
      if (errorMessages.length > 0) {
        return errorMessages.join('. ');
      }
    }
    
    // Try to get message directly from error object
    if (err.message) {
      // Clean up common prefixes like "Error: " or "Request failed with status code "
      return err.message
        .replace(/^Error:\s+/i, '')
        .replace(/^Request failed with status code \d+:?\s*/i, '');
    }
  }
  
  // Case 2: Error is a string
  if (typeof error === 'string') {
    return error;
  }
  
  // Fallback for unknown error formats
  return 'An unexpected error occurred. Please try again.';
};

/**
 * Display an error using toast notification
 */
export const showErrorToast = (error: unknown, title = 'Error'): void => {
  const message = getErrorMessage(error);
  toast({
    title,
    description: message,
    variant: 'destructive',
  });
};

/**
 * Handle common API errors
 */
export const handleApiError = (error: unknown, customTitle?: string): string => {
  const message = getErrorMessage(error);
  showErrorToast(error, customTitle || 'Error');
  return message;
};

export default {
  getErrorMessage,
  showErrorToast,
  handleApiError
};