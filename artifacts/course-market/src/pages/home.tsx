import { useAuth } from "@/contexts/AuthContext";
import { mockCourses, mockSeries, mockLearningRecords } from "@/data/mockData";
import { CourseCard } from "@/components/cards/CourseCard";
import { SeriesCard } from "@/components/cards/SeriesCard";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, BookOpen, Compass, Award, Lightbulb, FlaskConical, History, Laptop, Scale, Palette } from "lucide-react";
import { motion } from "framer-motion";

const subjectIcons: Record<string, React.ReactNode> = {
  "语文": <BookOpen className="h-6 w-6" />,
  "数学": <Compass className="h-6 w-6" />,
  "英语": <MessageCircle className="h-6 w-6" />,
  "科学": <FlaskConical className="h-6 w-6" />,
  "历史": <History className="h-6 w-6" />,
  "信息技术": <Laptop className="h-6 w-6" />,
  "道德与法治": <Scale className="h-6 w-6" />,
  "美术": <Palette className="h-6 w-6" />,
  "综合": <Lightbulb className="h-6 w-6" />
};

import { MessageCircle } from "lucide-react";

export default function HomePage() {
  const { user } = useAuth();
  
  const inProgressRecords = mockLearningRecords.filter(r => !r.isCompleted && r.progress > 0);
  const inProgressCourses = inProgressRecords
    .map(r => ({ course: mockCourses.find(c => c.id === r.courseId), progress: r.progress }))
    .filter(i => i.course)
    .slice(0, 2);

  const recommendedCourses = mockCourses.filter(c => c.isRecommended).slice(0, 4);
  const hotSeries = mockSeries.slice(0, 3);
  const subjects = ["语文", "数学", "英语", "科学", "历史", "信息技术", "道德与法治", "美术"];

  return (
    <div className="flex flex-col pb-16">
      {/* Hero Banner */}
      <section className="relative bg-slate-900 text-white overflow-hidden py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/20 blur-3xl"></div>
          <div className="absolute top-1/2 left-1/4 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
        </div>
        <div className="container mx-auto relative z-10 max-w-5xl text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6"
          >
            专业教师的能力成长平台
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg sm:text-xl text-slate-300 mb-10 max-w-2xl mx-auto"
          >
            在这里，我们不仅提供高质量的课程视频，更提供完整的教学能力包：教案、课件、AI提示词、教学指南，助你快速落地课堂实践。
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4"
          >
            {inProgressCourses.length > 0 ? (
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 text-base">
                <Link href={`/courses/${inProgressCourses[0].course!.id}`}>
                  <Play className="mr-2 h-5 w-5" />
                  继续学习: {inProgressCourses[0].course!.title.substring(0, 10)}...
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 text-base">
                <Link href="/courses">开始探索课程</Link>
              </Button>
            )}
            <Button asChild size="lg" variant="outline" className="border-slate-600 text-white hover:bg-slate-800 h-12 px-8 text-base bg-transparent backdrop-blur-sm">
              <Link href="/series">浏览热门专题</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-16 mt-12">
        {/* Continue Learning */}
        {inProgressCourses.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Play className="h-6 w-6 text-primary" /> 继续学习
              </h2>
              <Link href="/my-learning" className="text-sm font-medium text-primary hover:underline flex items-center">
                查看全部进度 <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {inProgressCourses.map((item, idx) => (
                <div key={idx} className={idx === 1 ? "hidden md:block" : ""}>
                  <CourseCard course={item.course!} progress={item.progress} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recommended Courses */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Award className="h-6 w-6 text-amber-500" /> 推荐课程
            </h2>
            <Link href="/courses" className="text-sm font-medium text-primary hover:underline flex items-center">
              探索更多课程 <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendedCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>

        {/* Subjects Grid */}
        <section className="bg-muted/30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-12 border-y border-border/50">
          <div className="container mx-auto max-w-7xl">
            <h2 className="text-2xl font-bold tracking-tight text-foreground mb-8 text-center">按学科探索</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4">
              {subjects.map((subject) => (
                <Link key={subject} href={`/courses?subject=${subject}`} className="group flex flex-col items-center justify-center p-4 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md hover:border-primary/50 transition-all text-center">
                  <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    {subjectIcons[subject] || <BookOpen className="h-6 w-6" />}
                  </div>
                  <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{subject}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Hot Series */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Layers className="h-6 w-6 text-indigo-500" /> 热门专题
            </h2>
            <Link href="/series" className="text-sm font-medium text-primary hover:underline flex items-center">
              查看全部专题 <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {hotSeries.map((series) => (
              <SeriesCard key={series.id} series={series} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

import { Layers } from "lucide-react";
