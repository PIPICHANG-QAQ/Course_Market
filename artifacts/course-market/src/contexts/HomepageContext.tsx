import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { getHomepageConfig, updateHomepageConfig } from "@workspace/api-client-react";
import type { HomepageConfigResponse } from "@workspace/api-client-react";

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
    recommendedCourseIds: [],
    hotSeriesIds: [],
  };
}

function mapApiToConfig(api: HomepageConfigResponse): HomepageConfig {
  const layout = api.sectionLayout as Record<string, any> ?? {};
  return {
    hero: {
      title: api.hero?.title ?? "",
      subtitle: api.hero?.subtitle ?? "",
      primaryBtnText: layout.primaryBtnText ?? "开始探索课程",
      primaryBtnLink: layout.primaryBtnLink ?? "/courses",
      secondaryBtnText: layout.secondaryBtnText ?? "浏览热门专题",
      secondaryBtnLink: layout.secondaryBtnLink ?? "/series",
    },
    sections: Array.isArray(layout.sections) ? layout.sections : DEFAULT_SECTIONS,
    recommendedCourseIds: api.featuredCourseIds ?? [],
    hotSeriesIds: Array.isArray(layout.hotSeriesIds) ? layout.hotSeriesIds : [],
  };
}

type HomepageContextValue = {
  config: HomepageConfig;
  isLoading: boolean;
  updateHero: (hero: HeroConfig) => void;
  updateSections: (sections: SectionConfig[]) => void;
  setRecommendedCourseIds: (ids: string[]) => void;
  setHotSeriesIds: (ids: string[]) => void;
  resetToDefault: () => void;
  saveToServer: (override?: Partial<HomepageConfig>) => Promise<void>;
};

const HomepageContext = createContext<HomepageContextValue | null>(null);

export function HomepageProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<HomepageConfig>(buildDefault);
  const [isLoading, setIsLoading] = useState(true);
  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    (async () => {
      try {
        const api = await getHomepageConfig();
        setConfig(mapApiToConfig(api));
      } catch {
        setConfig(buildDefault());
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const updateHero = (hero: HeroConfig) => setConfig(prev => ({ ...prev, hero }));
  const updateSections = (sections: SectionConfig[]) => setConfig(prev => ({ ...prev, sections }));
  const setRecommendedCourseIds = (ids: string[]) => setConfig(prev => ({ ...prev, recommendedCourseIds: ids }));
  const setHotSeriesIds = (ids: string[]) => setConfig(prev => ({ ...prev, hotSeriesIds: ids }));
  const resetToDefault = () => setConfig(buildDefault());

  const saveToServer = useCallback(async (override?: Partial<HomepageConfig>) => {
    const latest = configRef.current;
    const merged = override ? { ...latest, ...override } : latest;
    await updateHomepageConfig({
      hero: { title: merged.hero.title, subtitle: merged.hero.subtitle, searchPlaceholder: merged.hero.subtitle },
      featuredCourseIds: merged.recommendedCourseIds,
      sectionLayout: {
        sections: merged.sections,
        hotSeriesIds: merged.hotSeriesIds,
        primaryBtnText: merged.hero.primaryBtnText,
        primaryBtnLink: merged.hero.primaryBtnLink,
        secondaryBtnText: merged.hero.secondaryBtnText,
        secondaryBtnLink: merged.hero.secondaryBtnLink,
      },
    });
  }, []);

  return (
    <HomepageContext.Provider value={{ config, isLoading, updateHero, updateSections, setRecommendedCourseIds, setHotSeriesIds, resetToDefault, saveToServer }}>
      {children}
    </HomepageContext.Provider>
  );
}

export function useHomepage() {
  const ctx = useContext(HomepageContext);
  if (!ctx) throw new Error("useHomepage must be used within HomepageProvider");
  return ctx;
}
