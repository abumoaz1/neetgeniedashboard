
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, Sparkles } from "lucide-react";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import QuestionFormDialog from "@/components/questions/QuestionFormDialog";
import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import AIQuestionGeneratorDialog from "@/components/questions/AIQuestionGeneratorDialog";
import { useToast } from "@/hooks/use-toast";

// Mock data - would be replaced with real API data
const initialQuestions = [
  { 
    id: "1", 
    text: "What is 2+2?", 
    difficulty: "Easy", 
    subject: "Mathematics",
    options: [
      { id: "1", text: "4", isCorrect: true },
      { id: "2", text: "3", isCorrect: false },
      { id: "3", text: "5", isCorrect: false },
      { id: "4", text: "2", isCorrect: false },
    ] 
  },
  { 
    id: "2", 
    text: "Define photosynthesis.", 
    difficulty: "Medium", 
    subject: "Science",
    options: [
      { id: "1", text: "Process by which plants make their own food", isCorrect: true },
      { id: "2", text: "Process of digestion in animals", isCorrect: false },
      { id: "3", text: "Process of water evaporation", isCorrect: false },
      { id: "4", text: "Chemical reaction in laboratories", isCorrect: false },
    ]
  },
  { 
    id: "3", 
    text: "Who wrote 'Romeo and Juliet'?", 
    difficulty: "Easy", 
    subject: "Literature",
    options: [
      { id: "1", text: "William Shakespeare", isCorrect: true },
      { id: "2", text: "Charles Dickens", isCorrect: false },
      { id: "3", text: "Jane Austen", isCorrect: false },
      { id: "4", text: "Mark Twain", isCorrect: false },
    ]
  },
];

export default function Questions() {
  const [questions, setQuestions] = useState(initialQuestions);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<any>(null);
  const { toast } = useToast();

  const handleCreate = (newQuestion: any) => {
    const questionWithId = { ...newQuestion, id: Date.now().toString() };
    setQuestions([...questions, questionWithId]);
    setIsCreateOpen(false);
  };

  const handleEdit = (updatedQuestion: any) => {
    setQuestions(questions.map(question => 
      question.id === updatedQuestion.id ? updatedQuestion : question
    ));
    setIsEditOpen(false);
    setCurrentQuestion(null);
  };

  const handleDelete = () => {
    setQuestions(questions.filter(question => question.id !== currentQuestion.id));
    setIsDeleteOpen(false);
    setCurrentQuestion(null);
  };

  const handleQuestionsGenerated = (newQuestions: any[]) => {
    if (newQuestions && newQuestions.length > 0) {
      setQuestions([...questions, ...newQuestions]);
      toast({
        title: "Questions Added",
        description: `${newQuestions.length} questions were added to your question bank.`,
      });
    }
  };

  const openEditDialog = (question: any) => {
    setCurrentQuestion(question);
    setIsEditOpen(true);
  };

  const openDeleteDialog = (question: any) => {
    setCurrentQuestion(question);
    setIsDeleteOpen(true);
  };

  // Find the correct answer for display in the table
  const getCorrectAnswer = (question: any) => {
    if (!question.options) return "Not set";
    const correctOption = question.options.find((opt: any) => opt.isCorrect);
    return correctOption ? correctOption.text : "Not set";
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Question Management</h1>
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
          <CardTitle>All Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Question</TableHead>
                <TableHead>Correct Answer</TableHead>
                <TableHead>Difficulty</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {questions.map((question) => (
                <TableRow key={question.id}>
                  <TableCell className="font-medium max-w-xs truncate">{question.text}</TableCell>
                  <TableCell>{getCorrectAnswer(question)}</TableCell>
                  <TableCell>{question.difficulty}</TableCell>
                  <TableCell>{question.subject}</TableCell>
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
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <QuestionFormDialog 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
        onSubmit={handleCreate} 
        mode="create" 
      />
      
      {currentQuestion && (
        <QuestionFormDialog 
          isOpen={isEditOpen} 
          onClose={() => setIsEditOpen(false)} 
          onSubmit={handleEdit} 
          mode="edit" 
          initialData={currentQuestion} 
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
      />
    </div>
  );
}
