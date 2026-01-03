import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type ImportRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useStudents(category?: string, isGiven?: boolean) {
  const queryKey = [api.students.list.path, { category, isGiven: String(isGiven) }];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Build query params
      const params: Record<string, string> = {};
      if (category) params.category = category;
      if (isGiven !== undefined) params.isGiven = String(isGiven);
      
      const queryString = new URLSearchParams(params).toString();
      const url = `${api.students.list.path}?${queryString}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch students");
      return api.students.list.responses[200].parse(await res.json());
    },
  });
}

export function useImportStudents() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: ImportRequest) => {
      const res = await fetch(api.students.import.path, {
        method: api.students.import.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) throw new Error("Import failed");
      return api.students.import.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.students.list.path] });
      toast({
        title: "Import Successful",
        description: `Added ${data.added} students. Found ${data.duplicates} duplicates.`,
        variant: "default",
      });
      if (data.errors.length > 0) {
        console.error("Import errors:", data.errors);
      }
    },
    onError: (error) => {
      toast({
        title: "Import Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });
}

export function useToggleGiven() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, isGiven }: { id: number; isGiven: boolean }) => {
      const url = buildUrl(api.students.toggleGiven.path, { id });
      const res = await fetch(url, {
        method: api.students.toggleGiven.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isGiven }),
      });
      
      if (!res.ok) throw new Error("Update failed");
      return api.students.toggleGiven.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.students.list.path] });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Could not update student status.",
        variant: "destructive",
      });
    }
  });
}

export function useDeleteStudent() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.students.delete.path, { id });
      const res = await fetch(url, {
        method: api.students.delete.method,
      });
      
      if (!res.ok) throw new Error("Delete failed");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.students.list.path] });
      toast({
        title: "Student Deleted",
        description: "Student removed from the system.",
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Could not delete student.",
        variant: "destructive",
      });
    }
  });
}
