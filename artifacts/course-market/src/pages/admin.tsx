import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, Layers, Activity, Settings, BarChart } from "lucide-react";

export default function AdminPage() {
  const stats = [
    { title: "课程总数", value: "14", desc: "门", icon: BookOpen, color: "text-blue-500" },
    { title: "注册教师数", value: "1,247", desc: "人", icon: Users, color: "text-green-500" },
    { title: "专题数", value: "5", desc: "个", icon: Layers, color: "text-purple-500" },
    { title: "本月学习人次", value: "8,392", desc: "次", icon: Activity, color: "text-orange-500" }
  ];

  const modules = [
    { title: "课程管理", desc: "发布新课程，管理课程能力包，设置课程分类与标签。", icon: BookOpen },
    { title: "用户管理", desc: "管理教师账号，审核认证信息，查看用户学习记录。", icon: Users },
    { title: "专题管理", desc: "创建学习路径，组合多门课程形成系统化专题。", icon: Layers },
    { title: "数据报表", desc: "查看平台活跃度，分析课程受欢迎程度与学习完成率。", icon: BarChart }
  ];

  return (
    <div className="container mx-auto px-4 py-8 bg-muted/10 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-foreground">管理后台</h1>
        <Button variant="outline" className="gap-2">
          <Settings className="w-4 h-4" /> 平台设置
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="border-border/50 shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`p-3 rounded-xl bg-muted/50 ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <div className="flex items-baseline gap-1">
                    <h3 className="text-2xl font-bold">{stat.value}</h3>
                    <span className="text-xs text-muted-foreground">{stat.desc}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <h2 className="text-xl font-bold mb-6 text-foreground">功能模块</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {modules.map((mod, i) => {
          const Icon = mod.icon;
          return (
            <Card key={i} className="border-border/50 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <CardTitle className="text-lg">{mod.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-sm text-muted-foreground mb-6 flex-1">
                  {mod.desc}
                </p>
                <Button className="w-full mt-auto" variant="secondary">
                  进入管理
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
