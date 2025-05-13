
import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Loader2, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AIQuestionGeneratorDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onQuestionsGenerated: (questions: any[]) => void;
}

// Form schema for extracting MCQs
const extractSchema = z.object({
  file: z.instanceof(File),
  task_type: z.literal("extract_mcqs"),
  save_to_db: z.boolean().optional().default(true),
});

// Form schema for generating new questions
const generateSchema = z.object({
  file: z.instanceof(File),
  task_type: z.literal("generate_new_questions"),
  target_subject: z.string().min(1, "Subject is required"),
  target_chapter: z.string().min(1, "Chapter/topic is required"),
  target_difficulty: z.enum(["Easy", "Medium", "Hard"]),
  num_questions: z.coerce
    .number()
    .int()
    .min(1, "Minimum 1 question")
    .max(45, "Maximum 45 questions"),
  save_to_db: z.boolean().optional().default(true),
});

export default function AIQuestionGeneratorDialog({
  isOpen,
  onClose,
  onQuestionsGenerated,
}: AIQuestionGeneratorDialogProps) {
  const [activeTab, setActiveTab] = useState<"extract" | "generate">("extract");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  // Extract form
  const extractForm = useForm<z.infer<typeof extractSchema>>({
    resolver: zodResolver(extractSchema),
    defaultValues: {
      task_type: "extract_mcqs",
      save_to_db: true,
    },
  });
  
  // Generate form
  const generateForm = useForm<z.infer<typeof generateSchema>>({
    resolver: zodResolver(generateSchema),
    defaultValues: {
      task_type: "generate_new_questions",
      target_subject: "",
      target_chapter: "",
      target_difficulty: "Medium",
      num_questions: 5,
      save_to_db: true,
    },
  });
  
  // This would connect to an AI service in a real app
  const simulateAIGeneration = (formData: any) => {
    return new Promise<any[]>((resolve) => {
      // Simulate API delay
      setTimeout(() => {
        // Generate sample questions based on form data
        const sampleQuestions = Array(formData.task_type === "extract_mcqs" ? 3 : formData.num_questions || 5)
          .fill(0)
          .map((_, i) => ({
            id: `ai-${Date.now()}-${i}`,
            text: formData.task_type === "extract_mcqs" 
              ? `Extracted question #${i+1} from ${formData.file.name}`
              : `${formData.target_subject} question #${i+1} about ${formData.target_chapter}`,
            difficulty: formData.target_difficulty || "Medium",
            subject: formData.target_subject || "General",
            options: [
              { id: "1", text: "Option A", isCorrect: i % 4 === 0 },
              { id: "2", text: "Option B", isCorrect: i % 4 === 1 },
              { id: "3", text: "Option C", isCorrect: i % 4 === 2 },
              { id: "4", text: "Option D", isCorrect: i % 4 === 3 },
            ]
          }));
        resolve(sampleQuestions);
      }, 2000); // Simulate 2 second API call
    });
  };
  
  const onExtractSubmit = async (data: z.infer<typeof extractSchema>) => {
    setIsLoading(true);
    try {
      console.log("Extracting MCQs with data:", data);
      // In a real app, you would call your AI backend here
      const questions = await simulateAIGeneration(data);
      onQuestionsGenerated(questions);
      toast({
        title: "Questions Extracted",
        description: `${questions.length} questions were extracted successfully.`,
      });
      onClose();
    } catch (error) {
      console.error("Error extracting questions:", error);
      toast({
        variant: "destructive",
        title: "Extraction failed",
        description: "There was an error extracting questions. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const onGenerateSubmit = async (data: z.infer<typeof generateSchema>) => {
    setIsLoading(true);
    try {
      console.log("Generating questions with data:", data);
      // In a real app, you would call your AI backend here
      const questions = await simulateAIGeneration(data);
      onQuestionsGenerated(questions);
      toast({
        title: "Questions Generated",
        description: `${questions.length} questions were generated successfully.`,
      });
      onClose();
    } catch (error) {
      console.error("Error generating questions:", error);
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: "There was an error generating questions. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>AI Question Generator</DialogTitle>
          <DialogDescription>
            Extract questions from documents or generate new questions using AI.
          </DialogDescription>
        </DialogHeader>

        <Tabs 
          value={activeTab} 
          onValueChange={(value) => setActiveTab(value as "extract" | "generate")}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="extract">Extract MCQs</TabsTrigger>
            <TabsTrigger value="generate">Generate Questions</TabsTrigger>
          </TabsList>
          
          <TabsContent value="extract" className="space-y-4 py-4">
            <Form {...extractForm}>
              <form onSubmit={extractForm.handleSubmit(onExtractSubmit)} className="space-y-4">
                <FormField
                  control={extractForm.control}
                  name="file"
                  render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Upload Document</FormLabel>
                      <FormControl>
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                          <Label htmlFor="extract-file" className="sr-only">
                            Upload PDF or Image
                          </Label>
                          <Input
                            id="extract-file"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                onChange(e.target.files[0]);
                              }
                            }}
                            {...rest}
                          />
                        </div>
                      </FormControl>
                      <FormDescription>
                        Upload a PDF or image containing questions (max 10MB)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={extractForm.control}
                  name="save_to_db"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Save to question bank</FormLabel>
                        <FormDescription>
                          Add extracted questions to your question bank
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Extracting...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Extract Questions
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </TabsContent>
          
          <TabsContent value="generate" className="space-y-4 py-4">
            <Form {...generateForm}>
              <form onSubmit={generateForm.handleSubmit(onGenerateSubmit)} className="space-y-4">
                <FormField
                  control={generateForm.control}
                  name="file"
                  render={({ field: { onChange, value, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Reference Document</FormLabel>
                      <FormControl>
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                          <Label htmlFor="generate-file" className="sr-only">
                            Upload Reference Document
                          </Label>
                          <Input
                            id="generate-file"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                onChange(e.target.files[0]);
                              }
                            }}
                            {...rest}
                          />
                        </div>
                      </FormControl>
                      <FormDescription>
                        Upload a reference PDF or image (optional, max 10MB)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={generateForm.control}
                    name="target_subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Physics, Math, Chemistry" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={generateForm.control}
                    name="target_chapter"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chapter/Topic</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Mechanics, Algebra, Acids" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={generateForm.control}
                    name="target_difficulty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Difficulty</FormLabel>
                        <FormControl>
                          <select
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            {...field}
                          >
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={generateForm.control}
                    name="num_questions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Number of Questions</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            max={45}
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Between 1-45 questions
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={generateForm.control}
                  name="save_to_db"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Save to question bank</FormLabel>
                        <FormDescription>
                          Add generated questions to your question bank
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Generate Questions
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
