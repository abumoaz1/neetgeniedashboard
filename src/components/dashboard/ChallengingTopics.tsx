import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Target } from "lucide-react";

interface ChallengingTopic {
  subject: string;
  topic: string;
  avg_score: number;
}

interface ChallengingTopicsProps {
  topics: ChallengingTopic[];
}

export default function ChallengingTopics({ topics = [] }: ChallengingTopicsProps) {
  // Sort topics by average score (lowest first)
  const sortedTopics = [...topics].sort((a, b) => a.avg_score - b.avg_score);

  return (
    <Card className="col-span-2">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-md font-medium">
          Challenging Topics
        </CardTitle>
        <Target className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Subject</TableHead>
              <TableHead>Topic</TableHead>
              <TableHead className="text-right">Avg. Score (%)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTopics.length > 0 ? (
              sortedTopics.map((topic, index) => (
                <TableRow key={index}>
                  <TableCell>{topic.subject}</TableCell>
                  <TableCell>{topic.topic}</TableCell>
                  <TableCell className="text-right">
                    <span 
                      className={topic.avg_score < 40 ? "text-red-500" : 
                                topic.avg_score < 70 ? "text-orange-500" : 
                                "text-green-600"}
                    >
                      {topic.avg_score.toFixed(1)}%
                    </span>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">
                  No data available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
