
import { BarChart, BookOpen, Calendar, Users } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import ActivityChart from "@/components/dashboard/ActivityChart";
import RecentActivity from "@/components/dashboard/RecentActivity";
import UpcomingLessons from "@/components/dashboard/UpcomingLessons";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your teaching activities</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value="128"
          description="Across 5 classes"
          icon={<Users className="h-4 w-4" />}
          trend={{ value: 12, isPositive: true }}
        />
        <StatCard
          title="Tests Created"
          value="24"
          description="Last 30 days"
          icon={<BookOpen className="h-4 w-4" />}
          trend={{ value: 8, isPositive: true }}
        />
        <StatCard
          title="Completion Rate"
          value="87%"
          description="Test submissions"
          icon={<BarChart className="h-4 w-4" />}
          trend={{ value: 5, isPositive: true }}
        />
        <StatCard
          title="Study Plans"
          value="9"
          description="Active plans"
          icon={<Calendar className="h-4 w-4" />}
          trend={{ value: 2, isPositive: false }}
        />
      </div>
      
      <div className="grid grid-cols-4 gap-4">
        <ActivityChart />
      </div>
      
      <div className="grid grid-cols-4 gap-4">
        <RecentActivity />
        <UpcomingLessons />
      </div>
    </div>
  );
}
