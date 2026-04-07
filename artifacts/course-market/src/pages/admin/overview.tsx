import { mockCourses, mockSeries } from "@/data/mockData";
import { mockAdminUsers } from "@/data/adminUsers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, Layers, Activity, TrendingUp, Star } from "lucide-react";

export default function AdminOverviewPage() {
  const totalCourses = mockCourses.length;
  const totalSeries = mockSeries.length;
  const totalUsers = mockAdminUsers.length;
  const featuredCourses = mockCourses.filter(c => c.isFeatured).length;
  const avgRating = (mockCourses.reduce((acc, c) => acc + c.rating, 0) / totalCourses).toFixed(1);
  const totalLessons = mockCourses.reduce((acc, c) => acc + c.lessonCount, 0);

  const stats = [
    {
      title: "课程总数",
      value: totalCourses.toString(),
      desc: "门",
      icon: BookOpen,
      color: "text-blue-500",
      bg: "bg-blue-50",
      trend: "+2 本月新增"
    },
    {
      title: "注册用户数",
      value: totalUsers.toString(),
      desc: "人",
      icon: Users,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
      trend: "+3 本月新增"
    },
    {
      title: "专题数",
      value: totalSeries.toString(),
      desc: "个",
      icon: Layers,
      color: "text-purple-500",
      bg: "bg-purple-50",
      trend: "共 " + mockSeries.reduce((a, s) => a + s.courseCount, 0) + " 门课程"
    },
    {
      title: "本月学习人次",
      value: "8,392",
      desc: "次",
      icon: Activity,
      color: "text-orange-500",
      bg: "bg-orange-50",
      trend: "+12.5% 较上月"
    },
  ];

  const secondaryStats = [
    { label: "精选课程", value: featuredCourses, icon: Star, color: "text-amber-500" },
    { label: "总节数", value: totalLessons, icon: BookOpen, color: "text-blue-500" },
    { label: "平均评分", value: avgRating, icon: TrendingUp, color: "text-emerald-500" },
    { label: "完成率", value: "68%", icon: Activity, color: "text-purple-500" },
  ];

  const topCourses = [...mockCourses]
    .sort((a, b) => b.ratingCount - a.ratingCount)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">概览</h1>
        <p className="text-slate-500 mt-1">平台整体运营数据一览</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="border-slate-200 shadow-sm">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-500 font-medium">{stat.title}</p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-3xl font-bold text-slate-900">{stat.value}</span>
                      <span className="text-sm text-slate-400">{stat.desc}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{stat.trend}</p>
                  </div>
                  <div className={`p-2.5 rounded-xl ${stat.bg}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {secondaryStats.map((s, i) => {
          const Icon = s.icon;
          return (
            <Card key={i} className="border-slate-200 shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <Icon className={`h-4 w-4 ${s.color}`} />
                <div>
                  <p className="text-xs text-slate-400">{s.label}</p>
                  <p className="text-lg font-bold text-slate-800">{s.value}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800">热门课程 TOP 5</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topCourses.map((course, i) => (
              <div key={course.id} className="flex items-center gap-3">
                <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i < 3 ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{course.title}</p>
                  <p className="text-xs text-slate-400">{course.instructor} · {course.subject}</p>
                </div>
                <div className="flex items-center gap-1 text-amber-500 shrink-0">
                  <Star className="h-3 w-3 fill-current" />
                  <span className="text-xs font-medium text-slate-600">{course.rating}</span>
                  <span className="text-xs text-slate-400">({course.ratingCount.toLocaleString()})</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold text-slate-800">学科分布</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(
              mockCourses.reduce((acc, c) => {
                acc[c.subject] = (acc[c.subject] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)
            )
              .sort((a, b) => b[1] - a[1])
              .map(([subject, count]) => (
                <div key={subject} className="flex items-center gap-3">
                  <span className="text-sm text-slate-600 w-12 shrink-0">{subject}</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${(count / totalCourses) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm text-slate-500 w-8 text-right">{count}</span>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
