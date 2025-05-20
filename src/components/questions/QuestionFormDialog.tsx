
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Question, CreateQuestionData, UpdateQuestionData } from "@/lib/questions";

interface QuestionFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  mode: "create" | "edit";
  initialData?: Question;
  testId?: number;
}

export default function QuestionFormDialog({
  isOpen,
  onClose,
  onSubmit,
  mode,
  initialData,
  testId,
}: QuestionFormDialogProps) {  
  const [formData, setFormData] = useState<Partial<CreateQuestionData>>({
    test_id: testId,
    question_title: "",
    option1: "",
    option2: "",
    option3: "",
    option4: "",
    right_answer: 1,
    category: "General",
    difficulty_level: "Easy",
    explanation: "",
  });

  useEffect(() => {
    if (mode === "edit" && initialData) {
      // If editing an existing question, use its data
      setFormData({
        ...initialData,
        test_id: initialData.test_id || testId,
      });
    } else if (testId) {
      // If creating a new question with a specified test
      setFormData(prev => ({
        ...prev,
        test_id: testId,
      }));
    } else {
      // Reset form when opening in create mode
      setFormData({
        question_title: "",
        option1: "",
        option2: "",
        option3: "",
        option4: "",
        right_answer: 1,
        category: "General",
        difficulty_level: "Easy",
        explanation: "",      });
    }
  }, [initialData, mode, isOpen, testId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleRightAnswerChange = (value: string) => {
    setFormData({
      ...formData,
      right_answer: parseInt(value),
    });
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (mode === "edit" && initialData) {
      // Include the ID for editing
      onSubmit({
        ...formData,
        id: initialData.id,
      });
    } else {
      // For creating, ensure test_id is included
      onSubmit({
        ...formData,
        test_id: formData.test_id || testId,
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Question" : "Edit Question"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create" 
              ? "Add a new question to your question bank." 
              : "Update your question details."}
          </DialogDescription>
        </DialogHeader>        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="question_title" className="text-right">
              Question
            </Label>
            <Textarea
              id="question_title"
              name="question_title"
              value={formData.question_title || ""}
              onChange={handleChange}
              className="col-span-3"
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="option1" className="text-right">
              Option 1
            </Label>
            <div className="col-span-3 flex gap-2">
              <Input
                id="option1"
                name="option1"
                value={formData.option1 || ""}
                onChange={handleChange}
                className="flex-grow"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="option2" className="text-right">
              Option 2
            </Label>
            <div className="col-span-3 flex gap-2">
              <Input
                id="option2"
                name="option2"
                value={formData.option2 || ""}
                onChange={handleChange}
                className="flex-grow"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="option3" className="text-right">
              Option 3
            </Label>
            <div className="col-span-3 flex gap-2">
              <Input
                id="option3"
                name="option3"
                value={formData.option3 || ""}
                onChange={handleChange}
                className="flex-grow"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="option4" className="text-right">
              Option 4
            </Label>
            <div className="col-span-3 flex gap-2">
              <Input
                id="option4"
                name="option4"
                value={formData.option4 || ""}
                onChange={handleChange}
                className="flex-grow"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label className="text-right">
              Correct Answer
            </Label>
            <RadioGroup 
              className="col-span-3 flex flex-row space-x-4"
              value={formData.right_answer?.toString() || "1"}
              onValueChange={handleRightAnswerChange}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="1" id="answer1" />
                <Label htmlFor="answer1">Option 1</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="2" id="answer2" />
                <Label htmlFor="answer2">Option 2</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="3" id="answer3" />
                <Label htmlFor="answer3">Option 3</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="4" id="answer4" />
                <Label htmlFor="answer4">Option 4</Label>
              </div>
            </RadioGroup>
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="difficulty_level" className="text-right">
              Difficulty
            </Label>
            <Select
              value={formData.difficulty_level || "Easy"}
              onValueChange={(value) => handleSelectChange("difficulty_level", value)}
            >
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                {["Easy", "Medium", "Hard"].map(level => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">
              Category
            </Label>
            <Select
              value={formData.category || "General"}
              onValueChange={(value) => handleSelectChange("category", value)}
            >
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {["Physics", "Chemistry", "Biology", "General"].map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="explanation" className="text-right">
              Explanation
            </Label>
            <Textarea
              id="explanation"
              name="explanation"
              value={formData.explanation || ""}
              onChange={handleChange}
              className="col-span-3"
              rows={3}
              placeholder="Explanation for the correct answer (optional)"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {mode === "create" ? "Create" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
