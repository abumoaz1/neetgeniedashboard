import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreateQuestionData } from "@/lib/questions";
import { AlertCircle, ArrowRight, Check, Loader2, XCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AIGeneratedQuestionsSelectionProps {
  questions: any[];
  testId?: number;
  isSubmitting: boolean;
  onSubmitSelected: (selectedQuestions: CreateQuestionData[]) => void;
  onCancel: () => void;
}

export default function AIGeneratedQuestionsSelection({
  questions,
  testId,
  isSubmitting,
  onSubmitSelected,
  onCancel
}: AIGeneratedQuestionsSelectionProps) {
  const [selectedQuestions, setSelectedQuestions] = useState<Record<string, boolean>>(
    Object.fromEntries(questions.map(q => [q.id, true]))
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  
  // Reset selection when questions change
  useEffect(() => {
    setSelectedQuestions(Object.fromEntries(questions.map(q => [q.id, true])));
  }, [questions]);
  
    // Convert AI generated questions to the format expected by the API
  const mapToApiFormat = (question: any): CreateQuestionData => {
    // Check if the question object has the required fields
    if (!question.text) {
      console.warn('Question missing text field:', question);
    }
    
    // Ensure we have at least 4 options
    const options = [...(question.options || [])];
    while (options.length < 4) {
      options.push({ id: `${options.length + 1}`, text: `Option ${options.length + 1}`, isCorrect: false });
    }
    
    // Get the correct option index (1-based)
    const correctOptionIndex = options.findIndex(opt => opt.isCorrect) + 1;
    
    return {
      test_id: testId || 0,
      question_title: question.text || "Untitled Question",
      option1: options[0]?.text || "",
      option2: options[1]?.text || "",
      option3: options[2]?.text || "",
      option4: options[3]?.text || "",
      right_answer: correctOptionIndex || 1,
      category: question.subject || "General",
      difficulty_level: question.difficulty || "Medium",
      explanation: question.explanation || "",
    };
  };
  
  const handleSelectAll = (checked: boolean) => {
    setSelectedQuestions(
      Object.fromEntries(questions.map(q => [q.id, checked]))
    );
  };

  const handleSelect = (id: string, checked: boolean) => {
    setSelectedQuestions({
      ...selectedQuestions,
      [id]: checked
    });
  };
    const handleSubmit = () => {
    const selectedIds = Object.entries(selectedQuestions)
      .filter(([_, isSelected]) => isSelected)
      .map(([id]) => id);
    
    // Validate that at least one question is selected
    if (selectedIds.length === 0) {
      setValidationError('Please select at least one question to continue.');
      return;
    }
    
    setValidationError(null);
    
    const selectedQuestionObjects = questions
      .filter(q => selectedIds.includes(q.id))
      .map(mapToApiFormat);
      
    onSubmitSelected(selectedQuestionObjects);
  };
  
  const selectedCount = Object.values(selectedQuestions).filter(Boolean).length;
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Review AI Generated Questions</CardTitle>
        <CardDescription>
          Select the questions you want to add to {testId ? "this test" : "your question bank"}.
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="select-all" 
              checked={selectedCount === questions.length}
              onCheckedChange={(checked) => handleSelectAll(!!checked)}
            />
            <label htmlFor="select-all" className="text-sm font-medium">
              Select All ({selectedCount}/{questions.length})
            </label>
          </div>
          
          <Badge variant="outline" className="ml-auto">
            {selectedCount} Selected
          </Badge>
        </div>
        
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"></TableHead>
                <TableHead>Question</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead>Answer</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {questions.map((question) => {
                const correctOption = question.options.find(opt => opt.isCorrect);
                
                return (
                  <TableRow key={question.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedQuestions[question.id] || false}
                        onCheckedChange={(checked) => handleSelect(question.id, !!checked)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{question.text}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Options: {question.options.map(o => o.text).join(" | ")}
                      </div>
                    </TableCell>
                    <TableCell>{question.subject || "General"}</TableCell>
                    <TableCell>
                      <Badge variant={
                        question.difficulty === "Hard" ? "destructive" :
                        question.difficulty === "Medium" ? "default" : "outline"
                      }>
                        {question.difficulty || "Medium"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-green-600 font-medium">
                        {correctOption?.text || "Not specified"}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onCancel}>
          <XCircle className="mr-2 h-4 w-4" />
          Cancel
        </Button>
        
        <Button 
          onClick={handleSubmit} 
          disabled={selectedCount === 0 || isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Check className="mr-2 h-4 w-4" />
              Add {selectedCount} Question{selectedCount !== 1 ? 's' : ''}
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
