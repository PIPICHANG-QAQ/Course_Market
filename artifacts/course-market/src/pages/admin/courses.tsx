import { useState } from "react";
import { mockCourses, Course } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Pencil, Trash2, Star, CheckCircle2, Archive, FileEdit } from "lucide-react";

const SUBJECTS = ["数学", "语文", "英语", "科学", "历史", "道德与法治", "信息技术", "美术", "综合"];
const GRADES = ["小学", "初中", "高中", "全学段"];
const TYPES = ["精品课", "系列课", "工作坊", "专题讲座"];

const GRADIENTS = [
  "bg-gradient-to-br from-blue-400 to-indigo-600",
  "bg-gradient-to-br from-emerald-400 to-teal-600",
  "bg-gradient-to-br from-purple-400 to-indigo-600",
  "bg-gradient-to-br from-amber-400 to-orange-600",
  "bg-gradient-to-br from-red-400 to-rose-600",
  "bg-gradient-to-br from-cyan-400 to-blue-600",
  "bg-gradient-to-br from-indigo-400 to-blue-600",
];

type CourseForm = {
  title: string;
  instructor: string;
  instructorTitle: string;
  subject: string;
  gradeLevel: string;
  courseType: string;
  description: string;
  duration: string;
  lessonCount: string;
  isFeatured: boolean;
  isRecommended: boolean;
  tags: string;
  status: "published" | "draft" | "archived";
};

const defaultForm: CourseForm = {
  title: "",
  instructor: "",
  instructorTitle: "",
  subject: "数学",
  gradeLevel: "初中",
  courseType: "精品课",
  description: "",
  duration: "",
  lessonCount: "",
  isFeatured: false,
  isRecommended: false,
  tags: "",
  status: "published",
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>(mockCourses);
  const [search, setSearch] = useState("");
  const [editTarget, setEditTarget] = useState<Course | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<CourseForm>(defaultForm);
  const { toast } = useToast();

  const filtered = courses.filter(c =>
    c.title.includes(search) ||
    c.instructor.includes(search) ||
    c.subject.includes(search)
  );

  const openCreate = () => {
    setEditTarget(null);
    setForm(defaultForm);
    setDialogOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditTarget(course);
    setForm({
      title: course.title,
      instructor: course.instructor,
      instructorTitle: course.instructorTitle,
      subject: course.subject,
      gradeLevel: course.gradeLevel,
      courseType: course.courseType,
      description: course.description,
      duration: course.duration,
      lessonCount: String(course.lessonCount),
      isFeatured: course.isFeatured,
      isRecommended: course.isRecommended,
      tags: course.tags.join(", "),
      status: course.status,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.instructor.trim()) {
      toast({ title: "请填写必填字段", variant: "destructive" });
      return;
    }
    if (editTarget) {
      setCourses(prev => prev.map(c =>
        c.id === editTarget.id
          ? {
              ...c,
              ...form,
              lessonCount: parseInt(form.lessonCount) || c.lessonCount,
              tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
            }
          : c
      ));
      toast({ title: "课程已更新" });
    } else {
      const newCourse: Course = {
        id: `c-${Date.now()}`,
        title: form.title,
        instructor: form.instructor,
        instructorTitle: form.instructorTitle,
        subject: form.subject,
        gradeLevel: form.gradeLevel,
        courseType: form.courseType,
        description: form.description,
        duration: form.duration,
        lessonCount: parseInt(form.lessonCount) || 0,
        rating: 0,
        ratingCount: 0,
        coverGradient: GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)],
        isFeatured: form.isFeatured,
        isRecommended: form.isRecommended,
        status: form.status,
        tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
        chapters: [],
        assets: [],
        relatedCourseIds: [],
      };
      setCourses(prev => [newCourse, ...prev]);
      toast({ title: "课程已创建" });
    }
    setDialogOpen(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setCourses(prev => prev.filter(c => c.id !== deleteTarget.id));
    toast({ title: "课程已删除", variant: "destructive" });
    setDeleteTarget(null);
  };

  const subjectColors: Record<string, string> = {
    "数学": "bg-blue-100 text-blue-700",
    "语文": "bg-emerald-100 text-emerald-700",
    "英语": "bg-purple-100 text-purple-700",
    "科学": "bg-amber-100 text-amber-700",
    "历史": "bg-red-100 text-red-700",
    "综合": "bg-slate-100 text-slate-700",
    "信息技术": "bg-cyan-100 text-cyan-700",
    "美术": "bg-rose-100 text-rose-700",
    "道德与法治": "bg-pink-100 text-pink-700",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">课程管理</h1>
          <p className="text-slate-500 mt-1">共 {courses.length} 门课程</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          新建课程
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="搜索课程名称、讲师、学科..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead className="pl-6">课程名称</TableHead>
                <TableHead>讲师</TableHead>
                <TableHead>学科</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>学段</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>评分</TableHead>
                <TableHead className="text-right pr-6">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(course => (
                <TableRow key={course.id}>
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-8 rounded-full ${course.coverGradient}`} />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 text-sm truncate max-w-[200px]">{course.title}</p>
                        {course.isFeatured && (
                          <span className="text-xs text-amber-600 flex items-center gap-0.5">
                            <Star className="h-2.5 w-2.5 fill-current" />精选
                          </span>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{course.instructor}</TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${subjectColors[course.subject] || "bg-slate-100 text-slate-600"}`}>
                      {course.subject}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{course.courseType}</TableCell>
                  <TableCell className="text-sm text-slate-500">{course.gradeLevel}</TableCell>
                  <TableCell>
                    {course.status === "published" ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                        <CheckCircle2 className="h-3 w-3" />已发布
                      </span>
                    ) : course.status === "draft" ? (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
                        <FileEdit className="h-3 w-3" />草稿
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium">
                        <Archive className="h-3 w-3" />已归档
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="text-sm font-medium">{course.rating > 0 ? course.rating : "-"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-blue-600" onClick={() => openEdit(course)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-red-600" onClick={() => setDeleteTarget(course)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-400">
                    未找到相关课程
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editTarget ? "编辑课程" : "新建课程"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="sm:col-span-2 space-y-1.5">
              <Label>课程名称 *</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="请输入课程名称" />
            </div>
            <div className="space-y-1.5">
              <Label>讲师姓名 *</Label>
              <Input value={form.instructor} onChange={e => setForm(f => ({ ...f, instructor: e.target.value }))} placeholder="讲师姓名" />
            </div>
            <div className="space-y-1.5">
              <Label>讲师头衔</Label>
              <Input value={form.instructorTitle} onChange={e => setForm(f => ({ ...f, instructorTitle: e.target.value }))} placeholder="如：特级教师" />
            </div>
            <div className="space-y-1.5">
              <Label>学科</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.subject}
                onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
              >
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>学段</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.gradeLevel}
                onChange={e => setForm(f => ({ ...f, gradeLevel: e.target.value }))}
              >
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>课程类型</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.courseType}
                onChange={e => setForm(f => ({ ...f, courseType: e.target.value }))}
              >
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>总时长</Label>
              <Input value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} placeholder="如：4.5h" />
            </div>
            <div className="space-y-1.5">
              <Label>课时数</Label>
              <Input type="number" value={form.lessonCount} onChange={e => setForm(f => ({ ...f, lessonCount: e.target.value }))} placeholder="如：12" />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>标签（逗号分隔）</Label>
              <Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="如：新课标, 核心素养" />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>课程简介</Label>
              <textarea
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background min-h-[80px] resize-none"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="课程简介..."
              />
            </div>
            <div className="space-y-1.5">
              <Label>发布状态</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value as "published" | "draft" | "archived" }))}
              >
                <option value="published">已发布</option>
                <option value="draft">草稿</option>
                <option value="archived">已归档</option>
              </select>
            </div>
            <div className="space-y-1.5" />
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isFeatured"
                checked={form.isFeatured}
                onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))}
                className="h-4 w-4 accent-blue-600"
              />
              <Label htmlFor="isFeatured">设为精选课程</Label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isRecommended"
                checked={form.isRecommended}
                onChange={e => setForm(f => ({ ...f, isRecommended: e.target.checked }))}
                className="h-4 w-4 accent-blue-600"
              />
              <Label htmlFor="isRecommended">推荐给用户</Label>
            </div>
          </div>
          <DialogFooter className="pt-2">
            <DialogClose asChild>
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button onClick={handleSave}>{editTarget ? "保存修改" : "创建课程"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除课程？</AlertDialogTitle>
            <AlertDialogDescription>
              即将删除「{deleteTarget?.title}」，此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
