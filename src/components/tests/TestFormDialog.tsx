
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
import { Test, CreateTestData, UpdateTestData } from "@/lib/tests";

interface TestFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateTestData | UpdateTestData) => void;
  mode: "create" | "edit";
  initialData?: Test;
}

export default function TestFormDialog({
  isOpen,
  onClose,
  onSubmit,
  mode,
  initialData,
}: TestFormDialogProps) {
  const [formData, setFormData] = useState<CreateTestData>({
    title: "",
    description: "",
    total_questions: 0,
    duration_minutes: 0,
  });
  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        title: initialData.title || "",
        description: initialData.description || "",
        total_questions: initialData.total_questions || 0,
        duration_minutes: initialData.duration_minutes || 0,
      });
    } else {
      // Reset form when opening in create mode
      setFormData({
        title: "",
        description: "",
        total_questions: 0,
        duration_minutes: 0,
      });
    }
  }, [initialData, mode, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "total_questions" || name === "duration_minutes" 
        ? parseInt(value) || 0 
        : value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, id: initialData?.id });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create New Test" : "Edit Test"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create" 
              ? "Add a new test for your students." 
              : "Update your test details."}
          </DialogDescription>
        </DialogHeader>        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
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
            <Label htmlFor="total_questions" className="text-right">
              Question Count
            </Label>
            <Input
              id="total_questions"
              name="total_questions"
              type="number"
              min="1"
              value={formData.total_questions}
              onChange={handleChange}
              className="col-span-3"
              required
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="duration_minutes" className="text-right">
              Duration (minutes)
            </Label>
            <Input
              id="duration_minutes"
              name="duration_minutes"
              type="number"
              min="1"
              value={formData.duration_minutes}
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
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {mode === "create" ? "Create" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
