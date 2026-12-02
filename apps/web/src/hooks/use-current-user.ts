"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "./use-api-client";
import type { User } from "@sanchay/types";

export function useCurrentUser() {
  const { api, ready } = useApiClient();
  return useQuery<User>({
    queryKey: ["users", "me"],
    queryFn: async () => (await api.get<{ data: User }>("/users/me")).data.data,
    enabled: ready,
  });
}

export function useUpdateUser() {
  const { api } = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { name: string }) =>
      (await api.patch<{ data: User }>("/users/me", data)).data.data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users", "me"] }),
  });
}

export function useDeleteAccount() {
  const { api } = useApiClient();
  return useMutation({
    mutationFn: async () => {
      await api.delete("/users/me");
    },
  });
}
