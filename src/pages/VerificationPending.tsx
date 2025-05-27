import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';

const VerificationPending = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { resendVerification } = useAuth();
  
  // Get email from location state (passed from registration form)
  const email = location.state?.email || '';
  const [isResending, setIsResending] = useState(false);
  
  const handleResendVerification = async () => {
    if (!email) {
      toast({
        title: 'Email not found',
        description: 'Please go back to the registration page and try again.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsResending(true);
    
    try {
      await resendVerification(email);
      
      toast({
        title: 'Verification email sent',
        description: 'Please check your inbox for the verification link',
        variant: 'default',
      });
    } catch (error) {
      console.error('Failed to resend verification email:', error);
      
      toast({
        title: 'Failed to resend verification',
        description: error instanceof Error ? error.message : 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsResending(false);
    }
  };
  
  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Verify Your Email</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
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
                className="text-primary"
              >
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </div>
          </div>
          
          <div className="text-center space-y-4">
            <h3 className="text-lg font-medium">Check your email</h3>
            
            <p className="text-muted-foreground">
              We've sent a verification link to:
            </p>
            
            <p className="font-medium break-all">
              {email || 'your email address'}
            </p>
          </div>
          
          <div className="bg-muted rounded-lg p-4 text-sm">
            <p className="mb-2">Please check your inbox and click on the verification link to complete your registration.</p>
            <p>If you don't see the email, check your spam folder or click the button below to resend it.</p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleResendVerification}
            disabled={isResending || !email}
          >
            {isResending ? 'Sending...' : 'Resend verification email'}
          </Button>
          
          <Button
            variant="link"
            className="w-full"
            onClick={() => navigate('/login')}
          >
            Back to login
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default VerificationPending;