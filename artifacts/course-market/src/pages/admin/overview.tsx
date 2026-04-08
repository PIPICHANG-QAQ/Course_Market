import { useListCourses, useListSeries, useListUsers } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, Layers, Activity, Star, ArrowRight, BarChart2 } from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminOverviewPage() {
  const { data: courseData } = useListCourses({ limit: 200 });
  const { data: seriesList } = useListSeries();
  const { data: userData } = useListUsers({ limit: 1 });

  const courses = courseData?.data ?? [];
  const totalCourses = courses.length;
  const totalSeries = (seriesList ?? []).length;
  const totalUsers = userData?.total ?? 0;

  const stats = [
    {
      title: "课程总数",
      value: totalCourses.toString(),
      desc: "门",
      icon: BookOpen,
      color: "text-blue-500",
      bg: "bg-blue-50",
      trend: "共 " + courses.reduce((a, c) => a + c.lessonCount, 0) + " 节课时",
    },
    {
      title: "注册用户数",
      value: totalUsers.toString(),
      desc: "人",
      icon: Users,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
      trend: "平台活跃用户",
    },
    {
      title: "专题数",
      value: totalSeries.toString(),
      desc: "个",
      icon: Layers,
      color: "text-purple-500",
      bg: "bg-purple-50",
      trend: "系列化学习路径",
    },
    {
      title: "累计学习人次",
      value: courses.reduce((a, c) => a + c.enrollCount, 0).toLocaleString(),
      desc: "次",
      icon: Activity,
      color: "text-orange-500",
      bg: "bg-orange-50",
      trend: "来自全部 " + totalCourses + " 门课程",
    },
  ];

  const quickActions = [
    {
      title: "课程管理",
      desc: "发布新课程，管理课程信息，设置分类与标签",
      icon: BookOpen,
      href: "/admin/courses",
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "专题管理",
      desc: "创建学习路径，组合多门课程形成系统化专题",
      icon: Layers,
      href: "/admin/series",
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "用户管理",
      desc: "管理教师账号，查看学习记录，调整用户角色",
      icon: Users,
      href: "/admin/users",
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "数据报表",
      desc: "查看平台活跃度，分析课程受欢迎程度与学习完成率",
      icon: BarChart2,
      href: "/admin/reports",
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const recentCourses = [...courses].slice(-5).reverse();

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

      <div>
        <h2 className="text-base font-semibold text-slate-800 mb-4">快速操作入口</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Card key={action.href} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${action.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-slate-800 text-sm mb-1">{action.title}</h3>
                  <p className="text-xs text-slate-500 flex-1 mb-4">{action.desc}</p>
                  <Button variant="outline" size="sm" asChild className="w-full gap-1.5 text-xs">
                    <Link to={action.href}>
                      进入管理
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold text-slate-800">近期课程（最新 5 门）</CardTitle>
          <Button variant="ghost" size="sm" asChild className="text-xs text-blue-600 gap-1">
            <Link to="/admin/courses">
              查看全部 <ArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentCourses.map((course) => (
            <div key={course.id} className="flex items-center gap-4 p-2 rounded-lg hover:bg-slate-50 transition-colors">
              <div className={`w-10 h-10 rounded-lg ${course.coverGradient} flex-shrink-0`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{course.title}</p>
                <p className="text-xs text-slate-400">{course.instructor} · {course.subject} · {course.gradeLevel}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-xs text-slate-500">{course.courseType}</span>
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="h-3 w-3 fill-current" />
                  <span className="text-xs font-medium text-slate-600">{course.rating > 0 ? course.rating : "-"}</span>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
