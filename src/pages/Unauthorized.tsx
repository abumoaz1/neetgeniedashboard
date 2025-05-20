import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';

export default function Unauthorized() {
  const navigate = useNavigate();
  
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-gray-50">
      <div className="mx-auto flex max-w-md flex-col items-center space-y-6 text-center">
        <div className="rounded-full bg-red-100 p-4">
          <ShieldAlert className="h-12 w-12 text-red-500" />
        </div>
        
        <h1 className="text-4xl font-bold tracking-tighter">Access Denied</h1>
        
        <p className="text-muted-foreground">
          You don't have permission to access this page. This area is restricted to authorized personnel only.
        </p>
        
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-x-2 sm:space-y-0">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
          
          <Button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center justify-center"
          >
            <Home className="mr-2 h-4 w-4" />
            Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
