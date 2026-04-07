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

const monthlyData = [
  { month: "10月", 学习人次: 4820, 新增用户: 48 },
  { month: "11月", 学习人次: 5910, 新增用户: 62 },
  { month: "12月", 学习人次: 6430, 新增用户: 73 },
  { month: "1月", 学习人次: 5200, 新增用户: 51 },
  { month: "2月", 学习人次: 4310, 新增用户: 38 },
  { month: "3月", 学习人次: 7820, 新增用户: 95 },
  { month: "4月", 学习人次: 8392, 新增用户: 112 },
];

const monthlyConfig: ChartConfig = {
  学习人次: { label: "学习人次", color: "hsl(217, 91%, 60%)" },
  新增用户: { label: "新增用户", color: "hsl(142, 71%, 45%)" },
};

const subjectDistribution = Object.entries(
  mockCourses.reduce((acc, c) => {
    acc[c.subject] = (acc[c.subject] || 0) + 1;
    return acc;
  }, {} as Record<string, number>)
).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

const PIE_COLORS = [
  "hsl(217, 91%, 60%)",
  "hsl(142, 71%, 45%)",
  "hsl(270, 70%, 60%)",
  "hsl(38, 92%, 50%)",
  "hsl(0, 84%, 60%)",
  "hsl(185, 84%, 45%)",
  "hsl(316, 70%, 55%)",
];

const pieConfig: ChartConfig = Object.fromEntries(
  subjectDistribution.map((d, i) => [
    d.name,
    { label: d.name, color: PIE_COLORS[i % PIE_COLORS.length] },
  ])
);

const topCourseData = [...mockCourses]
  .sort((a, b) => b.ratingCount - a.ratingCount)
  .slice(0, 8)
  .map(c => ({
    name: c.title.length > 12 ? c.title.slice(0, 12) + "…" : c.title,
    评价人数: c.ratingCount,
    评分: c.rating,
  }));

const popularityConfig: ChartConfig = {
  评价人数: { label: "评价人数", color: "hsl(270, 70%, 60%)" },
};

const gradeDistribution = Object.entries(
  mockAdminUsers.reduce((acc, u) => {
    acc[u.gradeLevel] = (acc[u.gradeLevel] || 0) + 1;
    return acc;
  }, {} as Record<string, number>)
).map(([name, value]) => ({ name, value }));

const gradeConfig: ChartConfig = {
  人数: { label: "人数", color: "hsl(38, 92%, 50%)" },
};

const summaryCards = [
  { label: "本月新增用户", value: "112", unit: "人", change: "+17.9%" },
  { label: "月度学习人次", value: "8,392", unit: "次", change: "+7.3%" },
  { label: "课程平均评分", value: (mockCourses.reduce((a, c) => a + c.rating, 0) / mockCourses.length).toFixed(2), unit: "分", change: "+0.1" },
  { label: "活跃用户占比", value: "83%", unit: "", change: "+2%" },
];

export default function AdminReportsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">数据报表</h1>
        <p className="text-slate-500 mt-1">平台学习活跃度与课程分析（数据为演示数据）</p>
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
              <p className="text-xs text-emerald-600 mt-1 font-medium">{card.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-800">月度学习趋势</CardTitle>
            <CardDescription>过去7个月的学习人次与新增用户</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={monthlyConfig} className="h-[280px]">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar yAxisId="left" dataKey="学习人次" fill="var(--color-学习人次)" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="新增用户" fill="var(--color-新增用户)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-800">课程学科分布</CardTitle>
            <CardDescription>各学科课程数量占比</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={pieConfig} className="h-[280px]">
              <PieChart>
                <Pie
                  data={subjectDistribution}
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
                  {subjectDistribution.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-800">热门课程评价人数 TOP 8</CardTitle>
          <CardDescription>按评价人数排序，反映课程受欢迎程度</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={popularityConfig} className="h-[300px]">
            <BarChart
              data={topCourseData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                width={100}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="评价人数" fill="var(--color-评价人数)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-800">用户学段分布</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={gradeConfig} className="h-[200px]">
              <BarChart data={gradeDistribution} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" name="人数" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-800">课程类型分布</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mt-2">
              {Object.entries(
                mockCourses.reduce((acc, c) => {
                  acc[c.courseType] = (acc[c.courseType] || 0) + 1;
                  return acc;
                }, {} as Record<string, number>)
              )
                .sort((a, b) => b[1] - a[1])
                .map(([type, count], i) => (
                  <div key={type} className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                    />
                    <span className="text-sm text-slate-600 w-20 shrink-0">{type}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${(count / mockCourses.length) * 100}%`,
                          backgroundColor: PIE_COLORS[i % PIE_COLORS.length],
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium text-slate-700 w-8 text-right">{count}</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
