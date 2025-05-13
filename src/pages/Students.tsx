
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MoreHorizontal, Search, User, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const students = [
  {
    id: 1,
    name: "Emma Thompson",
    email: "emma@example.com",
    class: "10A",
    performance: "Excellent",
    attendance: "98%",
    status: "active",
  },
  {
    id: 2,
    name: "James Wilson",
    email: "james@example.com",
    class: "10A",
    performance: "Good",
    attendance: "92%",
    status: "active",
  },
  {
    id: 3,
    name: "Sophia Garcia",
    email: "sophia@example.com",
    class: "10B",
    performance: "Average",
    attendance: "85%",
    status: "active",
  },
  {
    id: 4,
    name: "Noah Martinez",
    email: "noah@example.com",
    class: "10B",
    performance: "Below Average",
    attendance: "78%",
    status: "at-risk",
  },
  {
    id: 5,
    name: "Olivia Johnson",
    email: "olivia@example.com",
    class: "10C",
    performance: "Excellent",
    attendance: "97%",
    status: "active",
  },
  {
    id: 6,
    name: "William Brown",
    email: "william@example.com",
    class: "10C",
    performance: "Good",
    attendance: "90%",
    status: "active",
  },
  {
    id: 7,
    name: "Ava Davis",
    email: "ava@example.com",
    class: "10D",
    performance: "Average",
    attendance: "88%",
    status: "active",
  },
  {
    id: 8,
    name: "Liam Miller",
    email: "liam@example.com",
    class: "10D",
    performance: "Below Average",
    attendance: "75%",
    status: "at-risk",
  },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("");
}

function getStatusColor(status: string) {
  switch (status) {
    case "active":
      return "bg-green-500";
    case "at-risk":
      return "bg-amber-500";
    default:
      return "bg-gray-500";
  }
}

function getPerformanceColor(performance: string) {
  switch (performance) {
    case "Excellent":
      return "bg-green-100 text-green-800 hover:bg-green-200";
    case "Good":
      return "bg-blue-100 text-blue-800 hover:bg-blue-200";
    case "Average":
      return "bg-yellow-100 text-yellow-800 hover:bg-yellow-200";
    case "Below Average":
      return "bg-red-100 text-red-800 hover:bg-red-200";
    default:
      return "bg-gray-100 text-gray-800 hover:bg-gray-200";
  }
}

export default function Students() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground">Manage your students</p>
        </div>
        <Button className="flex items-center gap-2">
          <UserPlus className="h-4 w-4" />
          <span>Add Student</span>
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search students..." className="pl-8 w-[300px]" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline">Filter</Button>
          <Button variant="outline">Sort</Button>
        </div>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Performance</TableHead>
              <TableHead>Attendance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-teacher-primary text-white text-xs">
                        {getInitials(student.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{student.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {student.email}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{student.class}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={getPerformanceColor(student.performance)}>
                    {student.performance}
                  </Badge>
                </TableCell>
                <TableCell>{student.attendance}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div
                      className={`h-2 w-2 rounded-full ${getStatusColor(student.status)}`}
                    />
                    <span className="capitalize">{student.status}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View Details</DropdownMenuItem>
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Message</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
