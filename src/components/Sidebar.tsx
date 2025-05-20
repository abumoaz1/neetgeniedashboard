
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  BarChart, BookOpen, Brain, Calendar, FileText, 
  GraduationCap, Layout, Settings, Shield, User, Users 
} from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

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
  const { user } = useAuth();
  
  const isAdmin = user?.role === 'admin';
  
  // Base sidebar items for all teacher & admin roles
  const baseSidebarItems = [
    { icon: Layout, label: "Dashboard", path: "/dashboard" },
    { icon: FileText, label: "Tests", path: "/tests" },
    { icon: GraduationCap, label: "Questions", path: "/questions" },
    { icon: BookOpen, label: "Materials", path: "/materials" },
  ];
  
  // Admin-only items
  const adminSidebarItems = [
    { icon: Users, label: "Manage Users", path: "/students" },
    { icon: Shield, label: "Admin Controls", path: "/admin/settings" },
  ];
  
  // Generate final sidebar items based on user role
  const sidebarItems = [
    ...baseSidebarItems,
    ...(isAdmin ? adminSidebarItems : [])
  ];

  return (
    <div
      className={cn(
        "h-screen bg-white border-r p-4 flex flex-col transition-all duration-300",
        isCollapsed ? "w-[80px]" : "w-[250px]"
      )}
    >      <div className="flex items-center justify-between mb-6">
        {!isCollapsed ? (
          <div className="flex items-center">
            <div className="h-8 w-8 bg-primary/10 rounded-md flex items-center justify-center mr-2">
              <GraduationCap size={20} className="text-primary" />
            </div>
            <h2 className="text-xl font-bold text-primary">NEET Genie</h2>
          </div>
        ) : (
          <div className="mx-auto h-8 w-8 bg-primary/10 rounded-md flex items-center justify-center">
            <GraduationCap size={20} className="text-primary" />
          </div>
        )}
        {!isCollapsed && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed ? "→" : "←"}
          </Button>
        )}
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
