import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { mockLearningRecords, LearningRecord } from "@/data/mockData";

type LearningContextType = {
  records: LearningRecord[];
  isEnrolled: (courseId: string) => boolean;
  getRecord: (courseId: string) => LearningRecord | undefined;
  enroll: (courseId: string) => void;
  toggleFavorite: (courseId: string) => void;
  completeLecture: (courseId: string, lectureId: string, totalLectures: number) => void;
  hasCertificate: (courseId: string) => boolean;
};

const LearningContext = createContext<LearningContextType | undefined>(undefined);

const STORAGE_KEY = "course_market_learning";

function loadRecords(): LearningRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return mockLearningRecords;
}

function saveRecords(records: LearningRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {}
}

export function LearningProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<LearningRecord[]>(loadRecords);

  useEffect(() => {
    saveRecords(records);
  }, [records]);

  const getRecord = (courseId: string) => records.find(r => r.courseId === courseId);

  const isEnrolled = (courseId: string) => !!getRecord(courseId);

  const enroll = (courseId: string) => {
    if (isEnrolled(courseId)) return;
    setRecords(prev => [...prev, {
      courseId,
      progress: 0,
      isCompleted: false,
      isFavorited: false,
      completedLectureIds: [],
    }]);
  };

  const toggleFavorite = (courseId: string) => {
    setRecords(prev => {
      const exists = prev.find(r => r.courseId === courseId);
      if (exists) {
        return prev.map(r =>
          r.courseId === courseId ? { ...r, isFavorited: !r.isFavorited } : r
        );
      }
      return [...prev, {
        courseId,
        progress: 0,
        isCompleted: false,
        isFavorited: true,
        completedLectureIds: [],
      }];
    });
  };

  const completeLecture = (courseId: string, lectureId: string, totalLectures: number) => {
    setRecords(prev => prev.map(r => {
      if (r.courseId !== courseId) return r;
      const alreadyDone = r.completedLectureIds.includes(lectureId);
      const newCompleted = alreadyDone
        ? r.completedLectureIds
        : [...r.completedLectureIds, lectureId];
      const progress = Math.round((newCompleted.length / totalLectures) * 100);
      return {
        ...r,
        completedLectureIds: newCompleted,
        progress,
        isCompleted: progress >= 100,
      };
    }));
  };

  const hasCertificate = (courseId: string) => {
    const r = getRecord(courseId);
    return !!r?.isCompleted;
  };

  return (
    <LearningContext.Provider value={{ records, isEnrolled, getRecord, enroll, toggleFavorite, completeLecture, hasCertificate }}>
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning must be used within LearningProvider");
  return ctx;
}
