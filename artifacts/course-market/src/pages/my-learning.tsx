import { Link } from "react-router-dom";
import { mockCourses } from "@/data/mockData";
import { useLearning } from "@/contexts/LearningContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen, CheckCircle, Clock, Heart, Award, GraduationCap, Play,
  Star, Trash2, ArrowRight,
} from "lucide-react";

export default function MyLearningPage() {
  const { records, toggleFavorite } = useLearning();

  const inProgressRecords = records.filter(r => !r.isCompleted && r.progress > 0);
  const completedRecords = records.filter(r => r.isCompleted);
  const favoritedRecords = records.filter(r => r.isFavorited);

  const getCourse = (courseId: string) => mockCourses.find(c => c.id === courseId);

  const certificateCourses = completedRecords
    .map(r => ({ record: r, course: getCourse(r.courseId) }))
    .filter(x => x.course?.certificate.enabled);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">我的学习</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div className="bg-card p-6 rounded-xl border border-border/50 shadow-sm text-center">
          <Clock className="w-6 h-6 text-primary mx-auto mb-2 opacity-80" />
          <div className="text-3xl font-bold text-foreground mb-1">12</div>
          <div className="text-sm text-muted-foreground">学习天数</div>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border/50 shadow-sm text-center">
          <BookOpen className="w-6 h-6 text-blue-500 mx-auto mb-2 opacity-80" />
          <div className="text-3xl font-bold text-foreground mb-1">{inProgressRecords.length}</div>
          <div className="text-sm text-muted-foreground">学习中课程</div>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border/50 shadow-sm text-center">
          <CheckCircle className="w-6 h-6 text-emerald-500 mx-auto mb-2 opacity-80" />
          <div className="text-3xl font-bold text-foreground mb-1">{completedRecords.length}</div>
          <div className="text-sm text-muted-foreground">已完成课程</div>
        </div>
        <div className="bg-card p-6 rounded-xl border border-border/50 shadow-sm text-center">
          <Award className="w-6 h-6 text-amber-500 mx-auto mb-2 opacity-80" />
          <div className="text-3xl font-bold text-foreground mb-1">{certificateCourses.length}</div>
          <div className="text-sm text-muted-foreground">获得证书</div>
        </div>
      </div>

      <Tabs defaultValue="in-progress" className="w-full">
        <TabsList className="mb-6 bg-transparent border-b border-border/50 w-full justify-start rounded-none p-0 h-auto">
          <TabsTrigger value="in-progress" className="rounded-none py-3 px-6 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium">
            学习中 ({inProgressRecords.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="rounded-none py-3 px-6 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium">
            已完成 ({completedRecords.length})
          </TabsTrigger>
          <TabsTrigger value="certificates" className="rounded-none py-3 px-6 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium">
            我的证书 ({certificateCourses.length})
          </TabsTrigger>
          <TabsTrigger value="favorited" className="rounded-none py-3 px-6 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium">
            <Heart className="h-3.5 w-3.5 mr-1.5 inline-block" />
            收藏 ({favoritedRecords.length})
          </TabsTrigger>
        </TabsList>

        {/* ── 学习中 ── */}
        <TabsContent value="in-progress">
          {inProgressRecords.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">还没有正在学习的课程</p>
              <Button asChild className="mt-4"><Link to="/courses">浏览课程</Link></Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {inProgressRecords.map(r => {
                const course = getCourse(r.courseId);
                if (!course) return null;
                return (
                  <div key={r.courseId} className="relative group">
                    <Link to={`/courses/${course.id}`}>
                      <div className="bg-card border border-border/50 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                        <div className={`h-28 ${course.coverGradient} relative flex items-center justify-center`}>
                          <div className="absolute inset-0 bg-black/20" />
                          <div className="w-10 h-10 rounded-full bg-white/25 flex items-center justify-center z-10 group-hover:scale-110 transition-transform">
                            <Play className="h-5 w-5 ml-0.5 fill-white" />
                          </div>
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-sm line-clamp-2 mb-1">{course.title}</h3>
                          <p className="text-xs text-muted-foreground mb-3">{course.instructor}</p>
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">进度</span>
                              <span className="text-primary font-medium">{r.progress}%</span>
                            </div>
                            <Progress value={r.progress} className="h-1.5" />
                            <p className="text-xs text-muted-foreground">{r.completedLectureIds.length} / {course.sections.reduce((a, s) => a + s.lectures.length, 0)} 讲次</p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ── 已完成 ── */}
        <TabsContent value="completed">
          {completedRecords.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <CheckCircle className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">还没有完成的课程</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedRecords.map(r => {
                const course = getCourse(r.courseId);
                if (!course) return null;
                return (
                  <div key={r.courseId} className="relative">
                    <Link to={`/courses/${course.id}`}>
                      <div className="bg-card border border-border/50 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                        <div className={`h-28 ${course.coverGradient} relative flex items-center justify-center`}>
                          <div className="absolute inset-0 bg-black/20" />
                          <div className="w-10 h-10 rounded-full bg-white/25 flex items-center justify-center z-10">
                            <CheckCircle className="h-5 w-5 fill-white text-white" />
                          </div>
                          <Badge className="absolute top-2 right-2 bg-emerald-500 text-white text-xs border-none">已完成</Badge>
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-sm line-clamp-2 mb-1">{course.title}</h3>
                          <p className="text-xs text-muted-foreground mb-3">{course.instructor}</p>
                          <Progress value={100} className="h-1.5" />
                        </div>
                      </div>
                    </Link>
                    {course.certificate.enabled && (
                      <div className="mt-2">
                        <Link to={`/certificate/${course.id}`}>
                          <Button size="sm" variant="outline" className="w-full gap-1.5 text-xs border-amber-200 text-amber-700 hover:bg-amber-50">
                            <Award className="h-3.5 w-3.5" />查看证书
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ── 我的证书 ── */}
        <TabsContent value="certificates">
          {certificateCourses.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Award className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">还没有获得证书</p>
              <p className="text-sm mt-1">完成课程后即可获得结业证书</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {certificateCourses.map(({ course }) => {
                if (!course) return null;
                return (
                  <Link key={course.id} to={`/certificate/${course.id}`}>
                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-5 hover:shadow-md transition-shadow cursor-pointer">
                      <div className="flex items-start gap-3">
                        <div className="bg-amber-100 p-3 rounded-xl">
                          <Award className="h-7 w-7 text-amber-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-amber-900 text-sm">{course.certificate.title || course.title}</p>
                          <p className="text-xs text-amber-700 mt-1">{course.instructor}</p>
                          <div className="flex items-center gap-1.5 mt-2">
                            <GraduationCap className="h-3.5 w-3.5 text-amber-500" />
                            <span className="text-xs text-amber-600">点击查看证书</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ── 收藏管理 ── */}
        <TabsContent value="favorited">
          {favoritedRecords.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-muted-foreground">
              <div className="h-16 w-16 rounded-full bg-rose-50 flex items-center justify-center">
                <Heart className="h-8 w-8 text-rose-300" />
              </div>
              <div className="text-center">
                <p className="font-medium text-foreground">还没有收藏任何课程</p>
                <p className="text-sm mt-1">点击课程卡片上的心形图标即可收藏</p>
              </div>
              <Button asChild variant="outline" className="mt-2 gap-2">
                <Link to="/courses">
                  <BookOpen className="h-4 w-4" />
                  浏览课程
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">
                  共收藏了 <span className="font-semibold text-foreground">{favoritedRecords.length}</span> 门课程
                </p>
              </div>

              <div className="space-y-3">
                {favoritedRecords.map(r => {
                  const course = getCourse(r.courseId);
                  if (!course) return null;
                  const totalLectures = course.sections.reduce((a, s) => a + s.lectures.length, 0);
                  const isEnrolled = r.progress > 0 || r.isCompleted;

                  return (
                    <div
                      key={r.courseId}
                      className="bg-card border border-border/50 rounded-xl overflow-hidden flex gap-0 hover:shadow-sm transition-shadow group"
                    >
                      {/* Gradient thumbnail */}
                      <Link
                        to={`/courses/${course.id}`}
                        className={`shrink-0 w-28 sm:w-36 ${course.coverGradient} relative flex items-center justify-center`}
                      >
                        <div className="absolute inset-0 bg-black/15 group-hover:bg-black/25 transition-colors" />
                        <div className="w-9 h-9 rounded-full bg-white/25 flex items-center justify-center z-10 group-hover:scale-110 transition-transform">
                          <Play className="h-4 w-4 ml-0.5 fill-white" />
                        </div>
                      </Link>

                      {/* Course info */}
                      <div className="flex-1 min-w-0 p-4 flex flex-col justify-between gap-2">
                        <div>
                          <Link to={`/courses/${course.id}`} className="block">
                            <h3 className="font-semibold text-sm sm:text-base line-clamp-2 text-foreground group-hover:text-primary transition-colors leading-snug">
                              {course.title}
                            </h3>
                          </Link>
                          <p className="text-xs text-muted-foreground mt-1">
                            {course.instructor}
                            {course.instructorTitle && (
                              <span className="opacity-70"> · {course.instructorTitle}</span>
                            )}
                          </p>
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <Badge variant="secondary" className="text-xs px-2 py-0 h-5">
                              {course.subject}
                            </Badge>
                            <Badge variant="secondary" className="text-xs px-2 py-0 h-5">
                              {course.gradeLevel}
                            </Badge>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              <span className="font-medium text-foreground">{course.rating}</span>
                              <span className="opacity-60">({course.ratingCount})</span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span>{course.duration}</span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <BookOpen className="h-3 w-3" />
                              <span>{totalLectures}节</span>
                            </div>
                          </div>
                        </div>

                        {/* Progress bar if enrolled */}
                        {isEnrolled && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-muted-foreground">学习进度</span>
                              <span className="text-primary font-medium">{r.isCompleted ? 100 : r.progress}%</span>
                            </div>
                            <Progress value={r.isCompleted ? 100 : r.progress} className="h-1.5" />
                          </div>
                        )}
                      </div>

                      {/* Right-side action buttons */}
                      <div className="flex flex-col items-end justify-between p-3 gap-2 shrink-0">
                        <button
                          onClick={() => toggleFavorite(course.id)}
                          title="取消收藏"
                          className="h-8 w-8 rounded-full flex items-center justify-center bg-rose-50 hover:bg-rose-100 transition-colors group/heart"
                        >
                          <Heart className="h-4 w-4 fill-rose-500 text-rose-500 group-hover/heart:scale-110 transition-transform" />
                        </button>

                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="text-xs gap-1 whitespace-nowrap"
                        >
                          <Link to={`/courses/${course.id}`}>
                            {isEnrolled ? (
                              <>
                                <Play className="h-3 w-3" />继续学习
                              </>
                            ) : (
                              <>
                                <ArrowRight className="h-3 w-3" />去学习
                              </>
                            )}
                          </Link>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Batch clear hint */}
              <div className="pt-2 border-t border-border/50 flex items-center justify-between">
                <p className="text-xs text-muted-foreground">点击红心图标可取消收藏单门课程</p>
                <Button asChild variant="ghost" size="sm" className="text-xs gap-1.5 text-primary">
                  <Link to="/courses">
                    <BookOpen className="h-3.5 w-3.5" />发现更多课程
                  </Link>
                </Button>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
