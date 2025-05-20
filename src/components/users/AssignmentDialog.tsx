import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, 
  DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader2, Check, ChevronsUpDown, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import userService, { User, UserAssignmentRequest } from "@/lib/users";

// Form schema with validation
const formSchema = z.object({
  operation: z.enum(["assign", "unassign"], {
    required_error: "Please select an operation.",
  }),
  teacher_ids: z.array(z.number()).min(1, {
    message: "Please select at least one teacher.",
  }),
  student_ids: z.array(z.number()).min(1, {
    message: "Please select at least one student.",
  }),
  notes: z.string().optional(),
});

type AssignmentFormValues = z.infer<typeof formSchema>;

interface AssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  onAssignSuccess?: (message: string) => void;
  users?: User[];
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("");
}

export default function AssignmentDialog({ open, onOpenChange, onSuccess, onAssignSuccess, users = [] }: AssignmentDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [selectedTeachers, setSelectedTeachers] = useState<number[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);
  const [teachersOpen, setTeachersOpen] = useState(false);
  const [studentsOpen, setStudentsOpen] = useState(false);
  const { toast } = useToast();
  
  // Initialize form with react-hook-form
  const form = useForm<AssignmentFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      operation: "assign",
      teacher_ids: [],
      student_ids: [],
      notes: "",
    },
  });
  
  // Fetch teachers and students when dialog opens
  useEffect(() => {
    if (open) {
      fetchUsers();
    }
  }, [open]);
  
  // Fetch teachers and students
  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      // Fetch teachers
      const teachersResponse = await userService.getUsers({ role: "teacher", per_page: 100 });
      setTeachers(teachersResponse.users);
      
      // Fetch students
      const studentsResponse = await userService.getUsers({ role: "student", per_page: 100 });
      setStudents(studentsResponse.users);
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
  
  // Handle form submission
  const onSubmit = async (values: AssignmentFormValues) => {
    setIsLoading(true);
    try {
      const assignmentData: UserAssignmentRequest = {
        operation: values.operation,
        teacher_ids: values.teacher_ids,
        student_ids: values.student_ids,
      };
      
      if (values.notes) {
        assignmentData.notes = values.notes;
      }
        // Call the user service to batch assign/unassign
      const response = await userService.batchAssignUsers(assignmentData);
      
      // Show success message
      toast({
        title: "Success",
        description: response.message,
      });
      
      // Reset the form
      form.reset();
      setSelectedTeachers([]);
      setSelectedStudents([]);
      
      // Close the dialog
      onOpenChange(false);
      
      // Call the onAssignSuccess callback if provided
      if (onAssignSuccess) {
        onAssignSuccess(response.message);
      }
      
      // Call the onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error assigning users:', error);
      toast({
        title: "Error",
        description: "Failed to assign users. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle teacher selection
  const handleTeacherSelect = (teacherId: number) => {
    if (selectedTeachers.includes(teacherId)) {
      setSelectedTeachers(selectedTeachers.filter(id => id !== teacherId));
      form.setValue('teacher_ids', selectedTeachers.filter(id => id !== teacherId));
    } else {
      setSelectedTeachers([...selectedTeachers, teacherId]);
      form.setValue('teacher_ids', [...selectedTeachers, teacherId]);
    }
  };
  
  // Handle student selection
  const handleStudentSelect = (studentId: number) => {
    if (selectedStudents.includes(studentId)) {
      setSelectedStudents(selectedStudents.filter(id => id !== studentId));
      form.setValue('student_ids', selectedStudents.filter(id => id !== studentId));
    } else {
      setSelectedStudents([...selectedStudents, studentId]);
      form.setValue('student_ids', [...selectedStudents, studentId]);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px]">
        <DialogHeader>
          <DialogTitle>Manage User Assignments</DialogTitle>
          <DialogDescription>
            Assign or unassign teachers to students in batches. Select the operation, teachers, and students.
          </DialogDescription>
        </DialogHeader>
        
        {isLoading && teachers.length === 0 ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="operation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Operation</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an operation" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="assign">Assign Teachers to Students</SelectItem>
                        <SelectItem value="unassign">Unassign Teachers from Students</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose whether to assign or unassign the selected teachers to students.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="teacher_ids"
                  render={() => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Teachers</FormLabel>
                      <Popover open={teachersOpen} onOpenChange={setTeachersOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "justify-between",
                                !selectedTeachers.length && "text-muted-foreground"
                              )}
                            >
                              {selectedTeachers.length > 0
                                ? `${selectedTeachers.length} teacher(s) selected`
                                : "Select teachers"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[400px] p-0">
                          <Command>
                            <CommandInput placeholder="Search teachers..." />
                            <CommandEmpty>No teachers found.</CommandEmpty>
                            <CommandGroup className="max-h-64 overflow-auto">
                              {teachers.map((teacher) => (
                                <CommandItem
                                  key={teacher.id}
                                  value={teacher.name}
                                  onSelect={() => handleTeacherSelect(teacher.id)}
                                >
                                  <div className="flex items-center gap-2 w-full">
                                    <Checkbox 
                                      checked={selectedTeachers.includes(teacher.id)} 
                                      onCheckedChange={() => handleTeacherSelect(teacher.id)}
                                    />
                                    <Avatar className="h-6 w-6">
                                      <AvatarFallback className="text-xs">{getInitials(teacher.name)}</AvatarFallback>
                                    </Avatar>
                                    <span>{teacher.name}</span>
                                  </div>
                                  <Check
                                    className={cn(
                                      "ml-auto h-4 w-4",
                                      selectedTeachers.includes(teacher.id) ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      {selectedTeachers.length > 0 && (
                        <div className="mt-2">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Selected Teachers</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {selectedTeachers.map((teacherId) => {
                                const teacher = teachers.find((t) => t.id === teacherId);
                                if (!teacher) return null;
                                return (
                                  <TableRow key={teacher.id}>
                                    <TableCell className="flex items-center gap-2">
                                      <Avatar className="h-6 w-6">
                                        <AvatarFallback className="text-xs">{getInitials(teacher.name)}</AvatarFallback>
                                      </Avatar>
                                      {teacher.name}
                                    </TableCell>
                                    <TableCell>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleTeacherSelect(teacher.id)}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="student_ids"
                  render={() => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Students</FormLabel>
                      <Popover open={studentsOpen} onOpenChange={setStudentsOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                "justify-between",
                                !selectedStudents.length && "text-muted-foreground"
                              )}
                            >
                              {selectedStudents.length > 0
                                ? `${selectedStudents.length} student(s) selected`
                                : "Select students"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[400px] p-0">
                          <Command>
                            <CommandInput placeholder="Search students..." />
                            <CommandEmpty>No students found.</CommandEmpty>
                            <CommandGroup className="max-h-64 overflow-auto">
                              {students.map((student) => (
                                <CommandItem
                                  key={student.id}
                                  value={student.name}
                                  onSelect={() => handleStudentSelect(student.id)}
                                >
                                  <div className="flex items-center gap-2 w-full">
                                    <Checkbox 
                                      checked={selectedStudents.includes(student.id)} 
                                      onCheckedChange={() => handleStudentSelect(student.id)}
                                    />
                                    <Avatar className="h-6 w-6">
                                      <AvatarFallback className="text-xs">{getInitials(student.name)}</AvatarFallback>
                                    </Avatar>
                                    <span>{student.name}</span>
                                  </div>
                                  <Check
                                    className={cn(
                                      "ml-auto h-4 w-4",
                                      selectedStudents.includes(student.id) ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      {selectedStudents.length > 0 && (
                        <div className="mt-2 max-h-40 overflow-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Selected Students</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {selectedStudents.map((studentId) => {
                                const student = students.find((s) => s.id === studentId);
                                if (!student) return null;
                                return (
                                  <TableRow key={student.id}>
                                    <TableCell className="flex items-center gap-2">
                                      <Avatar className="h-6 w-6">
                                        <AvatarFallback className="text-xs">{getInitials(student.name)}</AvatarFallback>
                                      </Avatar>
                                      {student.name}
                                    </TableCell>
                                    <TableCell>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleStudentSelect(student.id)}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading || selectedTeachers.length === 0 || selectedStudents.length === 0}>
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    form.getValues('operation') === 'assign' ? 'Assign Users' : 'Unassign Users'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
