import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Edit, Trash2, FileText, Book, Video, File, ExternalLink, Eye, Loader2 } from "lucide-react";
import { 
  Table, TableBody, TableCell, TableHead, 
  TableHeader, TableRow 
} from "@/components/ui/table";
import MaterialFormDialog from "@/components/materials/MaterialFormDialog";
import MaterialViewDialog from "@/components/materials/MaterialViewDialog";
import DeleteConfirmationDialog from "@/components/shared/DeleteConfirmationDialog";
import { toast } from "sonner";
import studyMaterialService, { 
  StudyMaterial,
  CreateStudyMaterialData,
  UpdateStudyMaterialData
} from "@/lib/studyMaterials";
import { useToast as useHookToast } from "@/hooks/use-toast";

export default function Materials() {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [currentMaterial, setCurrentMaterial] = useState<StudyMaterial | null>(null);
  const { toast: hookToast } = useHookToast();

  // Fetch all study materials
  useEffect(() => {
    const fetchMaterials = async () => {
      setIsLoading(true);
      try {
        const result = await studyMaterialService.getAllMaterials();
        setMaterials(result);
      } catch (error) {
        console.error("Failed to fetch study materials", error);
        hookToast({
          title: "Error",
          description: "Failed to load study materials. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchMaterials();
  }, [hookToast]);

  const handleCreate = async (materialData: CreateStudyMaterialData) => {
    try {
      const createdMaterial = await studyMaterialService.createMaterial(materialData);
      setMaterials([...materials, createdMaterial]);
      setIsCreateOpen(false);
      toast.success("Material added successfully");
      
      // If there's a file to upload
      if (materialData.material_type === "pdf" && (materialData as any).file) {
        try {
          await studyMaterialService.uploadFile(createdMaterial.id, (materialData as any).file);
          toast.success("File uploaded successfully");
        } catch (fileError) {
          console.error("Error uploading file:", fileError);
          toast.error("Material created but file upload failed");
        }
      }
    } catch (error) {
      console.error("Error creating material:", error);
      toast.error("Failed to create material");
    }
  };

  const handleEdit = async (updatedData: UpdateStudyMaterialData & { id: number }) => {
    try {
      const { id, ...data } = updatedData;
      const updatedMaterial = await studyMaterialService.updateMaterial(id, data);
      
      setMaterials(materials.map(material => 
        material.id === id ? updatedMaterial : material
      ));
      
      setIsEditOpen(false);
      setCurrentMaterial(null);
      toast.success("Material updated successfully");
      
      // If there's a file to upload
      if ((updatedData as any).file) {
        try {
          await studyMaterialService.uploadFile(id, (updatedData as any).file);
          toast.success("File uploaded successfully");
        } catch (fileError) {
          console.error("Error uploading file:", fileError);
          toast.error("Material updated but file upload failed");
        }
      }
    } catch (error) {
      console.error("Error updating material:", error);
      toast.error("Failed to update material");
    }
  };

  const handleDelete = async () => {
    if (!currentMaterial) return;
    
    try {
      await studyMaterialService.deleteMaterial(currentMaterial.id);
      setMaterials(materials.filter(material => material.id !== currentMaterial.id));
      setIsDeleteOpen(false);
      setCurrentMaterial(null);
      toast.success("Material deleted successfully");
    } catch (error) {
      console.error("Error deleting material:", error);
      toast.error("Failed to delete material");
    }
  };

  const openEditDialog = (material: StudyMaterial) => {
    setCurrentMaterial(material);
    setIsEditOpen(true);
  };

  const openDeleteDialog = (material: StudyMaterial) => {
    setCurrentMaterial(material);
    setIsDeleteOpen(true);
  };
  
  const openViewDialog = (material: StudyMaterial) => {
    setCurrentMaterial(material);
    setIsViewOpen(true);
  };

  const openResource = (material: StudyMaterial) => {
    if (material.content_url) {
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
        return <File className="mr-2" size={16} />;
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
          {isLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="animate-spin" size={24} />
            </div>
          ) : (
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
          )}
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
