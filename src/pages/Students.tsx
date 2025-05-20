import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MoreHorizontal, Search, User as UserIcon, UserPlus, Shield, GraduationCap, Users, Loader2, CheckCircle2, XCircle, Filter, ArrowUpDown, UserCog } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog, DialogContent, DialogDescription, 
  DialogHeader, DialogTitle, DialogFooter,
  DialogTrigger 
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import userService, { 
  User, UserFilterParams, UsersResponse, 
  StudentDetailsResponse, TeacherDetailsResponse 
} from "@/lib/users";
import { useAuth } from "@/context/AuthContext";
import NewUserDialog from "@/components/users/NewUserDialog";
import AssignmentDialog from "@/components/users/AssignmentDialog";
import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("");
}

function getRoleBadge(role: string) {
  switch (role) {
    case "admin":
      return <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-200 flex items-center gap-1"><Shield className="h-3 w-3" /> Admin</Badge>;
    case "teacher":
      return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200 flex items-center gap-1"><GraduationCap className="h-3 w-3" /> Teacher</Badge>;
    case "student":
      return <Badge className="bg-green-100 text-green-800 hover:bg-green-200 flex items-center gap-1"><UserIcon className="h-3 w-3" /> Student</Badge>;
    default:
      return <Badge variant="outline">{role}</Badge>;
  }
}

function formatDate(dateString?: string) {
  if (!dateString) return "Never";
  
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function Students() {
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    page: 1,
    per_page: 10
  });
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<UserFilterParams>({
    role: undefined,
    page: 1,
    per_page: 10,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userDetailsOpen, setUserDetailsOpen] = useState(false);
  const [userDetails, setUserDetails] = useState<StudentDetailsResponse | TeacherDetailsResponse | null>(null);
  const [changeRoleOpen, setChangeRoleOpen] = useState(false);
  const [newRole, setNewRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [isActionLoading, setIsActionLoading] = useState(false);  const [newUserDialogOpen, setNewUserDialogOpen] = useState(false);
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'admin';
  // Fetch users based on current filters
  useEffect(() => {
    fetchUsers();
  }, [filters, refreshKey]);

  // Update search after a short delay
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm) {
        setFilters({ ...filters, search: searchTerm, page: 1 });
      } else if (filters.search) {
        // Clear search filter
        const { search, ...restFilters } = filters;
        setFilters({ ...restFilters, page: 1 });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response: UsersResponse = await userService.getUsers(filters);
      setUsers(response.users);
      setPagination(response.pagination);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to load users. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserDetails = async (userId: number, role: string) => {
    setIsActionLoading(true);
    try {
      let details;
      if (role === 'student') {
        details = await userService.getStudentDetails(userId);
      } else {
        details = await userService.getTeacherDetails(userId);
      }
      setUserDetails(details);
      setUserDetailsOpen(true);
    } catch (error) {
      console.error('Error fetching user details:', error);
      toast({
        title: "Error",
        description: "Failed to load user details. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRoleChange = async () => {
    if (!selectedUser) return;
    
    setIsActionLoading(true);
    try {
      const response = await userService.changeUserRole(selectedUser.id, newRole);
      
      // Update the user in the list
      setUsers(users.map(user => 
        user.id === selectedUser.id ? response.user : user
      ));
      
      toast({
        title: "Success",
        description: response.message,
      });
      
      setChangeRoleOpen(false);
    } catch (error) {
      console.error('Error changing user role:', error);
      toast({
        title: "Error",
        description: "Failed to change user role. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleStatusChange = async (userId: number, isActive: boolean) => {
    setIsActionLoading(true);
    try {
      const response = await userService.updateUserStatus(userId, isActive);
      
      // Update the user in the list
      setUsers(users.map(user => 
        user.id === userId ? response.user : user
      ));
      
      toast({
        title: "Success",
        description: response.message,
      });
    } catch (error) {
      console.error('Error updating user status:', error);
      toast({
        title: "Error",
        description: "Failed to update user status. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRoleFilter = (role: string | undefined) => {
    setFilters({
      ...filters,
      role,
      page: 1,
    });
  };

  const handlePageChange = (newPage: number) => {
    setFilters({
      ...filters,
      page: newPage,
    });
  };

  const handleSortChange = (field: string) => {
    const isCurrentField = filters.sort_by === field;
    const newOrder = isCurrentField && filters.sort_order === 'asc' ? 'desc' : 'asc';
    
    setFilters({
      ...filters,
      sort_by: field,
      sort_order: newOrder,
    });
  };

  const openRoleChangeDialog = (user: User) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setChangeRoleOpen(true);
  };

  const openUserDetails = (user: User) => {
    setSelectedUser(user);
    fetchUserDetails(user.id, user.role);
  };  

  const openDeleteDialog = (user: User) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
      setIsActionLoading(true);
    try {
      const response = await userService.deleteUser(userToDelete.id);
      
      // Remove the user from the list
      setUsers(users.filter(user => user.id !== userToDelete.id));
      
      toast({
        title: "Success",
        description: response.message,
      });
      
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    } catch (error) {
      console.error('Error deleting user:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete user. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manage Users</h1>
          <p className="text-muted-foreground">View and manage all users in the system</p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin && (
            <Button 
              className="flex items-center gap-2"
              onClick={() => setNewUserDialogOpen(true)}
            >
              <UserPlus className="h-4 w-4" />
              <span>Add User</span>
            </Button>
          )}
          {isAdmin && (
            <Button 
              className="flex items-center gap-2"
              variant="outline"
              onClick={() => setAssignmentDialogOpen(true)}
            >
              <UserCog className="h-4 w-4" />
              <span>Manage Assignments</span>
            </Button>
          )}
        </div>
      </div>

      <Tabs 
        defaultValue="all" 
        className="w-full" 
        onValueChange={(value) => handleRoleFilter(value === "all" ? undefined : value)}
      >
        <TabsList className="grid w-[400px] grid-cols-4">
          <TabsTrigger value="all">All Users</TabsTrigger>
          <TabsTrigger value="student">Students</TabsTrigger>
          <TabsTrigger value="teacher">Teachers</TabsTrigger>
          <TabsTrigger value="admin">Admins</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name or email..." 
              className="pl-8 w-[300px]" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="gap-1" onClick={() => setFilters({...filters, status: filters.status === 'active' ? undefined : 'active'})}>
            <Filter className="h-4 w-4" />
            {filters.status === 'active' ? 'Show All' : 'Active Only'}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Select value={String(filters.per_page)} onValueChange={(value) => setFilters({...filters, per_page: Number(value), page: 1})}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="10 per page" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10 per page</SelectItem>
              <SelectItem value="25">25 per page</SelectItem>
              <SelectItem value="50">50 per page</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
              <p className="text-muted-foreground">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No users found matching your criteria</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        onClick={() => handleSortChange('name')}
                        className="flex items-center gap-1 font-medium"
                      >
                        User
                        {filters.sort_by === 'name' && (
                          <ArrowUpDown className="h-3 w-3" />
                        )}
                      </Button>
                    </TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        onClick={() => handleSortChange('created_at')}
                        className="flex items-center gap-1 font-medium"
                      >
                        Joined
                        {filters.sort_by === 'created_at' && (
                          <ArrowUpDown className="h-3 w-3" />
                        )}
                      </Button>
                    </TableHead>
                    <TableHead>
                      <Button 
                        variant="ghost" 
                        onClick={() => handleSortChange('last_login')}
                        className="flex items-center gap-1 font-medium"
                      >
                        Last Login
                        {filters.sort_by === 'last_login' && (
                          <ArrowUpDown className="h-3 w-3" />
                        )}
                      </Button>
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-teacher-primary text-white text-xs">
                              {getInitials(user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getRoleBadge(user.role)}</TableCell>
                      <TableCell>{formatDate(user.created_at)}</TableCell>
                      <TableCell>{user.last_login ? formatDate(user.last_login) : 'Never'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {user.is_active !== undefined ? (
                            <Badge 
                              variant={user.is_active ? "default" : "destructive"}
                              className="flex items-center gap-1"
                            >
                              {user.is_active ? 
                                <><CheckCircle2 className="h-3 w-3" /> Active</> : 
                                <><XCircle className="h-3 w-3" /> Inactive</>
                              }
                            </Badge>
                          ) : (
                            <Badge variant="outline">Unknown</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openUserDetails(user)}>
                              View Details
                            </DropdownMenuItem>
                            {isAdmin && (
                              <>
                                <DropdownMenuItem onClick={() => openRoleChangeDialog(user)}>
                                  Change Role
                                </DropdownMenuItem>
                                {user.is_active !== undefined && (
                                  <DropdownMenuItem onClick={() => handleStatusChange(user.id, !user.is_active)}>
                                    {user.is_active ? 'Deactivate' : 'Activate'} User
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem 
                                  onClick={() => openDeleteDialog(user)}
                                  className="text-destructive focus:text-destructive"
                                >
                                  Delete User
                                </DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex items-center justify-between px-4 py-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    Showing {(pagination.page - 1) * pagination.per_page + 1}-
                    {Math.min(pagination.page * pagination.per_page, pagination.total)} of {pagination.total}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={pagination.page === pagination.pages}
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

      {/* User Role Change Dialog */}
      <Dialog open={changeRoleOpen} onOpenChange={setChangeRoleOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Change the role for {selectedUser?.name}. This will affect their permissions in the system.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Select value={newRole} onValueChange={(value: any) => setNewRole(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Student</SelectItem>
                <SelectItem value="teacher">Teacher</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setChangeRoleOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRoleChange} disabled={isActionLoading}>
              {isActionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Details Dialog */}
      <Dialog open={userDetailsOpen} onOpenChange={setUserDetailsOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          
          {userDetails ? (
            <div className="py-4">
              <div className="flex items-center gap-4 mb-6">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-teacher-primary text-white text-xl">
                    {getInitials(userDetails.user.name)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-bold">{userDetails.user.name}</h3>
                  <p className="text-muted-foreground">{userDetails.user.email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {getRoleBadge(userDetails.user.role)}
                    {userDetails.user.is_active !== undefined && (
                      <Badge 
                        variant={userDetails.user.is_active ? "outline" : "destructive"}
                        className="ml-2"
                      >
                        {userDetails.user.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Conditional rendering based on user role */}
              {'performance' in userDetails ? (
                // Student details
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-4">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Questions Attempted</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">{userDetails.performance.total_questions_attempted}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Accuracy</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">{userDetails.performance.accuracy}%</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Recent Attempts</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">{userDetails.performance.recent_attempts_count}</p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Assigned Teachers</h4>
                    {userDetails.assigned_teachers.length > 0 ? (
                      <div className="space-y-2">
                        {userDetails.assigned_teachers.map(teacher => (
                          <div key={teacher.id} className="flex items-center gap-2 p-2 border rounded-md">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">{getInitials(teacher.name)}</AvatarFallback>
                            </Avatar>
                            <span>{teacher.name}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No teachers assigned</p>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Recent Activity</h4>
                    {userDetails.recent_activity.length > 0 ? (
                      <div className="space-y-2">
                        {userDetails.recent_activity.map(activity => (
                          <div key={activity.attempt_id} className="p-2 border rounded-md">
                            <div className="flex justify-between">
                              <span className="font-medium">{activity.test_title}</span>
                              <Badge variant="outline">{Math.round(activity.score)}%</Badge>
                            </div>
                            <div className="text-sm text-muted-foreground mt-1">
                              {new Date(activity.completed_at).toLocaleString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No recent activity</p>
                    )}
                  </div>
                </div>
              ) : (
                // Teacher details
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-4">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Tests Created</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">{userDetails.statistics.tests_created}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Assigned Students</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">{userDetails.statistics.student_data.total_assigned_students}</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">Avg. Student Performance</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-2xl font-bold">{userDetails.statistics.student_data.avg_student_performance}%</p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div>
                    <h4 className="text-lg font-semibold mb-2">Assigned Students</h4>
                    {userDetails.assigned_students.length > 0 ? (
                      <div className="grid grid-cols-2 gap-2">
                        {userDetails.assigned_students.map(student => (
                          <div key={student.id} className="flex items-center gap-2 p-2 border rounded-md">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">{getInitials(student.name)}</AvatarFallback>
                            </Avatar>
                            <span>{student.name}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No students assigned</p>
                    )}
                  </div>
                </div>
              )}
              
              <div className="mt-6 text-sm text-muted-foreground">
                <div>Joined: {formatDate(userDetails.created_at)}</div>
                <div>Last Login: {userDetails.last_login ? formatDate(userDetails.last_login) : 'Never'}</div>
              </div>
            </div>
          ) : (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setUserDetailsOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assignment Management Dialog */}
      <AssignmentDialog 
        open={assignmentDialogOpen} 
        onOpenChange={setAssignmentDialogOpen} 
        users={users}
        onAssignSuccess={(message) => {
          toast({
            title: "Success",
            description: message,
          });
          setAssignmentDialogOpen(false);
          setRefreshKey(prev => prev + 1); // Refresh the user list
        }}
      />

      {/* New User Dialog */}
      <NewUserDialog 
        open={newUserDialogOpen} 
        onOpenChange={setNewUserDialogOpen} 
        onUserAdded={(message) => {
          toast({
            title: "Success",
            description: message,
          });
          setNewUserDialogOpen(false);
          setRefreshKey(prev => prev + 1); // Refresh the user list
        }}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteUser}
        title="Delete User"
        description={`Are you sure you want to delete ${userToDelete?.name}? This action cannot be undone and will remove all data associated with this user.`}
      />
    </div>
  );
}
