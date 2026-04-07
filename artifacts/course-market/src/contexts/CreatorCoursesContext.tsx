import { createContext, useContext, useState, ReactNode } from "react";
import { mockCourses } from "@/data/mockData";
import type { Course } from "@/data/mockData";

const CreatorCoursesContext = createContext<{
  courses: Course[];
  setCourses: React.Dispatch<React.SetStateAction<Course[]>>;
} | undefined>(undefined);

export function CreatorCoursesProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses] = useState<Course[]>(mockCourses);
  return (
    <CreatorCoursesContext.Provider value={{ courses, setCourses }}>
      {children}
    </CreatorCoursesContext.Provider>
  );
}

export function useCreatorCourses() {
  const ctx = useContext(CreatorCoursesContext);
  if (!ctx) throw new Error("useCreatorCourses must be used within CreatorCoursesProvider");
  return ctx;
}
