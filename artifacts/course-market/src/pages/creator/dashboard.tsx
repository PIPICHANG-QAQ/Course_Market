import { useAuth } from "@/contexts/AuthContext";
import { mockCreatorCourses } from "@/data/creatorCourses";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  BookOpen, Upload, Eye, Users, Clock, CheckCircle2, AlertCircle, PenLine, ArrowRight, TrendingUp,
} from "lucide-react";

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  draft: { label: "草稿", className: "bg-slate-100 text-slate-600" },
  reviewing: { label: "审核中", className: "bg-amber-100 text-amber-700" },
  published: { label: "已发布", className: "bg-emerald-100 text-emerald-700" },
  rejected: { label: "未通过", className: "bg-red-100 text-red-700" },
};

export default function CreatorDashboardPage() {
  const { user } = useAuth();

  const published = mockCreatorCourses.filter(c => c.status === "published");
  const reviewing = mockCreatorCourses.filter(c => c.status === "reviewing");
  const drafts = mockCreatorCourses.filter(c => c.status === "draft");
  const rejected = mockCreatorCourses.filter(c => c.status === "rejected");
  const totalViews = mockCreatorCourses.reduce((s, c) => s + c.views, 0);
  const totalEnrollments = mockCreatorCourses.reduce((s, c) => s + c.enrollments, 0);

  const recentCourses = [...mockCreatorCourses].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  ).slice(0, 5);

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            你好，{user?.name} 👋
          </h1>
          <p className="text-slate-500 mt-1">这是您的创作者工作台，管理您上传的课程内容</p>
        </div>
        <Button className="bg-violet-600 hover:bg-violet-700 gap-2" asChild>
          <Link to="/creator/upload">
            <Upload className="h-4 w-4" />
            上传新课程
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "课程上传数",
            value: mockCreatorCourses.length,
            icon: BookOpen,
            color: "text-violet-600",
            bg: "bg-violet-50",
            border: "border-violet-100",
          },
          {
            label: "总浏览量",
            value: totalViews.toLocaleString(),
            icon: Eye,
            color: "text-blue-600",
            bg: "bg-blue-50",
            border: "border-blue-100",
          },
          {
            label: "累计学习人次",
            value: totalEnrollments.toLocaleString(),
            icon: Users,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            border: "border-emerald-100",
          },
          {
            label: "待审核",
            value: reviewing.length,
            icon: Clock,
            color: "text-amber-600",
            bg: "bg-amber-50",
            border: "border-amber-100",
          },
        ].map(({ label, value, icon: Icon, color, bg, border }) => (
          <div key={label} className={`rounded-xl p-5 border ${border} ${bg}`}>
            <div className={`inline-flex p-2 rounded-lg bg-white mb-3 shadow-sm border ${border}`}>
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <div className={`text-2xl font-bold ${color} mb-0.5`}>{value}</div>
            <div className="text-sm text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          {
            label: "草稿",
            count: drafts.length,
            icon: PenLine,
            desc: "尚未提交审核",
            color: "text-slate-600",
            bg: "bg-slate-50",
          },
          {
            label: "审核中",
            count: reviewing.length,
            icon: Clock,
            desc: "等待管理员审核",
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "未通过",
            count: rejected.length,
            icon: AlertCircle,
            desc: "需修改后重新提交",
            color: "text-red-600",
            bg: "bg-red-50",
          },
        ].map(({ label, count, icon: Icon, desc, color, bg }) => (
          <div key={label} className={`rounded-xl p-4 ${bg} border border-slate-100 flex items-center gap-4`}>
            <Icon className={`h-8 w-8 ${color} shrink-0`} />
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className={`text-xl font-bold ${color}`}>{count}</span>
                <span className="text-sm font-medium text-slate-700">{label}</span>
              </div>
              <p className="text-xs text-slate-400">{desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-slate-500" />
            <h2 className="font-semibold text-slate-800">最近更新的课程</h2>
          </div>
          <Button variant="ghost" size="sm" className="text-violet-600 hover:text-violet-700 gap-1 text-xs" asChild>
            <Link to="/creator/courses">
              查看全部 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        <div className="divide-y divide-slate-100">
          {recentCourses.map(course => {
            const status = STATUS_LABELS[course.status];
            return (
              <div key={course.id} className="flex items-center gap-4 px-6 py-3.5">
                <div className="h-10 w-10 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center text-xl shrink-0">
                  {course.coverEmoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 text-sm truncate">{course.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {course.subject} · {course.gradeLevel} · 更新于 {course.updatedAt}
                  </p>
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 ${status.className}`}>
                  {status.label}
                </span>
                {course.status === "published" && (
                  <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
                    <Eye className="h-3 w-3" /> {course.views.toLocaleString()}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl p-6 text-white">
          <BookOpen className="h-8 w-8 text-violet-200 mb-3" />
          <h3 className="font-bold text-lg mb-1">继续完善您的课程</h3>
          <p className="text-violet-100 text-sm mb-4">您有 {drafts.length} 门草稿课程等待发布</p>
          <Button size="sm" className="bg-white text-violet-700 hover:bg-violet-50" asChild>
            <Link to="/creator/courses">查看草稿</Link>
          </Button>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl p-6 text-white">
          <Upload className="h-8 w-8 text-blue-200 mb-3" />
          <h3 className="font-bold text-lg mb-1">分享新的教学智慧</h3>
          <p className="text-blue-100 text-sm mb-4">上传您的课程，帮助更多教师成长</p>
          <Button size="sm" className="bg-white text-blue-700 hover:bg-blue-50" asChild>
            <Link to="/creator/upload">立即上传</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
