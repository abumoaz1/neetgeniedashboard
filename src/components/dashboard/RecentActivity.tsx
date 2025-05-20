
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { cn } from "@/lib/utils";

interface RecentActivityProps {
  className?: string;
}

const activities = [
  {
    id: 1,
    user: { name: "Alex Johnson", avatar: "", initials: "AJ" },
    action: "submitted",
    subject: "Physics Quiz",
    time: "2 hours ago",
  },
  {
    id: 2,
    user: { name: "Maria Garcia", avatar: "", initials: "MG" },
    action: "completed",
    subject: "Chemistry Assignment",
    time: "3 hours ago",
  },
  {
    id: 3,
    user: { name: "James Wilson", avatar: "", initials: "JW" },
    action: "started",
    subject: "Biology Test",
    time: "5 hours ago",
  },
  {
    id: 4,
    user: { name: "Sarah Lee", avatar: "", initials: "SL" },
    action: "requested help on",
    subject: "Math Problem 3",
    time: "Yesterday",
  },
];

export default function RecentActivity({ className }: RecentActivityProps) {
  return (
    <Card className={cn("hover:border-teacher-primary/20 transition-colors", className)}>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={activity.user.avatar} />
              <AvatarFallback className="bg-muted text-xs">
                {activity.user.initials}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-0.5">
              <p className="text-sm">
                <span className="font-medium">{activity.user.name}</span>{" "}
                <span className="text-muted-foreground">{activity.action}</span>{" "}
                <span className="font-medium">{activity.subject}</span>
              </p>
              <p className="text-xs text-muted-foreground">{activity.time}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
