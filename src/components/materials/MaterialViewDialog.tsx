
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface MaterialViewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  material: any;
}

export default function MaterialViewDialog({
  isOpen,
  onClose,
  material,
}: MaterialViewDialogProps) {
  if (!material) return null;

  // Function to convert markdown-like text to basic HTML
  const formatContent = (text: string) => {
    if (!text) return "";
    
    // Convert headers
    let formatted = text.replace(/^# (.*$)/gm, '<h1 class="text-2xl font-bold my-4">$1</h1>');
    formatted = formatted.replace(/^## (.*$)/gm, '<h2 class="text-xl font-semibold my-3">$1</h2>');
    formatted = formatted.replace(/^### (.*$)/gm, '<h3 class="text-lg font-medium my-2">$1</h3>');
    
    // Convert paragraphs (lines followed by blank lines)
    formatted = formatted.replace(/^(?!<h[1-6]|<ul|<ol|<li|<p)(.+)$/gm, '<p class="my-2">$1</p>');
    
    // Convert blank lines to breaks
    formatted = formatted.replace(/^\s*$/gm, '<br/>');
    
    // Convert emphasis
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    return formatted;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>{material.title}</DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="h-[60vh] mt-4 pr-4">
          <div className="space-y-2">
            {material.material_type === "note" && (
              <div className="prose max-w-none" 
                dangerouslySetInnerHTML={{ __html: formatContent(material.text_content) }} 
              />
            )}
          </div>
        </ScrollArea>
        
        <DialogFooter className="mt-4">
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
