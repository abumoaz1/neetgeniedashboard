
// This connects to the AI document processor API
import { processDocument, mapAIResponseToQuestionData } from '@/lib/documentProcessor';

/**
 * Process a document through the AI question generation/extraction pipeline
 * @param formData Form data with task parameters
 * @param onProgress Optional callback for upload/processing progress 
 */
export const processAIGeneration = async (
  formData: any, 
  onProgress?: (progress: number) => void
) => {
  try {
    const response = await processDocument({
      file: formData.file,
      task_type: formData.task_type,
      save_to_db: formData.save_to_db || false,
      target_subject: formData.target_subject,
      target_chapter: formData.target_chapter,
      target_difficulty: formData.target_difficulty,
      num_questions: formData.num_questions,
    }, onProgress);
    
    // Convert the response to a format compatible with our app
    return mapAIResponseToQuestionData(response);
  } catch (error) {
    console.error("Error in AI document processing:", error);
    
    // Enhance error detection for JSON parsing errors
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    // Check if this is a JSON parsing error from the Gemini API
    if (errorMessage.includes("JSON") && 
        (errorMessage.includes("parse") || errorMessage.includes("trailing comma") || 
         errorMessage.includes("Illegal") || errorMessage.includes("syntax"))) {
      console.warn("Detected JSON parsing error from AI service:", errorMessage);
      
      // Throw a more user-friendly error with action items
      throw new Error(
        "The AI service returned improperly formatted data. This is likely a temporary issue. " +
        "Please try again with different parameters or try a different approach."
      );
    }
    
    throw error;
  }
};

// Fallback simulation for development/testing
export const simulateAIGeneration = (
  formData: any, 
  onProgress?: (progress: number) => void
) => {
  return new Promise<any[]>((resolve) => {
    // Simulate API progress updates
    if (onProgress) {
      let progress = 0;
      const updateInterval = setInterval(() => {
        progress += 10;
        onProgress(Math.min(progress, 95)); // Cap at 95% until complete
        if (progress >= 100) {
          clearInterval(updateInterval);
        }
      }, 200);
    }
    
    // Simulate API delay
    setTimeout(() => {
      // Report 100% when done
      if (onProgress) {
        onProgress(100);
      }
        // Generate sample questions based on form data
      const sampleQuestions = Array(
        formData.task_type === "extract_mcqs" ? 3 : formData.num_questions || 5
      )
        .fill(0)
        .map((_, i) => ({
          id: `ai-${Date.now()}-${i}`,
          text:
            formData.task_type === "extract_mcqs"
              ? `Extracted question #${i + 1} from ${formData.file.name}`
              : `${formData.target_subject || 'Biology'} question #${i + 1} about ${formData.target_chapter || 'general concepts'}`,
          difficulty: formData.target_difficulty || "Medium",
          subject: formData.target_subject || "General",
          options: [
            { id: "1", text: `Option A for question ${i + 1}`, isCorrect: i % 4 === 0 },
            { id: "2", text: `Option B for question ${i + 1}`, isCorrect: i % 4 === 1 },
            { id: "3", text: `Option C for question ${i + 1}`, isCorrect: i % 4 === 2 },
            { id: "4", text: `Option D for question ${i + 1}`, isCorrect: i % 4 === 3 },
          ],
          explanation: `This is a sample explanation for question #${i + 1} about ${formData.target_chapter || 'the topic'}`,
        }));
      resolve(sampleQuestions);
    }, 2000); // Simulate 2 second API call
  });
};
