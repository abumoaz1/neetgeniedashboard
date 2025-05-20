import { api } from '@/lib/api';

// Types for user management
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  created_at: string;
  last_login?: string;
  is_active?: boolean;
  assigned_students_count?: number;
  assigned_teachers_count?: number;
  recent_activity?: number;
  is_assigned?: boolean;
}

export interface UserFilterParams {
  role?: string;
  status?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  created_after?: string;
  created_before?: string;
  assigned_to?: number;
  assigned_with?: number;
}

export interface PaginationData {
  total: number;
  pages: number;
  page: number;
  per_page: number;
  next_page: number | null;
  prev_page: number | null;
}

export interface UsersResponse {
  users: User[];
  pagination: PaginationData;
}

export interface UserPerformance {
  total_questions_attempted: number;
  correct_answers: number;
  accuracy: number;
  recent_attempts_count: number;
}

export interface UserActivity {
  attempt_id: number;
  test_id: number;
  test_title: string;
  started_at: string;
  completed_at: string;
  score: number;
}

export interface TeacherStatistics {
  tests_created: number;
  student_data: {
    total_assigned_students: number;
    active_students_last_week: number;
    avg_student_performance: number;
  };
}

export interface StudentDetailsResponse {
  user: User;
  performance: UserPerformance;
  assigned_teachers: User[];
  recent_activity: UserActivity[];
  created_at: string;
  last_login?: string;
}

export interface TeacherDetailsResponse {
  user: User;
  statistics: TeacherStatistics;
  assigned_students: User[];
  created_at: string;
  last_login?: string;
}

export interface UserAssignmentRequest {
  operation: 'assign' | 'unassign';
  teacher_ids: number[];
  student_ids: number[];
  notes?: string;
  title?: string;
  description?: string;
  due_date?: string;
  max_score?: number;
}

export interface UserAssignmentResponse {
  message: string;
  teachers: User[];
  students: User[];
}

export interface ChangeRoleResponse {
  message: string;
  user: User;
}

export interface UpdateStatusResponse {
  message: string;
  user: User;
}

// User service functions
const userService = {
  /**
   * Get users with advanced filtering
   */
  getUsers: async (params?: UserFilterParams): Promise<UsersResponse> => {
    const queryParams = new URLSearchParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          queryParams.append(key, value.toString());
        }
      });
    }
    
    const queryString = queryParams.toString();
    const url = `/user-management/users${queryString ? `?${queryString}` : ''}`;
    
    return api.get(url);
  },

  /**
   * Get details for a student user
   */
  getStudentDetails: async (userId: number): Promise<StudentDetailsResponse> => {
    return api.get(`/user-management/users/${userId}`);
  },

  /**
   * Get details for a teacher user
   */
  getTeacherDetails: async (userId: number): Promise<TeacherDetailsResponse> => {
    return api.get(`/user-management/users/${userId}`);
  },

  /**
   * Batch assign or unassign teachers to students
   */
  batchAssignUsers: async (assignmentData: UserAssignmentRequest): Promise<UserAssignmentResponse> => {
    return api.post('/user-management/users/assignments', assignmentData);
  },

  /**
   * Update user status (activate/deactivate)
   */
  updateUserStatus: async (userId: number, isActive: boolean): Promise<UpdateStatusResponse> => {
    return api.put(`/user-management/users/${userId}/status`, { is_active: isActive });
  },
  /**
   * Change user role (admin only)
   */
  changeUserRole: async (userId: number, newRole: 'student' | 'teacher' | 'admin'): Promise<ChangeRoleResponse> => {
    return api.post('/auth/change-role', {
      user_id: userId,
      new_role: newRole
    });
  },

  /**
   * Assign a user with optional assignment details
   */
  assignUser: async (assignmentData: UserAssignmentRequest): Promise<UserAssignmentResponse> => {
    return api.post('/user-management/users/assign', assignmentData);
  },  /**
   * Delete a user (admin only)
   */
  deleteUser: async (userId: number): Promise<{ message: string, deleted_user: User }> => {
    return api.delete(`/user-management/users/${userId}`);
  },
};

export default userService;