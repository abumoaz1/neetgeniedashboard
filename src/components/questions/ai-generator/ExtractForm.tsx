
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Upload } from "lucide-react";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogFooter } from "@/components/ui/dialog";
import { extractSchema, ExtractFormValues } from "./types";

interface ExtractFormProps {
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (data: ExtractFormValues) => void;
}

export default function ExtractForm({ isLoading, onClose, onSubmit }: ExtractFormProps) {
  const form = useForm<ExtractFormValues>({
    resolver: zodResolver(extractSchema),
    defaultValues: {
      task_type: "extract_mcqs",
      save_to_db: true,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="file"
          render={({ field: { onChange, value, ...rest } }) => (
            <FormItem>
              <FormLabel>Upload Document</FormLabel>
              <FormControl>
                <div className="grid w-full max-w-sm items-center gap-1.5">
                  <Label htmlFor="extract-file" className="sr-only">
                    Upload PDF or Image
                  </Label>
                  <Input
                    id="extract-file"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        onChange(e.target.files[0]);
                      }
                    }}
                    {...rest}
                  />
                </div>
              </FormControl>
              <FormDescription>
                Upload a PDF or image containing questions (max 10MB)
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="save_to_db"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
              <FormControl>
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={field.onChange}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Save to question bank</FormLabel>
                <FormDescription>
                  Add extracted questions to your question bank
                </FormDescription>
              </div>
            </FormItem>
          )}
        />
        
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Extracting...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Extract Questions
              </>
            )}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
