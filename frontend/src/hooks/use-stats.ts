import { useQuery } from "@tanstack/react-query";
import { fallbackStats, statsQuery, type SiteStats } from "@/lib/content";

/** Company numbers edited in admin → Settings. */
export function useStats(): SiteStats {
  return useQuery(statsQuery).data ?? fallbackStats;
}
