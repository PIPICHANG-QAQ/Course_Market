import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import {
  getCreatorCourses,
  getCreatorStats,
} from "@workspace/api-client-react";
import type { CourseListItem, CreatorStatsResponse } from "@workspace/api-client-react";
import { useAuth } from "./AuthContext";

const CreatorCoursesContext = createContext<{
  courses: CourseListItem[];
  stats: CreatorStatsResponse | null;
  isLoading: boolean;
  refetch: () => Promise<void>;
} | undefined>(undefined);

export function CreatorCoursesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [courses, setCourses] = useState<CourseListItem[]>([]);
  const [stats, setStats] = useState<CreatorStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user || user.role !== "creator") {
      setCourses([]);
      setStats(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const [coursesData, statsData] = await Promise.all([
        getCreatorCourses(),
        getCreatorStats(),
      ]);
      setCourses(coursesData);
      setStats(statsData);
    } catch {
      setCourses([]);
      setStats(null);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <CreatorCoursesContext.Provider value={{ courses, stats, isLoading, refetch: fetchData }}>
      {children}
    </CreatorCoursesContext.Provider>
  );
}

export function useCreatorCourses() {
  const ctx = useContext(CreatorCoursesContext);
  if (!ctx) throw new Error("useCreatorCourses must be used within CreatorCoursesProvider");
  return ctx;
}
