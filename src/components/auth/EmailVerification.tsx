import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type VerificationStatus = 'loading' | 'success' | 'error' | 'need_email';

const EmailVerification = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { verifyEmail } = useAuth();
  const [status, setStatus] = useState<VerificationStatus>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [emailInput, setEmailInput] = useState('');
  
  // Get email and token from URL params
  const email = searchParams.get('email');
  const token = searchParams.get('token');
  
  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('Invalid verification link. Missing token.');
      return;
    }
    
    if (!email) {
      // If no email in URL but token is present, prompt for email
      setStatus('need_email');
      return;
    }
    
    const verifyUserEmail = async () => {
      try {
        await verifyEmail({ email, token });
        setStatus('success');
        
        toast({
          title: 'Email verified successfully',
          description: 'Your account has been activated.',
          variant: 'default',
        });
      } catch (error) {
        console.error('Email verification failed:', error);
        setStatus('error');
        setErrorMessage(error instanceof Error ? error.message : 'Verification failed. Please try again.');
        
        toast({
          title: 'Verification failed',
          description: error instanceof Error ? error.message : 'An unexpected error occurred',
          variant: 'destructive',
        });
      }
    };
      verifyUserEmail();
  }, [email, token, verifyEmail, toast]);
  
  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!emailInput.trim()) {
      toast({
        title: 'Email required',
        description: 'Please enter your email address to verify your account',
        variant: 'destructive',
      });
      return;
    }
    
    if (!token) {
      setErrorMessage('Missing verification token.');
      return;
    }
    
    setStatus('loading');
    
    try {
      await verifyEmail({ email: emailInput, token });
      setStatus('success');
      
      toast({
        title: 'Email verified successfully',
        description: 'Your account has been activated.',
        variant: 'default',
      });
    } catch (error) {
      console.error('Email verification failed:', error);
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Verification failed. Please try again.');
      
      toast({
        title: 'Verification failed',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: 'destructive',
      });
    }
  };
  
  const getContent = () => {
    switch (status) {
      case 'loading':
        return (
          <div className="text-center py-4">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Verifying your email address...</p>
          </div>
        );
      
      case 'need_email':
        return (
          <div className="space-y-4">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-blue-600"
                >
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </div>
            </div>
            <p className="text-center mb-4">
              Please enter the email address associated with your account to complete verification.
            </p>
            <form onSubmit={handleSubmitEmail} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Verify My Email
              </Button>
            </form>
          </div>
        );
        
      case 'success':
        return (
          <>
            <div className="flex justify-center mb-6">
              <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-green-600"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
            </div>
            <p className="text-center mb-4">
              Your email has been verified successfully. You can now access your dashboard.
            </p>
            <Button 
              className="w-full" 
              onClick={() => navigate('/dashboard')}
            >
              Go to dashboard
            </Button>
          </>
        );
        
      case 'error':
        return (
          <>
            <div className="flex justify-center mb-6">
              <div className="h-16 w-16 bg-red-100 rounded-full flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-red-600"
                >
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
              </div>
            </div>
            <p className="text-center mb-2 font-medium">Verification Failed</p>
            <p className="text-center text-muted-foreground mb-4">{errorMessage}</p>
            <Button 
              variant="outline" 
              className="w-full mb-2" 
              onClick={() => navigate('/verification-pending')}
            >
              Try Again
            </Button>
            <Button 
              variant="link" 
              className="w-full" 
              onClick={() => navigate('/login')}
            >
              Back to login
            </Button>
          </>
        );
    }
  };
  
  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Email Verification</CardTitle>
        </CardHeader>
        <CardContent>
          {getContent()}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailVerification;