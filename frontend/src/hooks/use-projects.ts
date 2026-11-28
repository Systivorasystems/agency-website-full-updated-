import { useQuery } from "@tanstack/react-query";
import { projectsQuery, type ProjectRow } from "@/lib/content";

/** Published portfolio projects, in the order set in the admin panel. */
export function useProjects(initialRows?: ProjectRow[] | null) {
  // Rows from the page loader keep the server and browser first render identical.
  const { data, isLoading, isError } = useQuery({
    ...projectsQuery,
    initialData: () => initialRows ?? undefined,
  });
  return { projects: data ?? [], isLoading, isError };
}
