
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
import AIGeneratedQuestionsSelection from "./ai-generator/AIGeneratedQuestionsSelection";
import { AIQuestionGeneratorProps, ExtractFormValues, GenerateFormValues } from "./ai-generator/types";
import { processAIGeneration, simulateAIGeneration } from "./ai-generator/ai-generator.service";
import { CreateQuestionData } from "@/lib/questions";
import { Progress } from "@/components/ui/progress";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function AIQuestionGeneratorDialog({
  isOpen,
  onClose,
  onQuestionsGenerated,
  testId,
}: AIQuestionGeneratorProps) {
  const [activeTab, setActiveTab] = useState<"extract" | "generate">("extract");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedQuestions, setGeneratedQuestions] = useState<any[]>([]);
  const [showSelectionStep, setShowSelectionStep] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingError, setProcessingError] = useState<string | null>(null);
  const { toast } = useToast();  const onExtractSubmit = async (data: ExtractFormValues) => {
    setIsLoading(true);
    setProcessingError(null);
    setUploadProgress(0);
    
    try {
      console.log("Extracting MCQs with data:", data);
      
      const handleProgress = (progress: number) => {
        setUploadProgress(progress);
      };
      
      // Call our real API endpoint, with fallback to simulation if needed
      let questions;
      try {
        questions = await processAIGeneration(data, handleProgress);
      } catch (apiError) {
        // Check for JSON parsing error in the Gemini API response
        const errorMessage = apiError instanceof Error ? apiError.message : String(apiError);
        const isJsonParsingError = errorMessage.includes("JSON") && 
          (errorMessage.includes("parse") || errorMessage.includes("trailing comma") || 
           errorMessage.includes("Illegal") || errorMessage.includes("syntax"));
        
        if (isJsonParsingError) {
          console.error("JSON parsing error from the AI service:", apiError);
          throw new Error(
            "The AI service returned improperly formatted data. This is likely a temporary issue. " +
            "Please try again with a different document."
          );
        }
        
        console.warn("API call failed, falling back to simulation:", apiError);
        toast({
          title: "API Connection Issue",
          description: "Using simulation mode. In production, this would connect to the AI backend.",
          variant: "warning",
        });
        questions = await simulateAIGeneration(data, handleProgress);
      }
      
      if (!questions || questions.length === 0) {
        throw new Error("No questions were extracted from the document. Try a different document or adjust your settings.");
      }
      
      setGeneratedQuestions(questions);
      setShowSelectionStep(true);
      toast({
        title: "Questions Extracted",
        description: `${questions.length} questions were extracted. Now you can select which ones to add.`,
      });
    } catch (error) {
      console.error("Error extracting questions:", error);
      
      // Create a more detailed error message
      let errorMessage = error instanceof Error ? error.message : "There was an error extracting questions. Please try again.";
      let errorTitle = "Extraction failed";
      
      // Provide more context for server errors (500)
      if (errorMessage.includes("500") || errorMessage.includes("server error")) {
        errorTitle = "Server error";
        errorMessage = "The AI service is currently experiencing issues. " + 
          "Try again with a different document or try the Generate Questions tab instead.";
      }
      
      setProcessingError(errorMessage);
      toast({
        variant: "destructive",
        title: errorTitle,
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };const onGenerateSubmit = async (data: GenerateFormValues) => {
    setIsLoading(true);
    setProcessingError(null);
    setUploadProgress(0);
    
    try {
      console.log("Generating questions with data:", data);
      
      const handleProgress = (progress: number) => {
        setUploadProgress(progress);
      };
      
      // Call our real API endpoint, with fallback to simulation if needed
      let questions;
      try {
        questions = await processAIGeneration(data, handleProgress);
      } catch (apiError) {
        // Check for JSON parsing error in the Gemini API response
        const errorMessage = apiError instanceof Error ? apiError.message : String(apiError);
        const isJsonParsingError = errorMessage.includes("JSON") && 
          (errorMessage.includes("parse") || errorMessage.includes("trailing comma") || 
           errorMessage.includes("Illegal") || errorMessage.includes("syntax"));
        
        if (isJsonParsingError) {
          console.error("JSON parsing error from the AI service:", apiError);
          throw new Error(
            "The AI service returned improperly formatted data. This is likely a temporary issue. " +
            "Please try again with different parameters, or use the Extract MCQs tab with a document instead."
          );
        }
        
        console.warn("API call failed, falling back to simulation:", apiError);
        toast({
          title: "API Connection Issue",
          description: "Using simulation mode. In production, this would connect to the AI backend.",
          variant: "warning",
        });
        questions = await simulateAIGeneration(data, handleProgress);
      }
      
      if (!questions || questions.length === 0) {
        throw new Error("No questions were generated. Try adjusting your settings or providing more specific topic information.");
      }
      
      setGeneratedQuestions(questions);
      setShowSelectionStep(true);
      toast({
        title: "Questions Generated",
        description: `${questions.length} questions were generated. Now you can select which ones to add.`,
      });
    } catch (error) {
      console.error("Error generating questions:", error);
      
      // Create a more detailed error message
      let errorMessage = error instanceof Error ? error.message : "There was an error generating questions. Please try again.";
      let errorTitle = "Generation failed";
      
      // Provide more context for server errors (500)
      if (errorMessage.includes("500") || errorMessage.includes("server error")) {
        errorTitle = "Server error";
        errorMessage = "The AI service is currently experiencing issues. " + 
          "Try again with different parameters or use the Extract MCQs tab with a document instead.";
      }
      
      setProcessingError(errorMessage);
      toast({
        variant: "destructive",
        title: errorTitle,
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitSelected = async (selectedQuestions: CreateQuestionData[]) => {
    setIsSubmitting(true);
    try {
      onQuestionsGenerated(selectedQuestions);
      setIsSubmitting(false);
      // Dialog will be closed by the parent component after processing
    } catch (error) {
      console.error("Error submitting selected questions:", error);
      toast({
        variant: "destructive",
        title: "Submission failed",
        description: "There was an error submitting the selected questions. Please try again.",
      });
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setShowSelectionStep(false);
    setGeneratedQuestions([]);
  };

  const handleClose = () => {
    setShowSelectionStep(false);
    setGeneratedQuestions([]);
    onClose();
  };  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className={`${showSelectionStep ? 'sm:max-w-[900px] h-[80vh] flex flex-col' : 'sm:max-w-[600px]'}`}>
        {showSelectionStep ? (
          <div className="flex flex-col h-full overflow-hidden">
            <AIGeneratedQuestionsSelection
              questions={generatedQuestions}
              testId={testId}
              isSubmitting={isSubmitting}
              onSubmitSelected={handleSubmitSelected}
              onCancel={handleCancel}
            />
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>AI Question Generator</DialogTitle>
              <DialogDescription>
                Extract questions from documents or generate new questions using AI.
              </DialogDescription>
            </DialogHeader>

            {isLoading && (
              <div className="mb-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Processing document</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <Progress value={uploadProgress} className="h-2" />
                <p className="text-sm text-muted-foreground mt-1">
                  {uploadProgress < 100 
                    ? "Uploading and processing your document..." 
                    : "Generating questions from your document..."}
                </p>
              </div>
            )}
            
            {processingError && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                  {processingError}
                </AlertDescription>
              </Alert>
            )}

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
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
