import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { mockLearningRecords, LearningRecord } from "@/data/mockData";

export type CourseRating = {
  courseId: string;
  userId: string;
  stars: number;
  comment: string;
  authorName: string;
  createdAt: string;
};

type LearningContextType = {
  records: LearningRecord[];
  ratings: CourseRating[];
  isEnrolled: (courseId: string) => boolean;
  getRecord: (courseId: string) => LearningRecord | undefined;
  enroll: (courseId: string) => void;
  toggleFavorite: (courseId: string) => void;
  completeLecture: (courseId: string, lectureId: string, totalLectures: number) => void;
  hasCertificate: (courseId: string) => boolean;
  hasRated: (courseId: string, userId: string) => boolean;
  submitRating: (courseId: string, stars: number, comment: string, authorName: string, userId: string) => void;
  getCourseRatings: (courseId: string) => CourseRating[];
  getAverageRating: (courseId: string) => number;
};

const LearningContext = createContext<LearningContextType | undefined>(undefined);

const STORAGE_KEY = "course_market_learning";
const RATINGS_STORAGE_KEY = "course_market_ratings";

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

function loadRatings(): CourseRating[] {
  try {
    const raw = localStorage.getItem(RATINGS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
}

function saveRatings(ratings: CourseRating[]) {
  try {
    localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(ratings));
  } catch {}
}

export function LearningProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<LearningRecord[]>(loadRecords);
  const [ratings, setRatings] = useState<CourseRating[]>(loadRatings);

  useEffect(() => {
    saveRecords(records);
  }, [records]);

  useEffect(() => {
    saveRatings(ratings);
  }, [ratings]);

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

  const hasRated = (courseId: string, userId: string) => {
    return ratings.some(r => r.courseId === courseId && r.userId === userId);
  };

  const submitRating = (courseId: string, stars: number, comment: string, authorName: string, userId: string) => {
    if (hasRated(courseId, userId)) return;
    const newRating: CourseRating = {
      courseId,
      userId,
      stars,
      comment,
      authorName,
      createdAt: new Date().toISOString(),
    };
    setRatings(prev => [...prev, newRating]);
  };

  const getCourseRatings = (courseId: string) => {
    return ratings.filter(r => r.courseId === courseId);
  };

  const getAverageRating = (courseId: string) => {
    const courseRatings = getCourseRatings(courseId);
    if (courseRatings.length === 0) return 0;
    return courseRatings.reduce((sum, r) => sum + r.stars, 0) / courseRatings.length;
  };

  return (
    <LearningContext.Provider value={{
      records, ratings, isEnrolled, getRecord, enroll, toggleFavorite, completeLecture,
      hasCertificate, hasRated, submitRating, getCourseRatings, getAverageRating,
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
