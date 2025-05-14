
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MaterialFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  mode: "create" | "edit";
  initialData?: any;
}

export default function MaterialFormDialog({
  isOpen,
  onClose,
  onSubmit,
  mode,
  initialData,
}: MaterialFormDialogProps) {
  const [formData, setFormData] = useState({
    title: "",
    material_type: "note",
    subject: "",
    chapter: "",
    description: "",
    text_content: "",
    content_url: "",
    file: null,
    size: "",
  });

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        ...initialData,
        file: null,
      });
    } else {
      // Reset form when opening in create mode
      setFormData({
        title: "",
        material_type: "note",
        subject: "",
        chapter: "",
        description: "",
        text_content: "",
        content_url: "",
        file: null,
        size: "",
      });
    }
  }, [initialData, mode, isOpen]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({
        ...formData,
        file,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, id: initialData?.id });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[625px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Add Study Material" : "Edit Study Material"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create" 
              ? "Add a new study material for your students." 
              : "Update your study material details."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Title
            </Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="material_type" className="text-right">
              Material Type
            </Label>
            <Select
              name="material_type"
              value={formData.material_type}
              onValueChange={(value) => handleSelectChange("material_type", value)}
            >
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="note">Note</SelectItem>
                <SelectItem value="video">Video</SelectItem>
                <SelectItem value="pdf">PDF</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="subject" className="text-right">
              Subject
            </Label>
            <Input
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="chapter" className="text-right">
              Chapter
            </Label>
            <Input
              id="chapter"
              name="chapter"
              value={formData.chapter}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="col-span-3"
              rows={2}
            />
          </div>

          {formData.material_type === "note" && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="text_content" className="text-right">
                Note Content
              </Label>
              <Textarea
                id="text_content"
                name="text_content"
                value={formData.text_content}
                onChange={handleChange}
                className="col-span-3"
                rows={8}
                required
              />
            </div>
          )}

          {formData.material_type === "video" && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="content_url" className="text-right">
                Video URL
              </Label>
              <Input
                id="content_url"
                name="content_url"
                value={formData.content_url}
                onChange={handleChange}
                className="col-span-3"
                placeholder="https://www.youtube.com/watch?v=..."
                required
              />
            </div>
          )}
          
          {formData.material_type === "pdf" && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="content_url" className="text-right">
                PDF Link
              </Label>
              <Input
                id="content_url"
                name="content_url"
                value={formData.content_url}
                onChange={handleChange}
                className="col-span-3"
                placeholder="https://drive.google.com/..."
                required
              />
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {mode === "create" ? "Add Material" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
