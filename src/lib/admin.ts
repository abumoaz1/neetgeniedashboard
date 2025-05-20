import { api } from '@/lib/api';

// Interfaces for admin settings
export interface SystemSettings {
  site_name: string;
  maintenance_mode: boolean;
  allow_signups: boolean;
  default_user_role: 'student' | 'teacher';
  require_email_verification: boolean;
  session_timeout_minutes: number;
  max_login_attempts: number;
  password_policy: {
    min_length: number;
    require_uppercase: boolean;
    require_lowercase: boolean;
    require_numbers: boolean;
    require_special_chars: boolean;
  };
  notification_settings: {
    email_notifications_enabled: boolean;
    activity_summary_frequency: 'daily' | 'weekly' | 'monthly' | 'never';
  };
}

export interface EmailTemplate {
  id: number;
  name: string;
  subject: string;
  body: string;
  last_modified: string;
}

export interface EmailTemplatesResponse {
  templates: EmailTemplate[];
}

export interface BackupInfo {
  id: number;
  filename: string;
  size_kb: number;
  created_at: string;
  created_by: string;
  backup_type: 'full' | 'partial';
  description?: string;
}

export interface BackupsResponse {
  backups: BackupInfo[];
}

export interface ActivityLog {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  action: string;
  resource_type: string;
  resource_id?: number;
  timestamp: string;
  ip_address: string;
  user_agent: string;
}

export interface ActivityLogsResponse {
  logs: ActivityLog[];
  pagination: {
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  }
}

export interface UsageStats {
  total_users: number;
  active_users_last_week: number;
  total_tests: number;
  tests_taken_last_week: number;
  total_questions: number;
  avg_user_session_minutes: number;
  storage_used_mb: number;
  storage_limit_mb: number;
}

// Admin service functions
const adminService = {
  /**
   * Get current system settings
   */
  getSystemSettings: async (): Promise<SystemSettings> => {
    return api.get('/admin/settings');
  },

  /**
   * Update system settings
   */
  updateSystemSettings: async (settings: Partial<SystemSettings>): Promise<SystemSettings> => {
    return api.put('/admin/settings', settings);
  },

  /**
   * Get all email templates
   */
  getEmailTemplates: async (): Promise<EmailTemplatesResponse> => {
    return api.get('/admin/email-templates');
  },

  /**
   * Get specific email template
   */
  getEmailTemplate: async (templateId: number): Promise<EmailTemplate> => {
    return api.get(`/admin/email-templates/${templateId}`);
  },

  /**
   * Update email template
   */
  updateEmailTemplate: async (templateId: number, template: Partial<EmailTemplate>): Promise<EmailTemplate> => {
    return api.put(`/admin/email-templates/${templateId}`, template);
  },

  /**
   * Create system backup
   */
  createBackup: async (description?: string): Promise<BackupInfo> => {
    return api.post('/admin/backups', { description });
  },

  /**
   * Get list of available backups
   */
  getBackups: async (): Promise<BackupsResponse> => {
    return api.get('/admin/backups');
  },

  /**
   * Restore from a backup
   */
  restoreBackup: async (backupId: number): Promise<{ message: string; success: boolean }> => {
    return api.post(`/admin/backups/${backupId}/restore`);
  },

  /**
   * Download a backup file
   */
  downloadBackup: async (backupId: number): Promise<Blob> => {
    return api.get(`/admin/backups/${backupId}/download`, { responseType: 'blob' });
  },

  /**
   * Delete a backup
   */
  deleteBackup: async (backupId: number): Promise<{ message: string; success: boolean }> => {
    return api.delete(`/admin/backups/${backupId}`);
  },

  /**
   * Get activity logs
   */
  getActivityLogs: async (page: number = 1, perPage: number = 20): Promise<ActivityLogsResponse> => {
    return api.get(`/admin/activity-logs?page=${page}&per_page=${perPage}`);
  },

  /**
   * Get system usage statistics
   */
  getUsageStats: async (): Promise<UsageStats> => {
    return api.get('/admin/stats');
  },

  /**
   * Toggle maintenance mode
   */
  toggleMaintenanceMode: async (enabled: boolean): Promise<{ message: string; maintenance_mode: boolean }> => {
    return api.post('/admin/maintenance', { enabled });
  },

  /**
   * Clear system cache
   */
  clearCache: async (): Promise<{ message: string; success: boolean }> => {
    return api.post('/admin/clear-cache');
  }
};

export default adminService;