"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useApiClient } from "./use-api-client";
import type { PaginatedResponse, Resource, ResourceFacets, ResourceType } from "@sanchay/types";

export type SortOrder = "newest" | "oldest" | "title";

export interface ResourceFilters {
  q?: string | undefined;
  collection?: string | undefined;
  type?: ResourceType | undefined;
  tag?: string | undefined;
  sort?: SortOrder | undefined;
}

const PAGE_SIZE = 24;

function invalidateLibrary(qc: QueryClient) {
  qc.invalidateQueries({ queryKey: ["resources"] });
  qc.invalidateQueries({ queryKey: ["facets"] });
  qc.invalidateQueries({ queryKey: ["collections"] });
}

/** Metadata is scraped in the background; refetch a couple of times to pick it up. */
function refetchSoon(qc: QueryClient) {
  for (const ms of [2500, 7000]) {
    setTimeout(() => qc.invalidateQueries({ queryKey: ["resources"] }), ms);
  }
}

export function useResources(filters: ResourceFilters) {
  const { api, ready } = useApiClient();
  return useInfiniteQuery({
    queryKey: ["resources", filters],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const res = await api.get<PaginatedResponse<Resource>>("/resources", {
        params: { ...filters, page: pageParam, pageSize: PAGE_SIZE },
      });
      return res.data;
    },
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    enabled: ready,
    placeholderData: (prev) => prev,
  });
}

export function useFacets(collection?: string) {
  const { api, ready } = useApiClient();
  return useQuery<ResourceFacets>({
    queryKey: ["facets", collection ?? "all"],
    queryFn: async () => {
      const res = await api.get<{ data: ResourceFacets }>("/resources/facets", {
        params: { collection },
      });
      return res.data.data;
    },
    enabled: ready,
    placeholderData: (prev) => prev,
  });
}

export function useCreateResource() {
  const { api } = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      url: string;
      collectionId?: string | undefined;
      notes?: string | undefined;
      tags?: string[] | undefined;
    }) => {
      const res = await api.post<{ data: Resource; duplicate?: boolean | undefined }>(
        "/resources",
        data,
      );
      return { resource: res.data.data, duplicate: Boolean(res.data.duplicate) };
    },
    onSuccess: ({ duplicate }) => {
      invalidateLibrary(qc);
      if (!duplicate) refetchSoon(qc);
    },
  });
}

export function useUpdateResource() {
  const { api } = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Pick<Resource, "collectionId" | "notes" | "tags" | "type" | "title">>;
    }) => {
      const res = await api.patch<{ data: Resource }>(`/resources/${id}`, data);
      return res.data.data;
    },
    onSuccess: () => invalidateLibrary(qc),
  });
}

export function useRefreshResource() {
  const { api } = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/resources/${id}/refresh`);
    },
    onSuccess: () => refetchSoon(qc),
  });
}

export function useDeleteResource() {
  const { api } = useApiClient();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/resources/${id}`);
    },
    onSuccess: () => invalidateLibrary(qc),
  });
}

export function useMetadataPreview(url: string | null) {
  const { api, ready } = useApiClient();
  return useQuery<{
    title: string;
    favicon: string | null;
    image: string | null;
    type: ResourceType;
  }>({
    queryKey: ["metadata", url],
    queryFn: async () => {
      const res = await api.get("/metadata", { params: { url } });
      return res.data.data;
    },
    enabled: ready && Boolean(url),
    staleTime: 5 * 60 * 1000,
  });
}
