import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertFeedback } from "@shared/routes";
import { z } from "zod";

// Helper to validate and parse API responses
function parseResponse<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    // For resilience, you might return data anyway if possible, but throwing helps catch issues early
    throw new Error(`Invalid response format for ${label}`);
  }
  return result.data;
}

// === ANALYZE URL ===
export function useAnalyzeUrl() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (url: string) => {
      // Validate input before sending (optional but good practice)
      const validatedUrl = api.analyze.input.parse({ url });
      
      const res = await fetch(api.analyze.path, {
        method: api.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedUrl),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.analyze.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Analysis failed. Please try again.");
      }

      const data = await res.json();
      return api.analyze.responses[200].parse(data);
    },
    onSuccess: () => {
      // Invalidate history so the new scan appears immediately
      queryClient.invalidateQueries({ queryKey: [api.history.path] });
    },
  });
}

// === SUBMIT FEEDBACK ===
export function useSubmitFeedback() {
  return useMutation({
    mutationFn: async (data: InsertFeedback) => {
      const validated = api.feedback.input.parse(data);
      
      const res = await fetch(api.feedback.path, {
        method: api.feedback.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to submit feedback");
      return api.feedback.responses[200].parse(await res.json());
    },
  });
}

// === FETCH HISTORY ===
export function useScanHistory() {
  return useQuery({
    queryKey: [api.history.path],
    queryFn: async () => {
      const res = await fetch(api.history.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch history");
      const data = await res.json();
      return api.history.responses[200].parse(data);
    },
  });
}
