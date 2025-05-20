import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight, ArrowDownRight, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Student {
  id: number;
  name: string;
  avg_score: number;
}

interface StudentPerformanceProps {
  topStudents: Student[];
  needsImprovementStudents: Student[];
  className?: string;
}

export default function StudentPerformance({ 
  topStudents = [], 
  needsImprovementStudents = [], 
  className 
}: StudentPerformanceProps) {
  // Get the initials of a name for the avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase();
  };

  return (
    <Card className={cn("hover:border-teacher-primary/20 transition-colors", className)}>
      <CardHeader>
        <CardTitle className="text-md font-medium">Student Performance</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="top" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="top" className="flex items-center gap-2">
              <ArrowUpRight className="h-4 w-4 text-green-500" />
              <span>Top Performing</span>
            </TabsTrigger>
            <TabsTrigger value="improvement" className="flex items-center gap-2">
              <ArrowDownRight className="h-4 w-4 text-amber-500" />
              <span>Needs Improvement</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="top" className="space-y-4">
            {topStudents.length > 0 ? (
              topStudents.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-3 rounded-md border hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-green-100 text-green-600">
                        {getInitials(student.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-xs text-muted-foreground">Student ID: {student.id}</p>
                    </div>
                  </div>
                  <div>
                    <span className="px-2 py-1 rounded bg-green-100 text-green-600 text-sm font-medium">
                      {student.avg_score.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <User className="h-12 w-12 stroke-1 mb-2" />
                <p>No student data available</p>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="improvement" className="space-y-4">
            {needsImprovementStudents.length > 0 ? (
              needsImprovementStudents.map((student) => (
                <div key={student.id} className="flex items-center justify-between p-3 rounded-md border hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-amber-100 text-amber-600">
                        {getInitials(student.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-xs text-muted-foreground">Student ID: {student.id}</p>
                    </div>
                  </div>
                  <div>
                    <span className="px-2 py-1 rounded bg-amber-100 text-amber-600 text-sm font-medium">
                      {student.avg_score.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <User className="h-12 w-12 stroke-1 mb-2" />
                <p>No student data available</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
