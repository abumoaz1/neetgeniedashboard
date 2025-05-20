import { api } from '@/lib/api';

// Types for tests
export interface Test {
  id: number;
  title: string;
  description: string;
  total_questions: number;
  duration_minutes: number;
  created_at: string;
}

export interface CreateTestData {
  title: string;
  description: string;
  total_questions: number;
  duration_minutes: number;
}

export interface UpdateTestData {
  title?: string;
  description?: string;
  total_questions?: number;
  duration_minutes?: number;
}

// Test service functions
const testService = {
  /**
   * Get all tests
   */
  getAllTests: async (): Promise<Test[]> => {
    const response = await api.get('/tests');
    return response.tests;
  },

  /**
   * Get a test by ID
   */
  getTest: async (testId: number): Promise<Test> => {
    const response = await api.get(`/tests/${testId}`);
    return response.test;
  },

  /**
   * Create a new test (teacher/admin only)
   */
  createTest: async (testData: CreateTestData): Promise<Test> => {
    const response = await api.post('/tests', testData);
    return response.test;
  },

  /**
   * Update an existing test (teacher/admin only)
   */
  updateTest: async (testId: number, testData: UpdateTestData): Promise<Test> => {
    const response = await api.put(`/tests/${testId}`, testData);
    return response.test;
  },

  /**
   * Delete a test (teacher/admin only)
   */
  deleteTest: async (testId: number): Promise<void> => {
    await api.delete(`/tests/${testId}`);
  }
};

export default testService;
