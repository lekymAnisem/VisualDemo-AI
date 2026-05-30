import { useState, useEffect, useCallback } from 'react';
import { useSession } from '@clerk/react';

const API = import.meta.env.VITE_API_URL || '/api';

export interface Project {
  id: string;
  name: string;
  productName: string;
  productDescription: string;
  userPrompt: string;
  aspectRatio: string;
  targetLength: number;
  uploadedImages: string[];
  generatedImage: string;
  generatedVideo: string;
  isGenerating: boolean;
  isPublished: boolean;
  error: string;
  createdAt: string;
  updatedAt: string;
}

export function useProjects() {
  const { session } = useSession();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const getToken = useCallback(async () => {
    return session?.getToken();
  }, [session]);

  const fetchProjects = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(`${API}/projects`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      console.error('[useProjects] fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  const getProject = useCallback(async (id: string) => {
    try {
      const token = await getToken();
      if (!token) return null;
      const res = await fetch(`${API}/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch');
      return await res.json() as Project;
    } catch (err) {
      console.error('[useProjects] getProject error:', err);
      return null;
    }
  }, [getToken]);

  const createProject = useCallback(async (data: Partial<Project>) => {
    try {
      const token = await getToken();
      if (!token) return null;
      const res = await fetch(`${API}/projects`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Failed to create');
      setProjects((prev) => [body, ...prev]);
      return body as Project;
    } catch (err: any) {
      console.error('[useProjects] create error:', err);
      throw err;
    }
  }, [getToken]);

  const updateProject = useCallback(async (id: string, data: Partial<Project>) => {
    try {
      const token = await getToken();
      if (!token) return null;
      const res = await fetch(`${API}/projects/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to update');
      const project = await res.json();
      setProjects((prev) => prev.map((p) => (p.id === id ? project : p)));
      return project as Project;
    } catch (err) {
      console.error('[useProjects] update error:', err);
      return null;
    }
  }, [getToken]);

  const publishProject = useCallback(async (id: string) => {
    try {
      const token = await getToken();
      if (!token) return null;
      const res = await fetch(`${API}/projects/${id}/publish`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to toggle publish');
      const project = await res.json();
      setProjects((prev) => prev.map((p) => (p.id === id ? project : p)));
      return project as Project;
    } catch (err) {
      console.error('[useProjects] publish error:', err);
      return null;
    }
  }, [getToken]);

  const generateVideoFromImage = useCallback(async (id: string) => {
    try {
      const token = await getToken();
      if (!token) return null;
      const res = await fetch(`${API}/projects/${id}/generate-video`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.message || 'Failed to generate video');
      setProjects((prev) => prev.map((p) => (p.id === id ? body : p)));
      return body as Project;
    } catch (err) {
      console.error('[useProjects] generateVideo error:', err);
      throw err;
    }
  }, [getToken]);

  const deleteProject = useCallback(async (id: string) => {
    try {
      const token = await getToken();
      if (!token) return false;
      const res = await fetch(`${API}/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete');
      setProjects((prev) => prev.filter((p) => p.id !== id));
      return true;
    } catch (err) {
      console.error('[useProjects] delete error:', err);
      return false;
    }
  }, [getToken]);

  const refresh = useCallback(() => {
    setLoading(true);
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (session) {
      fetchProjects();
    }
  }, [session, fetchProjects]);

  return {
    projects,
    loading,
    fetchProjects,
    getProject,
    createProject,
    updateProject,
    publishProject,
    generateVideoFromImage,
    deleteProject,
    refresh,
  };
}
