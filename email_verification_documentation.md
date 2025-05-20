# Email Verification and Password Reset API Documentation

This document describes the new API endpoints for email verification and password reset functionality in the NEET Genie application.

## Authentication Endpoints

### Verify Email

Verifies a user's email address using the token sent to their email.

- **URL**: `/api/auth/verify-email`
- **Method**: `POST`
- **Authentication Required**: No
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "token": "verification_token_from_email"
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Email verification successful",
      "token": "jwt_token_here",
      "user": {
        "id": 1,
        "name": "User Name",
        "email": "user@example.com",
        "role": "student",
        "email_verified": true,
        "is_active": true,
        "created_at": "2023-01-01T12:00:00Z"
      }
    }
    ```
- **Error Responses**:
  - **Code**: 400 Bad Request - Missing token or email
  - **Code**: 404 Not Found - User not found
  - **Code**: 400 Bad Request - Invalid or expired verification token

### Resend Verification Email

Resends the verification email to a user.

- **URL**: `/api/auth/resend-verification`
- **Method**: `POST`
- **Authentication Required**: No
- **Request Body**:
  ```json
  {
    "email": "user@example.com"
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Verification email sent successfully"
    }
    ```
- **Error Responses**:
  - **Code**: 400 Bad Request - Missing email
  - **Code**: 404 Not Found - User not found

### Forgot Password

Initiates the password reset process by sending a reset email.

- **URL**: `/api/auth/forgot-password`
- **Method**: `POST`
- **Authentication Required**: No
- **Request Body**:
  ```json
  {
    "email": "user@example.com"
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Password reset instructions sent to your email"
    }
    ```
- **Error Responses**:
  - **Code**: 400 Bad Request - Missing email

### Reset Password

Completes the password reset process using the token from the email.

- **URL**: `/api/auth/reset-password`
- **Method**: `POST`
- **Authentication Required**: No
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "token": "reset_token_from_email",
    "new_password": "new_password123"
  }
  ```
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Password reset successful"
    }
    ```
- **Error Responses**:
  - **Code**: 400 Bad Request - Missing token, email or new password
  - **Code**: 404 Not Found - User not found
  - **Code**: 400 Bad Request - Invalid or expired reset token
