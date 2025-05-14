
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, FileText, Book, Video, FilePdf, ExternalLink, Eye } from "lucide-react";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import MaterialFormDialog from "@/components/materials/MaterialFormDialog";
import MaterialViewDialog from "@/components/materials/MaterialViewDialog";
import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import { toast } from "sonner";

// Mock data - would be replaced with real API data
const initialMaterials = [
  { 
    id: "1", 
    title: "NEET Physics - Laws of Motion", 
    description: "Comprehensive notes on Newton's laws of motion",
    material_type: "note",
    text_content: "# Newton's Laws of Motion\n\n## First Law\nAn object at rest stays at rest, and an object in motion stays in motion with the same speed and in the same direction unless acted upon by an unbalanced force.\n\n## Second Law\nThe acceleration of an object depends on the mass of the object and the amount of force applied.\n\nF = ma\n\n## Third Law\nFor every action, there is an equal and opposite reaction.",
    subject: "Physics",
    chapter: "Laws of Motion"
  },
  { 
    id: "2", 
    title: "Understanding Chemical Bonding", 
    description: "Video explaining ionic and covalent bonds",
    material_type: "video",
    content_url: "https://www.youtube.com/watch?v=QXT4OVM4vXI",
    subject: "Chemistry",
    chapter: "Chemical Bonding"
  },
  { 
    id: "3", 
    title: "Biology Cell Structure PDF", 
    description: "Detailed PDF on cell structure and functions",
    material_type: "pdf",
    content_url: "https://drive.google.com/file/d/example",
    subject: "Biology",
    chapter: "Cell Structure"
  },
];

export default function Materials() {
  const [materials, setMaterials] = useState(initialMaterials);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [currentMaterial, setCurrentMaterial] = useState<any>(null);

  const handleCreate = (newMaterial: any) => {
    const materialWithId = { ...newMaterial, id: Date.now().toString() };
    setMaterials([...materials, materialWithId]);
    setIsCreateOpen(false);
    toast.success("Material added successfully");
  };

  const handleEdit = (updatedMaterial: any) => {
    setMaterials(materials.map(material => 
      material.id === updatedMaterial.id ? updatedMaterial : material
    ));
    setIsEditOpen(false);
    setCurrentMaterial(null);
    toast.success("Material updated successfully");
  };

  const handleDelete = () => {
    setMaterials(materials.filter(material => material.id !== currentMaterial.id));
    setIsDeleteOpen(false);
    setCurrentMaterial(null);
    toast.success("Material deleted successfully");
  };

  const openEditDialog = (material: any) => {
    setCurrentMaterial(material);
    setIsEditOpen(true);
  };

  const openDeleteDialog = (material: any) => {
    setCurrentMaterial(material);
    setIsDeleteOpen(true);
  };
  
  const openViewDialog = (material: any) => {
    setCurrentMaterial(material);
    setIsViewOpen(true);
  };

  const openResource = (material: any) => {
    if (material.material_type === "video" || material.material_type === "pdf") {
      window.open(material.content_url, "_blank");
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "note":
        return <Book className="mr-2" size={16} />;
      case "video":
        return <Video className="mr-2" size={16} />;
      case "pdf":
        return <FilePdf className="mr-2" size={16} />;
      default:
        return <FileText className="mr-2" size={16} />;
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Study Materials</h1>
        <Button onClick={() => setIsCreateOpen(true)}>
          <Plus className="mr-2" size={16} /> Add Material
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
                <TableHead>Chapter</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {materials.map((material) => (
                <TableRow key={material.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center">
                      {getIcon(material.material_type)}
                      {material.title}
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{material.material_type}</TableCell>
                  <TableCell>{material.subject}</TableCell>
                  <TableCell>{material.chapter}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {material.material_type === "note" && (
                        <Button variant="outline" size="sm" onClick={() => openViewDialog(material)}>
                          <Eye size={16} />
                        </Button>
                      )}
                      {(material.material_type === "video" || material.material_type === "pdf") && (
                        <Button variant="outline" size="sm" onClick={() => openResource(material)}>
                          <ExternalLink size={16} />
                        </Button>
                      )}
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
        <>
          <MaterialFormDialog 
            isOpen={isEditOpen} 
            onClose={() => setIsEditOpen(false)} 
            onSubmit={handleEdit} 
            mode="edit" 
            initialData={currentMaterial} 
          />
          
          <MaterialViewDialog
            isOpen={isViewOpen}
            onClose={() => {
              setIsViewOpen(false);
              setCurrentMaterial(null);
            }}
            material={currentMaterial}
          />
        </>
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
