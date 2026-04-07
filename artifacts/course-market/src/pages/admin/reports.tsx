import { mockCourses } from "@/data/mockData";
import { mockAdminUsers } from "@/data/adminUsers";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const PIE_COLORS = [
  "hsl(217, 91%, 60%)",
  "hsl(142, 71%, 45%)",
  "hsl(270, 70%, 60%)",
  "hsl(38, 92%, 50%)",
  "hsl(0, 84%, 60%)",
  "hsl(185, 84%, 45%)",
  "hsl(316, 70%, 55%)",
];

const subjectBarData = Object.entries(
  mockCourses.reduce((acc, c) => {
    acc[c.subject] = (acc[c.subject] || 0) + 1;
    return acc;
  }, {} as Record<string, number>)
)
  .map(([subject, count]) => ({ subject, 课程数: count }))
  .sort((a, b) => b.课程数 - a.课程数);

const subjectBarConfig: ChartConfig = {
  课程数: { label: "课程数", color: "hsl(217, 91%, 60%)" },
};

const courseTypePieData = Object.entries(
  mockCourses.reduce((acc, c) => {
    acc[c.courseType] = (acc[c.courseType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>)
).map(([name, value]) => ({ name, value }));

const courseTypePieConfig: ChartConfig = Object.fromEntries(
  courseTypePieData.map((d, i) => [
    d.name,
    { label: d.name, color: PIE_COLORS[i % PIE_COLORS.length] },
  ])
);

const progressBarData = mockAdminUsers
  .filter(u => u.coursesCompleted > 0)
  .sort((a, b) => b.learningHours - a.learningHours)
  .slice(0, 8)
  .map(u => ({
    name: u.name,
    已完课数: u.coursesCompleted,
    学习时长: u.learningHours,
  }));

const progressBarConfig: ChartConfig = {
  已完课数: { label: "已完课数", color: "hsl(142, 71%, 45%)" },
  学习时长: { label: "学习时长(h)", color: "hsl(38, 92%, 50%)" },
};

const summaryCards = [
  { label: "课程总数", value: mockCourses.length.toString(), unit: "门", change: "14门可学习课程" },
  {
    label: "活跃用户数",
    value: mockAdminUsers.filter(u => u.status === "active").length.toString(),
    unit: "人",
    change: `共 ${mockAdminUsers.length} 人注册`,
  },
  {
    label: "平均评分",
    value: (mockCourses.reduce((a, c) => a + c.rating, 0) / mockCourses.length).toFixed(2),
    unit: "分",
    change: "满分5.0",
  },
  {
    label: "总评价人次",
    value: mockCourses.reduce((a, c) => a + c.ratingCount, 0).toLocaleString(),
    unit: "次",
    change: "来自所有课程评价",
  },
];

export default function AdminReportsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">数据报表</h1>
        <p className="text-slate-500 mt-1">平台课程与用户数据可视化分析</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, i) => (
          <Card key={i} className="border-slate-200 shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs text-slate-500 font-medium">{card.label}</p>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-2xl font-bold text-slate-900">{card.value}</span>
                {card.unit && <span className="text-sm text-slate-400">{card.unit}</span>}
              </div>
              <p className="text-xs text-slate-400 mt-1">{card.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-800">学科课程数量分布</CardTitle>
          <CardDescription>各学科拥有的课程门数（柱状图）</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={subjectBarConfig} className="h-[280px]">
            <BarChart data={subjectBarData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="subject" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} allowDecimals={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="课程数" fill="var(--color-课程数)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-800">课程类型占比</CardTitle>
            <CardDescription>精品课、系列课、工作坊、专题讲座课程类型分布（饼图）</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={courseTypePieConfig} className="h-[280px]">
              <PieChart>
                <Pie
                  data={courseTypePieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={50}
                  paddingAngle={3}
                  label={({ name, value }) => `${name}(${value})`}
                  labelLine={false}
                >
                  {courseTypePieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-800">用户学习进度分布</CardTitle>
            <CardDescription>各用户已完成课程数与学习时长 TOP 8（条形图）</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={progressBarConfig} className="h-[280px]">
              <BarChart
                data={progressBarData}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                  width={56}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="已完课数" fill="var(--color-已完课数)" radius={[0, 4, 4, 0]} />
                <Bar dataKey="学习时长" fill="var(--color-学习时长)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
