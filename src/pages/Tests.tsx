
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, FileText, Loader2 } from "lucide-react";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import TestFormDialog from "@/components/tests/TestFormDialog";
import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import testService, { Test } from "@/lib/tests";
import { useToast } from "@/hooks/use-toast";

export default function Tests() {
  const [tests, setTests] = useState<Test[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [currentTest, setCurrentTest] = useState<Test | null>(null);
  const { toast } = useToast();

  // Fetch tests from API
  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    setIsLoading(true);
    try {
      const data = await testService.getAllTests();
      setTests(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load tests. Please try again.",
        variant: "destructive",
      });
      console.error("Failed to fetch tests:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleCreate = async (newTest: any) => {
    try {
      await testService.createTest(newTest);
      toast({
        title: "Success",
        description: "Test created successfully",
      });
      fetchTests(); // Refresh the list
      setIsCreateOpen(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create test. Please try again.",
        variant: "destructive",
      });
      console.error("Failed to create test:", error);
    }
  };

  const handleEdit = async (updatedTest: any) => {
    try {
      if (!currentTest) return;
      await testService.updateTest(currentTest.id, updatedTest);
      toast({
        title: "Success",
        description: "Test updated successfully",
      });
      fetchTests(); // Refresh the list
      setIsEditOpen(false);
      setCurrentTest(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update test. Please try again.",
        variant: "destructive",
      });
      console.error("Failed to update test:", error);
    }
  };

  const handleDelete = async () => {
    try {
      if (!currentTest) return;
      await testService.deleteTest(currentTest.id);
      toast({
        title: "Success",
        description: "Test deleted successfully",
      });
      fetchTests(); // Refresh the list
      setIsDeleteOpen(false);
      setCurrentTest(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete test. Please try again.",
        variant: "destructive",
      });
      console.error("Failed to delete test:", error);
    }
  };
  const openEditDialog = (test: Test) => {
    setCurrentTest(test);
    setIsEditOpen(true);
  };

  const openDeleteDialog = (test: Test) => {
    setCurrentTest(test);
    setIsDeleteOpen(true);
  };
  
  // Navigate to questions page for this test
  const navigateToQuestions = (testId: number) => {
    window.location.href = `/questions?testId=${testId}`;
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Test Management</h1>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2" size={16} /> Create Test
        </Button>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>All Tests</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading tests...</span>
            </div>
          ) : tests.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No tests available. Create your first test to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Questions</TableHead>
                  <TableHead>Duration (min)</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>                {tests.map((test) => (
                  <TableRow key={test.id}>
                    <TableCell className="font-medium">{test.title}</TableCell>
                    <TableCell>{test.description}</TableCell>
                    <TableCell>{test.total_questions}</TableCell>
                    <TableCell>{test.duration_minutes}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => navigateToQuestions(test.id)}
                          title="Manage Questions"
                        >
                          <FileText size={16} />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openEditDialog(test)}
                          title="Edit Test"
                        >
                          <Edit size={16} />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openDeleteDialog(test)}
                          title="Delete Test"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
              ))}            </TableBody>
          </Table>
          )}
        </CardContent>
      </Card>

      <TestFormDialog 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
        onSubmit={handleCreate} 
        mode="create" 
      />
      
      {currentTest && (
        <TestFormDialog 
          isOpen={isEditOpen} 
          onClose={() => setIsEditOpen(false)} 
          onSubmit={handleEdit} 
          mode="edit" 
          initialData={currentTest} 
        />
      )}
      
      <DeleteConfirmationDialog 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Test"
        description="Are you sure you want to delete this test? This action cannot be undone."
      />
    </div>
  );
}
