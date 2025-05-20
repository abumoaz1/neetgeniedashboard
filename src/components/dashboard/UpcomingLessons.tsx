
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

interface UpcomingLessonsProps {
  className?: string;
}

const lessons = [
  {
    id: 1,
    title: "Physics 101",
    time: "10:00 AM - 11:30 AM",
    date: "Today",
    class: "Class 10A",
    status: "upcoming",
  },
  {
    id: 2,
    title: "Chemistry Lab",
    time: "1:00 PM - 2:30 PM",
    date: "Today",
    class: "Class 9B",
    status: "upcoming",
  },
  {
    id: 3,
    title: "Mathematics",
    time: "9:00 AM - 10:30 AM",
    date: "Tomorrow",
    class: "Class 11C",
    status: "planned",
  },
  {
    id: 4,
    title: "Biology",
    time: "11:00 AM - 12:30 PM",
    date: "Tomorrow",
    class: "Class 10A",
    status: "planned",
  },
];

export default function UpcomingLessons({ className }: UpcomingLessonsProps) {
  return (
    <Card className={cn("hover:border-teacher-primary/20 transition-colors", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Upcoming Lessons</CardTitle>
        <Button variant="ghost" size="sm" className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          <span className="text-sm">View Calendar</span>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {lessons.map((lesson) => (
          <div
            key={lesson.id}
            className="flex items-center gap-3 p-3 rounded-md border bg-card hover:bg-muted/50 transition-colors"
          >
            <div className="bg-muted flex items-center justify-center h-10 w-10 rounded-md">
              <Calendar className="h-5 w-5 text-teacher-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">{lesson.title}</h4>
                <Badge
                  variant={lesson.status === "upcoming" ? "default" : "secondary"}
                  className="text-xs"
                >
                  {lesson.date}
                </Badge>
              </div>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xs text-muted-foreground">{lesson.time}</p>
                <p className="text-xs">{lesson.class}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>    </Card>
  );
}
