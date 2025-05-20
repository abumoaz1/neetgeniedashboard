
import { BarChart, BookOpen, Calendar, Loader2, Users } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import ActivityChart from "@/components/dashboard/ActivityChart";
import RecentActivity from "@/components/dashboard/RecentActivity";
import UpcomingLessons from "@/components/dashboard/UpcomingLessons";
import ChallengingTopics from "@/components/dashboard/ChallengingTopics";
import StudentPerformance from "@/components/dashboard/StudentPerformance";
import ClassroomSummary from "@/components/dashboard/ClassroomSummary";
import { useEffect, useState } from "react";
import dashboardService, { ClassroomStatistics } from "@/lib/dashboard";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [statistics, setStatistics] = useState<ClassroomStatistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const data = await dashboardService.getClassroomStatistics();
        setStatistics(data);
      } catch (error) {
        console.error("Failed to fetch classroom statistics:", error);
        toast({
          title: "Error",
          description: "Failed to load dashboard statistics. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatistics();
  }, [toast]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your teaching activities</p>
      </div>
      
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
          <span>Loading dashboard data...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">            <StatCard
              title="Total Students"
              value={statistics?.total_students?.toString() || "0"}
              description="Enrolled in your classes"
              icon={<Users className="h-4 w-4" />}
            />
            <StatCard
              title="Improving Students"
              value={statistics?.improvement_trends?.improving_students?.toString() || "0"}
              description="Students showing progress"
              icon={<BookOpen className="h-4 w-4" />}
              trend={
                statistics?.improvement_trends?.improving_students > 0
                  ? { value: (statistics?.improvement_trends?.improving_students / statistics?.total_students) * 100, isPositive: true }
                  : undefined
              }
            />
            <StatCard
              title="Declining Students"
              value={statistics?.improvement_trends?.declining_students?.toString() || "0"}
              description="Students needing attention"
              icon={<BarChart className="h-4 w-4" />}
              trend={
                statistics?.improvement_trends?.declining_students > 0 
                  ? { value: (statistics?.improvement_trends?.declining_students / statistics?.total_students) * 100, isPositive: false }
                  : undefined
              }            />
            <StatCard
              title="Student Engagement"
              value={statistics?.avg_active_days_per_month?.toFixed(1) || "0"}
              description="Avg. active days per month"
              icon={<Calendar className="h-4 w-4" />}
              trend={
                statistics?.avg_active_days_per_month > 0 
                  ? { value: Math.round((statistics?.avg_active_days_per_month / 30) * 100), isPositive: true }
                  : undefined
              }
            />
      </div>      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <ChallengingTopics topics={statistics?.most_challenging_topics || []} />
        <div className="col-span-2">
          <ActivityChart className="h-full" />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <ClassroomSummary 
          totalStudents={statistics?.total_students || 0}
          improvingStudents={statistics?.improvement_trends?.improving_students || 0}
          decliningStudents={statistics?.improvement_trends?.declining_students || 0}
          steadyStudents={statistics?.improvement_trends?.steady_students || 0}
          avgActivePerMonth={statistics?.avg_active_days_per_month || 0}
          className="md:col-span-1"
        />
        <StudentPerformance 
          topStudents={statistics?.top_performing_students || []}
          needsImprovementStudents={statistics?.needs_improvement || []}
          className="md:col-span-2"
        />
        <UpcomingLessons className="md:col-span-1" />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <RecentActivity className="md:col-span-4" />
      </div>
        </>
      )}
    </div>
  );
}
