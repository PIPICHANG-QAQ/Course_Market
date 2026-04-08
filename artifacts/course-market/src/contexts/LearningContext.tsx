import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import {
  getLearningRecords,
  enrollCourse,
  updateProgress,
  toggleFavorite as apiToggleFavorite,
} from "@workspace/api-client-react";
import type { LearningRecordResponse } from "@workspace/api-client-react";
import { useAuth } from "./AuthContext";

type LearningContextType = {
  records: LearningRecordResponse[];
  isLoading: boolean;
  isEnrolled: (courseId: string) => boolean;
  getRecord: (courseId: string) => LearningRecordResponse | undefined;
  enroll: (courseId: string) => Promise<void>;
  toggleFavorite: (courseId: string) => Promise<void>;
  completeLecture: (courseId: string, lectureId: string, totalLectures: number) => Promise<void>;
  hasCertificate: (courseId: string) => boolean;
  refetch: () => Promise<void>;
};

const LearningContext = createContext<LearningContextType | undefined>(undefined);

export function LearningProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [records, setRecords] = useState<LearningRecordResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchRecords = useCallback(async () => {
    if (!user) {
      setRecords([]);
      return;
    }
    setIsLoading(true);
    try {
      const data = await getLearningRecords();
      setRecords(data);
    } catch {
      setRecords([]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const getRecord = (courseId: string) => records.find(r => r.courseId === courseId);
  const isEnrolled = (courseId: string) => !!getRecord(courseId);

  const enroll = async (courseId: string) => {
    if (isEnrolled(courseId)) return;
    try {
      const rec = await enrollCourse({ courseId });
      setRecords(prev => [...prev, rec]);
    } catch {}
  };

  const toggleFavorite = async (courseId: string) => {
    try {
      const rec = await apiToggleFavorite({ courseId });
      setRecords(prev => {
        const exists = prev.find(r => r.courseId === courseId);
        if (exists) {
          return prev.map(r => r.courseId === courseId ? rec : r);
        }
        return [...prev, rec];
      });
    } catch {}
  };

  const completeLecture = async (courseId: string, lectureId: string, totalLectures: number) => {
    try {
      const existing = getRecord(courseId);
      const completedCount = existing ? new Set([...existing.completedLectureIds, lectureId]).size : 1;
      const progress = totalLectures > 0 ? Math.round((completedCount / totalLectures) * 100) : 0;
      const rec = await updateProgress({ courseId, lectureId, progress });
      setRecords(prev => prev.map(r => r.courseId === courseId ? rec : r));
    } catch {}
  };

  const hasCertificate = (courseId: string) => {
    const r = getRecord(courseId);
    return !!r?.isCompleted;
  };

  return (
    <LearningContext.Provider value={{
      records, isLoading, isEnrolled, getRecord, enroll, toggleFavorite,
      completeLecture, hasCertificate, refetch: fetchRecords,
    }}>
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning must be used within LearningProvider");
  return ctx;
}
