
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import ExtractForm from "./ai-generator/ExtractForm";
import GenerateForm from "./ai-generator/GenerateForm";
import { AIQuestionGeneratorProps, ExtractFormValues, GenerateFormValues } from "./ai-generator/types";
import { simulateAIGeneration } from "./ai-generator/ai-generator.service";

export default function AIQuestionGeneratorDialog({
  isOpen,
  onClose,
  onQuestionsGenerated,
}: AIQuestionGeneratorProps) {
  const [activeTab, setActiveTab] = useState<"extract" | "generate">("extract");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const onExtractSubmit = async (data: ExtractFormValues) => {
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
  
  const onGenerateSubmit = async (data: GenerateFormValues) => {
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
            <ExtractForm
              isLoading={isLoading}
              onClose={onClose}
              onSubmit={onExtractSubmit}
            />
          </TabsContent>
          
          <TabsContent value="generate" className="space-y-4 py-4">
            <GenerateForm
              isLoading={isLoading}
              onClose={onClose}
              onSubmit={onGenerateSubmit}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
