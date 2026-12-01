import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { projectsData as defaultProjects, type ProjectItem } from '../data/projects';

interface ProjectsContextValue {
  projects: ProjectItem[];
  loading: boolean;
  refreshProjects: () => Promise<void>;
  setProjectsFromAdmin: (next: ProjectItem[]) => void;
  getProjectBySlug: (slug: string | undefined) => ProjectItem | undefined;
  getAdjacentProjects: (slug: string) => { prev: ProjectItem | null; next: ProjectItem | null };
}

const ProjectsContext = createContext<ProjectsContextValue | null>(null);

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<ProjectItem[]>(defaultProjects);
  const [loading, setLoading] = useState(false);

  const refreshProjects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) return;
      const data = (await res.json()) as { projects?: ProjectItem[] };
      if (Array.isArray(data.projects) && data.projects.length > 0) {
        setProjects(data.projects);
      }
    } catch {
      // Fallback cleanly to bundled defaults if server endpoint is unavailable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProjects();
  }, [refreshProjects]);

  const getProjectBySlug = useCallback(
    (slug: string | undefined) => {
      if (!slug) return undefined;
      return projects.find((p) => p.slug === slug);
    },
    [projects]
  );

  const getAdjacentProjects = useCallback(
    (slug: string) => {
      const idx = projects.findIndex((p) => p.slug === slug);
      if (idx === -1 || projects.length === 0) {
        return { prev: null, next: null };
      }
      const prev = projects[(idx - 1 + projects.length) % projects.length];
      const next = projects[(idx + 1) % projects.length];
      return { prev, next };
    },
    [projects]
  );

  return (
    <ProjectsContext.Provider
      value={{
        projects,
        loading,
        refreshProjects,
        setProjectsFromAdmin: setProjects,
        getProjectBySlug,
        getAdjacentProjects,
      }}
    >
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  const ctx = useContext(ProjectsContext);
  if (!ctx) {
    throw new Error('useProjects must be used inside ProjectsProvider');
  }
  return ctx;
}
