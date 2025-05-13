
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  BarChart, BookOpen, Brain, Calendar, FileText, 
  GraduationCap, Layout, User, Users 
} from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  path: string;
  isActive: boolean;
}

function SidebarItem({ icon: Icon, label, path, isActive }: SidebarItemProps) {
  return (
    <Link to={path} className="w-full">
      <Button
        variant="ghost"
        className={cn(
          "w-full justify-start gap-3 mb-1",
          isActive && "bg-muted text-teacher-primary font-medium"
        )}
      >
        <Icon size={20} />
        <span>{label}</span>
      </Button>
    </Link>
  );
}

export default function Sidebar() {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  const sidebarItems = [
    { icon: Layout, label: "Dashboard", path: "/" },
    { icon: Users, label: "Students", path: "/students" },
    { icon: FileText, label: "Tests", path: "/tests" },
    { icon: GraduationCap, label: "Questions", path: "/questions" },
    { icon: Brain, label: "AI Questions", path: "/ai-questions" },
    { icon: BookOpen, label: "Materials", path: "/materials" },
    { icon: Calendar, label: "Study Plans", path: "/plans" },
  ];

  return (
    <div
      className={cn(
        "h-screen bg-white border-r p-4 flex flex-col transition-all duration-300",
        isCollapsed ? "w-[80px]" : "w-[250px]"
      )}
    >
      <div className="flex items-center justify-between mb-6">
        {!isCollapsed && (
          <h2 className="text-xl font-bold text-teacher-primary">TeacherHub</h2>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? "→" : "←"}
        </Button>
      </div>

      <div className="space-y-1">
        {sidebarItems.map((item) => (
          isCollapsed ? (
            <Link to={item.path} key={item.path} className="flex justify-center py-3">
              <item.icon
                size={24}
                className={cn(
                  "text-muted-foreground",
                  location.pathname === item.path && "text-teacher-primary"
                )}
              />
            </Link>
          ) : (
            <SidebarItem
              key={item.path}
              icon={item.icon}
              label={item.label}
              path={item.path}
              isActive={location.pathname === item.path}
            />
          )
        ))}
      </div>

      {!isCollapsed && (
        <div className="mt-auto pt-6 border-t">
          <div className="bg-accent/50 rounded-lg p-4">
            <h4 className="font-medium text-sm">Need Help?</h4>
            <p className="text-xs text-muted-foreground mt-1">
              Check our documentation or contact support
            </p>
            <Button variant="secondary" size="sm" className="mt-2 w-full">
              Support
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
