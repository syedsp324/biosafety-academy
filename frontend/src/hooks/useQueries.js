import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../utils/api';

// 1. Current user profile
export const useUser = () => {
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => api.get('/api/users/profile'),
    staleTime: 60000
  });
};

// 2. Leaderboard
export const useLeaderboard = () => {
  return useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api.get('/api/users/leaderboard'),
    refetchInterval: 30000 // 30 seconds auto-refresh
  });
};

// 3. Pathogens search
export const usePathogens = (searchParams = {}) => {
  const { query = '', bsl = '', select_agent = '', bioterrorism_category = '', limit = 20 } = searchParams;
  return useQuery({
    queryKey: ['pathogens', query, bsl, select_agent, bioterrorism_category, limit],
    queryFn: () => {
      const params = new URLSearchParams();
      if (query) params.append('query', query);
      if (bsl) params.append('bsl', bsl);
      if (select_agent) params.append('select_agent', select_agent);
      if (bioterrorism_category) params.append('bioterrorism_category', bioterrorism_category);
      params.append('limit', limit);
      
      return api.get(`/api/pathogens?${params.toString()}`);
    },
    enabled: true,
    staleTime: 30000
  });
};

// 4. Protocol Library List
export const useProtocols = (filters = {}) => {
  const { query = '', category = '', bsl = '' } = filters;
  return useQuery({
    queryKey: ['protocols', query, category, bsl],
    queryFn: () => {
      const params = new URLSearchParams();
      if (query) params.append('query', query);
      if (category) params.append('category', category);
      if (bsl) params.append('bsl', bsl);
      return api.get(`/api/protocols?${params.toString()}`);
    },
    staleTime: 60000
  });
};

// 5. Certification Probability prediction (from ML model)
export const useCertProbability = (studentFeatures, enabled = false) => {
  return useQuery({
    queryKey: ['certProbability', studentFeatures],
    queryFn: () => api.post('/api/ml/cert-probability', studentFeatures),
    enabled: enabled && !!studentFeatures,
    staleTime: 30000
  });
};

// 6. ML Model health metrics
export const useModelStats = () => {
  return useQuery({
    queryKey: ['modelStats'],
    queryFn: () => api.get('/api/ml/model-stats'),
    staleTime: 60000
  });
};
