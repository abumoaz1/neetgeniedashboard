import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserCircle, TrendingUp, TrendingDown, Minus, BarChart3 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ClassroomSummaryProps {
  totalStudents: number;
  improvingStudents: number;
  decliningStudents: number;
  steadyStudents: number;
  avgActivePerMonth: number;
  className?: string;
}

export default function ClassroomSummary({
  totalStudents = 0,
  improvingStudents = 0,
  decliningStudents = 0,
  steadyStudents = 0,
  avgActivePerMonth = 0,
  className
}: ClassroomSummaryProps) {
  // Calculate percentages for the progress bars
  const improvingPercentage = Math.round((improvingStudents / totalStudents) * 100) || 0;
  const decliningPercentage = Math.round((decliningStudents / totalStudents) * 100) || 0;
  const steadyPercentage = Math.round((steadyStudents / totalStudents) * 100) || 0;
  
  // Calculate activity level as percentage of a month (30 days)
  const activityPercentage = Math.min(100, Math.round((avgActivePerMonth / 30) * 100)) || 0;

  return (
    <Card className={cn("hover:border-teacher-primary/20 transition-colors", className)}>
      <CardHeader>
        <CardTitle className="text-md font-medium">Classroom Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <UserCircle className="h-5 w-5 text-violet-500" />
              <span className="font-medium">Total Students:</span>
            </div>
            <span className="font-bold text-lg">{totalStudents}</span>
          </div>
        </div>
        
        <div className="space-y-3">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-gray-500" />
            <span>Performance Trends</span>
          </h4>
          
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Improving</span>
                </div>
                <span className="text-sm font-medium">{improvingStudents} ({improvingPercentage}%)</span>
              </div>
              <Progress value={improvingPercentage} className="h-2 bg-muted" indicatorClassName="bg-green-500" />
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-red-500" />
                  <span className="text-sm">Declining</span>
                </div>
                <span className="text-sm font-medium">{decliningStudents} ({decliningPercentage}%)</span>
              </div>
              <Progress value={decliningPercentage} className="h-2 bg-muted" indicatorClassName="bg-red-500" />
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Minus className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">Steady</span>
                </div>
                <span className="text-sm font-medium">{steadyStudents} ({steadyPercentage}%)</span>
              </div>
              <Progress value={steadyPercentage} className="h-2 bg-muted" indicatorClassName="bg-gray-500" />
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-medium">Monthly Activity Level</h4>
            <span className="text-sm font-medium">{avgActivePerMonth.toFixed(1)} days/month</span>
          </div>
          <Progress value={activityPercentage} className="h-2 bg-muted" indicatorClassName="bg-blue-500" />
          <p className="text-xs text-muted-foreground">
            {activityPercentage < 20 
              ? "Low engagement. Consider more interactive activities."
              : activityPercentage < 50
              ? "Moderate engagement. Looking good, but could be improved."
              : "High engagement. Students are very active!"}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
