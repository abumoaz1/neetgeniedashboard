import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Sparkles, Loader2, ArrowLeft } from "lucide-react";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import QuestionFormDialog from "@/components/questions/QuestionFormDialog";
import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import AIQuestionGeneratorDialog from "@/components/questions/AIQuestionGeneratorDialog";
import { useToast } from "@/hooks/use-toast";
import { useSearchParams, useNavigate } from "react-router-dom";
import questionService, { Question, CreateQuestionData, UpdateQuestionData } from "@/lib/questions";
import testService, { Test } from "@/lib/tests";

export default function Questions() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedTest, setSelectedTest] = useState<Test | null>(null);
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const testId = searchParams.get('testId') ? Number(searchParams.get('testId')) : undefined;

  // Load questions and test data
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch questions
        const fetchedQuestions = await questionService.getQuestions(testId);
        setQuestions(fetchedQuestions);
        
        // If test ID is provided, fetch test details
        if (testId) {
          const fetchedTest = await testService.getTest(testId);
          setSelectedTest(fetchedTest);
        }
      } catch (error) {
        console.error("Error fetching questions:", error);
        toast({
          title: "Error",
          description: "Failed to load questions. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [testId, toast]);

  const handleCreate = async (newQuestionData: CreateQuestionData) => {
    try {
      const createdQuestion = await questionService.createQuestion({
        ...newQuestionData,
        test_id: testId || newQuestionData.test_id,
      });
      
      setQuestions([...questions, createdQuestion]);
      setIsCreateOpen(false);
      
      toast({
        title: "Success",
        description: "Question created successfully.",
      });
    } catch (error) {
      console.error("Error creating question:", error);
      toast({
        title: "Error",
        description: "Failed to create question. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = async (updatedQuestionData: UpdateQuestionData & { id: number }) => {
    try {
      const { id, ...data } = updatedQuestionData;
      const updatedQuestion = await questionService.updateQuestion(id, data);
      
      setQuestions(questions.map(question => 
        question.id === id ? updatedQuestion : question
      ));
      
      setIsEditOpen(false);
      setCurrentQuestion(null);
      
      toast({
        title: "Success",
        description: "Question updated successfully.",
      });
    } catch (error) {
      console.error("Error updating question:", error);
      toast({
        title: "Error",
        description: "Failed to update question. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!currentQuestion) return;
    
    try {
      await questionService.deleteQuestion(currentQuestion.id);
      
      setQuestions(questions.filter(question => question.id !== currentQuestion.id));
      setIsDeleteOpen(false);
      setCurrentQuestion(null);
      
      toast({
        title: "Success",
        description: "Question deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting question:", error);
      toast({
        title: "Error",
        description: "Failed to delete question. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleQuestionsGenerated = async (newQuestions: CreateQuestionData[]) => {
    if (!newQuestions || newQuestions.length === 0) return;
    
    try {
      // Add test_id to all generated questions if we're in a specific test
      const questionsWithTestId = newQuestions.map(q => ({
        ...q,
        test_id: testId || q.test_id,
      }));
      
      const result = await questionService.createQuestionBatch(questionsWithTestId);
      
      // Reload questions to get the server-generated IDs and complete data
      const updatedQuestions = await questionService.getQuestions(testId);
      setQuestions(updatedQuestions);
      
      toast({
        title: "Questions Generated",
        description: `${result.total_created} questions were added successfully.`,
      });
      
      setIsAIGeneratorOpen(false);
    } catch (error) {
      console.error("Error generating questions:", error);
      toast({
        title: "Error",
        description: "Failed to generate questions. Please try again.",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (question: Question) => {
    setCurrentQuestion(question);
    setIsEditOpen(true);
  };

  const openDeleteDialog = (question: Question) => {
    setCurrentQuestion(question);
    setIsDeleteOpen(true);
  };

  // Get the correct answer option text based on right_answer index (1-based)
  const getCorrectAnswer = (question: Question) => {
    if (!question.right_answer) return "Not set";
    
    switch (question.right_answer) {
      case 1: return question.option1;
      case 2: return question.option2;
      case 3: return question.option3;
      case 4: return question.option4;
      default: return "Not set";
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          {selectedTest && (
            <Button 
              variant="outline" 
              onClick={() => navigate('/tests')}
              className="flex items-center gap-1"
            >
              <ArrowLeft size={16} /> Back to Tests
            </Button>
          )}
          <h1 className="text-3xl font-bold text-gray-900">
            {selectedTest ? `Questions for ${selectedTest.title}` : "Question Management"}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setIsAIGeneratorOpen(true)} variant="outline">
            <Sparkles className="mr-2" size={16} />
            AI Generate Questions
          </Button>
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2" size={16} /> Create Question
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {selectedTest 
              ? `Questions for ${selectedTest.title}` 
              : "All Questions"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading questions...</span>
            </div>          ) : questions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No questions available. Create your first question to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Question</TableHead>
                  <TableHead>Correct Answer</TableHead>
                  <TableHead>Difficulty</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {questions.map((question) => (
                  <TableRow key={question.id}>
                    <TableCell className="font-medium max-w-xs truncate">{question.question_title}</TableCell>
                    <TableCell>{getCorrectAnswer(question)}</TableCell>
                    <TableCell>{question.difficulty_level}</TableCell>
                    <TableCell>{question.category}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(question)}>
                          <Edit size={16} />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => openDeleteDialog(question)}>
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>            </Table>
          )}
        </CardContent>
      </Card>
      
      <QuestionFormDialog 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
        onSubmit={handleCreate} 
        mode="create"
        testId={testId}
      />
      
      {currentQuestion && (
        <QuestionFormDialog 
          isOpen={isEditOpen} 
          onClose={() => setIsEditOpen(false)} 
          onSubmit={handleEdit} 
          mode="edit" 
          initialData={currentQuestion}
          testId={testId}
        />
      )}
      
      <DeleteConfirmationDialog 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Question"
        description="Are you sure you want to delete this question? This action cannot be undone."
      />

      <AIQuestionGeneratorDialog
        isOpen={isAIGeneratorOpen}
        onClose={() => setIsAIGeneratorOpen(false)}
        onQuestionsGenerated={handleQuestionsGenerated}
        testId={testId}
      />
    </div>
  );
}
