# NEET Genie Teacher & Admin API Documentation

This document provides detailed information about all the teacher and admin specific API endpoints available in the NEET Genie backend application. These endpoints are restricted to users with teacher or admin roles.

## Table of Contents

- [Authentication](#authentication)
- [User Management](#user-management)
- [Tests](#tests)
- [Questions](#questions)
- [Generated Questions](#generated-questions)
- [Study Materials](#study-materials)
- [Analytics](#analytics)
- [Student Progress](#student-progress)
- [Study Plans](#study-plans)

All API endpoints are prefixed with `/api`.

## Authentication

### Change User Role (Admin Only)

Changes a user's role.

- **URL**: `/auth/change-role`
- **Method**: `POST`
- **Authentication Required**: Yes (Admin only)
- **Request Body**:
  ```json
  {
    "user_id": 1,
    "new_role": "teacher"
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "User role updated successfully to teacher",
      "user": {
        "id": 1,
        "name": "Student Name",
        "email": "student@example.com",
        "role": "teacher"
      }
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not an admin
  - **Code**: 404 Not Found - User not found
  - **Code**: 400 Bad Request - Invalid role

## User Management

### List All Users (Admin Only)

Retrieves a list of all users in the system.

- **URL**: `/admin/users`
- **Method**: `GET`
- **Authentication Required**: Yes (Admin only)
- **Query Parameters**:
  - `role` (optional): Filter by role (student, teacher, admin)
  - `page` (optional): Page number
  - `per_page` (optional): Items per page
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "users": [
        {
          "id": 1,
          "name": "Teacher Name",
          "email": "teacher@example.com",
          "role": "teacher",
          "created_at": "2023-01-01T12:00:00Z",
          "last_login": "2023-01-10T15:30:00Z"
        },
        {
          "id": 2,
          "name": "Student Name",
          "email": "student@example.com",
          "role": "student",
          "created_at": "2023-01-02T10:00:00Z",
          "last_login": "2023-01-09T14:20:00Z"
        }
      ],
      "total": 2,
      "page": 1,
      "per_page": 10,
      "pages": 1
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not an admin

### Enhanced User Management API

The enhanced user management API provides a comprehensive set of endpoints for managing users in the system.

#### List Users with Advanced Filtering

Retrieves a list of users with advanced filtering capabilities.

- **URL**: `/user-management/users`
- **Method**: `GET`
- **Authentication Required**: Yes (Admin or Teacher)
- **Query Parameters**:
  - `role` (optional): Filter by role (student, teacher, admin)
  - `status` (optional): Filter by status (active, inactive)
  - `page` (optional): Page number
  - `per_page` (optional): Items per page
  - `sort_by` (optional): Field to sort by (name, email, role, created_at, last_login)
  - `sort_order` (optional): Sort order (asc, desc)
  - `search` (optional): Search by name or email
  - `created_after` (optional): Filter by creation date (ISO format)
  - `created_before` (optional): Filter by creation date (ISO format)
  - `assigned_to` (optional): Filter students assigned to a specific teacher ID
  - `assigned_with` (optional): Filter teachers assigned to a specific student ID
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "users": [
        {
          "id": 1,
          "name": "Teacher Name",
          "email": "teacher@example.com",
          "role": "teacher",
          "created_at": "2023-01-01T12:00:00Z",
          "last_login": "2023-01-10T15:30:00Z",
          "assigned_students_count": 5
        },
        {
          "id": 2,
          "name": "Student Name",
          "email": "student@example.com",
          "role": "student",
          "created_at": "2023-01-02T10:00:00Z",
          "last_login": "2023-01-09T14:20:00Z",
          "is_assigned": true,
          "assigned_teachers_count": 2,
          "recent_activity": 7
        }
      ],
      "pagination": {
        "total": 2,
        "pages": 1,
        "page": 1,
        "per_page": 10,
        "next_page": null,
        "prev_page": null
      }
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not an admin or teacher
  - **Code**: 400 Bad Request - Invalid parameters

#### Get User Details

Retrieves comprehensive details about a specific user.

- **URL**: `/user-management/users/:user_id`
- **Method**: `GET`
- **Authentication Required**: Yes (Admin or Teacher)
- **Path Parameters**:
  - `user_id`: ID of the user to retrieve
- **Success Response for Students**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "user": {
        "id": 2,
        "name": "Student Name",
        "email": "student@example.com",
        "role": "student",
        "is_active": true
      },
      "performance": {
        "total_questions_attempted": 150,
        "correct_answers": 120,
        "accuracy": 80.0,
        "recent_attempts_count": 5
      },
      "assigned_teachers": [
        {
          "id": 1,
          "name": "Teacher Name",
          "email": "teacher@example.com",
          "role": "teacher"
        }
      ],
      "recent_activity": [
        {
          "attempt_id": 42,
          "test_id": 5,
          "test_title": "Physics Mid-term",
          "started_at": "2023-05-10T14:30:00Z",
          "completed_at": "2023-05-10T15:45:00Z",
          "score": 85.5
        }
      ],
      "created_at": "2023-01-02T10:00:00Z",
      "last_login": "2023-05-09T14:20:00Z"
    }
    ```
- **Success Response for Teachers**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "user": {
        "id": 1,
        "name": "Teacher Name",
        "email": "teacher@example.com",
        "role": "teacher",
        "is_active": true
      },
      "statistics": {
        "tests_created": 12,
        "student_data": {
          "total_assigned_students": 25,
          "active_students_last_week": 18,
          "avg_student_performance": 76.5
        }
      },
      "assigned_students": [
        {
          "id": 2,
          "name": "Student Name",
          "email": "student@example.com",
          "role": "student"
        }
      ],
      "created_at": "2023-01-01T12:00:00Z",
      "last_login": "2023-05-10T15:30:00Z"
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not authorized to view this user
  - **Code**: 404 Not Found - User not found

#### Batch Assign/Unassign Users

Assigns or unassigns multiple teachers to multiple students in a single operation.

- **URL**: `/user-management/users/assignments`
- **Method**: `POST`
- **Authentication Required**: Yes (Admin only)
- **Request Body**:
  ```json
  {
    "operation": "assign", // or "unassign"
    "teacher_ids": [1, 3, 5],
    "student_ids": [2, 4, 6, 8],
    "notes": "Assigned for Physics course" // optional
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content for assign**:
    ```json
    {
      "message": "Created 8 new assignments and updated 4 existing assignments.",
      "teachers": [
        {
          "id": 1,
          "name": "Teacher Name",
          "email": "teacher@example.com",
          "role": "teacher"
        },
        // other teachers...
      ],
      "students": [
        {
          "id": 2,
          "name": "Student Name",
          "email": "student@example.com",
          "role": "student"
        },
        // other students...
      ]
    }
    ```
  - **Content for unassign**:
    ```json
    {
      "message": "Unassigned 3 teachers from 4 students.",
      "teachers": [
        {
          "id": 1,
          "name": "Teacher Name",
          "email": "teacher@example.com",
          "role": "teacher"
        },
        // other teachers...
      ],
      "students": [
        {
          "id": 2,
          "name": "Student Name",
          "email": "student@example.com",
          "role": "student"
        },
        // other students...
      ]
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not an admin
  - **Code**: 400 Bad Request - Invalid request body
  - **Code**: 404 Not Found - Teacher or student IDs not found

#### Update User Status

Activates or deactivates a user.

- **URL**: `/user-management/users/:user_id/status`
- **Method**: `PUT`
- **Authentication Required**: Yes (Admin only)
- **Path Parameters**:
  - `user_id`: ID of the user to update
- **Request Body**:
  ```json
  {
    "is_active": true // or false
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "User Student Name has been activated.",
      "user": {
        "id": 2,
        "name": "Student Name",
        "email": "student@example.com",
        "role": "student",
        "is_active": true
      }
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not an admin
  - **Code**: 400 Bad Request - Invalid request body
  - **Code**: 404 Not Found - User not found

## Tests

### Create Test

Creates a new test.

- **URL**: `/tests`
- **Method**: `POST`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body**:
  ```json
  {
    "title": "Biology Test",
    "description": "Basic biology concepts",
    "total_questions": 20,
    "duration_minutes": 60
  }
  ```
- **Success Response**:
  - **Code**: 201 Created
  - **Content**:
    ```json
    {
      "message": "Test created successfully",
      "test": {
        "id": 3,
        "title": "Biology Test",
        "description": "Basic biology concepts",
        "total_questions": 20,
        "duration_minutes": 60,
        "created_at": "2023-01-01T12:00:00Z"
      }
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 400 Bad Request - Missing fields

### Update Test

Updates an existing test.

- **URL**: `/tests/:test_id`
- **Method**: `PUT`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body**:
  ```json
  {
    "title": "Updated Physics Test",
    "description": "Updated physics concepts",
    "total_questions": 25,
    "duration_minutes": 90
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Test updated successfully",
      "test": {
        "id": 1,
        "title": "Updated Physics Test",
        "description": "Updated physics concepts",
        "total_questions": 25,
        "duration_minutes": 90,
        "created_at": "2023-01-01T12:00:00Z"
      }
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 404 Not Found - Test not found

### Delete Test

Deletes a test.

- **URL**: `/tests/:test_id`
- **Method**: `DELETE`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Test deleted successfully"
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 404 Not Found - Test not found

## Questions

### Create Question

Creates a new question for a test.

- **URL**: `/questions`
- **Method**: `POST`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body**:
  ```json
  {
    "test_id": 1,
    "question_title": "What is the chemical symbol for water?",
    "option1": "H2O",
    "option2": "CO2",
    "option3": "NaCl",
    "option4": "O2",
    "right_answer": 1,
    "category": "Chemistry",
    "difficulty_level": "Easy",
    "explanation": "Water is H2O - two hydrogen atoms bonded to one oxygen atom."
  }
  ```
- **Success Response**:
  - **Code**: 201 Created
  - **Content**:
    ```json
    {
      "message": "Question created successfully",
      "question": {
        "id": 1,
        "test_id": 1,
        "question_title": "What is the chemical symbol for water?",
        "option1": "H2O",
        "option2": "CO2",
        "option3": "NaCl",
        "option4": "O2",
        "right_answer": 1,
        "category": "Chemistry",
        "difficulty_level": "Easy",
        "explanation": "Water is H2O - two hydrogen atoms bonded to one oxygen atom."
      }
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 404 Not Found - Test not found
  - **Code**: 400 Bad Request - Missing fields or invalid data

### Create Questions Batch

Creates multiple questions for a test in a single request.

- **URL**: `/questions/batch`
- **Method**: `POST`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body**:
  ```json
  [
    {
      "test_id": 1,
      "question_title": "What is the chemical symbol for water?",
      "option1": "H2O",
      "option2": "CO2",
      "option3": "NaCl",
      "option4": "O2",
      "right_answer": 1,
      "category": "Chemistry",
      "difficulty_level": "Easy",
      "explanation": "Water is H2O - two hydrogen atoms bonded to one oxygen atom."
    },
    {
      "test_id": 1,
      "question_title": "Which element has the symbol Fe?",
      "option1": "Silver",
      "option2": "Iron",
      "option3": "Fluorine",
      "option4": "Fermium",
      "right_answer": 2,
      "category": "Chemistry",
      "difficulty_level": "Easy",
      "explanation": "The chemical symbol Fe comes from the Latin word 'ferrum' for iron."
    }
  ]
  ```
- **Success Response**:
  - **Code**: 201 Created
  - **Content**:
    ```json
    {
      "message": "Successfully created 2 questions",
      "total_submitted": 2,
      "total_created": 2,
      "errors": null
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 400 Bad Request - Invalid array, missing fields, or invalid data
  - **Code**: 500 Server Error - Database error

### Get Questions (Teacher/Admin)

Retrieves questions including correct answers.

- **URL**: `/questions/admin`
- **Method**: `GET`
- **Query Parameters**: `test_id` (optional)
- **Authentication Required**: Yes (Teacher or Admin only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "questions": [
        {
          "id": 1,
          "test_id": 1,
          "question_title": "What is the chemical symbol for water?",
          "option1": "H2O",
          "option2": "CO2",
          "option3": "NaCl",
          "option4": "O2",
          "right_answer": 1,
          "category": "Chemistry",
          "difficulty_level": "Easy",
          "explanation": "Water is H2O - two hydrogen atoms bonded to one oxygen atom."
        }
      ]
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not a teacher or admin

### Get Question by ID (Teacher/Admin)

Retrieves a specific question by ID including correct answer.

- **URL**: `/questions/admin/:question_id`
- **Method**: `GET`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "question": {
        "id": 1,
        "test_id": 1,
        "question_title": "What is the chemical symbol for water?",
        "option1": "H2O",
        "option2": "CO2",
        "option3": "NaCl",
        "option4": "O2",
        "right_answer": 1,
        "category": "Chemistry",
        "difficulty_level": "Easy",
        "explanation": "Water is H2O - two hydrogen atoms bonded to one oxygen atom."
      }
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 404 Not Found - Question not found

### Update Question

Updates an existing question.

- **URL**: `/questions/:question_id`
- **Method**: `PUT`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body**:
  ```json
  {
    "question_title": "Updated question title",
    "option1": "Updated option 1",
    "option2": "Updated option 2",
    "option3": "Updated option 3",
    "option4": "Updated option 4",
    "right_answer": 2,
    "category": "Updated Category",
    "difficulty_level": "Medium",
    "explanation": "Updated explanation"
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Question updated successfully",
      "question": {
        "id": 1,
        "test_id": 1,
        "question_title": "Updated question title",
        "option1": "Updated option 1",
        "option2": "Updated option 2",
        "option3": "Updated option 3",
        "option4": "Updated option 4",
        "right_answer": 2,
        "category": "Updated Category",
        "difficulty_level": "Medium",
        "explanation": "Updated explanation"
      }
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 404 Not Found - Question not found
  - **Code**: 400 Bad Request - Invalid data

### Delete Question

Deletes a question.

- **URL**: `/questions/:question_id`
- **Method**: `DELETE`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Question deleted successfully"
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 404 Not Found - Question not found

## Generated Questions

The Generated Questions API allows teachers and admins to extract multiple-choice questions from uploaded documents (PDF or images) or generate new questions based on specific topics using AI.

### Generate Questions from Document

Processes uploaded documents (PDF or images) to extract or generate multiple-choice questions using AI.

- **URL**: `/document_processor/generate`
- **Method**: `POST`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Content-Type**: `multipart/form-data`
- **Request Parameters**:
  - `file`: The PDF or image file to process (required)
  - `task_type`: Type of task to perform, either `extract_mcqs` or `generate_new_questions` (default: `extract_mcqs`)
  - `prompt`: Optional custom prompt for the AI processing
  - `title`: Optional title for the generated question set (default: generated based on task type and timestamp)
  - `save_to_db`: Whether to save results to database (default: `false`)
  
  For `generate_new_questions` task:
  - `target_subject`: Subject to generate questions for (default: automatically identified)
  - `target_chapter`: Chapter/topic to generate questions for (default: automatically identified)
  - `target_difficulty`: Difficulty level (`Easy`, `Medium`, `Hard`) (default: `Medium`)
  - `num_questions`: Number of questions to generate (default: 5, max: 45)

- **Success Response**:
  - **Code**: 200 OK
  - **Content for Extract MCQs**:
    ```json
    {
      "status": "success",
      "user_role": "teacher",
      "file_type": "pdf",
      "filename": "biology_questions.pdf",
      "task_type": "extract_mcqs",
      "extracted_mcqs": [
        {
          "question_number": "1",
          "question_text": "What is the chemical symbol for water?",
          "options": [
            {"option_number": "1", "text": "H2O"},
            {"option_number": "2", "text": "CO2"},
            {"option_number": "3", "text": "NaCl"},
            {"option_number": "4", "text": "O2"}
          ]
        }
      ],
      "question_set_id": 1,
      "extracted_text_sample": "Sample of extracted text from the document..."
    }
    ```
  - **Content for Generate New Questions**:
    ```json
    {
      "status": "success",
      "user_role": "teacher",
      "file_type": "pdf",
      "filename": "chemistry_reference.pdf",
      "task_type": "generate_new_questions",
      "identified_subject": "Chemistry",
      "identified_chapter": "Chemical Bonding",
      "generation_parameters": {
        "subject": "Chemistry",
        "chapter": "Chemical Bonding",
        "difficulty": "Medium",
        "count": 5
      },
      "generated_questions": [
        {
          "question_text": "Which of the following molecules has a pyramidal molecular geometry?",
          "options": [
            {"option_number": "1", "text": "BF3"},
            {"option_number": "2", "text": "NH3"},
            {"option_number": "3", "text": "CO2"},
            {"option_number": "4", "text": "BeF2"}
          ],
          "correct_option_number": "2",
          "explanation": "NH3 (ammonia) has a pyramidal geometry due to the presence of a lone pair on the nitrogen atom...",
          "subject": "Chemistry",
          "chapter": "Chemical Bonding",
          "difficulty": "Medium"
        }
      ],
      "question_set_id": 2,
      "extracted_text_sample": "Sample of extracted text from the document..."
    }
    ```
- **Error Responses**:
  - **Code**: 400 Bad Request - Missing or invalid parameters
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 404 Not Found - User not found
  - **Code**: 500 Server Error - Error processing file or calling AI service

## Study Materials

### Create Study Material

Creates a new study material.

- **URL**: `/study-materials`
- **Method**: `POST`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body**:
  ```json
  {
    "title": "NEET Biology - Cell Structure",
    "description": "Comprehensive video on cell structure for NEET exam preparation",
    "material_type": "video",
    "content_url": "https://www.youtube.com/watch?v=example123",
    "subject": "Biology",
    "chapter": "Cell Structure"
  }
  ```
  or
  ```json
  {
    "title": "Chemical Bonding Quick Notes",
    "description": "Concise notes on chemical bonding",
    "material_type": "note",
    "text_content": "# Chemical Bonding\n\n## Ionic Bonds\nIonic bonds form when electrons are transferred from one atom to another...",
    "subject": "Chemistry",
    "chapter": "Chemical Bonding"
  }
  ```
- **Success Response**:
  - **Code**: 201 Created
  - **Content**:
    ```json
    {
      "message": "Study material created successfully",
      "study_material": {
        "id": 1,
        "title": "NEET Biology - Cell Structure",
        "description": "Comprehensive video on cell structure for NEET exam preparation",
        "material_type": "video",
        "content_url": "https://www.youtube.com/watch?v=example123",
        "text_content": null,
        "subject": "Biology",
        "chapter": "Cell Structure",
        "uploader": {
          "id": 1,
          "name": "Teacher Name",
          "email": "teacher@example.com",
          "role": "teacher"
        },
        "created_at": "2023-01-01T12:00:00Z",
        "updated_at": "2023-01-01T12:00:00Z",
        "thumbnail_url": "https://img.youtube.com/vi/example123/hqdefault.jpg"
      }
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 400 Bad Request - Missing required fields or invalid material type

### Update Study Material

Updates an existing study material.

- **URL**: `/study-materials/:material_id`
- **Method**: `PUT`
- **Authentication Required**: Yes (Teacher or Admin only, must be the uploader or an admin)
- **Request Body**:
  ```json
  {
    "title": "Updated Title",
    "description": "Updated description",
    "subject": "Updated Subject",
    "chapter": "Updated Chapter"
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Study material updated successfully",
      "study_material": {
        "id": 1,
        "title": "Updated Title",
        "description": "Updated description",
        "material_type": "video",
        "content_url": "https://www.youtube.com/watch?v=example123",
        "text_content": null,
        "subject": "Updated Subject",
        "chapter": "Updated Chapter",
        "uploader": {
          "id": 1,
          "name": "Teacher Name",
          "email": "teacher@example.com",
          "role": "teacher"
        },
        "created_at": "2023-01-01T12:00:00Z",
        "updated_at": "2023-01-01T12:30:00Z",
        "thumbnail_url": "https://img.youtube.com/vi/example123/hqdefault.jpg"
      }
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not authorized to update this study material
  - **Code**: 404 Not Found - Study material not found
  - **Code**: 400 Bad Request - Invalid material type

### Delete Study Material

Deletes a study material.

- **URL**: `/study-materials/:material_id`
- **Method**: `DELETE`
- **Authentication Required**: Yes (Teacher or Admin only, must be the uploader or an admin)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Study material deleted successfully"
    }
    ```
- **Error Responses**:
  - **Code**: 403 Forbidden - Not authorized to delete this study material
  - **Code**: 404 Not Found - Study material not found

### Create/Update Study Material Content

Creates or updates the content of a specific study material.

- **URL**: `/api/study-materials/:material_id/content`
- **Method**: `POST`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body for Text-Based Materials**:
  ```json
  {
    "content": "# Cell Structure\n\nThe cell is the basic structural and functional unit of life..."
  }
  ```
- **Request Body for Video/PDF Materials**:
  ```json
  {
    "content_url": "https://example.com/video-or-pdf-url"
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Study material content updated successfully",
      "material_id": 1
    }
    ```
- **Error Responses**:
  - **Code**: 404 Not Found - Study material not found
  - **Code**: 403 Forbidden - Not authorized to update this study material
  - **Code**: 400 Bad Request - Missing content or unsupported material type
  - **Code**: 401 Unauthorized - Not authenticated

### Update Study Material Content

Updates the content of a specific study material.

- **URL**: `/api/study-materials/:material_id/content`
- **Method**: `PUT`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body**: Same as POST method
- **Success Response**: Same as POST method
- **Error Responses**: Same as POST method

### Delete Study Material Content

Deletes the content of a specific study material.

- **URL**: `/api/study-materials/:material_id/content`
- **Method**: `DELETE`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Study material content deleted successfully",
      "material_id": 1
    }
    ```
- **Error Responses**:
  - **Code**: 404 Not Found - Study material not found
  - **Code**: 403 Forbidden - Not authorized to delete content from this study material
  - **Code**: 400 Bad Request - Unsupported material type
  - **Code**: 401 Unauthorized - Not authenticated

### Upload Study Material File

Uploads a file for a study material.

- **URL**: `/api/study-materials/:material_id/upload`
- **Method**: `POST`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Content-Type**: `multipart/form-data`
- **Request Parameters**:
  - `file`: The PDF file to upload
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "File uploaded successfully",
      "material_id": 1,
      "filename": "physics-formulas.pdf"
    }
    ```
- **Error Responses**:
  - **Code**: 404 Not Found - Study material not found
  - **Code**: 403 Forbidden - Not authorized to upload files to this study material
  - **Code**: 400 Bad Request - No file selected, file type not supported, etc.
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 500 Server Error - Error uploading file

## Analytics

### Get Admin Analytics

Retrieves comprehensive analytics data for the admin dashboard.

- **URL**: `/api/admin/analytics`
- **Method**: `GET`
- **Authentication Required**: Yes (Admin only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "users": {
        "total": 120,
        "new_last_week": 15,
        "new_last_month": 45,
        "by_role": {
          "student": 100,
          "teacher": 15,
          "admin": 5
        }
      },
      "tests": {
        "total": 25,
        "by_category": {
          "Physics": 8,
          "Chemistry": 10,
          "Biology": 7
        },
        "most_popular": [
          {"id": 12, "title": "NEET Physics Mock", "attempts": 85},
          {"id": 7, "title": "Chemistry Fundamentals", "attempts": 72}
        ]
      },
      "questions": {
        "total": 1200,
        "by_difficulty": {
          "Easy": 400,
          "Medium": 500,
          "Hard": 300
        },
        "by_category": {
          "Physics": 400,
          "Chemistry": 400,
          "Biology": 400
        },
        "hardest": [
          {"id": 127, "title": "Quantum Mechanics Problem", "category": "Physics", "incorrect_rate": 82.5}
        ]
      },
      "attempts": {
        "total": 1500,
        "completed": 1350,
        "last_week": 120,
        "last_month": 450,
        "avg_score": 68.7,
        "score_distribution": {
          "0-40": 150,
          "41-60": 400,
          "61-80": 600,
          "81-100": 200
        }
      },
      "study_materials": {
        "total": 75,
        "by_type": {
          "note": 30,
          "video": 25,
          "pdf": 20
        },
        "by_subject": {
          "Physics": 25,
          "Chemistry": 25,
          "Biology": 25
        }
      }
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not an admin
  - **Code**: 500 Server Error - Error generating analytics

## Student Progress

### Get User History (Admin/Teacher)

Retrieves comprehensive history for a specific user.

- **URL**: `/user/history/admin/:user_id`
- **Method**: `GET`
- **Authentication Required**: Yes (Admin or Teacher only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "user": {
        "id": 1,
        "name": "Student Name",
        "email": "student@example.com",
        "role": "student",
        "created_at": "2023-01-01T12:00:00Z"
      },
      "test_history": {
        "completed": [
          {
            "attempt_id": 1,
            "test_id": 1,
            "test_title": "Physics Test",
            "started_at": "2023-01-01T12:00:00Z",
            "submitted_at": "2023-01-01T13:00:00Z",
            "score": 85,
            "correct_answers": 17,
            "total_questions": 20,
            "time_spent_minutes": 60
          }
        ],
        "in_progress": [
          {
            "id": 2,
            "user_id": 1,
            "test_id": 2,
            "test_title": "Chemistry Test",
            "started_at": "2023-01-02T12:00:00Z",
            "submitted_at": null,
            "completion_percentage": 45
          }
        ],
        "stats": {
          "total_tests_completed": 1,
          "average_score": 85.0,
          "best_score": 85,
          "total_time_spent_minutes": 60
        }
      },
      "responses": [
        {
          "id": 1,
          "question_id": 1,
          "question_title": "What is the chemical symbol for water?",
          "selected_option": 1,
          "is_correct": true,
          "submitted_at": "2023-01-01T12:30:00Z",
          "correct_option": 1,
          "explanation": "Water is H2O - two hydrogen atoms bonded to one oxygen atom.",
          "attempt_id": 1
        }
      ]
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not an admin or teacher
  - **Code**: 404 Not Found - Target user not found

### Get Student Performance Report

Gets a detailed performance report for a specific student.

- **URL**: `/admin/student-performance/:user_id`
- **Method**: `GET`
- **Authentication Required**: Yes (Admin or Teacher only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "user": {
        "id": 1,
        "name": "Student Name",
        "email": "student@example.com"
      },
      "performance": {
        "overall_score": 78.5,
        "tests_taken": 12,
        "tests_completed": 10,
        "average_time_per_test": 48.3,
        "subject_scores": {
          "Physics": 82.3,
          "Chemistry": 75.6,
          "Biology": 85.2
        },
        "improvement_trend": [
          {"date": "2023-01-01", "score": 68.5},
          {"date": "2023-01-15", "score": 72.1},
          {"date": "2023-02-01", "score": 78.5}
        ],
        "strength_areas": [
          {"subject": "Biology", "topic": "Cell Structure", "score": 92.5},
          {"subject": "Physics", "topic": "Mechanics", "score": 88.0}
        ],
        "weak_areas": [
          {"subject": "Chemistry", "topic": "Organic Chemistry", "score": 62.3},
          {"subject": "Physics", "topic": "Electromagnetism", "score": 65.8}
        ]
      },
      "recent_tests": [
        {
          "test_id": 5,
          "title": "Biology Mock Test",
          "date": "2023-02-01",
          "score": 85.0,
          "time_spent": 52
        }
      ],
      "recommendations": {
        "suggested_topics": ["Organic Chemistry", "Electromagnetism"],
        "suggested_materials": [
          {"id": 12, "title": "Organic Chemistry Fundamentals", "type": "video"},
          {"id": 15, "title": "Electromagnetism Practice Problems", "type": "pdf"}
        ]
      }
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not an admin or teacher
  - **Code**: 404 Not Found - User not found

### Get Class Performance Report

Gets an aggregated performance report for all students.

- **URL**: `/admin/class-performance`
- **Method**: `GET`
- **Query Parameters**:
  - `start_date` (optional): Filter by start date
  - `end_date` (optional): Filter by end date
  - `subject` (optional): Filter by subject
- **Authentication Required**: Yes (Admin or Teacher only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "overall_stats": {
        "total_students": 120,
        "active_students": 98,
        "average_score": 72.5,
        "tests_taken": 560,
        "subject_averages": {
          "Physics": 68.3,
          "Chemistry": 71.2,
          "Biology": 76.8
        },
        "difficulty_performance": {
          "Easy": 82.4,
          "Medium": 73.6,
          "Hard": 62.1
        }
      },
      "top_performers": [
        {"id": 23, "name": "John Doe", "average_score": 92.3},
        {"id": 15, "name": "Jane Smith", "average_score": 89.7}
      ],
      "needs_improvement": [
        {"id": 45, "name": "Alex Brown", "average_score": 58.2},
        {"id": 78, "name": "Sam Wilson", "average_score": 60.5}
      ],
      "most_challenging_topics": [
        {"subject": "Physics", "topic": "Quantum Mechanics", "average_score": 55.3},
        {"subject": "Chemistry", "topic": "Chemical Kinetics", "average_score": 58.6}
      ],
      "improvement_trends": {
        "improving_students": 72,
        "declining_students": 18,
        "steady_students": 30
      }
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not an admin or teacher
  - **Code**: 500 Server Error - Error generating report

## Study Plans

### Create Study Plan Template

Creates a template study plan that can be assigned to multiple students.

- **URL**: `/admin/study-plans/templates`
- **Method**: `POST`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body**:
  ```json
  {
    "title": "NEET Biology 60-Day Plan",
    "description": "Comprehensive 60-day study plan for NEET Biology preparation",
    "subject": "Biology",
    "duration_days": 60,
    "difficulty_level": "Medium",
    "target_exam": "NEET",
    "content": {
      "overview": "This plan covers all essential Biology topics for NEET over 60 days...",
      "weekly_schedule": [
        {
          "week": 1,
          "focus": "Cell Structure and Organization",
          "daily_tasks": [
            {
              "day": 1,
              "tasks": [
                {"type": "reading", "topic": "Cell Membrane Structure", "duration_minutes": 60},
                {"type": "practice", "topic": "Cell Components Quiz", "duration_minutes": 30}
              ]
            }
          ]
        }
      ],
      "resources": [
        {"type": "textbook", "title": "NCERT Biology Class 11", "chapters": "1-5"},
        {"type": "video", "title": "Cell Structure Lectures", "url": "https://example.com/videos/cell"}
      ]
    }
  }
  ```
- **Success Response**:
  - **Code**: 201 Created
  - **Content**:
    ```json
    {
      "message": "Study plan template created successfully",
      "plan_template": {
        "id": 1,
        "title": "NEET Biology 60-Day Plan",
        "description": "Comprehensive 60-day study plan for NEET Biology preparation",
        "subject": "Biology",
        "duration_days": 60,
        "difficulty_level": "Medium",
        "target_exam": "NEET",
        "created_by": {
          "id": 5,
          "name": "Teacher Name"
        },
        "created_at": "2023-01-01T12:00:00Z"
      }
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 400 Bad Request - Missing required fields or invalid data

### Assign Study Plan to Student

Assigns a study plan template to a specific student.

- **URL**: `/admin/study-plans/assign`
- **Method**: `POST`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Request Body**:
  ```json
  {
    "template_id": 1,
    "user_id": 12,
    "start_date": "2023-03-01",
    "end_date": "2023-04-30",
    "notes": "Focus on cellular biology sections which align with your weak areas"
  }
  ```
- **Success Response**:
  - **Code**: 201 Created
  - **Content**:
    ```json
    {
      "message": "Study plan assigned successfully",
      "assignment": {
        "id": 1,
        "template_id": 1,
        "template_title": "NEET Biology 60-Day Plan",
        "user_id": 12,
        "user_name": "Student Name",
        "start_date": "2023-03-01",
        "end_date": "2023-04-30",
        "assigned_by": {
          "id": 5,
          "name": "Teacher Name"
        },
        "assigned_at": "2023-02-15T14:30:00Z"
      }
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 404 Not Found - Template or user not found
  - **Code**: 400 Bad Request - Missing required fields or invalid data

### Monitor Student Progress on Study Plan

Monitors a student's progress on their assigned study plan.

- **URL**: `/admin/study-plans/progress/:assignment_id`
- **Method**: `GET`
- **Authentication Required**: Yes (Teacher or Admin only)
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "assignment": {
        "id": 1,
        "template_id": 1,
        "template_title": "NEET Biology 60-Day Plan",
        "user_id": 12,
        "user_name": "Student Name",
        "start_date": "2023-03-01",
        "end_date": "2023-04-30"
      },
      "progress": {
        "overall_completion": 35.2,
        "days_completed": 21,
        "days_remaining": 39,
        "on_track": true,
        "completed_topics": [
          {"topic": "Cell Membrane Structure", "completed_on": "2023-03-02T15:30:00Z"},
          {"topic": "Cell Organelles", "completed_on": "2023-03-05T16:45:00Z"}
        ],
        "upcoming_topics": [
          {"topic": "Cell Division", "scheduled_for": "2023-03-22"},
          {"topic": "Cell Metabolism", "scheduled_for": "2023-03-25"}
        ],
        "week_by_week": [
          {"week": 1, "completion": 100},
          {"week": 2, "completion": 85},
          {"week": 3, "completion": 70},
          {"week": 4, "completion": 0}
        ]
      },
      "performance": {
        "quiz_scores": [
          {"quiz": "Cell Components Quiz", "score": 85, "date": "2023-03-02"},
          {"quiz": "Cell Organelles Functions", "score": 78, "date": "2023-03-05"}
        ],
        "average_quiz_score": 81.5,
        "time_spent_total_hours": 42.5,
        "time_spent_last_week_hours": 12.3
      }
    }
    ```
- **Error Responses**:
  - **Code**: 401 Unauthorized - Not authenticated
  - **Code**: 403 Forbidden - Not a teacher or admin
  - **Code**: 404 Not Found - Assignment not found
  
## Authentication

All authenticated endpoints require a valid JWT token in the Authorization header:

```
Authorization: Bearer your_jwt_token_here
```

The token is obtained from the login endpoint.

## Error Handling

All API endpoints follow a consistent error format:

```json
{
  "error": "Error message explaining what went wrong"
}
```

Common HTTP status codes:

- 200: Success
- 201: Created
- 400: Bad Request (missing or invalid parameters)
- 401: Unauthorized (missing or invalid authentication)
- 403: Forbidden (insufficient permissions)
- 404: Not Found (resource does not exist)
- 409: Conflict (resource already exists)
- 500: Server Error

## Role-Based Access

The system has two privileged roles with different levels of access:

1. **Teacher**: 
   - Can create/edit tests and questions
   - Can view student attempts and results
   - Can manage study materials
   - Can create and assign study plans
   - Can generate questions using AI

2. **Admin**: 
   - Has all teacher permissions
   - Can manage user roles and accounts
   - Can access system-wide analytics
   - Can manage any content in the system regardless of creator
