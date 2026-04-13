import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useGetCourse, useListCourses, useListRatings, useSubmitRating, type AttachmentResponse } from "@workspace/api-client-react";
import { useLearning } from "@/contexts/LearningContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger
} from "@/components/ui/accordion";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Play, Star, Clock, BookOpen, Heart, GraduationCap, Award, Check,
  CheckCircle2, Lock, Users, ChevronLeft, FileText, Download, Target,
  Layers, Sparkles, LayoutTemplate, ClipboardList, FolderOpen, MessageSquare,
} from "lucide-react";
import { CourseCard } from "@/components/cards/CourseCard";
import { useToast } from "@/hooks/use-toast";

const levelLabels: Record<string, string> = {
  beginner: "入门级", intermediate: "进阶级", advanced: "高级", all: "全适用",
};

const CATEGORY_META: Record<string, {
  label: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  badgeClass: string;
}> = {
  template: {
    label: "模板",
    icon: FileText,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  ppt: {
    label: "PPT",
    icon: LayoutTemplate,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  prompt: {
    label: "提示词",
    icon: Sparkles,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  worksheet: {
    label: "练习表",
    icon: ClipboardList,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  reference: {
    label: "参考资料",
    icon: FolderOpen,
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

const DEFAULT_CATEGORY_META = {
  label: "文件",
  icon: FileText,
  iconBg: "bg-slate-100",
  iconColor: "text-slate-600",
  badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
};

function AttachmentRow({
  attachment,
  enrolled,
  onDownload,
}: {
  attachment: AttachmentResponse;
  enrolled: boolean;
  onDownload: (name: string) => void;
}) {
  const meta = CATEGORY_META[attachment.category] ?? DEFAULT_CATEGORY_META;
  const Icon = meta.icon;
  const canDownload = enrolled || !attachment.requiresEnrollment;

  return (
    <div className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card hover:bg-muted/20 transition-colors group">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${meta.iconBg}`}>
        <Icon className={`h-5 w-5 ${meta.iconColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-sm text-foreground">{attachment.name}</span>
          <Badge variant="outline" className={`text-xs px-1.5 py-0 font-normal ${meta.badgeClass}`}>
            {meta.label}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{attachment.description}</p>
        <p className="text-xs text-muted-foreground/60 mt-1 font-mono">
          {attachment.filename} · {attachment.size}
        </p>
      </div>
      <div className="shrink-0">
        {canDownload ? (
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs h-8 border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/60"
            onClick={() => onDownload(attachment.name)}
          >
            <Download className="h-3.5 w-3.5" />
            下载
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 text-xs h-8 border-border text-muted-foreground cursor-not-allowed opacity-60"
            disabled
          >
            <Lock className="h-3.5 w-3.5" />
            报名后可下载
          </Button>
        )}
      </div>
    </div>
  );
}

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          className="focus:outline-none"
        >
          <Star
            className={`h-8 w-8 transition-colors ${
              n <= (hover || value)
                ? "fill-amber-400 text-amber-400"
                : "text-slate-300"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const { user } = useAuth();
  const { isEnrolled, getRecord, enroll, toggleFavorite, completeLecture, hasCertificate } = useLearning();

  const { data: course, isLoading } = useGetCourse(id!);
  const { data: courseData } = useListCourses({ limit: 200 });
  const { data: courseRatings = [] } = useListRatings({ courseId: id! });
  const createRating = useSubmitRating();

  const [activeLectureId, setActiveLectureId] = useState<string | null>(null);
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false);
  const [ratingStars, setRatingStars] = useState(5);
  const [ratingComment, setRatingComment] = useState("");

  if (isLoading) {
    return <div className="container mx-auto py-20 text-center text-muted-foreground">加载中...</div>;
  }

  if (!course) {
    return (
      <div className="container mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">课程未找到</h2>
        <Button asChild><Link to="/courses">返回课程列表</Link></Button>
      </div>
    );
  }

  const record = getRecord(course.id);
  const enrolled = isEnrolled(course.id);
  const hasCert = hasCertificate(course.id);
  const allCourses = courseData?.data ?? [];
  const relatedCourses = (course.relatedCourseIds ?? [])
    .map(rid => allCourses.find(c => c.id === rid))
    .filter(Boolean);
  const alreadyRated = user ? courseRatings.some(r => r.userId === user.id) : false;

  const allLectures = course.sections.flatMap(s => s.lectures);
  const totalLectures = allLectures.length;
  const activeLecture = activeLectureId
    ? allLectures.find(l => l.id === activeLectureId)
    : allLectures[0];
  const activeSection = activeLecture
    ? course.sections.find(s => s.lectures.some(l => l.id === activeLecture.id))
    : course.sections[0];

  const isCompleted = (lId: string) => record?.completedLectureIds.includes(lId) ?? false;

  const requiredIds = course.requiredLectureIds ?? [];
  const meetsCompletionCriteria = requiredIds.length === 0
    ? (record?.isCompleted ?? false)
    : requiredIds.every(rid => record?.completedLectureIds.includes(rid) ?? false);

  const canSubmitRating = enrolled && meetsCompletionCriteria && !alreadyRated;

  const handleEnroll = async () => {
    const ok = await enroll(course.id);
    if (ok) {
      toast({ title: "已成功报名，开始学习吧！" });
      if (allLectures[0]) setActiveLectureId(allLectures[0].id);
    }
  };

  const handleMarkComplete = () => {
    if (!activeLecture || !enrolled) return;
    completeLecture(course.id, activeLecture.id, totalLectures);
    const next = allLectures[allLectures.indexOf(activeLecture) + 1];
    if (next) setActiveLectureId(next.id);
    toast({ title: "讲次已完成！" });
  };

  const handleSubmitRating = () => {
    if (!user) return;
    createRating.mutate(
      { data: { courseId: course.id, stars: ratingStars, comment: ratingComment || undefined } },
      {
        onSuccess: () => {
          setRatingDialogOpen(false);
          toast({ title: "评分已提交，感谢您的反馈！" });
        },
      }
    );
  };

  const handleDownload = (name: string) => {
    toast({ title: `开始下载「${name}」` });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-slate-900 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-4">
            <Link to="/courses" className="hover:text-white flex items-center gap-1">
              <ChevronLeft className="h-4 w-4" />课程广场
            </Link>
            <span>/</span>
            <span className="text-white truncate">{course.title}</span>
          </div>
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge className="bg-primary/80 text-white border-none text-xs">{course.subject}</Badge>
                <Badge variant="outline" className="border-slate-600 text-slate-300 text-xs">{course.gradeLevel}</Badge>
                <Badge variant="outline" className="border-slate-600 text-slate-300 text-xs">{course.courseType}</Badge>
                <Badge variant="outline" className="border-slate-600 text-slate-300 text-xs">{levelLabels[course.level] ?? course.level}</Badge>
              </div>
              <h1 className="text-2xl lg:text-3xl font-bold leading-tight mb-3">{course.title}</h1>
              <p className="text-slate-300 text-base leading-relaxed mb-4">{course.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-bold text-amber-400">{course.rating}</span>
                  <span className="text-slate-400">({course.ratingCount.toLocaleString()} 条评价)</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Users className="h-4 w-4" />
                  <span>{course.enrollCount.toLocaleString()} 人已报名</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Clock className="h-4 w-4" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-300">
                  <BookOpen className="h-4 w-4" />
                  <span>{totalLectures} 讲次</span>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4 text-sm text-slate-300">
                <div className="w-7 h-7 rounded-full bg-primary/30 flex items-center justify-center text-primary font-bold text-xs">
                  {course.instructor.charAt(0)}
                </div>
                <span className="font-medium text-white">{course.instructor}</span>
                {course.instructorTitle && <span className="text-slate-400">{course.instructorTitle}</span>}
              </div>
            </div>
            <div className="lg:w-[340px] shrink-0">
              <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-xl">
                <div className={`${course.coverGradient} aspect-video flex items-center justify-center relative group cursor-pointer`}
                  onClick={() => { if (enrolled && allLectures[0]) setActiveLectureId(allLectures[0].id); }}>
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />
                  <div className="w-16 h-16 rounded-full bg-white/25 backdrop-blur-md flex items-center justify-center relative z-10 group-hover:scale-110 transition-transform">
                    <Play className="h-7 w-7 ml-1 fill-white" />
                  </div>
                  {allLectures.find(l => l.isFree) && (
                    <div className="absolute bottom-3 left-3 bg-black/70 rounded px-2 py-0.5 text-xs z-10">免费试看</div>
                  )}
                </div>
                <div className="p-5 space-y-4">
                  {record && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-300">学习进度</span>
                        <span className="text-primary">{record.progress}%</span>
                      </div>
                      <Progress value={record.progress} className="h-1.5 bg-slate-700" />
                    </div>
                  )}
                  {enrolled ? (
                    <Button className="w-full h-11" onClick={() => activeLecture && setActiveLectureId(activeLecture.id)}>
                      <Play className="h-4 w-4 mr-2" />
                      {record?.progress ? "继续学习" : "开始学习"}
                    </Button>
                  ) : (
                    <Button className="w-full h-11" onClick={handleEnroll}>
                      <GraduationCap className="h-4 w-4 mr-2" />立即报名学习
                    </Button>
                  )}
                  <Button variant="outline" className="w-full border-slate-600 text-slate-300 hover:text-white hover:border-slate-400"
                    onClick={async () => { const wasFav = record?.isFavorited; const ok = await toggleFavorite(course.id); if (ok) toast({ title: wasFav ? "已取消收藏" : "已收藏课程" }); }}>
                    <Heart className={`mr-2 h-4 w-4 ${record?.isFavorited ? 'fill-rose-500 text-rose-500' : ''}`} />
                    {record?.isFavorited ? '取消收藏' : '收藏课程'}
                  </Button>
                  {hasCert && course.certificate?.enabled && (
                    <Link to={`/certificate/${course.id}`} className="block">
                      <Button variant="outline" className="w-full border-amber-500/50 text-amber-400 hover:text-amber-300 hover:border-amber-400">
                        <Award className="h-4 w-4 mr-2" />查看结业证书
                      </Button>
                    </Link>
                  )}
                  {canSubmitRating && (
                    <Button
                      variant="outline"
                      className="w-full border-violet-500/50 text-violet-400 hover:text-violet-300 hover:border-violet-400"
                      onClick={() => setRatingDialogOpen(true)}
                    >
                      <Star className="h-4 w-4 mr-2" />提交课程评分
                    </Button>
                  )}
                  {alreadyRated && (
                    <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />您已完成评分，感谢！
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col xl:flex-row gap-8">
          <div className="flex-1 min-w-0 space-y-6">
            {enrolled && activeLecture && (
              <div className="bg-slate-900 rounded-xl overflow-hidden">
                <div className={`${course.coverGradient} aspect-video relative flex flex-col items-center justify-center text-white`}>
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="relative z-10 text-center px-6">
                    <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4">
                      <Play className="h-8 w-8 ml-1 fill-white" />
                    </div>
                    <p className="text-lg font-semibold">{activeLecture.title}</p>
                    {activeSection && <p className="text-sm text-white/70 mt-1">{activeSection.title}</p>}
                    {activeLecture.videoFilename && (
                      <p className="text-xs text-white/50 mt-2">{activeLecture.videoFilename}</p>
                    )}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-black/60 px-2 py-1 rounded text-xs font-mono z-10">
                    {activeLecture.duration}
                  </div>
                </div>
                <div className="p-4 flex items-center justify-between bg-slate-800">
                  <div>
                    <p className="font-semibold text-white text-sm">{activeLecture.title}</p>
                    {activeSection && <p className="text-xs text-slate-400 mt-0.5">{activeSection.title}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    {activeLecture.materials.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        {activeLecture.materials.map(m => (
                          <button key={m.id} className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs px-2.5 py-1.5 rounded transition-colors">
                            <Download className="h-3 w-3" />{m.filename}
                          </button>
                        ))}
                      </div>
                    )}
                    {isCompleted(activeLecture.id) ? (
                      <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-medium">
                        <CheckCircle2 className="h-4 w-4" />已完成
                      </div>
                    ) : (
                      <Button size="sm" className="bg-primary" onClick={handleMarkComplete}>
                        <Check className="h-4 w-4 mr-1" />标记完成
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="w-full justify-start border-b border-border/50 rounded-none bg-transparent h-auto p-0 mb-6">
                {(["overview", "curriculum", "instructor"] as const).map((t, i) => (
                  <TabsTrigger key={t} value={t} className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none py-3 px-5 text-sm font-medium">
                    {["课程概述", "大纲目录", "讲师简介"][i]}
                  </TabsTrigger>
                ))}
                {course.attachments.length > 0 && (
                  <TabsTrigger value="attachments" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none py-3 px-5 text-sm font-medium">
                    课程资料
                    <span className="ml-1.5 text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-normal">
                      {course.attachments.length}
                    </span>
                  </TabsTrigger>
                )}
                <TabsTrigger value="reviews" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none py-3 px-5 text-sm font-medium">
                  课程评价
                  {courseRatings.length > 0 && (
                    <span className="ml-1.5 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full font-normal">
                      {courseRatings.length}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-0 space-y-6">
                <div className="bg-card border border-border/50 rounded-xl p-6 space-y-4">
                  <h3 className="font-bold text-lg flex items-center gap-2"><Target className="h-5 w-5 text-primary" />学完本课程，你将能够</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(course.whatYouLearn ?? []).map((item, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {(course.requirements ?? []).length > 0 && (
                  <div className="bg-card border border-border/50 rounded-xl p-6 space-y-3">
                    <h3 className="font-bold text-base">学习前提</h3>
                    <ul className="space-y-2">
                      {(course.requirements ?? []).map((r, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="text-primary mt-0.5">•</span>{r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {(course.targetAudience ?? []).length > 0 && (
                  <div className="bg-card border border-border/50 rounded-xl p-6 space-y-3">
                    <h3 className="font-bold text-base">适合哪些人学习</h3>
                    <ul className="space-y-2">
                      {(course.targetAudience ?? []).map((a, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <span className="text-primary mt-0.5">•</span>{a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="curriculum" className="mt-0">
                <div className="bg-card border border-border/50 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <Layers className="h-5 w-5 text-primary" />
                    <h3 className="font-bold text-base">课程大纲</h3>
                    <span className="text-xs text-muted-foreground ml-auto">
                      {course.sections.length} 章节 · {totalLectures} 讲次 · {course.duration}
                    </span>
                  </div>
                  {requiredIds.length > 0 && (
                    <div className="flex items-center gap-2 text-xs text-violet-600 bg-violet-50 border border-violet-200 rounded-lg px-3 py-2 mb-4">
                      <Award className="h-3.5 w-3.5 shrink-0" />
                      结课标准：需完成 {requiredIds.length} 个「必修」讲次后方可提交评分
                    </div>
                  )}
                  <Accordion type="multiple" defaultValue={course.sections.map(s => s.id)} className="space-y-2">
                    {course.sections.map(section => (
                      <AccordionItem key={section.id} value={section.id} className="border border-border/40 rounded-lg overflow-hidden">
                        <AccordionTrigger className="px-4 py-3 hover:no-underline bg-muted/30 hover:bg-muted/50">
                          <div className="flex items-center gap-2 flex-1 text-left">
                            <span className="font-medium text-sm">{section.title}</span>
                            <span className="text-xs text-muted-foreground ml-auto mr-2">{section.lectures.length} 讲次</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-0 py-0">
                          {section.lectures.map(lec => (
                            <button
                              key={lec.id}
                              className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/30 transition-colors border-t border-border/30 first:border-t-0 ${activeLecture?.id === lec.id && enrolled ? 'bg-primary/5 text-primary' : ''}`}
                              onClick={() => {
                                if (enrolled || lec.isFree) setActiveLectureId(lec.id);
                                else { enroll(course.id); setActiveLectureId(lec.id); }
                              }}
                            >
                              {isCompleted(lec.id) ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                              ) : enrolled || lec.isFree ? (
                                <Play className="h-4 w-4 text-primary shrink-0" />
                              ) : (
                                <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                              )}
                              <span className="text-sm flex-1">{lec.title}</span>
                              {lec.isFree && !enrolled && (
                                <Badge className="text-xs bg-amber-100 text-amber-700 border-amber-200 px-1.5 py-0">免费</Badge>
                              )}
                              {requiredIds.includes(lec.id) && (
                                <Badge className="text-xs bg-violet-100 text-violet-700 border-violet-200 px-1.5 py-0">必修</Badge>
                              )}
                              {lec.materials.length > 0 && (
                                <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                              )}
                              <span className="text-xs text-muted-foreground font-mono">{lec.duration}</span>
                            </button>
                          ))}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </TabsContent>

              <TabsContent value="instructor" className="mt-0">
                <div className="bg-card border border-border/50 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-2xl shrink-0">
                      {course.instructor.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{course.instructor}</h3>
                      {course.instructorTitle && <p className="text-primary text-sm mt-0.5 font-medium">{course.instructorTitle}</p>}
                      {course.instructorBio && <p className="text-muted-foreground text-sm mt-3 leading-relaxed">{course.instructorBio}</p>}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {course.attachments.length > 0 && (
                <TabsContent value="attachments" className="mt-0">
                  <div className="bg-card border border-border/50 rounded-xl p-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <Download className="h-5 w-5 text-primary" />
                      <h3 className="font-bold text-base">课程资料</h3>
                      <span className="text-xs text-muted-foreground ml-auto">
                        共 {course.attachments.length} 个文件
                      </span>
                    </div>

                    {!enrolled && (
                      <div className="flex items-center justify-between gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Lock className="h-4 w-4 text-blue-500 shrink-0" />
                          <p className="text-sm text-blue-700">
                            报名后即可下载全部 <span className="font-semibold">{course.attachments.filter(a => a.requiresEnrollment).length}</span> 个课程资料
                          </p>
                        </div>
                        <Button size="sm" className="shrink-0" onClick={handleEnroll}>立即报名</Button>
                      </div>
                    )}

                    <div className="space-y-3">
                      {course.attachments.map(att => (
                        <AttachmentRow key={att.id} attachment={att} enrolled={enrolled} onDownload={handleDownload} />
                      ))}
                    </div>
                  </div>
                </TabsContent>
              )}

              <TabsContent value="reviews" className="mt-0">
                <div className="bg-card border border-border/50 rounded-xl p-5 space-y-5">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    <h3 className="font-bold text-base">课程评价</h3>
                    {courseRatings.length > 0 && (
                      <span className="text-xs text-muted-foreground ml-auto">{courseRatings.length} 条评价</span>
                    )}
                  </div>

                  {canSubmitRating && (
                    <div className="flex items-center justify-between gap-3 bg-violet-50 border border-violet-200 rounded-xl px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-violet-800">您已完成结课标准</p>
                        <p className="text-xs text-violet-600 mt-0.5">分享您的学习体验，帮助更多人选课</p>
                      </div>
                      <Button
                        size="sm"
                        className="bg-violet-600 hover:bg-violet-700 shrink-0"
                        onClick={() => setRatingDialogOpen(true)}
                      >
                        <Star className="h-3.5 w-3.5 mr-1" />提交评分
                      </Button>
                    </div>
                  )}

                  {courseRatings.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Star className="h-10 w-10 mx-auto mb-3 opacity-20" />
                      <p className="font-medium">暂无评价</p>
                      <p className="text-sm mt-1">完成课程后成为第一位评价者</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {courseRatings.map((r, i) => (
                        <div key={i} className="border border-border/40 rounded-xl p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                                {r.authorName.charAt(0)}
                              </div>
                              <span className="font-medium text-sm">{r.authorName}</span>
                            </div>
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map(n => (
                                <Star key={n} className={`h-3.5 w-3.5 ${n <= r.stars ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
                              ))}
                            </div>
                          </div>
                          {r.comment && (
                            <p className="text-sm text-muted-foreground leading-relaxed pl-10">{r.comment}</p>
                          )}
                          <p className="text-xs text-muted-foreground/60 pl-10">
                            {new Date(r.createdAt).toLocaleDateString("zh-CN")}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            {relatedCourses.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-bold text-lg">相关推荐</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedCourses.map(c => (
                    <CourseCard key={c!.id} course={c!} />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="w-full xl:w-[320px] shrink-0 hidden xl:block">
            <div className="sticky top-24">
              <div className="bg-card border border-border/50 rounded-xl overflow-hidden">
                <div className="p-4 border-b border-border/50 bg-muted/30">
                  <h3 className="font-semibold text-sm">课程大纲</h3>
                  {record && (
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{record.completedLectureIds.length} / {totalLectures} 讲次</span>
                        <span className="text-primary font-medium">{record.progress}%</span>
                      </div>
                      <Progress value={record.progress} className="h-1.5" />
                    </div>
                  )}
                </div>
                <div className="overflow-y-auto max-h-[calc(100vh-200px)]">
                  {course.sections.map(section => (
                    <div key={section.id}>
                      <div className="px-4 py-2.5 bg-muted/20 border-b border-border/30 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        {section.title}
                      </div>
                      {section.lectures.map(lec => (
                        <button
                          key={lec.id}
                          onClick={() => (enrolled || lec.isFree) ? setActiveLectureId(lec.id) : handleEnroll()}
                          className={`w-full flex items-start gap-2.5 px-4 py-2.5 text-left hover:bg-muted/30 border-b border-border/20 last:border-b-0 transition-colors
                            ${activeLecture?.id === lec.id ? 'bg-primary/5 border-l-2 border-l-primary' : ''}`}
                        >
                          <div className="shrink-0 mt-0.5">
                            {isCompleted(lec.id) ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                            ) : enrolled || lec.isFree ? (
                              <Play className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-xs leading-tight ${activeLecture?.id === lec.id ? 'text-primary font-medium' : 'text-foreground'}`}>
                              {lec.title}
                              {requiredIds.includes(lec.id) && (
                                <span className="ml-1 text-violet-600">●</span>
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5 font-mono">{lec.duration}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>提交课程评分</DialogTitle>
          </DialogHeader>
          <div className="space-y-5 py-2">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-3">您对本课程的综合评价</p>
              <div className="flex justify-center">
                <StarRating value={ratingStars} onChange={setRatingStars} />
              </div>
              <p className="text-sm font-medium text-amber-600 mt-2">
                {["", "非常差", "较差", "一般", "不错", "非常好"][ratingStars]}
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">评语（选填）</label>
              <Textarea
                placeholder="分享您的学习感受，帮助其他教师做出选择..."
                value={ratingComment}
                onChange={e => setRatingComment(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRatingDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmitRating} disabled={ratingStars === 0}>
              <Star className="h-4 w-4 mr-1.5" />提交评分
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
