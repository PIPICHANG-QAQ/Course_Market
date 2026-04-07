import { useParams, Link } from "wouter";
import { mockCourses, mockLearningRecords } from "@/data/mockData";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Star, Clock, BookOpen, Heart, Layers, GraduationCap, PackageOpen, LayoutTemplate } from "lucide-react";
import { LessonList } from "@/components/LessonList";
import { AssetCard } from "@/components/cards/AssetCard";
import { CourseCard } from "@/components/cards/CourseCard";

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  
  const course = mockCourses.find(c => c.id === id);
  const record = mockLearningRecords.find(r => r.courseId === id);
  
  if (!course) {
    return (
      <div className="container mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">课程未找到</h2>
        <Button asChild><Link href="/courses">返回课程列表</Link></Button>
      </div>
    );
  }

  const relatedCourses = mockCourses.filter(c => course.relatedCourseIds.includes(c.id));

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
      {/* Main Content (Left) */}
      <div className="w-full lg:w-[65%] space-y-8 min-w-0">
        
        {/* Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 mb-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-none">{course.subject}</Badge>
            <Badge variant="secondary" className="bg-muted text-muted-foreground border-none">{course.gradeLevel}</Badge>
            <Badge variant="secondary" className="bg-muted text-muted-foreground border-none">{course.courseType}</Badge>
          </div>
          <h1 className="text-3xl font-bold text-foreground leading-tight tracking-tight">{course.title}</h1>
          <p className="text-lg text-muted-foreground">{course.description}</p>
          <div className="flex items-center gap-3 text-sm text-foreground pt-2">
            <div className="font-semibold">{course.instructor}</div>
            <div className="w-1 h-1 rounded-full bg-border"></div>
            <div className="text-muted-foreground">{course.instructorTitle}</div>
          </div>
        </div>

        {/* Video Player Placeholder */}
        <div className={`w-full aspect-video rounded-xl overflow-hidden relative shadow-lg ${course.coverGradient} flex flex-col items-center justify-center text-white group cursor-pointer`}>
          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
          <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center relative z-10 group-hover:scale-110 transition-transform">
            <Play className="h-8 w-8 ml-1 fill-white" />
          </div>
          <span className="absolute bottom-4 right-4 bg-black/60 px-2 py-1 rounded text-xs backdrop-blur-sm z-10 font-mono">
            {course.duration}
          </span>
        </div>

        <Tabs defaultValue="assets" className="w-full">
          <TabsList className="w-full justify-start border-b border-border/50 rounded-none bg-transparent h-auto p-0 mb-6">
            <TabsTrigger value="assets" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none py-3 px-6 text-base font-medium">配套能力包</TabsTrigger>
            <TabsTrigger value="catalog" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none py-3 px-6 text-base font-medium">课程目录</TabsTrigger>
            <TabsTrigger value="guide" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none py-3 px-6 text-base font-medium">教学应用</TabsTrigger>
          </TabsList>
          
          <TabsContent value="assets" className="mt-0">
            {/* HERO SECTION: Capability Package */}
            <div className="bg-primary/5 border border-primary/10 rounded-xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-primary/10 p-2 rounded-lg">
                  <PackageOpen className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">完整能力包资源</h3>
                  <p className="text-sm text-muted-foreground mt-1">包含教案、课件、提示词等 {course.assets.length} 份核心教学资料</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {course.assets.map(asset => (
                  <AssetCard key={asset.id} asset={asset} />
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="catalog" className="mt-0 space-y-6">
            <div className="bg-card border border-border/50 rounded-xl p-6">
              <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" /> 课程目录
              </h3>
              <LessonList chapters={course.chapters} progress={record?.progress} />
            </div>
          </TabsContent>

          <TabsContent value="guide" className="mt-0">
            <div className="bg-card border border-border/50 rounded-xl p-6 sm:p-8 prose prose-slate dark:prose-invert max-w-none">
              <h3 className="flex items-center gap-2 not-prose mb-6 text-lg font-bold text-foreground">
                <LayoutTemplate className="h-5 w-5 text-primary" /> 教学应用说明
              </h3>
              <p>本课程的设计初衷是帮助教师快速将理念转化为课堂实践。为了达到最佳学习效果，建议您按照以下路径进行应用：</p>
              <h4>1. 理论认知 (观看视频)</h4>
              <p>在开始设计您的课堂之前，请先完整观看课程视频，重点理解核心概念与实施框架。您可以在观看过程中结合配套的<strong>《学习笔记导图》</strong>进行记录。</p>
              <h4>2. 资源本地化 (修改配套资料)</h4>
              <p>下载能力包中的<strong>教案模板</strong>和<strong>PPT课件</strong>。这些资料经过精心设计，留有充分的空白供您结合本班学生的实际情况进行修改和补充。特别注意修改其中的"驱动性问题"或"情境创设"部分，使其更贴近您学生的真实生活。</p>
              <h4>3. 教学实施与评价 (使用评价工具)</h4>
              <p>在课堂上实施时，请利用能力包提供的<strong>《学生探究手册》</strong>引导学生活动，并在课程结束时使用配套的<strong>《表现评价量表》</strong>对学生进行多维度的形成性评价。</p>
            </div>
          </TabsContent>
        </Tabs>

        {/* Related Courses */}
        {relatedCourses.length > 0 && (
          <div className="pt-8 border-t border-border/50 mt-8">
            <h3 className="text-xl font-bold text-foreground mb-6">相关推荐</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedCourses.map(c => (
                <CourseCard key={c.id} course={c} compact />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sidebar (Right) */}
      <div className="w-full lg:w-[35%] shrink-0">
        <div className="sticky top-24 space-y-6">
          {/* Main Action Card */}
          <Card className="overflow-hidden border-border/50 shadow-md">
            <div className={`h-32 ${course.coverGradient}`}></div>
            <CardContent className="p-6 -mt-8 relative bg-card pt-8">
              <div className="absolute top-0 right-6 -translate-y-1/2 w-16 h-16 bg-card rounded-full flex items-center justify-center border-4 border-card shadow-sm">
                <GraduationCap className="h-8 w-8 text-primary" />
              </div>
              
              <div className="flex items-center gap-1 mb-6 text-sm font-medium">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                <span className="text-lg">{course.rating}</span>
                <span className="text-muted-foreground font-normal ml-1">({course.ratingCount} 人已评)</span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-muted/50 p-3 rounded-lg text-center">
                  <div className="text-muted-foreground text-xs mb-1">总时长</div>
                  <div className="font-semibold text-foreground flex items-center justify-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {course.duration}
                  </div>
                </div>
                <div className="bg-muted/50 p-3 rounded-lg text-center">
                  <div className="text-muted-foreground text-xs mb-1">课时数</div>
                  <div className="font-semibold text-foreground flex items-center justify-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" /> {course.lessonCount}节
                  </div>
                </div>
              </div>

              {record ? (
                <div className="space-y-4 mb-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium">
                      <span>学习进度</span>
                      <span className="text-primary">{record.progress}%</span>
                    </div>
                    <Progress value={record.progress} className="h-2" />
                  </div>
                  <Button className="w-full h-12 text-base" size="lg">
                    继续学习
                  </Button>
                </div>
              ) : (
                <Button className="w-full h-12 text-base mb-6" size="lg">
                  加入学习
                </Button>
              )}

              <Button variant="outline" className="w-full" onClick={(e) => e.preventDefault()}>
                <Heart className={`mr-2 h-4 w-4 ${record?.isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
                {record?.isFavorited ? '取消收藏' : '收藏课程'}
              </Button>
            </CardContent>
          </Card>

          {/* Instructor Bio Card */}
          <Card className="border-border/50">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 text-foreground">授课讲师</h3>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg shrink-0">
                  {course.instructor.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-foreground">{course.instructor}</div>
                  <div className="text-sm text-primary mb-2">{course.instructorTitle}</div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    在教育领域深耕多年，致力于课程设计与教学法创新，主导并参与了多项省市级教育课题研究。
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Tags */}
          <Card className="border-border/50">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 text-foreground">课程标签</h3>
              <div className="flex flex-wrap gap-2">
                {course.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="font-normal bg-muted">
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
