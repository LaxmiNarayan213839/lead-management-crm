import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Lead, LeadInput, LeadListResponse, LeadQuery } from '@/types';

const keys = {
  all: ['leads'] as const,
  list: (q: LeadQuery) => ['leads', 'list', q] as const,
  detail: (id: string) => ['leads', 'detail', id] as const,
};

export function useLeads(query: LeadQuery) {
  return useQuery({
    queryKey: keys.list(query),
    queryFn: async () => {
      const { data } = await api.get<LeadListResponse>('/leads', { params: query });
      return data;
    },
    placeholderData: (prev) => prev,
  });
}

export function useLead(id: string | null) {
  return useQuery({
    queryKey: keys.detail(id ?? ''),
    enabled: !!id,
    queryFn: async () => {
      const { data } = await api.get<Lead>(`/leads/${id}`);
      return data;
    },
  });
}

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: LeadInput) => {
      const { data } = await api.post<Lead>('/leads', input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: Partial<LeadInput> }) => {
      const { data } = await api.put<Lead>(`/leads/${id}`, input);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useDeleteLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<{ success: boolean; id: string }>(`/leads/${id}`);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.all });
      qc.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}
