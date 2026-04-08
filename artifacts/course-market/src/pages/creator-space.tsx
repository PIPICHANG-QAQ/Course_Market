import { useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import type { CourseListItem } from "@workspace/api-client-react";
import { useCreatorCourses } from "@/contexts/CreatorCoursesContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Pencil, Trash2, GraduationCap } from "lucide-react";
import AdminCourseEditor from "./admin/course-editor";

const BASE = "/creator-space";

const statusConfig: Record<string, { label: string; className: string }> = {
  published: { label: "已发布", className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  draft: { label: "草稿", className: "bg-amber-100 text-amber-700 border-amber-200" },
  archived: { label: "已归档", className: "bg-slate-100 text-slate-600 border-slate-200" },
};

export default function CreatorCoursesListPage() {
  const { user } = useAuth();
  const { id } = useParams<{ id?: string }>();
  const { toast } = useToast();
  const { courses, refetch } = useCreatorCourses();
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CourseListItem | null>(null);

  if (!user || user.role !== "creator") return <Navigate to="/home" replace />;

  const isEditing = !!id;

  const handleSave = async () => {
    await refetch();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await fetch(`/api/courses/${deleteTarget.id}`, { method: "DELETE", credentials: "include" });
      toast({ title: `已删除课程「${deleteTarget.title}」` });
      await refetch();
    } catch {
      toast({ title: "删除失败", variant: "destructive" });
    }
    setDeleteTarget(null);
  };

  const filtered = courses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.instructor.toLowerCase().includes(search.toLowerCase()) ||
    c.subject.includes(search)
  );

  if (isEditing) {
    return <AdminCourseEditor allCourses={courses} onSave={handleSave} basePath={`${BASE}/courses`} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">我的课程</h1>
          <p className="text-sm text-muted-foreground">共 {courses.length} 门课程</p>
        </div>
        <Button asChild className="gap-2 bg-violet-600 hover:bg-violet-700">
          <Link to={`${BASE}/new`}><Plus className="h-4 w-4" />上传新课程</Link>
        </Button>
      </div>

      <div className="bg-card border border-border/50 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="搜索课程名称、讲师或学科…" value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px]">课程</TableHead>
                <TableHead>学科 / 学段</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">报名</TableHead>
                <TableHead className="text-right">评分</TableHead>
                <TableHead className="text-right">讲次</TableHead>
                <TableHead className="text-right w-[100px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-16 text-muted-foreground">
                    <GraduationCap className="h-10 w-10 mx-auto mb-3 opacity-20" />
                    <p>暂无课程</p>
                  </TableCell>
                </TableRow>
              )}
              {filtered.map(course => {
                const sc = statusConfig[course.status] ?? statusConfig.draft;
                return (
                  <TableRow key={course.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg shrink-0 ${course.coverGradient}`} />
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate max-w-[220px]">{course.title}</p>
                          <p className="text-xs text-muted-foreground">{course.instructor}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-medium">{course.subject}</span>
                        <span className="text-xs text-muted-foreground">{course.gradeLevel}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${sc.className}`}>
                        {sc.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-sm">{course.enrollCount.toLocaleString()}</TableCell>
                    <TableCell className="text-right text-sm">
                      <span className="text-amber-500 font-medium">★ {course.rating.toFixed(1)}</span>
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">{course.lessonCount}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" asChild>
                          <Link to={`${BASE}/courses/${course.id}`}><Pencil className="h-3.5 w-3.5" /></Link>
                        </Button>
                        <Button
                          variant="ghost" size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(course)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除课程</AlertDialogTitle>
            <AlertDialogDescription>
              即将删除「{deleteTarget?.title}」，此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
