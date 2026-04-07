import { useState } from "react";
import { mockCreatorCourses, CreatorCourse } from "@/data/creatorCourses";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import {
  Search, Upload, Eye, Users, Pencil, Trash2, BookOpen, Filter,
} from "lucide-react";

const STATUS_OPTIONS = [
  { value: "all", label: "全部状态" },
  { value: "published", label: "已发布" },
  { value: "reviewing", label: "审核中" },
  { value: "draft", label: "草稿" },
  { value: "rejected", label: "未通过" },
];

const STATUS_STYLES: Record<string, string> = {
  published: "bg-emerald-100 text-emerald-700 border-emerald-200",
  reviewing: "bg-amber-100 text-amber-700 border-amber-200",
  draft: "bg-slate-100 text-slate-600 border-slate-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
};

const STATUS_LABELS: Record<string, string> = {
  published: "已发布",
  reviewing: "审核中",
  draft: "草稿",
  rejected: "未通过",
};

export default function CreatorCoursesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [courses, setCourses] = useState<CreatorCourse[]>(mockCreatorCourses);

  const filtered = courses.filter(c => {
    const matchSearch = c.title.includes(search) || c.subject.includes(search);
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDelete = (id: string) => {
    setCourses(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">我的课程</h1>
          <p className="text-slate-500 mt-1">管理您上传的所有课程内容</p>
        </div>
        <Button className="bg-violet-600 hover:bg-violet-700 gap-2" asChild>
          <Link to="/creator/upload">
            <Upload className="h-4 w-4" />
            上传新课程
          </Link>
        </Button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="搜索课程名称或学科..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 border-slate-200"
          />
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="text-sm text-slate-700 bg-transparent outline-none"
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 py-16 flex flex-col items-center gap-3">
          <BookOpen className="h-10 w-10 text-slate-300" />
          <p className="text-slate-500 font-medium">没有符合条件的课程</p>
          <p className="text-sm text-slate-400">尝试调整筛选条件或上传新课程</p>
          <Button size="sm" className="mt-2 bg-violet-600 hover:bg-violet-700 gap-1.5" asChild>
            <Link to="/creator/upload">
              <Upload className="h-3.5 w-3.5" />
              立即上传
            </Link>
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="text-left font-semibold text-slate-500 px-4 py-3">课程</th>
                  <th className="text-left font-semibold text-slate-500 px-4 py-3 whitespace-nowrap">学科/学段</th>
                  <th className="text-left font-semibold text-slate-500 px-4 py-3">类型</th>
                  <th className="text-left font-semibold text-slate-500 px-4 py-3">状态</th>
                  <th className="text-right font-semibold text-slate-500 px-4 py-3 whitespace-nowrap">浏览/学习</th>
                  <th className="text-right font-semibold text-slate-500 px-4 py-3">更新时间</th>
                  <th className="text-right font-semibold text-slate-500 px-4 py-3">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(course => (
                  <tr key={course.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center text-lg shrink-0">
                          {course.coverEmoji}
                        </div>
                        <p className="font-medium text-slate-800 line-clamp-1 max-w-[240px]">{course.title}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-slate-600">{course.subject}</span>
                      <span className="text-slate-400 mx-1">·</span>
                      <span className="text-slate-500">{course.gradeLevel}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-slate-600">{course.type}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${STATUS_STYLES[course.status]}`}>
                        {STATUS_LABELS[course.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {course.status === "published" ? (
                        <div className="flex items-center justify-end gap-3 text-slate-500">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" /> {course.views.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" /> {course.enrollments}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-400 text-xs whitespace-nowrap">
                      {course.updatedAt}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {(course.status === "draft" || course.status === "rejected") && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-violet-600">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-slate-400 hover:text-red-500"
                          onClick={() => handleDelete(course.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/40 text-xs text-slate-400">
            共 {filtered.length} 门课程
            {statusFilter !== "all" && ` · 筛选：${STATUS_LABELS[statusFilter]}`}
          </div>
        </div>
      )}
    </div>
  );
}
