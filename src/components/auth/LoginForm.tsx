import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const LoginForm = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const authResponse = await login(formData);
      
      // Additional check for teacher/admin role
      if (authResponse.user.role === 'teacher') {
        toast({
          title: 'Teacher Login Successful',
          description: `Welcome back, ${authResponse.user.name}!`,
          variant: 'default',
        });
      } else if (authResponse.user.role === 'admin') {
        toast({
          title: 'Administrator Login Successful',
          description: `Welcome back, ${authResponse.user.name}!`,
          variant: 'default',
        });
      } else {
        // This shouldn't happen due to checks in auth service
        toast({
          title: 'Access Denied',
          description: 'Only teachers and administrators can access this dashboard',
          variant: 'destructive',
        });
        return;
      }
      
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      
      // Enhanced error messages
      let errorMessage = 'Invalid email or password';
      if (error instanceof Error) {
        if (error.message.includes('Access denied')) {
          errorMessage = error.message;
        } else if (error.message.includes('401')) {
          errorMessage = 'Invalid credentials. Please check your email and password.';
        } else if (error.message.includes('Network')) {
          errorMessage = 'Network error. Please check your connection and try again.';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: 'Login Failed',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <Card className="w-[400px] shadow-lg">
      <CardHeader className="pb-4">
        <div className="w-full flex justify-center mb-4">
          <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
          </div>
        </div>
        <CardTitle className="text-2xl text-center">NEET Genie Dashboard</CardTitle>
        <CardDescription className="text-center">
          Teacher &amp; Administrator Login
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="teacher@neetgenie.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>      </CardContent>
        <CardFooter className="flex flex-col space-y-4 pt-2">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Authenticating...
              </span>
            ) : (
              'Login to Dashboard'
            )}
          </Button>
          
          <div className="flex justify-between text-sm">
            <Button variant="link" className="p-0" onClick={() => navigate('/register')}>
              Create account
            </Button>
            <Button variant="link" className="p-0" onClick={() => navigate('/forgot-password')}>
              Forgot password?
            </Button>
          </div>
          
          <div className="text-sm text-center text-muted-foreground">
            Only authorized teachers and administrators can access this dashboard
          </div>
        </CardFooter>
      </form>
    </Card>
  );
};

export default LoginForm;
