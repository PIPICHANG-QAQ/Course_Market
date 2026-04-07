import { mockCourses } from "@/data/mockData";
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

const courseLearningData = [...mockCourses]
  .sort((a, b) => b.ratingCount - a.ratingCount)
  .map(c => ({
    name: c.title.length > 10 ? c.title.slice(0, 10) + "…" : c.title,
    学习人次: c.ratingCount,
  }));

const courseLearningConfig: ChartConfig = {
  学习人次: { label: "学习人次", color: "hsl(142, 71%, 45%)" },
};

const totalRatingCount = mockCourses.reduce((a, c) => a + c.ratingCount, 0);
const avgRating = (mockCourses.reduce((a, c) => a + c.rating, 0) / mockCourses.length).toFixed(2);
const featuredCount = mockCourses.filter(c => c.isFeatured).length;
const totalLessons = mockCourses.reduce((a, c) => a + c.lessonCount, 0);

const summaryCards = [
  { label: "课程总数", value: mockCourses.length.toString(), unit: "门", change: `${featuredCount} 门精选课` },
  {
    label: "总学习人次",
    value: totalRatingCount.toLocaleString(),
    unit: "次",
    change: "来自全部课程",
  },
  {
    label: "平均评分",
    value: avgRating,
    unit: "分",
    change: "满分5.0",
  },
  {
    label: "总节数",
    value: totalLessons.toString(),
    unit: "节",
    change: "全部课程课时",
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
            <CardTitle className="text-base font-semibold text-slate-800">各课程学习人次</CardTitle>
            <CardDescription>按评价人数估算的各课程学习人次（条形图，数据来源：mockData）</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={courseLearningConfig} className="h-[280px]">
              <BarChart
                data={courseLearningData}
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
                  tick={{ fontSize: 10 }}
                  width={72}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="学习人次" fill="var(--color-学习人次)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
