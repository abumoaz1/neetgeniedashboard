/**
 * Unit tests for the User Management functionality
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Students from '@/pages/Students';
import { AuthProvider } from '@/context/AuthContext';
import userService from '@/lib/users';

// Mock the user service
jest.mock('@/lib/users', () => ({
  getUsers: jest.fn(),
  getStudentDetails: jest.fn(),
  getTeacherDetails: jest.fn(),
  batchAssignUsers: jest.fn(),
  updateUserStatus: jest.fn(),
  changeUserRole: jest.fn()
}));

// Mock the auth context
jest.mock('@/context/AuthContext', () => ({
  AuthProvider: ({ children }) => <div>{children}</div>,
  useAuth: () => ({
    user: { id: 1, name: 'Admin User', email: 'admin@example.com', role: 'admin' }
  })
}));

describe('Students (User Management) Component', () => {
  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Setup default mock responses
    userService.getUsers.mockResolvedValue({
      users: [
        { 
          id: 1, 
          name: 'Student One', 
          email: 'student1@example.com', 
          role: 'student', 
          created_at: '2023-01-01', 
          is_active: true 
        },
        { 
          id: 2, 
          name: 'Teacher One', 
          email: 'teacher1@example.com', 
          role: 'teacher', 
          created_at: '2023-01-02', 
          is_active: true 
        }
      ],
      pagination: {
        total: 2,
        pages: 1,
        page: 1,
        per_page: 10
      }
    });
    
    userService.getStudentDetails.mockResolvedValue({
      user: { 
        id: 1, 
        name: 'Student One', 
        email: 'student1@example.com', 
        role: 'student', 
        created_at: '2023-01-01', 
        is_active: true 
      },
      performance: {
        total_questions_attempted: 50,
        correct_answers: 40,
        accuracy: 80,
        recent_attempts_count: 5
      },
      assigned_teachers: [],
      recent_activity: []
    });
    
    userService.getTeacherDetails.mockResolvedValue({
      user: { 
        id: 2, 
        name: 'Teacher One', 
        email: 'teacher1@example.com', 
        role: 'teacher', 
        created_at: '2023-01-02', 
        is_active: true 
      },
      statistics: {
        tests_created: 10,
        student_data: {
          total_assigned_students: 20,
          active_students_last_week: 15,
          avg_student_performance: 75
        }
      },
      assigned_students: []
    });
    
    userService.updateUserStatus.mockResolvedValue({
      message: 'User status updated successfully',
      user: { 
        id: 1, 
        name: 'Student One', 
        email: 'student1@example.com', 
        role: 'student', 
        is_active: false 
      }
    });
    
    userService.changeUserRole.mockResolvedValue({
      message: 'User role changed successfully',
      user: { 
        id: 1, 
        name: 'Student One', 
        email: 'student1@example.com', 
        role: 'teacher'
      }
    });
    
    userService.batchAssignUsers.mockResolvedValue({
      message: 'Assignment successful',
      teachers: [{ id: 2, name: 'Teacher One' }],
      students: [{ id: 1, name: 'Student One' }]
    });
  });

  test('renders the user management page', async () => {
    render(<Students />);
    
    // Check if the title is rendered
    expect(screen.getByText('Manage Users')).toBeInTheDocument();
    
    // Check if the role tabs are rendered
    expect(screen.getByText('All Users')).toBeInTheDocument();
    expect(screen.getByText('Students')).toBeInTheDocument();
    expect(screen.getByText('Teachers')).toBeInTheDocument();
    expect(screen.getByText('Admins')).toBeInTheDocument();
    
    // Check if the search input is rendered
    expect(screen.getByPlaceholderText('Search by name or email...')).toBeInTheDocument();
    
    // Wait for the users to be loaded
    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenCalledTimes(1);
    });
    
    // Check if the user rows are rendered
    await waitFor(() => {
      expect(screen.getByText('Student One')).toBeInTheDocument();
      expect(screen.getByText('Teacher One')).toBeInTheDocument();
    });
  });

  test('filters users by role', async () => {
    render(<Students />);
    
    // Click on the Students tab
    fireEvent.click(screen.getByText('Students'));
    
    // Check if the getUsers function was called with the correct filter
    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'student' })
      );
    });
    
    // Click on the Teachers tab
    fireEvent.click(screen.getByText('Teachers'));
    
    // Check if the getUsers function was called with the correct filter
    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'teacher' })
      );
    });
  });

  test('searches for users', async () => {
    render(<Students />);
    
    // Type in the search input
    const searchInput = screen.getByPlaceholderText('Search by name or email...');
    fireEvent.change(searchInput, { target: { value: 'Student' } });
    
    // Wait for the debounce
    await waitFor(() => {
      expect(userService.getUsers).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'Student' })
      );
    }, { timeout: 500 });
  });

  test('changes user role', async () => {
    render(<Students />);
    
    // Wait for the users to be loaded
    await waitFor(() => {
      expect(screen.getByText('Student One')).toBeInTheDocument();
    });
    
    // Open the dropdown menu for the first user
    const moreButton = screen.getAllByRole('button')[6]; // This may need adjustment based on your UI
    fireEvent.click(moreButton);
    
    // Click on the "Change Role" option
    const changeRoleOption = await screen.findByText('Change Role');
    fireEvent.click(changeRoleOption);
    
    // Select a new role
    const roleSelect = await screen.findByText('Student');
    fireEvent.click(roleSelect);
    
    const teacherOption = await screen.findByText('Teacher');
    fireEvent.click(teacherOption);
    
    // Click the Save Changes button
    const saveButton = screen.getByText('Save Changes');
    fireEvent.click(saveButton);
    
    // Check if the changeUserRole function was called
    await waitFor(() => {
      expect(userService.changeUserRole).toHaveBeenCalled();
    });
  });

  test('deactivates a user', async () => {
    render(<Students />);
    
    // Wait for the users to be loaded
    await waitFor(() => {
      expect(screen.getByText('Student One')).toBeInTheDocument();
    });
    
    // Open the dropdown menu for the first user
    const moreButton = screen.getAllByRole('button')[6]; // This may need adjustment based on your UI
    fireEvent.click(moreButton);
    
    // Click on the "Deactivate User" option
    const deactivateOption = await screen.findByText('Deactivate User');
    fireEvent.click(deactivateOption);
    
    // Check if the updateUserStatus function was called
    await waitFor(() => {
      expect(userService.updateUserStatus).toHaveBeenCalled();
    });
  });
});
