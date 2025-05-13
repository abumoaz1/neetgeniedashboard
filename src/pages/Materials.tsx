
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, FileText } from "lucide-react";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import MaterialFormDialog from "@/components/materials/MaterialFormDialog";
import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";

// Mock data - would be replaced with real API data
const initialMaterials = [
  { id: "1", title: "Algebra Fundamentals", type: "PDF", subject: "Mathematics", size: "2.4 MB" },
  { id: "2", title: "English Grammar Guide", type: "Document", subject: "English", size: "1.8 MB" },
  { id: "3", title: "Chemistry Lab Instructions", type: "Video", subject: "Science", size: "45 MB" },
];

export default function Materials() {
  const [materials, setMaterials] = useState(initialMaterials);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [currentMaterial, setCurrentMaterial] = useState<any>(null);

  const handleCreate = (newMaterial: any) => {
    const materialWithId = { ...newMaterial, id: Date.now().toString() };
    setMaterials([...materials, materialWithId]);
    setIsCreateOpen(false);
  };

  const handleEdit = (updatedMaterial: any) => {
    setMaterials(materials.map(material => 
      material.id === updatedMaterial.id ? updatedMaterial : material
    ));
    setIsEditOpen(false);
    setCurrentMaterial(null);
  };

  const handleDelete = () => {
    setMaterials(materials.filter(material => material.id !== currentMaterial.id));
    setIsDeleteOpen(false);
    setCurrentMaterial(null);
  };

  const openEditDialog = (material: any) => {
    setCurrentMaterial(material);
    setIsEditOpen(true);
  };

  const openDeleteDialog = (material: any) => {
    setCurrentMaterial(material);
    setIsDeleteOpen(true);
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Study Materials</h1>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2" size={16} /> Upload Material
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Materials</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {materials.map((material) => (
                <TableRow key={material.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center">
                      <FileText className="mr-2" size={16} />
                      {material.title}
                    </div>
                  </TableCell>
                  <TableCell>{material.type}</TableCell>
                  <TableCell>{material.subject}</TableCell>
                  <TableCell>{material.size}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(material)}>
                        <Edit size={16} />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openDeleteDialog(material)}>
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

      <MaterialFormDialog 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
        onSubmit={handleCreate} 
        mode="create" 
      />
      
      {currentMaterial && (
        <MaterialFormDialog 
          isOpen={isEditOpen} 
          onClose={() => setIsEditOpen(false)} 
          onSubmit={handleEdit} 
          mode="edit" 
          initialData={currentMaterial} 
        />
      )}
      
      <DeleteConfirmationDialog 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Material"
        description="Are you sure you want to delete this material? This action cannot be undone."
      />
    </div>
  );
}
