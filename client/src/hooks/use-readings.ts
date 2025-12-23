import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertReading } from "@shared/routes";

// GET /api/readings/latest
export function useLatestReadings() {
  return useQuery({
    queryKey: [api.readings.latest.path],
    queryFn: async () => {
      const res = await fetch(api.readings.latest.path);
      if (!res.ok) throw new Error("Failed to fetch latest readings");
      return api.readings.latest.responses[200].parse(await res.json());
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

// POST /api/readings (Useful for testing/demo purposes via a hidden admin panel or simulator)
export function useCreateReading() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertReading) => {
      const res = await fetch(api.readings.create.path, {
        method: api.readings.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create reading");
      return api.readings.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.readings.latest.path] });
    },
  });
}
