import { useState, useMemo } from "react";
import { mockCourses } from "@/data/mockData";
import { CourseCard } from "@/components/cards/CourseCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useLocation } from "wouter";

// Filter configuration
const filterOptions = {
  gradeLevel: ["小学", "初中", "高中", "全学段"],
  subject: ["语文", "数学", "英语", "科学", "历史", "信息技术", "道德与法治", "美术", "综合"],
  courseType: ["精品课", "系列课", "专题讲座", "工作坊"],
  tags: ["新课标", "项目式学习", "AI融合", "深度学习", "差异化教学", "跨学科", "核心素养", "思维可视化", "创新教学"],
};

export default function CourseListPage() {
  const [searchParams] = useLocation();
  const queryParams = new URLSearchParams(window.location.search);
  
  const [searchQuery, setSearchQuery] = useState(queryParams.get("q") || "");
  const [filters, setFilters] = useState<Record<string, string[]>>({
    gradeLevel: queryParams.get("grade") ? [queryParams.get("grade")!] : [],
    subject: queryParams.get("subject") ? [queryParams.get("subject")!] : [],
    courseType: [],
    tags: [],
  });

  const toggleFilter = (category: string, value: string) => {
    setFilters(prev => {
      const current = prev[category];
      if (current.includes(value)) {
        return { ...prev, [category]: current.filter(v => v !== value) };
      } else {
        return { ...prev, [category]: [...current, value] };
      }
    });
  };

  const clearFilters = () => {
    setFilters({ gradeLevel: [], subject: [], courseType: [], tags: [] });
    setSearchQuery("");
  };

  const filteredCourses = useMemo(() => {
    return mockCourses.filter(course => {
      // Search
      if (searchQuery && !course.title.toLowerCase().includes(searchQuery.toLowerCase()) && !course.instructor.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      
      // Filters
      if (filters.gradeLevel.length > 0 && !filters.gradeLevel.includes(course.gradeLevel)) {
        return false;
      }
      if (filters.subject.length > 0 && !filters.subject.includes(course.subject)) {
        return false;
      }
      if (filters.courseType.length > 0 && !filters.courseType.includes(course.courseType)) {
        return false;
      }
      if (filters.tags.length > 0 && !filters.tags.some(tag => course.tags.includes(tag))) {
        return false;
      }
      
      return true;
    });
  }, [searchQuery, filters]);

  const activeFilterCount = Object.values(filters).reduce((acc, val) => acc + val.length, 0);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
      {/* Sidebar Filters */}
      <div className="w-full md:w-64 shrink-0 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" /> 筛选课程
          </h2>
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground">
              清除全部
            </Button>
          )}
        </div>
        
        <div className="space-y-6">
          {Object.entries({
            "学段": { key: "gradeLevel", options: filterOptions.gradeLevel },
            "学科": { key: "subject", options: filterOptions.subject },
            "类型": { key: "courseType", options: filterOptions.courseType },
            "标签": { key: "tags", options: filterOptions.tags },
          }).map(([label, { key, options }]) => (
            <div key={key} className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">{label}</h3>
              <div className="flex flex-wrap gap-2">
                {options.map(option => (
                  <Badge 
                    key={option}
                    variant={filters[key].includes(option) ? "default" : "outline"}
                    className={`cursor-pointer transition-colors ${filters[key].includes(option) ? '' : 'hover:bg-muted font-normal'}`}
                    onClick={() => toggleFilter(key, option)}
                  >
                    {option}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="text" 
              placeholder="搜索课程名称或讲师..." 
              className="pl-9 bg-card"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="text-sm text-muted-foreground whitespace-nowrap">
            共找到 <span className="font-medium text-foreground">{filteredCourses.length}</span> 门课程
          </div>
        </div>

        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-card rounded-lg border border-border/50 border-dashed">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Search className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-1">未找到符合条件的课程</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              尝试减少筛选条件或更改搜索关键词，看看其他的优质内容吧。
            </p>
            <Button variant="outline" className="mt-6" onClick={clearFilters}>
              清除所有筛选条件
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
