import { useAuth } from "@/contexts/AuthContext";
import { useLearning } from "@/contexts/LearningContext";
import { useHomepage, SectionConfig } from "@/contexts/HomepageContext";
import { useListCourses, useListSeries } from "@workspace/api-client-react";
import { CourseCard } from "@/components/cards/CourseCard";
import { SeriesCard } from "@/components/cards/SeriesCard";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, BookOpen, Compass, Award, Lightbulb, FlaskConical, History, Laptop, Scale, Palette, Layers, MessageCircle, BarChart2, Sparkles, Users, Clock } from "lucide-react";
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

export default function HomePage() {
  const { user } = useAuth();
  const { config } = useHomepage();
  const { records } = useLearning();
  const { data: courseData } = useListCourses({ limit: 200 });
  const { data: seriesList } = useListSeries();

  const allCourses = courseData?.data ?? [];
  const allSeries = seriesList ?? [];

  const inProgressRecords = records.filter(r => !r.isCompleted && r.progress > 0);
  const inProgressCourses = inProgressRecords
    .map(r => ({ course: allCourses.find(c => c.id === r.courseId), progress: r.progress }))
    .filter(i => i.course)
    .slice(0, 2);

  const recommendedCourses = config.recommendedCourseIds.length > 0
    ? config.recommendedCourseIds.map(id => allCourses.find(c => c.id === id)).filter(Boolean)
    : allCourses.filter(c => c.isRecommended).slice(0, 4);

  const hotSeriesList = config.hotSeriesIds.length > 0
    ? config.hotSeriesIds.map(id => allSeries.find(s => s.id === id)).filter(Boolean)
    : allSeries.slice(0, 3);

  const sortedSections = [...config.sections].sort((a, b) => a.order - b.order);

  const { hero } = config;

  const renderSection = (section: SectionConfig) => {
    const { id, customTitle, settings } = section;
    switch (id) {
      case "recommended_courses":
        return recommendedCourses.length > 0 ? (
          <section key="recommended_courses">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Award className="h-6 w-6 text-amber-500" /> {customTitle || "推荐课程"}
              </h2>
              <Link to="/courses" className="text-sm font-medium text-primary hover:underline flex items-center">
                探索更多课程 <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedCourses.map((course) => (
                <CourseCard key={course!.id} course={course!} />
              ))}
            </div>
          </section>
        ) : null;

      case "subject_grid":
        return (
          <section key="subject_grid" className="bg-muted/30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-12 border-y border-border/50">
            <div className="container mx-auto max-w-7xl">
              <h2 className="text-2xl font-bold tracking-tight text-foreground mb-8 text-center">{customTitle || "按学科探索"}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4">
                {["语文", "数学", "英语", "科学", "历史", "信息技术", "道德与法治", "美术"].map((subject) => (
                  <Link key={subject} to={`/courses?subject=${subject}`} className="group flex flex-col items-center justify-center p-4 rounded-2xl bg-card border border-border/50 shadow-sm hover:shadow-md hover:border-primary/50 transition-all text-center">
                    <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      {subjectIcons[subject] || <BookOpen className="h-6 w-6" />}
                    </div>
                    <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{subject}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case "hot_series":
        return hotSeriesList.length > 0 ? (
          <section key="hot_series">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Layers className="h-6 w-6 text-indigo-500" /> {customTitle || "热门专题"}
              </h2>
              <Link to="/series" className="text-sm font-medium text-primary hover:underline flex items-center">
                查看全部专题 <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {hotSeriesList.map((series) => (
                <SeriesCard key={series!.id} series={series!} />
              ))}
            </div>
          </section>
        ) : null;

      case "stats_bar": {
        const published = allCourses.filter(c => c.status === "published");
        const totalCourses = published.length;
        const totalSubjects = new Set(allCourses.map(c => c.subject)).size;
        const totalLearners = allCourses.reduce((sum, c) => sum + c.enrollCount, 0);
        const totalHours = allCourses.reduce((sum, c) => {
          const h = parseFloat(c.duration?.replace(/[^0-9.]/g, "") || "0");
          return sum + (isNaN(h) ? 0 : h);
        }, 0);
        const stats = [
          { icon: <BookOpen className="h-5 w-5" />, value: totalCourses + "+", label: "精品课程", color: "text-blue-500" },
          { icon: <Users className="h-5 w-5" />, value: totalLearners.toLocaleString() + "+", label: "学习人次", color: "text-emerald-500" },
          { icon: <Compass className="h-5 w-5" />, value: totalSubjects + "门", label: "覆盖学科", color: "text-indigo-500" },
          { icon: <Clock className="h-5 w-5" />, value: Math.round(totalHours) + "h+", label: "课程时长", color: "text-amber-500" },
        ];
        return (
          <section key="stats_bar" className="bg-muted/20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-10 border-y border-border/40">
            <div className="container mx-auto max-w-4xl">
              <h2 className="text-xl font-bold tracking-tight text-foreground mb-6 text-center flex items-center justify-center gap-2">
                <BarChart2 className="h-5 w-5 text-emerald-500" /> {customTitle || "平台数据"}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                  <div key={i} className="flex flex-col items-center justify-center p-5 rounded-2xl bg-card border border-border/50 shadow-sm">
                    <div className={`mb-2 ${stat.color}`}>{stat.icon}</div>
                    <p className={`text-2xl font-extrabold tracking-tight ${stat.color}`}>{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      }

      case "latest_courses": {
        const count = settings?.count ?? 4;
        const latestCourses = [...allCourses]
          .filter(c => c.status === "published")
          .slice(-count)
          .reverse();
        const cols = count <= 4 ? "lg:grid-cols-4" : count <= 6 ? "lg:grid-cols-3" : "lg:grid-cols-4";
        return latestCourses.length > 0 ? (
          <section key="latest_courses">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-purple-500" /> {customTitle || "最新上架"}
              </h2>
              <Link to="/courses" className="text-sm font-medium text-primary hover:underline flex items-center">
                查看全部课程 <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${cols} gap-6`}>
              {latestCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </section>
        ) : null;
      }

      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col pb-16">
      <section className="relative bg-slate-900 text-white overflow-hidden py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/20 blur-3xl"></div>
          <div className="absolute top-1/2 left-1/4 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl"></div>
        </div>
        <div className="container mx-auto relative z-10 max-w-5xl text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6"
          >
            {hero.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg sm:text-xl text-slate-300 mb-10 max-w-2xl mx-auto"
          >
            {hero.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4"
          >
            {inProgressCourses.length > 0 ? (
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 text-base">
                <Link to={`/courses/${inProgressCourses[0].course!.id}`}>
                  <Play className="mr-2 h-5 w-5" />
                  继续学习: {inProgressCourses[0].course!.title.substring(0, 10)}...
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 text-base">
                <Link to={hero.primaryBtnLink}>{hero.primaryBtnText}</Link>
              </Button>
            )}
            <Button asChild size="lg" variant="outline" className="border-slate-600 text-white hover:bg-slate-800 h-12 px-8 text-base bg-transparent backdrop-blur-sm">
              <Link to={hero.secondaryBtnLink}>{hero.secondaryBtnText}</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-16 mt-12">
        {inProgressCourses.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <Play className="h-6 w-6 text-primary" /> 继续学习
              </h2>
              <Link to="/my-learning" className="text-sm font-medium text-primary hover:underline flex items-center">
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

        {sortedSections.filter(s => s.enabled).map(s => renderSection(s))}
      </div>
    </div>
  );
}
