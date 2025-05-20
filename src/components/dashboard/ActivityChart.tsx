
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { cn } from "@/lib/utils";

interface ActivityChartProps {
  className?: string;
}

const data = [
  { name: "Mon", tests: 4, assignments: 2, completions: 1 },
  { name: "Tue", tests: 3, assignments: 5, completions: 3 },
  { name: "Wed", tests: 2, assignments: 6, completions: 4 },
  { name: "Thu", tests: 5, assignments: 3, completions: 2 },
  { name: "Fri", tests: 6, assignments: 4, completions: 3 },
  { name: "Sat", tests: 1, assignments: 2, completions: 1 },
  { name: "Sun", tests: 0, assignments: 1, completions: 0 },
];

export default function ActivityChart({ className }: ActivityChartProps) {
  return (
    <Card className={cn("hover:border-teacher-primary/20 transition-colors", className)}>
      <CardHeader>
        <CardTitle>Weekly Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 30,
              left: 0,
              bottom: 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area
              type="monotone"
              dataKey="tests"
              stackId="1"
              stroke="#8B5CF6"
              fill="#8B5CF6"
              fillOpacity={0.6}
            />
            <Area
              type="monotone"
              dataKey="assignments"
              stackId="1"
              stroke="#7E69AB"
              fill="#7E69AB"
              fillOpacity={0.6}
            />
            <Area
              type="monotone"
              dataKey="completions"
              stackId="1"
              stroke="#E5DEFF"
              fill="#E5DEFF"
              fillOpacity={0.6}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
