import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { mockCourses, mockSeries } from "@/data/mockData";

export type HeroConfig = {
  title: string;
  subtitle: string;
  primaryBtnText: string;
  primaryBtnLink: string;
  secondaryBtnText: string;
  secondaryBtnLink: string;
};

export type SectionId = "recommended_courses" | "hot_series" | "subject_grid";

export type SectionConfig = {
  id: SectionId;
  label: string;
  icon: string;
  enabled: boolean;
  order: number;
};

export type HomepageConfig = {
  hero: HeroConfig;
  sections: SectionConfig[];
  recommendedCourseIds: string[];
  hotSeriesIds: string[];
};

const DEFAULT_SECTIONS: SectionConfig[] = [
  { id: "recommended_courses", label: "推荐课程", icon: "Award", enabled: true, order: 0 },
  { id: "subject_grid", label: "按学科探索", icon: "Compass", enabled: true, order: 1 },
  { id: "hot_series", label: "热门专题", icon: "Layers", enabled: true, order: 2 },
];

function buildDefault(): HomepageConfig {
  return {
    hero: {
      title: "专业教师的能力成长平台",
      subtitle: "在这里，我们不仅提供高质量的课程视频，更提供完整的教学能力包：教案、课件、AI提示词、教学指南，助你快速落地课堂实践。",
      primaryBtnText: "开始探索课程",
      primaryBtnLink: "/courses",
      secondaryBtnText: "浏览热门专题",
      secondaryBtnLink: "/series",
    },
    sections: DEFAULT_SECTIONS,
    recommendedCourseIds: mockCourses.filter(c => c.isRecommended).slice(0, 4).map(c => c.id),
    hotSeriesIds: mockSeries.slice(0, 3).map(s => s.id),
  };
}

const STORAGE_KEY = "course_market_homepage";

function loadConfig(): HomepageConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefault();
    const parsed = JSON.parse(raw) as HomepageConfig;
    if (!parsed.sections || !parsed.hero || !parsed.recommendedCourseIds) return buildDefault();
    return parsed;
  } catch {
    return buildDefault();
  }
}

type HomepageContextValue = {
  config: HomepageConfig;
  updateHero: (hero: HeroConfig) => void;
  updateSections: (sections: SectionConfig[]) => void;
  setRecommendedCourseIds: (ids: string[]) => void;
  setHotSeriesIds: (ids: string[]) => void;
  resetToDefault: () => void;
};

const HomepageContext = createContext<HomepageContextValue | null>(null);

export function HomepageProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<HomepageConfig>(loadConfig);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }, [config]);

  const updateHero = (hero: HeroConfig) => setConfig(prev => ({ ...prev, hero }));
  const updateSections = (sections: SectionConfig[]) => setConfig(prev => ({ ...prev, sections }));
  const setRecommendedCourseIds = (ids: string[]) => setConfig(prev => ({ ...prev, recommendedCourseIds: ids }));
  const setHotSeriesIds = (ids: string[]) => setConfig(prev => ({ ...prev, hotSeriesIds: ids }));
  const resetToDefault = () => setConfig(buildDefault());

  return (
    <HomepageContext.Provider value={{ config, updateHero, updateSections, setRecommendedCourseIds, setHotSeriesIds, resetToDefault }}>
      {children}
    </HomepageContext.Provider>
  );
}

export function useHomepage() {
  const ctx = useContext(HomepageContext);
  if (!ctx) throw new Error("useHomepage must be used within HomepageProvider");
  return ctx;
}
