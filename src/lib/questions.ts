import { api } from '@/lib/api';

// Types for questions
export interface Question {
  id: number;
  test_id: number;
  question_title: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  right_answer?: number;
  category: string;
  difficulty_level: string;
  explanation?: string;
}

export interface CreateQuestionData {
  test_id: number;
  question_title: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  right_answer: number;
  category: string;
  difficulty_level: string;
  explanation: string;
}

export interface UpdateQuestionData {
  question_title?: string;
  option1?: string;
  option2?: string;
  option3?: string;
  option4?: string;
  right_answer?: number;
  category?: string;
  difficulty_level?: string;
  explanation?: string;
}

// Question service functions
const questionService = {
  /**
   * Get questions for a test (teacher/admin view with answers)
   */
  getQuestions: async (testId?: number): Promise<Question[]> => {
    const endpoint = testId ? `/questions/admin?test_id=${testId}` : '/questions/admin';
    const response = await api.get(endpoint);
    return response.questions;
  },

  /**
   * Get a question by ID (teacher/admin view with answer)
   */
  getQuestion: async (questionId: number): Promise<Question> => {
    const response = await api.get(`/questions/admin/${questionId}`);
    return response.question;
  },

  /**
   * Create a new question
   */
  createQuestion: async (questionData: CreateQuestionData): Promise<Question> => {
    const response = await api.post('/questions', questionData);
    return response.question;
  },

  /**
   * Create multiple questions in one request
   */
  createQuestionBatch: async (questionsData: CreateQuestionData[]): Promise<{
    total_submitted: number;
    total_created: number;
    errors: any[] | null;
  }> => {
    const response = await api.post('/questions/batch', questionsData);
    return {
      total_submitted: response.total_submitted,
      total_created: response.total_created,
      errors: response.errors
    };
  },

  /**
   * Update a question
   */
  updateQuestion: async (questionId: number, questionData: UpdateQuestionData): Promise<Question> => {
    const response = await api.put(`/questions/${questionId}`, questionData);
    return response.question;
  },

  /**
   * Delete a question
   */
  deleteQuestion: async (questionId: number): Promise<void> => {
    await api.delete(`/questions/${questionId}`);
  }
};

export default questionService;
