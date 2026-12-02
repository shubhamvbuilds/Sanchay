"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "./use-api-client";
import type { ApiKey } from "@sanchay/types";

export function useApiKeys() {
  const { api, ready } = useApiClient();
  return useQuery<ApiKey[]>({
    queryKey: ["api-keys"],
    queryFn: async () => (await api.get<{ data: ApiKey[] }>("/api-keys")).data.data,
    enabled: ready,
  });
}

export function useCreateApiKey() {
  const { api } = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (label: string) =>
      (await api.post<{ data: { key: string; label: string } }>("/api-keys", { label })).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["api-keys"] }),
  });
}

export function useDeleteApiKey() {
  const { api } = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api-keys/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["api-keys"] }),
  });
}
