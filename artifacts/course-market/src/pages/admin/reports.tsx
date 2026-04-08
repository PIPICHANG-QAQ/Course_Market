import { useMemo } from "react";
import { useListCourses } from "@workspace/api-client-react";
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

export default function AdminReportsPage() {
  const { data: courseData } = useListCourses({ limit: 200 });
  const allCourses = courseData?.data ?? [];

  const subjectBarData = useMemo(() =>
    Object.entries(
      allCourses.reduce((acc, c) => {
        acc[c.subject] = (acc[c.subject] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    )
      .map(([subject, count]) => ({ subject, 课程数: count }))
      .sort((a, b) => b.课程数 - a.课程数),
    [allCourses]
  );

  const subjectBarConfig: ChartConfig = {
    课程数: { label: "课程数", color: "hsl(217, 91%, 60%)" },
  };

  const courseTypePieData = useMemo(() =>
    Object.entries(
      allCourses.reduce((acc, c) => {
        acc[c.courseType] = (acc[c.courseType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([name, value]) => ({ name, value })),
    [allCourses]
  );

  const courseTypePieConfig: ChartConfig = useMemo(() =>
    Object.fromEntries(
      courseTypePieData.map((d, i) => [
        d.name,
        { label: d.name, color: PIE_COLORS[i % PIE_COLORS.length] },
      ])
    ),
    [courseTypePieData]
  );

  const courseLearningData = useMemo(() =>
    [...allCourses]
      .sort((a, b) => b.ratingCount - a.ratingCount)
      .slice(0, 8)
      .map(c => ({
        name: c.title.length > 8 ? c.title.slice(0, 8) + "…" : c.title,
        学习人次: c.ratingCount,
        报名人数: c.enrollCount,
      })),
    [allCourses]
  );

  const courseLearningConfig: ChartConfig = {
    学习人次: { label: "学习人次", color: "hsl(217, 91%, 60%)" },
    报名人数: { label: "报名人数", color: "hsl(142, 71%, 45%)" },
  };

  const ratingDistData = useMemo(() => {
    const buckets = [
      { range: "4.5-5.0", count: 0 },
      { range: "4.0-4.4", count: 0 },
      { range: "3.5-3.9", count: 0 },
      { range: "3.0-3.4", count: 0 },
      { range: "<3.0", count: 0 },
    ];
    allCourses.forEach(c => {
      if (c.rating >= 4.5) buckets[0].count++;
      else if (c.rating >= 4.0) buckets[1].count++;
      else if (c.rating >= 3.5) buckets[2].count++;
      else if (c.rating >= 3.0) buckets[3].count++;
      else buckets[4].count++;
    });
    return buckets;
  }, [allCourses]);

  const ratingDistConfig: ChartConfig = {
    count: { label: "课程数", color: "hsl(38, 92%, 50%)" },
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">数据报表</h1>
        <p className="text-slate-500 mt-1">平台课程与用户学习数据分析</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">各学科课程分布</CardTitle>
            <CardDescription>按学科统计课程数量</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={subjectBarConfig} className="h-[300px] w-full">
              <BarChart data={subjectBarData} layout="vertical" margin={{ left: 60, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="subject" type="category" width={60} tick={{ fontSize: 12 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="课程数" fill="var(--color-课程数)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">课程类型占比</CardTitle>
            <CardDescription>按类型分析课程构成</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={courseTypePieConfig} className="h-[300px] w-full">
              <PieChart>
                <Pie data={courseTypePieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  {courseTypePieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">课程学习热度 TOP 8</CardTitle>
            <CardDescription>学习人次 & 报名数对比</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={courseLearningConfig} className="h-[300px] w-full">
              <BarChart data={courseLearningData} margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="学习人次" fill="var(--color-学习人次)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="报名人数" fill="var(--color-报名人数)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">课程评分分布</CardTitle>
            <CardDescription>评分区间课程统计</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={ratingDistConfig} className="h-[300px] w-full">
              <BarChart data={ratingDistData} margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
