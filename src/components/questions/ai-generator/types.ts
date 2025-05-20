
import { z } from "zod";

// Form schema for extracting MCQs
export const extractSchema = z.object({
  file: z.instanceof(File),
  task_type: z.literal("extract_mcqs"),
  save_to_db: z.boolean().optional().default(true),
});

// Form schema for generating new questions
export const generateSchema = z.object({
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

// Types for form data
export type ExtractFormValues = z.infer<typeof extractSchema>;
export type GenerateFormValues = z.infer<typeof generateSchema>;

export interface AIQuestionGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  onQuestionsGenerated: (questions: any[]) => void;
  testId?: number;
}
