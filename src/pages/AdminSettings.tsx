import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Settings, Mail, Database, Activity, BarChart3, AlertTriangle, RefreshCw, Download, Trash2, Plus, Save, Edit, Clock, CheckCircle, XCircle, UserCog } from "lucide-react";
import adminService, { 
  SystemSettings, 
  EmailTemplate, 
  BackupInfo, 
  ActivityLog,
  UsageStats
} from "@/lib/admin";
import { Progress } from "@/components/ui/progress";
import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState("general");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null);
  const [editedSettings, setEditedSettings] = useState<Partial<Omit<SystemSettings, 'password_policy' | 'notification_settings'>> & {
    password_policy?: Partial<SystemSettings['password_policy']>;
    notification_settings?: Partial<SystemSettings['notification_settings']>;
  }>({});
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [editedTemplate, setEditedTemplate] = useState<Partial<EmailTemplate>>({});
  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [backupDescription, setBackupDescription] = useState("");
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [logPage, setLogPage] = useState(1);
  const [logTotalPages, setLogTotalPages] = useState(1);
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [backupToDelete, setBackupToDelete] = useState<BackupInfo | null>(null);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);
  const [backupToRestore, setBackupToRestore] = useState<BackupInfo | null>(null);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  
  const { toast } = useToast();

  useEffect(() => {
    loadTabData(activeTab);
  }, [activeTab]);

  const loadTabData = async (tab: string) => {
    setIsLoading(true);
    try {
      switch (tab) {
        case "general":
          await loadSystemSettings();
          break;
        case "email":
          await loadEmailTemplates();
          break;
        case "backup":
          await loadBackups();
          break;
        case "logs":
          await loadActivityLogs();
          break;
        case "stats":
          await loadUsageStats();
          break;
      }
    } catch (error) {
      console.error(`Error loading ${tab} data:`, error);
      toast({
        title: "Error",
        description: `Failed to load ${tab} settings. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadSystemSettings = async () => {
    const settings = await adminService.getSystemSettings();
    setSystemSettings(settings);
    setEditedSettings({});
  };

  const loadEmailTemplates = async () => {
    const response = await adminService.getEmailTemplates();
    setEmailTemplates(response.templates);
  };

  const loadBackups = async () => {
    const response = await adminService.getBackups();
    setBackups(response.backups);
  };

  const loadActivityLogs = async (page = 1) => {
    const response = await adminService.getActivityLogs(page);
    setActivityLogs(response.logs);
    setLogPage(response.pagination.page);
    setLogTotalPages(response.pagination.total_pages);
  };

  const loadUsageStats = async () => {
    const stats = await adminService.getUsageStats();
    setUsageStats(stats);
  };

  const handleSettingChange = (key: string, value: any) => {
    setEditedSettings({
      ...editedSettings,
      [key]: value,
    });
  };
  const handlePasswordPolicyChange = (key: string, value: any) => {
    const currentPolicy = {
      ...(systemSettings?.password_policy || {}),
      ...(editedSettings.password_policy || {}),
    };
    
    setEditedSettings({
      ...editedSettings,
      password_policy: {
        ...currentPolicy,
        [key]: value,
      },
    });
  };
  const handleNotificationSettingChange = (key: string, value: any) => {
    const currentNotificationSettings = {
      ...(systemSettings?.notification_settings || {}),
      ...(editedSettings.notification_settings || {}),
    };
    
    setEditedSettings({
      ...editedSettings,
      notification_settings: {
        ...currentNotificationSettings,
        [key]: value,
      },
    });
  };  const saveSystemSettings = async () => {
    setIsSaving(true);
    try {
      // Create a new object with the base edits
      const settingsToSave = { ...editedSettings };
      
      // Remove problematic nested objects that need special handling
      delete settingsToSave.password_policy;
      delete settingsToSave.notification_settings;
      
      // Create the final object to send to the API
      const finalSettings: Partial<SystemSettings> = settingsToSave as Partial<SystemSettings>;
      
      // If we're updating password policy, merge with existing policy
      if (editedSettings.password_policy && systemSettings) {
        finalSettings.password_policy = {
          ...systemSettings.password_policy,
          ...editedSettings.password_policy
        };
      }
      
      // Same for notification settings
      if (editedSettings.notification_settings && systemSettings) {
        finalSettings.notification_settings = {
          ...systemSettings.notification_settings,
          ...editedSettings.notification_settings
        };
      }
      
      const updatedSettings = await adminService.updateSystemSettings(finalSettings);
      setSystemSettings(updatedSettings);
      setEditedSettings({});
      toast({
        title: "Success",
        description: "System settings updated successfully.",
      });
    } catch (error) {
      console.error("Error saving settings:", error);
      toast({
        title: "Error",
        description: "Failed to update system settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTemplateSelect = async (templateId: number) => {
    try {
      const template = await adminService.getEmailTemplate(templateId);
      setSelectedTemplate(template);
      setEditedTemplate({});
    } catch (error) {
      console.error("Error loading template:", error);
      toast({
        title: "Error",
        description: "Failed to load email template. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleTemplateChange = (key: string, value: string) => {
    setEditedTemplate({
      ...editedTemplate,
      [key]: value,
    });
  };

  const saveEmailTemplate = async () => {
    if (!selectedTemplate) return;

    setIsSaving(true);
    try {
      const updatedTemplate = await adminService.updateEmailTemplate(
        selectedTemplate.id,
        editedTemplate
      );
      
      // Update template in list
      setEmailTemplates(emailTemplates.map(t => 
        t.id === updatedTemplate.id ? updatedTemplate : t
      ));
      
      setSelectedTemplate(updatedTemplate);
      setEditedTemplate({});
      
      toast({
        title: "Success",
        description: "Email template updated successfully.",
      });
      
      setTemplateDialogOpen(false);
    } catch (error) {
      console.error("Error saving template:", error);
      toast({
        title: "Error",
        description: "Failed to update email template. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const createBackup = async () => {
    setIsCreatingBackup(true);
    try {
      const newBackup = await adminService.createBackup(
        backupDescription || undefined
      );
      
      setBackups([newBackup, ...backups]);
      setBackupDescription("");
      
      toast({
        title: "Success",
        description: "System backup created successfully.",
      });
    } catch (error) {
      console.error("Error creating backup:", error);
      toast({
        title: "Error",
        description: "Failed to create system backup. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingBackup(false);
    }
  };

  const openDeleteBackupDialog = (backup: BackupInfo) => {
    setBackupToDelete(backup);
    setDeleteDialogOpen(true);
  };

  const deleteBackup = async () => {
    if (!backupToDelete) return;
    
    try {
      await adminService.deleteBackup(backupToDelete.id);
      
      // Remove from list
      setBackups(backups.filter(b => b.id !== backupToDelete.id));
      
      toast({
        title: "Success",
        description: "Backup deleted successfully.",
      });
      
      setDeleteDialogOpen(false);
    } catch (error) {
      console.error("Error deleting backup:", error);
      toast({
        title: "Error",
        description: "Failed to delete backup. Please try again.",
        variant: "destructive",
      });
    }
  };

  const openRestoreBackupDialog = (backup: BackupInfo) => {
    setBackupToRestore(backup);
    setRestoreDialogOpen(true);
  };

  const restoreBackup = async () => {
    if (!backupToRestore) return;
    
    setIsRestoringBackup(true);
    try {
      const result = await adminService.restoreBackup(backupToRestore.id);
      
      toast({
        title: "Success",
        description: result.message || "System restored successfully from backup.",
      });
      
      // Reload all data
      loadSystemSettings();
      
      setRestoreDialogOpen(false);
    } catch (error) {
      console.error("Error restoring backup:", error);
      toast({
        title: "Error",
        description: "Failed to restore from backup. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRestoringBackup(false);
    }
  };

  const downloadBackup = async (backupId: number) => {
    try {
      const blob = await adminService.downloadBackup(backupId);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `backup_${backupId}.zip`;
      document.body.appendChild(a);
      a.click();
      
      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading backup:", error);
      toast({
        title: "Error",
        description: "Failed to download backup. Please try again.",
        variant: "destructive",
      });
    }
  };

  const toggleMaintenanceMode = async () => {
    if (!systemSettings) return;
    
    const newMode = !systemSettings.maintenance_mode;
    
    try {
      const result = await adminService.toggleMaintenanceMode(newMode);
      
      // Update settings
      setSystemSettings({
        ...systemSettings,
        maintenance_mode: result.maintenance_mode,
      });
      
      toast({
        title: "Success",
        description: result.message || `Maintenance mode ${newMode ? 'enabled' : 'disabled'}.`,
      });
    } catch (error) {
      console.error("Error toggling maintenance mode:", error);
      toast({
        title: "Error",
        description: "Failed to toggle maintenance mode. Please try again.",
        variant: "destructive",
      });
    }
  };

  const clearSystemCache = async () => {
    try {
      const result = await adminService.clearCache();
      
      toast({
        title: "Success",
        description: result.message || "System cache cleared successfully.",
      });
    } catch (error) {
      console.error("Error clearing cache:", error);
      toast({
        title: "Error",
        description: "Failed to clear system cache. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Settings</h1>
          <p className="text-muted-foreground">
            Manage system settings, email templates, backups, and more
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span>General</span>
          </TabsTrigger>
          <TabsTrigger value="email" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            <span>Email Templates</span>
          </TabsTrigger>
          <TabsTrigger value="backup" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            <span>Backup & Restore</span>
          </TabsTrigger>
          <TabsTrigger value="logs" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            <span>Activity Logs</span>
          </TabsTrigger>
          <TabsTrigger value="stats" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            <span>Usage Statistics</span>
          </TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            systemSettings && (
              <>
                <div className="flex justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-semibold">System Settings</h2>
                    <p className="text-muted-foreground">
                      Configure general system settings for the entire application
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      className="flex items-center gap-2"
                      onClick={toggleMaintenanceMode}
                    >
                      <AlertTriangle className="h-4 w-4" />
                      {systemSettings.maintenance_mode
                        ? "Disable Maintenance Mode"
                        : "Enable Maintenance Mode"}
                    </Button>
                    <Button
                      variant="outline"
                      className="flex items-center gap-2"
                      onClick={clearSystemCache}
                    >
                      <RefreshCw className="h-4 w-4" />
                      Clear Cache
                    </Button>
                  </div>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Core Settings</CardTitle>
                    <CardDescription>
                      Basic settings for your NEET Genie application
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="site_name">Site Name</Label>
                        <Input
                          id="site_name"
                          defaultValue={systemSettings.site_name}
                          onChange={(e) =>
                            handleSettingChange("site_name", e.target.value)
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="default_user_role">Default Role for New Users</Label>
                        <Select
                          defaultValue={systemSettings.default_user_role}
                          onValueChange={(value) =>
                            handleSettingChange("default_user_role", value)
                          }
                        >
                          <SelectTrigger id="default_user_role">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="student">Student</SelectItem>
                            <SelectItem value="teacher">Teacher</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="allow_signups">Allow New Sign-ups</Label>
                        <Switch
                          id="allow_signups"
                          checked={
                            editedSettings.allow_signups !== undefined
                              ? editedSettings.allow_signups
                              : systemSettings.allow_signups
                          }
                          onCheckedChange={(checked) =>
                            handleSettingChange("allow_signups", checked)
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="require_email_verification">
                          Require Email Verification
                        </Label>
                        <Switch
                          id="require_email_verification"
                          checked={
                            editedSettings.require_email_verification !== undefined
                              ? editedSettings.require_email_verification
                              : systemSettings.require_email_verification
                          }
                          onCheckedChange={(checked) =>
                            handleSettingChange("require_email_verification", checked)
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="session_timeout">
                          Session Timeout (minutes)
                        </Label>
                        <Input
                          id="session_timeout"
                          type="number"
                          min="5"
                          defaultValue={systemSettings.session_timeout_minutes}
                          onChange={(e) =>
                            handleSettingChange(
                              "session_timeout_minutes",
                              parseInt(e.target.value)
                            )
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="max_login_attempts">
                          Max Login Attempts
                        </Label>
                        <Input
                          id="max_login_attempts"
                          type="number"
                          min="1"
                          defaultValue={systemSettings.max_login_attempts}
                          onChange={(e) =>
                            handleSettingChange(
                              "max_login_attempts",
                              parseInt(e.target.value)
                            )
                          }
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle>Password Policy</CardTitle>
                    <CardDescription>
                      Configure password requirements for users
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="min_length">Minimum Length</Label>
                        <Input
                          id="min_length"
                          type="number"
                          min="6"
                          defaultValue={systemSettings.password_policy.min_length}
                          onChange={(e) =>
                            handlePasswordPolicyChange(
                              "min_length",
                              parseInt(e.target.value)
                            )
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="block mb-2">Password Requirements</Label>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Switch
                              id="require_uppercase"
                              checked={
                                editedSettings.password_policy?.require_uppercase !==
                                undefined
                                  ? editedSettings.password_policy.require_uppercase
                                  : systemSettings.password_policy.require_uppercase
                              }
                              onCheckedChange={(checked) =>
                                handlePasswordPolicyChange("require_uppercase", checked)
                              }
                            />
                            <Label htmlFor="require_uppercase">
                              Require Uppercase Letters
                            </Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch
                              id="require_lowercase"
                              checked={
                                editedSettings.password_policy?.require_lowercase !==
                                undefined
                                  ? editedSettings.password_policy.require_lowercase
                                  : systemSettings.password_policy.require_lowercase
                              }
                              onCheckedChange={(checked) =>
                                handlePasswordPolicyChange("require_lowercase", checked)
                              }
                            />
                            <Label htmlFor="require_lowercase">
                              Require Lowercase Letters
                            </Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch
                              id="require_numbers"
                              checked={
                                editedSettings.password_policy?.require_numbers !==
                                undefined
                                  ? editedSettings.password_policy.require_numbers
                                  : systemSettings.password_policy.require_numbers
                              }
                              onCheckedChange={(checked) =>
                                handlePasswordPolicyChange("require_numbers", checked)
                              }
                            />
                            <Label htmlFor="require_numbers">
                              Require Numbers
                            </Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch
                              id="require_special_chars"
                              checked={
                                editedSettings.password_policy
                                  ?.require_special_chars !== undefined
                                  ? editedSettings.password_policy
                                      .require_special_chars
                                  : systemSettings.password_policy
                                      .require_special_chars
                              }
                              onCheckedChange={(checked) =>
                                handlePasswordPolicyChange(
                                  "require_special_chars",
                                  checked
                                )
                              }
                            />
                            <Label htmlFor="require_special_chars">
                              Require Special Characters
                            </Label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle>Notification Settings</CardTitle>
                    <CardDescription>
                      Configure system-wide notification preferences
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="email_notifications_enabled">
                        Enable Email Notifications
                      </Label>
                      <Switch
                        id="email_notifications_enabled"
                        checked={
                          editedSettings.notification_settings
                            ?.email_notifications_enabled !== undefined
                            ? editedSettings.notification_settings
                                .email_notifications_enabled
                            : systemSettings.notification_settings
                                .email_notifications_enabled
                        }
                        onCheckedChange={(checked) =>
                          handleNotificationSettingChange(
                            "email_notifications_enabled",
                            checked
                          )
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="activity_summary_frequency">
                        Activity Summary Frequency
                      </Label>
                      <Select
                        defaultValue={
                          systemSettings.notification_settings
                            .activity_summary_frequency
                        }
                        onValueChange={(value) =>
                          handleNotificationSettingChange(
                            "activity_summary_frequency",
                            value
                          )
                        }
                      >
                        <SelectTrigger id="activity_summary_frequency">
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="daily">Daily</SelectItem>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="never">Never</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex justify-end mt-4">
                  <Button
                    onClick={saveSystemSettings}
                    disabled={
                      Object.keys(editedSettings).length === 0 || isSaving
                    }
                    className="flex items-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Settings
                      </>
                    )}
                  </Button>
                </div>
              </>
            )
          )}
        </TabsContent>

        {/* Email Templates */}
        <TabsContent value="email" className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="flex justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Email Templates</h2>
                  <p className="text-muted-foreground">
                    Manage email templates used for system communications
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Card className="col-span-1">
                  <CardHeader>
                    <CardTitle>Available Templates</CardTitle>
                    <CardDescription>
                      Select a template to edit
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[500px] pr-4">
                      <div className="space-y-2">
                        {emailTemplates.map((template) => (
                          <div
                            key={template.id}
                            className={`p-3 rounded-md cursor-pointer transition-colors hover:bg-secondary ${
                              selectedTemplate?.id === template.id
                                ? "bg-secondary"
                                : ""
                            }`}
                            onClick={() => handleTemplateSelect(template.id)}
                          >
                            <div className="font-medium">{template.name}</div>
                            <div className="text-xs text-muted-foreground">
                              Last modified: {formatDate(template.last_modified)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                <Card className="col-span-2">
                  <CardHeader>
                    <CardTitle>
                      {selectedTemplate
                        ? `Edit: ${selectedTemplate.name}`
                        : "Template Editor"}
                    </CardTitle>
                    <CardDescription>
                      {selectedTemplate
                        ? "Modify the selected email template"
                        : "Select a template from the list to edit"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {selectedTemplate ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="template_subject">Subject</Label>
                          <Input
                            id="template_subject"
                            defaultValue={selectedTemplate.subject}
                            onChange={(e) =>
                              handleTemplateChange("subject", e.target.value)
                            }
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="template_body">Body</Label>
                          <Textarea
                            id="template_body"
                            rows={15}
                            defaultValue={selectedTemplate.body}
                            onChange={(e) =>
                              handleTemplateChange("body", e.target.value)
                            }
                            className="font-mono text-sm"
                          />
                        </div>

                        <div className="pt-2">
                          <h4 className="font-medium mb-2">Available Variables:</h4>
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="outline">{"{{user_name}}"}</Badge>
                            <Badge variant="outline">{"{{user_email}}"}</Badge>
                            <Badge variant="outline">{"{{site_name}}"}</Badge>
                            <Badge variant="outline">{"{{verification_link}}"}</Badge>
                            <Badge variant="outline">{"{{reset_password_link}}"}</Badge>
                          </div>
                        </div>

                        <div className="flex justify-end pt-4">
                          <Button
                            onClick={() => setTemplateDialogOpen(true)}
                            className="flex items-center gap-2"
                            disabled={Object.keys(editedTemplate).length === 0}
                          >
                            <Save className="h-4 w-4" />
                            Save Template
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Mail className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium">No Template Selected</h3>
                        <p className="text-muted-foreground mt-1">
                          Select an email template from the list to edit its content
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* Backup & Restore */}
        <TabsContent value="backup" className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="flex justify-between mb-4">
                <div>
                  <h2 className="text-xl font-semibold">Backup & Restore</h2>
                  <p className="text-muted-foreground">
                    Create, manage, and restore system backups
                  </p>
                </div>
                <div>
                  <Button
                    onClick={() => createBackup()}
                    disabled={isCreatingBackup}
                    className="flex items-center gap-2"
                  >
                    {isCreatingBackup ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Creating Backup...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Create New Backup
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>New Backup</CardTitle>
                  <CardDescription>
                    Create a new system backup with an optional description
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Optional backup description"
                      value={backupDescription}
                      onChange={(e) => setBackupDescription(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      onClick={() => createBackup()}
                      disabled={isCreatingBackup}
                    >
                      {isCreatingBackup ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Create Backup"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Available Backups</CardTitle>
                  <CardDescription>
                    Manage your system backups
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {backups.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <Database className="h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium">No Backups Available</h3>
                      <p className="text-muted-foreground mt-1">
                        Create your first system backup to protect your data
                      </p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Filename</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Size</TableHead>
                          <TableHead>Created</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {backups.map((backup) => (
                          <TableRow key={backup.id}>
                            <TableCell className="font-medium">
                              {backup.filename}
                            </TableCell>
                            <TableCell>
                              {backup.description || <span className="text-muted-foreground italic">No description</span>}
                            </TableCell>
                            <TableCell>{backup.size_kb} KB</TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span>{formatDate(backup.created_at)}</span>
                                <span className="text-xs text-muted-foreground">
                                  by {backup.created_by}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={backup.backup_type === 'full' ? "default" : "secondary"}>
                                {backup.backup_type}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => downloadBackup(backup.id)}
                                  title="Download backup"
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => openRestoreBackupDialog(backup)}
                                  title="Restore from backup"
                                >
                                  <RefreshCw className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() => openDeleteBackupDialog(backup)}
                                  className="text-destructive"
                                  title="Delete backup"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Activity Logs */}
        <TabsContent value="logs" className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="mb-4">
                <h2 className="text-xl font-semibold">Activity Logs</h2>
                <p className="text-muted-foreground">
                  View system and user activity logs
                </p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>System Activity</CardTitle>
                  <CardDescription>
                    Recent actions performed in the system
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {activityLogs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                      <Activity className="h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium">No Activity Logs</h3>
                      <p className="text-muted-foreground mt-1">
                        No system activity has been recorded yet
                      </p>
                    </div>
                  ) : (
                    <>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Time</TableHead>
                            <TableHead>User</TableHead>
                            <TableHead>Action</TableHead>
                            <TableHead>Resource</TableHead>
                            <TableHead>IP Address</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {activityLogs.map((log) => (
                            <TableRow key={log.id}>
                              <TableCell>
                                {formatDate(log.timestamp)}
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-col">
                                  <span className="font-medium">{log.user_name}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {log.user_email}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>{log.action}</TableCell>
                              <TableCell>
                                {log.resource_type}
                                {log.resource_id ? ` #${log.resource_id}` : ""}
                              </TableCell>
                              <TableCell>
                                <span className="font-mono text-xs">
                                  {log.ip_address}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      {logTotalPages > 1 && (
                        <div className="flex items-center justify-between space-x-2 mt-4">
                          <div className="text-sm text-muted-foreground">
                            Page {logPage} of {logTotalPages}
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => loadActivityLogs(logPage - 1)}
                              disabled={logPage === 1}
                            >
                              Previous
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => loadActivityLogs(logPage + 1)}
                              disabled={logPage === logTotalPages}
                            >
                              Next
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Usage Statistics */}
        <TabsContent value="stats" className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            usageStats && (
              <>
                <div className="mb-4">
                  <h2 className="text-xl font-semibold">Usage Statistics</h2>
                  <p className="text-muted-foreground">
                    View system usage and performance metrics
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">
                        Total Users
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {usageStats.total_users}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {usageStats.active_users_last_week} active last week
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">
                        Total Tests
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {usageStats.total_tests}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {usageStats.tests_taken_last_week} taken last week
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">
                        Question Bank
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {usageStats.total_questions}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Total questions available in system
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">
                        Avg. Session Duration
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {usageStats.avg_user_session_minutes} minutes
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Average user session time
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Storage Usage</CardTitle>
                    <CardDescription>
                      System storage utilization
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-sm">
                        <div className="font-medium">
                          {usageStats.storage_used_mb} MB used of{" "}
                          {usageStats.storage_limit_mb} MB
                        </div>
                        <div className="text-muted-foreground">
                          {Math.round(
                            (usageStats.storage_used_mb /
                              usageStats.storage_limit_mb) *
                              100
                          )}
                          % used
                        </div>
                      </div>

                      <Progress
                        value={
                          (usageStats.storage_used_mb /
                            usageStats.storage_limit_mb) *
                          100
                        }
                        className="h-2"
                      />

                      <div className="text-xs text-muted-foreground">
                        {usageStats.storage_limit_mb - usageStats.storage_used_mb} MB
                        available
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )
          )}
        </TabsContent>
      </Tabs>

      {/* Save Email Template Confirmation Dialog */}
      <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Email Template</DialogTitle>
            <DialogDescription>
              Are you sure you want to save changes to this email template?
              This will affect all emails sent using this template.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTemplateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={saveEmailTemplate} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                'Save Template'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Backup Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={deleteBackup}
        title="Delete Backup"
        description={`Are you sure you want to delete the backup "${backupToDelete?.filename}"? This action cannot be undone.`}
      />

      {/* Restore Backup Confirmation Dialog */}
      <Dialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restore from Backup</DialogTitle>
            <DialogDescription className="text-destructive font-medium">
              <AlertTriangle className="h-5 w-5 inline-block mr-1" />
              Warning: This will overwrite your current system data!
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p>
              Are you sure you want to restore the system from the backup:
              <span className="font-semibold block mt-1">
                {backupToRestore?.filename}
              </span>
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Created on: {backupToRestore && formatDate(backupToRestore.created_at)}
            </p>
            <p className="text-sm text-muted-foreground">
              Description: {backupToRestore?.description || "No description"}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRestoreDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={restoreBackup} 
              disabled={isRestoringBackup}
            >
              {isRestoringBackup ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Restoring...
                </>
              ) : (
                'Restore System'
              )}            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}