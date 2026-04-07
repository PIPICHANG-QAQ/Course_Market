import { mockCourses, mockLearningRecords } from "@/data/mockData";
import { CourseCard } from "@/components/cards/CourseCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, CheckCircle, Clock, Heart } from "lucide-react";

export default function MyLearningPage() {
  const inProgressRecords = mockLearningRecords.filter(r => !r.isCompleted && r.progress > 0);
  const completedRecords = mockLearningRecords.filter(r => r.isCompleted);
  const favoritedRecords = mockLearningRecords.filter(r => r.isFavorited);

  const getCourses = (records: typeof mockLearningRecords) => 
    records.map(r => ({
      course: mockCourses.find(c => c.id === r.courseId)!,
      progress: r.progress,
      isFavorited: r.isFavorited
    })).filter(item => item.course);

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
          <Heart className="w-6 h-6 text-rose-500 mx-auto mb-2 opacity-80" />
          <div className="text-3xl font-bold text-foreground mb-1">{favoritedRecords.length}</div>
          <div className="text-sm text-muted-foreground">收藏课程</div>
        </div>
      </div>

      <Tabs defaultValue="in-progress" className="w-full">
        <TabsList className="mb-6 bg-transparent border-b border-border/50 w-full justify-start rounded-none p-0 h-auto">
          <TabsTrigger value="in-progress" className="rounded-none py-3 px-6 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium">
            学习中 ({inProgressRecords.length})
          </TabsTrigger>
          <TabsTrigger value="favorited" className="rounded-none py-3 px-6 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium">
            已收藏 ({favoritedRecords.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="rounded-none py-3 px-6 data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none font-medium">
            已完成 ({completedRecords.length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="in-progress">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {getCourses(inProgressRecords).map(({course, progress, isFavorited}) => (
              <CourseCard key={course.id} course={course} progress={progress} isFavorited={isFavorited} />
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="favorited">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {getCourses(favoritedRecords).map(({course, progress, isFavorited}) => (
              <CourseCard key={course.id} course={course} progress={progress} isFavorited={isFavorited} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {getCourses(completedRecords).map(({course, progress, isFavorited}) => (
              <CourseCard key={course.id} course={course} progress={progress} isFavorited={isFavorited} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
