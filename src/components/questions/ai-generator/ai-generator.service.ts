
// This would connect to an AI service in a real app
export const simulateAIGeneration = (formData: any) => {
  return new Promise<any[]>((resolve) => {
    // Simulate API delay
    setTimeout(() => {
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
              : `${formData.target_subject} question #${i + 1} about ${formData.target_chapter}`,
          difficulty: formData.target_difficulty || "Medium",
          subject: formData.target_subject || "General",
          options: [
            { id: "1", text: "Option A", isCorrect: i % 4 === 0 },
            { id: "2", text: "Option B", isCorrect: i % 4 === 1 },
            { id: "3", text: "Option C", isCorrect: i % 4 === 2 },
            { id: "4", text: "Option D", isCorrect: i % 4 === 3 },
          ],
        }));
      resolve(sampleQuestions);
    }, 2000); // Simulate 2 second API call
  });
};
