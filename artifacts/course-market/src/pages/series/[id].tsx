import { useParams } from "wouter";
import { mockSeries, mockCourses, mockLearningRecords } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Play, CheckCircle2, Circle, Clock, BookOpen, Layers } from "lucide-react";
import { Link } from "wouter";

export default function SeriesDetailPage() {
  const { id } = useParams<{ id: string }>();
  const series = mockSeries.find(s => s.id === id);
  
  if (!series) return <div className="p-20 text-center text-xl">专题未找到</div>;

  const seriesCourses = series.courseIds.map(cid => mockCourses.find(c => c.id === cid)!).filter(Boolean);

  return (
    <div className="flex flex-col min-h-screen bg-muted/20">
      <section className={`relative text-white py-20 px-4 ${series.coverGradient} overflow-hidden`}>
        <div className="absolute inset-0 bg-black/20 mix-blend-overlay"></div>
        <div className="container mx-auto relative z-10 max-w-4xl text-center">
          <Badge className="bg-white/20 text-white hover:bg-white/30 mb-6 border-none">{series.targetGrade} · {series.subject}</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold mb-6 tracking-tight">{series.title}</h1>
          <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto mb-10">
            {series.description}
          </p>
          <div className="flex items-center justify-center gap-6 text-sm font-medium text-white/80 mb-8 bg-black/20 w-fit mx-auto px-6 py-3 rounded-full backdrop-blur-md">
            <span className="flex items-center gap-2"><BookOpen className="w-4 h-4" /> {series.courseCount} 门必修课</span>
            <span className="w-1 h-1 rounded-full bg-white/50"></span>
            <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> 总时长 {series.totalDuration}</span>
          </div>
          <Button size="lg" className="bg-white text-primary hover:bg-slate-100 font-semibold px-8 h-12">
            开始系列学习
          </Button>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-card border border-border/50 rounded-2xl p-8 mb-12 shadow-sm">
          <h2 className="text-xl font-bold mb-6 text-foreground flex items-center gap-2">
            <CheckCircle2 className="text-emerald-500 w-6 h-6" /> 学习目标
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {series.objectives.map((obj, i) => (
              <div key={i} className="flex items-start gap-3 bg-muted/40 p-4 rounded-xl">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary font-bold text-xs shrink-0">{i+1}</span>
                <span className="text-foreground leading-relaxed">{obj}</span>
              </div>
            ))}
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-8 text-foreground flex items-center gap-2">
          <Layers className="text-primary w-6 h-6" /> 学习路径
        </h2>
        
        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[23px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-border before:to-border/20">
          {seriesCourses.map((course, idx) => {
            const record = mockLearningRecords.find(r => r.courseId === course.id);
            const isCompleted = record?.progress === 100;
            const inProgress = record && record.progress > 0 && record.progress < 100;
            
            return (
              <div key={course.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-background bg-muted shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 shadow-sm relative">
                  {isCompleted ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> : <span className="text-muted-foreground font-bold">{idx + 1}</span>}
                </div>
                
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-4 rounded-2xl border border-border/50 bg-card shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="font-normal text-xs">{course.courseType}</Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> {course.duration}</span>
                  </div>
                  <h3 className="font-bold text-lg mb-2 text-foreground">{course.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{course.description}</p>
                  
                  {record ? (
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>进度 {record.progress}%</span>
                      </div>
                      <Progress value={record.progress} className="h-1.5" />
                    </div>
                  ) : null}
                  
                  <Button asChild variant={inProgress ? "default" : "outline"} className="w-full h-9 text-sm">
                    <Link href={`/courses/${course.id}`}>
                      {inProgress ? "继续学习" : isCompleted ? "重新复习" : "开始学习"}
                    </Link>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
