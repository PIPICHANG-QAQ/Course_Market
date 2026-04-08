import { useState, useEffect } from "react";
import { useListCourses, useListSeries } from "@workspace/api-client-react";
import { useHomepage, HeroConfig, SectionConfig, SectionId, SECTION_CATALOG } from "@/contexts/HomepageContext";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Monitor, Award, Layers, Compass, ChevronUp, ChevronDown, Plus, X,
  Search, Save, RotateCcw, Eye, GripVertical, BookOpen, Star, Play,
  BarChart2, Sparkles, Trash2, Pencil, Check
} from "lucide-react";
import { cn } from "@/lib/utils";

const SECTION_ICON_MAP: Record<string, React.ReactNode> = {
  recommended_courses: <Award className="h-4 w-4 text-amber-500" />,
  subject_grid: <Compass className="h-4 w-4 text-blue-500" />,
  hot_series: <Layers className="h-4 w-4 text-indigo-500" />,
  stats_bar: <BarChart2 className="h-4 w-4 text-emerald-500" />,
  latest_courses: <Sparkles className="h-4 w-4 text-purple-500" />,
};

const CATALOG_ICON_MAP: Record<string, React.ReactNode> = {
  Award: <Award className="h-5 w-5" />,
  Compass: <Compass className="h-5 w-5" />,
  Layers: <Layers className="h-5 w-5" />,
  BarChart2: <BarChart2 className="h-5 w-5" />,
  Sparkles: <Sparkles className="h-5 w-5" />,
};

const CATALOG_COLOR_MAP: Record<string, string> = {
  recommended_courses: "bg-amber-50 text-amber-600 border-amber-200",
  subject_grid: "bg-blue-50 text-blue-600 border-blue-200",
  hot_series: "bg-indigo-50 text-indigo-600 border-indigo-200",
  stats_bar: "bg-emerald-50 text-emerald-600 border-emerald-200",
  latest_courses: "bg-purple-50 text-purple-600 border-purple-200",
};

export default function AdminHomepagePage() {
  const { config, isLoading: configLoading, updateHero, updateSections, setRecommendedCourseIds, setHotSeriesIds, resetToDefault, saveToServer } = useHomepage();
  const { toast } = useToast();

  const [sections, setSections] = useState<SectionConfig[]>([]);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCount, setEditCount] = useState<number>(4);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [selectedSeriesIds, setSelectedSeriesIds] = useState<string[]>([]);
  const [seriesSearch, setSeriesSearch] = useState("");
  const [seriesSubjectFilter, setSeriesSubjectFilter] = useState("全部");
  const [heroForm, setHeroForm] = useState<HeroConfig>(config.hero);
  const [courseSearch, setCourseSearch] = useState("");
  const [courseSubjectFilter, setCourseSubjectFilter] = useState("全部");
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    if (!configLoading && !synced) {
      setSynced(true);
      setSections([...config.sections].sort((a, b) => a.order - b.order));
      setSelectedCourseIds(config.recommendedCourseIds);
      setSelectedSeriesIds(config.hotSeriesIds);
      setHeroForm(config.hero);
    }
  }, [configLoading, synced, config]);

  const { data: courseData } = useListCourses({ limit: 200 });
  const { data: seriesData } = useListSeries();
  const allApiCourses = courseData?.data ?? [];
  const allApiSeries = seriesData ?? [];

  const activeSectionIds = new Set(sections.map(s => s.id));
  const availableCatalogItems = SECTION_CATALOG.filter(item => !activeSectionIds.has(item.id));

  const availableSubjects = ["全部", ...Array.from(new Set(allApiCourses.filter(c => c.status === "published").map(c => c.subject)))];
  const seriesSubjects = ["全部", ...Array.from(new Set(allApiSeries.map(s => s.subject)))];
  const unselectedSeries = allApiSeries.filter(s =>
    !selectedSeriesIds.includes(s.id) &&
    (seriesSubjectFilter === "全部" || s.subject === seriesSubjectFilter) &&
    (seriesSearch === "" || s.title.includes(seriesSearch))
  );
  const selectedSeriesList = selectedSeriesIds
    .map(id => allApiSeries.find(s => s.id === id))
    .filter((s): s is NonNullable<typeof s> => !!s);

  const unselectedCourses = allApiCourses.filter(c =>
    c.status === "published" &&
    !selectedCourseIds.includes(c.id) &&
    (courseSubjectFilter === "全部" || c.subject === courseSubjectFilter) &&
    (courseSearch === "" || c.title.includes(courseSearch) || c.instructor.includes(courseSearch))
  );

  const selectedCourses = selectedCourseIds
    .map(id => allApiCourses.find(c => c.id === id))
    .filter((c): c is NonNullable<typeof c> => !!c);

  const moveSectionUp = (idx: number) => {
    if (idx === 0) return;
    const next = [...sections];
    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    setSections(next.map((s, i) => ({ ...s, order: i })));
  };

  const moveSectionDown = (idx: number) => {
    if (idx === sections.length - 1) return;
    const next = [...sections];
    [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    setSections(next.map((s, i) => ({ ...s, order: i })));
  };

  const toggleSection = (id: string) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  const deleteSection = (id: string) => {
    setSections(prev => {
      const filtered = prev.filter(s => s.id !== id);
      return filtered.map((s, i) => ({ ...s, order: i }));
    });
  };

  const addSection = (id: SectionId) => {
    const catalogItem = SECTION_CATALOG.find(c => c.id === id);
    if (!catalogItem) return;
    const newSection: SectionConfig = {
      id,
      label: catalogItem.label,
      icon: catalogItem.icon,
      enabled: true,
      order: sections.length,
    };
    setSections(prev => [...prev, newSection]);
    setShowAddPanel(false);
    toast({ title: "已添加区块", description: `「${catalogItem.label}」已添加到首页末尾` });
  };

  const addCourse = (courseId: string) => {
    if (selectedCourseIds.length >= 8) {
      toast({ title: "已达上限", description: "推荐课程最多选择 8 门", variant: "destructive" });
      return;
    }
    setSelectedCourseIds(prev => [...prev, courseId]);
  };

  const removeCourse = (courseId: string) => {
    setSelectedCourseIds(prev => prev.filter(id => id !== courseId));
  };

  const moveCourseUp = (idx: number) => {
    if (idx === 0) return;
    const next = [...selectedCourseIds];
    [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
    setSelectedCourseIds(next);
  };

  const moveCourseDown = (idx: number) => {
    if (idx === selectedCourseIds.length - 1) return;
    const next = [...selectedCourseIds];
    [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    setSelectedCourseIds(next);
  };

  const startEdit = (section: SectionConfig) => {
    if (editingId === section.id) {
      setEditingId(null);
      return;
    }
    setEditingId(section.id);
    setEditTitle(section.customTitle ?? "");
    setEditCount(section.settings?.count ?? 4);
  };

  const applyEdit = (id: string) => {
    setSections(prev => prev.map(s => s.id === id ? {
      ...s,
      customTitle: editTitle.trim() || undefined,
      settings: { ...s.settings, count: editCount },
    } : s));
    setEditingId(null);
    toast({ title: "区块已更新", description: "记得保存排列以使配置生效" });
  };

  const cancelEdit = () => setEditingId(null);

  const saveSections = async () => {
    updateSections(sections);
    try {
      await saveToServer({ sections });
      toast({ title: "保存成功", description: "首页模块配置已更新" });
    } catch {
      toast({ title: "保存失败", description: "请稍后重试", variant: "destructive" });
    }
  };

  const saveCourses = async () => {
    setRecommendedCourseIds(selectedCourseIds);
    try {
      await saveToServer({ recommendedCourseIds: selectedCourseIds });
      toast({ title: "保存成功", description: `已配置 ${selectedCourseIds.length} 门推荐课程` });
    } catch {
      toast({ title: "保存失败", description: "请稍后重试", variant: "destructive" });
    }
  };

  const addSeries = (id: string) => {
    if (selectedSeriesIds.length >= 6) return;
    setSelectedSeriesIds(prev => [...prev, id]);
  };
  const removeSeries = (id: string) => setSelectedSeriesIds(prev => prev.filter(x => x !== id));
  const moveSeriesUp = (idx: number) => {
    if (idx === 0) return;
    setSelectedSeriesIds(prev => {
      const arr = [...prev];
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      return arr;
    });
  };
  const moveSeriesDown = (idx: number) => {
    setSelectedSeriesIds(prev => {
      if (idx >= prev.length - 1) return prev;
      const arr = [...prev];
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      return arr;
    });
  };
  const saveSeries = async () => {
    setHotSeriesIds(selectedSeriesIds);
    try {
      await saveToServer({ hotSeriesIds: selectedSeriesIds });
      toast({ title: "保存成功", description: `已配置 ${selectedSeriesIds.length} 个热门专题` });
    } catch {
      toast({ title: "保存失败", description: "请稍后重试", variant: "destructive" });
    }
  };

  const saveHero = async () => {
    updateHero(heroForm);
    try {
      await saveToServer({ hero: heroForm });
      toast({ title: "保存成功", description: "横幅配置已更新" });
    } catch {
      toast({ title: "保存失败", description: "请稍后重试", variant: "destructive" });
    }
  };

  const handleReset = () => {
    resetToDefault();
    toast({ title: "已重置", description: "所有页面配置已恢复为默认值" });
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Monitor className="h-6 w-6 text-blue-500" />
            前台页面管理
          </h1>
          <p className="text-sm text-slate-500 mt-1">管理首页展示内容、区块排列与横幅文案</p>
        </div>
        <Button variant="outline" size="sm" className="text-slate-500 gap-2" onClick={handleReset}>
          <RotateCcw className="h-3.5 w-3.5" />
          恢复默认
        </Button>
      </div>

      <Tabs defaultValue="sections">
        <TabsList className="bg-white border border-slate-200">
          <TabsTrigger value="sections" className="gap-2">
            <GripVertical className="h-3.5 w-3.5" />首页模块
          </TabsTrigger>
          <TabsTrigger value="courses" className="gap-2">
            <Award className="h-3.5 w-3.5" />推荐课程
          </TabsTrigger>
          <TabsTrigger value="series" className="gap-2">
            <Layers className="h-3.5 w-3.5" />热门专题
          </TabsTrigger>
          <TabsTrigger value="hero" className="gap-2">
            <Eye className="h-3.5 w-3.5" />横幅配置
          </TabsTrigger>
        </TabsList>

        {/* ─── Tab 1: 首页模块 ─── */}
        <TabsContent value="sections" className="mt-6 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-base">区块管理</CardTitle>
                  <CardDescription className="mt-1">
                    添加、删除或禁用首页各展示区块，用上下箭头调整顺序。「继续学习」由系统根据用户学习进度自动展示，不支持编辑。
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 gap-1.5 border-blue-300 text-blue-600 hover:bg-blue-50"
                  onClick={() => setShowAddPanel(v => !v)}
                  disabled={availableCatalogItems.length === 0}
                >
                  <Plus className="h-3.5 w-3.5" />
                  添加区块
                  {availableCatalogItems.length > 0 && (
                    <span className="ml-0.5 bg-blue-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                      {availableCatalogItems.length}
                    </span>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">

              {/* Add-block panel */}
              {showAddPanel && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-blue-800">选择要添加的区块</p>
                    <button onClick={() => setShowAddPanel(false)} className="text-blue-400 hover:text-blue-600">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {availableCatalogItems.map(item => (
                      <button
                        key={item.id}
                        onClick={() => addSection(item.id)}
                        className={cn(
                          "flex items-start gap-3 p-3 rounded-lg border text-left transition-all hover:shadow-sm",
                          CATALOG_COLOR_MAP[item.id],
                          "hover:brightness-95"
                        )}
                      >
                        <div className="mt-0.5 shrink-0">
                          {CATALOG_ICON_MAP[item.icon]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold leading-tight">{item.label}</p>
                          <p className="text-xs mt-0.5 opacity-70 leading-snug">{item.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                  {availableCatalogItems.length === 0 && (
                    <p className="text-sm text-blue-600 text-center py-2">所有区块已全部添加</p>
                  )}
                </div>
              )}

              {/* Section list */}
              <div className="rounded-lg border border-slate-200 overflow-hidden divide-y divide-slate-100">
                <div className="flex items-center gap-3 px-4 py-2.5 bg-slate-50">
                  <div className="w-8"></div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex-1">区块名称</span>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider w-16 text-center">显示</span>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider w-20 text-center">排序</span>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider w-16 text-center">操作</span>
                </div>

                {/* Fixed: 继续学习 */}
                <div className="px-4 py-3 flex items-center gap-3 bg-slate-50/50 opacity-55">
                  <div className="w-8 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                  </div>
                  <div className="flex items-center gap-2 flex-1">
                    <Play className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium text-slate-700">继续学习</span>
                    <Badge variant="outline" className="text-xs ml-1 text-slate-400 border-slate-200">自动展示</Badge>
                  </div>
                  <div className="w-16 flex justify-center">
                    <Badge className="bg-slate-100 text-slate-500 border-0 text-xs">固定</Badge>
                  </div>
                  <div className="w-20"></div>
                  <div className="w-16"></div>
                </div>

                {sections.length === 0 && (
                  <div className="px-4 py-10 flex flex-col items-center gap-2 text-slate-400">
                    <Plus className="h-8 w-8 text-slate-200" />
                    <p className="text-sm">暂无区块，点击「添加区块」开始配置</p>
                  </div>
                )}

                {sections.map((section, idx) => (
                  <div key={section.id}>
                    {/* Row */}
                    <div
                      className={cn(
                        "px-4 py-3 flex items-center gap-3 transition-colors",
                        section.enabled ? "bg-white hover:bg-slate-50/30" : "bg-slate-50/30",
                        editingId === section.id && "bg-slate-50/60"
                      )}
                    >
                      <div className="w-8 flex items-center justify-center">
                        <div className={cn("w-2 h-2 rounded-full", section.enabled ? "bg-emerald-400" : "bg-slate-300")}></div>
                      </div>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {SECTION_ICON_MAP[section.id]}
                        <div className="min-w-0">
                          <span className={cn("text-sm font-medium", section.enabled ? "text-slate-800" : "text-slate-400")}>
                            {section.customTitle || section.label}
                          </span>
                          {section.customTitle && (
                            <span className="ml-1.5 text-xs text-slate-400">（默认: {section.label}）</span>
                          )}
                          {section.id === "latest_courses" && section.settings?.count && (
                            <span className="ml-1.5 text-xs text-purple-500">· 显示 {section.settings.count} 门</span>
                          )}
                        </div>
                        {!section.enabled && (
                          <Badge variant="outline" className="shrink-0 text-xs text-slate-400 border-slate-200">已隐藏</Badge>
                        )}
                      </div>
                      <div className="w-16 flex justify-center">
                        <Switch
                          checked={section.enabled}
                          onCheckedChange={() => toggleSection(section.id)}
                          className="data-[state=checked]:bg-blue-500 scale-90"
                        />
                      </div>
                      <div className="w-20 flex items-center justify-center gap-0.5">
                        <Button
                          variant="ghost" size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-slate-700"
                          onClick={() => moveSectionUp(idx)}
                          disabled={idx === 0}
                        >
                          <ChevronUp className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost" size="icon"
                          className="h-7 w-7 text-slate-400 hover:text-slate-700"
                          onClick={() => moveSectionDown(idx)}
                          disabled={idx === sections.length - 1}
                        >
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="w-16 flex items-center justify-center gap-0.5">
                        <Button
                          variant="ghost" size="icon"
                          className={cn(
                            "h-7 w-7",
                            editingId === section.id
                              ? "text-blue-500 bg-blue-50 hover:bg-blue-100"
                              : "text-slate-400 hover:text-blue-500 hover:bg-blue-50"
                          )}
                          onClick={() => startEdit(section)}
                          title="编辑区块"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost" size="icon"
                          className="h-7 w-7 text-red-300 hover:text-red-500 hover:bg-red-50"
                          onClick={() => deleteSection(section.id)}
                          title="删除区块"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Inline edit panel */}
                    {editingId === section.id && (
                      <div className="border-t border-blue-100 bg-blue-50/40 px-4 py-4 space-y-3">
                        <p className="text-xs font-semibold text-blue-700 mb-2">编辑「{section.label}」区块</p>

                        {/* Custom title — all sections */}
                        <div className="space-y-1">
                          <Label className="text-xs text-slate-600">区块标题</Label>
                          <Input
                            value={editTitle}
                            onChange={e => setEditTitle(e.target.value)}
                            placeholder={`默认: ${section.label}`}
                            className="h-8 text-sm bg-white"
                          />
                          <p className="text-xs text-slate-400">留空则使用默认标题「{section.label}」</p>
                        </div>

                        {/* Count setting — latest_courses only */}
                        {section.id === "latest_courses" && (
                          <div className="space-y-1.5">
                            <Label className="text-xs text-slate-600">显示数量</Label>
                            <div className="flex gap-2">
                              {[4, 6, 8].map(n => (
                                <button
                                  key={n}
                                  onClick={() => setEditCount(n)}
                                  className={cn(
                                    "px-4 py-1.5 rounded-lg border text-sm font-medium transition-colors",
                                    editCount === n
                                      ? "bg-blue-500 text-white border-blue-500"
                                      : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
                                  )}
                                >
                                  {n} 门
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Tip for recommended_courses / hot_series */}
                        {section.id === "recommended_courses" && (
                          <p className="text-xs text-blue-600 bg-blue-100/60 px-3 py-2 rounded-lg">
                            推荐课程的具体内容在「推荐课程」标签页中配置
                          </p>
                        )}
                        {section.id === "hot_series" && (
                          <p className="text-xs text-indigo-600 bg-indigo-50 px-3 py-2 rounded-lg">
                            专题的具体内容在「热门专题」标签页中配置
                          </p>
                        )}

                        {/* Apply / Cancel */}
                        <div className="flex gap-2 pt-1">
                          <Button size="sm" className="gap-1.5 h-7 text-xs" onClick={() => applyEdit(section.id)}>
                            <Check className="h-3.5 w-3.5" />应用
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={cancelEdit}>
                            取消
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-slate-400">
                  当前已添加 <span className="font-semibold text-slate-600">{sections.length}</span> 个区块，共 {SECTION_CATALOG.length} 种可选
                </p>
                <Button onClick={saveSections} className="gap-2">
                  <Save className="h-4 w-4" />
                  保存排列
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-blue-100 bg-blue-50/40">
            <CardContent className="pt-4 pb-3">
              <div className="flex gap-3 text-sm text-blue-700">
                <Eye className="h-4 w-4 mt-0.5 shrink-0 text-blue-500" />
                <div>
                  <p className="font-medium mb-0.5">当前首页预览顺序</p>
                  <p className="text-blue-600 text-xs">
                    继续学习（固定）
                    {sections.filter(s => s.enabled).sort((a, b) => a.order - b.order).map(s => ` → ${s.label}`)}
                    {sections.filter(s => s.enabled).length === 0 && " → （无其他区块）"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── Tab 2: 推荐课程 ─── */}
        <TabsContent value="courses" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">课程库</CardTitle>
                <CardDescription>点击 + 将课程加入推荐列表（最多 8 门）</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                      placeholder="搜索课程名称或讲师..."
                      value={courseSearch}
                      onChange={e => setCourseSearch(e.target.value)}
                      className="pl-8 h-8 text-sm"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableSubjects.map(s => (
                    <button
                      key={s}
                      onClick={() => setCourseSubjectFilter(s)}
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors",
                        courseSubjectFilter === s
                          ? "bg-blue-500 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
                  {unselectedCourses.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-sm">
                      {courseSearch || courseSubjectFilter !== "全部" ? "没有找到匹配的课程" : "所有课程已加入推荐列表"}
                    </div>
                  )}
                  {unselectedCourses.map(course => (
                    <div
                      key={course.id}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-colors group"
                    >
                      <div className={cn("w-8 h-8 rounded-lg shrink-0 flex items-center justify-center", course.coverGradient)}>
                        <BookOpen className="h-3.5 w-3.5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{course.title}</p>
                        <p className="text-xs text-slate-400 truncate">{course.instructor} · {course.subject}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center gap-0.5 text-xs text-amber-500">
                          <Star className="h-3 w-3 fill-amber-500" />
                          {course.rating}
                        </div>
                        <Button
                          variant="outline" size="icon"
                          className="h-6 w-6 border-blue-300 text-blue-500 hover:bg-blue-50 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => addCourse(course.id)}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base">推荐列表</CardTitle>
                    <CardDescription>当前已选 {selectedCourseIds.length} / 8 门课程，按顺序展示在首页</CardDescription>
                  </div>
                  <Badge
                    className={cn(
                      "text-sm font-semibold",
                      selectedCourseIds.length >= 8
                        ? "bg-orange-100 text-orange-700 border-0"
                        : "bg-blue-100 text-blue-700 border-0"
                    )}
                  >
                    {selectedCourseIds.length}/8
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {selectedCourseIds.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-400 border-2 border-dashed border-slate-200 rounded-lg">
                    <Award className="h-8 w-8 mb-2 text-slate-300" />
                    <p className="text-sm">暂无推荐课程</p>
                    <p className="text-xs mt-0.5">从左侧课程库中添加</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {selectedCourses.map((course, idx) => (
                      <div
                        key={course.id}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors"
                      >
                        <span className="text-xs font-bold text-slate-400 w-4 shrink-0 text-center">{idx + 1}</span>
                        <div className={cn("w-8 h-8 rounded-lg shrink-0 flex items-center justify-center", course.coverGradient)}>
                          <BookOpen className="h-3.5 w-3.5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 truncate">{course.title}</p>
                          <p className="text-xs text-slate-400 truncate">{course.instructor} · <Badge variant="outline" className="text-xs px-1 py-0 h-3.5 border-slate-200 text-slate-400">{course.subject}</Badge></p>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <Button
                            variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-700"
                            onClick={() => moveCourseUp(idx)} disabled={idx === 0}
                          >
                            <ChevronUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-700"
                            onClick={() => moveCourseDown(idx)} disabled={idx === selectedCourseIds.length - 1}
                          >
                            <ChevronDown className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost" size="icon" className="h-6 w-6 text-red-400 hover:text-red-600 hover:bg-red-50"
                            onClick={() => removeCourse(course.id)}
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex justify-end pt-2">
                  <Button onClick={saveCourses} className="gap-2">
                    <Save className="h-4 w-4" />
                    保存配置
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ─── Tab 3: 热门专题 ─── */}
        <TabsContent value="series" className="mt-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Left: available series */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Layers className="h-4 w-4 text-indigo-500" />全部专题
                </CardTitle>
                <CardDescription>点击「+ 添加」将专题加入展示列表（最多 6 个）</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Search + filter */}
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <Input
                      className="pl-8 h-8 text-sm"
                      placeholder="搜索专题名称…"
                      value={seriesSearch}
                      onChange={e => setSeriesSearch(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    {seriesSubjects.map(sub => (
                      <button
                        key={sub}
                        onClick={() => setSeriesSubjectFilter(sub)}
                        className={cn(
                          "text-xs px-2 py-1 rounded border transition-colors",
                          seriesSubjectFilter === sub
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                        )}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Series list */}
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {unselectedSeries.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-sm">
                      {allApiSeries.length === selectedSeriesIds.length ? "所有专题均已添加" : "无匹配结果"}
                    </div>
                  ) : unselectedSeries.map(s => (
                    <div key={s.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 transition-colors">
                      <div className={cn("w-10 h-10 rounded-lg shrink-0", s.coverGradient)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{s.title}</p>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className="text-xs text-slate-400">{s.courseCount} 门课 · {s.totalDuration}</span>
                          <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 text-indigo-600 border-indigo-200 bg-indigo-50">
                            {s.subject}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs gap-1 shrink-0 border-indigo-300 text-indigo-600 hover:bg-indigo-50"
                        disabled={selectedSeriesIds.length >= 6}
                        onClick={() => addSeries(s.id)}
                      >
                        <Plus className="h-3 w-3" />添加
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Right: selected series */}
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base flex items-center gap-2">
                        <Star className="h-4 w-4 text-amber-500" />
                        已选专题
                        <Badge className="ml-1 text-xs bg-indigo-100 text-indigo-700 hover:bg-indigo-100">
                          {selectedSeriesIds.length} / 6
                        </Badge>
                      </CardTitle>
                      <CardDescription className="mt-1">用箭头调整在首页的展示顺序</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedSeriesList.length === 0 ? (
                    <div className="text-center py-10 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-lg">
                      暂未选择任何专题，从左侧添加
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedSeriesList.map((s, idx) => (
                        <div key={s.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-indigo-100 bg-indigo-50/40">
                          <span className="text-sm font-bold text-indigo-400 w-5 text-center">{idx + 1}</span>
                          <div className={cn("w-8 h-8 rounded-md shrink-0", s.coverGradient)} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 truncate">{s.title}</p>
                            <p className="text-xs text-slate-400">{s.courseCount} 门 · {s.subject}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => moveSeriesUp(idx)}
                              disabled={idx === 0}
                              className="p-1 rounded hover:bg-indigo-100 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                              <ChevronUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => moveSeriesDown(idx)}
                              disabled={idx === selectedSeriesList.length - 1}
                              className="p-1 rounded hover:bg-indigo-100 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                              <ChevronDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => removeSeries(s.id)}
                              className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Button onClick={saveSeries} className="w-full gap-2 bg-indigo-600 hover:bg-indigo-700">
                <Save className="h-4 w-4" />
                保存热门专题配置
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* ─── Tab 4: 横幅配置 ─── */}
        <TabsContent value="hero" className="mt-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">横幅文案设置</CardTitle>
                <CardDescription>编辑首页顶部 Hero 横幅的标题、副标题和按钮文案</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">主标题</Label>
                  <Input
                    value={heroForm.title}
                    onChange={e => setHeroForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="例：专业教师的能力成长平台"
                    className="text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">副标题说明</Label>
                  <Textarea
                    value={heroForm.subtitle}
                    onChange={e => setHeroForm(prev => ({ ...prev, subtitle: e.target.value }))}
                    placeholder="首页横幅的副标题说明文字..."
                    className="text-sm min-h-20 resize-none"
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium">主按钮（蓝色）</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs text-slate-500 mb-1.5 block">按钮文案</Label>
                      <Input
                        value={heroForm.primaryBtnText}
                        onChange={e => setHeroForm(prev => ({ ...prev, primaryBtnText: e.target.value }))}
                        placeholder="开始探索课程"
                        className="text-sm h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-500 mb-1.5 block">跳转链接</Label>
                      <Input
                        value={heroForm.primaryBtnLink}
                        onChange={e => setHeroForm(prev => ({ ...prev, primaryBtnLink: e.target.value }))}
                        placeholder="/courses"
                        className="text-sm h-8"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium">次级按钮（描边）</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs text-slate-500 mb-1.5 block">按钮文案</Label>
                      <Input
                        value={heroForm.secondaryBtnText}
                        onChange={e => setHeroForm(prev => ({ ...prev, secondaryBtnText: e.target.value }))}
                        placeholder="浏览热门专题"
                        className="text-sm h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-slate-500 mb-1.5 block">跳转链接</Label>
                      <Input
                        value={heroForm.secondaryBtnLink}
                        onChange={e => setHeroForm(prev => ({ ...prev, secondaryBtnLink: e.target.value }))}
                        placeholder="/series"
                        className="text-sm h-8"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <Button onClick={saveHero} className="gap-2">
                    <Save className="h-4 w-4" />
                    保存配置
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Eye className="h-4 w-4 text-slate-500" />
                    实时预览
                  </CardTitle>
                  <CardDescription>根据当前填写内容预览首页横幅效果</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative bg-slate-900 text-white rounded-xl overflow-hidden px-6 py-8">
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                      <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-primary/20 blur-3xl"></div>
                      <div className="absolute top-1/2 left-1/4 w-32 h-32 rounded-full bg-indigo-500/20 blur-3xl"></div>
                    </div>
                    <div className="relative z-10 text-center space-y-3">
                      <h2 className="text-lg font-bold leading-tight">
                        {heroForm.title || <span className="text-slate-500 italic text-base">（主标题为空）</span>}
                      </h2>
                      <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                        {heroForm.subtitle || <span className="text-slate-500 italic">（副标题为空）</span>}
                      </p>
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
                        <div className="h-7 px-4 rounded-md bg-primary text-xs font-medium flex items-center">
                          {heroForm.primaryBtnText || "主按钮"}
                        </div>
                        <div className="h-7 px-4 rounded-md border border-slate-600 text-xs font-medium text-white flex items-center">
                          {heroForm.secondaryBtnText || "次级按钮"}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-amber-100 bg-amber-50/40">
                <CardContent className="pt-4 pb-3">
                  <div className="flex gap-3 text-sm text-amber-700">
                    <Star className="h-4 w-4 mt-0.5 shrink-0 text-amber-500 fill-amber-500" />
                    <div>
                      <p className="font-medium mb-0.5 text-xs">提示</p>
                      <p className="text-amber-600 text-xs leading-relaxed">当用户有进行中的课程时，主按钮会自动变为「继续学习」，此处配置的主按钮文案将作为未登录或无学习记录时的默认展示。</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
