import { useState, useEffect } from 'react';
import { useAdminAPI } from '@/lib/api-client';

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  bio?: string;
  image_url?: string;
  display_order: number;
  active: boolean;
  social_links?: Array<{
    platform: string;
    url: string;
  }>;
  created_at?: string;
  updated_at?: string;
}

interface UseTeamResult {
  data: TeamMember[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useTeam(): UseTeamResult {
  const [data, setData] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const api = useAdminAPI();

  const fetchTeam = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<{ data: TeamMember[] }>('/team');
      setData(response.data || []);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch team members';
      setError(errorMessage);
      console.error('Error fetching team:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  return { data, loading, error, refetch: fetchTeam };
}

export function useTeamMember(id: string | number) {
  const [data, setData] = useState<TeamMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const api = useAdminAPI();

  useEffect(() => {
    const fetchMember = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get<{ data: TeamMember }>(`/team/${id}`);
        setData(response.data);
      } catch (err: any) {
        const errorMessage = err.message || 'Failed to fetch team member';
        setError(errorMessage);
        console.error('Error fetching team member:', err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchMember();
  }, [id]);

  return { data, loading, error };
}

export function useCreateTeamMember() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const api = useAdminAPI();

  const createMember = async (memberData: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.post<{ data: TeamMember }>('/team', memberData);
      return response.data;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to create team member';
      setError(errorMessage);
      console.error('Error creating team member:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createMember, loading, error };
}

export function useUpdateTeamMember() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const api = useAdminAPI();

  const updateMember = async (id: number, memberData: Partial<TeamMember>) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.put<{ data: TeamMember }>(`/team/${id}`, memberData);
      return response.data;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to update team member';
      setError(errorMessage);
      console.error('Error updating team member:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { updateMember, loading, error };
}

export function useDeleteTeamMember() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const api = useAdminAPI();

  const deleteMember = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      await api.delete(`/team/${id}`);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to delete team member';
      setError(errorMessage);
      console.error('Error deleting team member:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { deleteMember, loading, error };
}
