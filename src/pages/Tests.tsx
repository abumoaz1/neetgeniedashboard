
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, FileText } from "lucide-react";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import TestFormDialog from "@/components/tests/TestFormDialog";
import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";

// Mock data - would be replaced with real API data
const initialTests = [
  { id: "1", title: "Math Midterm", subject: "Mathematics", questionCount: 25, duration: 60 },
  { id: "2", title: "English Vocabulary", subject: "English", questionCount: 40, duration: 45 },
  { id: "3", title: "Science Quiz", subject: "Science", questionCount: 15, duration: 30 },
];

export default function Tests() {
  const [tests, setTests] = useState(initialTests);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [currentTest, setCurrentTest] = useState<any>(null);

  const handleCreate = (newTest: any) => {
    const testWithId = { ...newTest, id: Date.now().toString() };
    setTests([...tests, testWithId]);
    setIsCreateOpen(false);
  };

  const handleEdit = (updatedTest: any) => {
    setTests(tests.map(test => test.id === updatedTest.id ? updatedTest : test));
    setIsEditOpen(false);
    setCurrentTest(null);
  };

  const handleDelete = () => {
    setTests(tests.filter(test => test.id !== currentTest.id));
    setIsDeleteOpen(false);
    setCurrentTest(null);
  };

  const openEditDialog = (test: any) => {
    setCurrentTest(test);
    setIsEditOpen(true);
  };

  const openDeleteDialog = (test: any) => {
    setCurrentTest(test);
    setIsDeleteOpen(true);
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Questions</TableHead>
                <TableHead>Duration (min)</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tests.map((test) => (
                <TableRow key={test.id}>
                  <TableCell className="font-medium">{test.title}</TableCell>
                  <TableCell>{test.subject}</TableCell>
                  <TableCell>{test.questionCount}</TableCell>
                  <TableCell>{test.duration}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(test)}>
                        <Edit size={16} />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openDeleteDialog(test)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
