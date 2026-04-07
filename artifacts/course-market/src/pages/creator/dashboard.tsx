import { useLearning } from "@/contexts/LearningContext";
import { useCreatorCourses } from "@/contexts/CreatorCoursesContext";
import { BookOpen, Eye, Users, Star, TrendingUp } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar,
} from "recharts";

const enrollTrend = [
  { day: "4/1", count: 42 },
  { day: "4/2", count: 58 },
  { day: "4/3", count: 35 },
  { day: "4/4", count: 71 },
  { day: "4/5", count: 64 },
  { day: "4/6", count: 89 },
  { day: "4/7", count: 55 },
];

export default function CreatorDashboardPage() {
  const { courses } = useCreatorCourses();
  const { ratings } = useLearning();

  const totalCourses = courses.length;
  const published = courses.filter(c => c.status === "published").length;
  const totalEnroll = courses.reduce((a, c) => a + c.enrollCount, 0);

  const allRatings = ratings;
  const avgRating = allRatings.length > 0
    ? (allRatings.reduce((sum, r) => sum + r.stars, 0) / allRatings.length).toFixed(1)
    : (courses.reduce((a, c) => a + c.rating, 0) / courses.length).toFixed(1);

  const stats = [
    { label: "总课程数", value: totalCourses, icon: BookOpen, color: "text-violet-600", bg: "bg-violet-100" },
    { label: "已发布", value: published, icon: Eye, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "总报名人数", value: totalEnroll.toLocaleString(), icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "平均评分", value: avgRating, icon: Star, color: "text-amber-500", bg: "bg-amber-50" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">数据看板</h1>
        <p className="text-sm text-muted-foreground mt-1">创作空间运营概览</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border/50 rounded-xl p-4 flex items-center gap-3">
            <div className={`${bg} p-2.5 rounded-lg`}>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <div>
              <div className="text-2xl font-bold">{value}</div>
              <div className="text-xs text-muted-foreground">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border/50 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-blue-500" />
            <h2 className="font-semibold text-base">近 7 天报名趋势</h2>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={enrollTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: 12 }}
                labelStyle={{ fontWeight: 600 }}
              />
              <Line
                type="monotone"
                dataKey="count"
                name="报名人数"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ r: 4, fill: "#6366f1" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border/50 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-5 w-5 text-violet-500" />
            <h2 className="font-semibold text-base">各课程报名人数</h2>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={courses.slice(0, 6).map(c => ({ name: c.title.slice(0, 6) + "…", count: c.enrollCount }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: 12 }}
                labelStyle={{ fontWeight: 600 }}
              />
              <Bar dataKey="count" name="报名人数" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-card border border-border/50 rounded-xl p-5">
        <h2 className="font-semibold text-base mb-4">课程状态分布</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "已发布", count: courses.filter(c => c.status === "published").length, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
            { label: "草稿", count: courses.filter(c => c.status === "draft").length, color: "text-amber-600 bg-amber-50 border-amber-200" },
            { label: "已归档", count: courses.filter(c => c.status === "archived").length, color: "text-slate-600 bg-slate-50 border-slate-200" },
          ].map(({ label, count, color }) => (
            <div key={label} className={`rounded-xl border p-4 text-center ${color}`}>
              <div className="text-3xl font-bold">{count}</div>
              <div className="text-sm mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
