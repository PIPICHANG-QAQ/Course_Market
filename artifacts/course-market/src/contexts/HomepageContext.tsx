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

export type SectionId =
  | "recommended_courses"
  | "hot_series"
  | "subject_grid"
  | "stats_bar"
  | "latest_courses";

export type SectionSettings = {
  count?: number;
};

export type SectionConfig = {
  id: SectionId;
  label: string;
  icon: string;
  enabled: boolean;
  order: number;
  customTitle?: string;
  settings?: SectionSettings;
};

export type SectionCatalogItem = {
  id: SectionId;
  label: string;
  description: string;
  icon: string;
};

export const SECTION_CATALOG: SectionCatalogItem[] = [
  {
    id: "recommended_courses",
    label: "推荐课程",
    description: "展示管理员手动配置的精选推荐课程，支持自定义课程和排序",
    icon: "Award",
  },
  {
    id: "subject_grid",
    label: "按学科探索",
    description: "八宫格学科导航，点击可按学科筛选浏览全部课程",
    icon: "Compass",
  },
  {
    id: "hot_series",
    label: "热门专题",
    description: "展示平台精选专题合集，帮助用户系统性学习某一领域",
    icon: "Layers",
  },
  {
    id: "stats_bar",
    label: "平台数据",
    description: "一排醒目的数字卡片，展示平台课程数、用户数等关键指标",
    icon: "BarChart2",
  },
  {
    id: "latest_courses",
    label: "最新上架",
    description: "自动展示最近发布的课程，让用户第一时间发现新内容",
    icon: "Sparkles",
  },
];

const DEFAULT_SECTIONS: SectionConfig[] = [
  { id: "recommended_courses", label: "推荐课程", icon: "Award", enabled: true, order: 0 },
  { id: "subject_grid", label: "按学科探索", icon: "Compass", enabled: true, order: 1 },
  { id: "hot_series", label: "热门专题", icon: "Layers", enabled: true, order: 2 },
];

export type HomepageConfig = {
  hero: HeroConfig;
  sections: SectionConfig[];
  recommendedCourseIds: string[];
  hotSeriesIds: string[];
};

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
