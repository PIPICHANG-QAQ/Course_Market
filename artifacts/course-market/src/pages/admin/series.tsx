import { useState } from "react";
import { useListSeries, useListCourses, useCreateSeries, useUpdateSeries, useDeleteSeries, type SeriesResponse } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { Plus, Search, Pencil, Trash2, Layers, BookOpen, Loader2 } from "lucide-react";

const GRADES = ["小学", "初中", "高中", "全学段", "小学/初中", "初中/高中"];
const SUBJECTS = ["数学", "语文", "英语", "科学", "历史", "道德与法治", "信息技术", "美术", "综合"];
const GRADIENTS = [
  "bg-gradient-to-tr from-blue-600 to-indigo-800",
  "bg-gradient-to-tr from-emerald-600 to-teal-800",
  "bg-gradient-to-tr from-violet-600 to-purple-800",
  "bg-gradient-to-tr from-amber-500 to-orange-700",
  "bg-gradient-to-tr from-rose-500 to-pink-700",
  "bg-gradient-to-tr from-cyan-600 to-blue-800",
];

type SeriesForm = {
  title: string;
  description: string;
  subject: string;
  targetGrade: string;
  totalDuration: string;
  tags: string;
  objectives: string;
  courseIds: string[];
};

const defaultForm: SeriesForm = {
  title: "",
  description: "",
  subject: "综合",
  targetGrade: "全学段",
  totalDuration: "",
  tags: "",
  objectives: "",
  courseIds: [],
};

export default function AdminSeriesPage() {
  const queryClient = useQueryClient();
  const { data: seriesData } = useListSeries();
  const { data: courseData } = useListCourses({ limit: 200 });
  const series = seriesData ?? [];
  const allApiCourses = courseData?.data ?? [];

  const createMutation = useCreateSeries({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/series"] });
        toast({ title: "专题已创建" });
        setDialogOpen(false);
      },
      onError: () => {
        toast({ title: "创建失败", description: "请稍后重试", variant: "destructive" });
      },
    },
  });

  const updateMutation = useUpdateSeries({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/series"] });
        toast({ title: "专题已更新" });
        setDialogOpen(false);
      },
      onError: () => {
        toast({ title: "更新失败", description: "请稍后重试", variant: "destructive" });
      },
    },
  });

  const deleteMutation = useDeleteSeries({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/series"] });
        toast({ title: "专题已删除" });
        setDeleteTarget(null);
      },
      onError: () => {
        toast({ title: "删除失败", description: "请稍后重试", variant: "destructive" });
      },
    },
  });

  const [search, setSearch] = useState("");
  const [editTarget, setEditTarget] = useState<SeriesResponse | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SeriesResponse | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<SeriesForm>(defaultForm);
  const { toast } = useToast();

  const isSaving = createMutation.isPending || updateMutation.isPending;

  const filtered = series.filter(s =>
    s.title.includes(search) ||
    s.subject.includes(search) ||
    s.targetGrade.includes(search)
  );

  const openCreate = () => {
    setEditTarget(null);
    setForm(defaultForm);
    setDialogOpen(true);
  };

  const openEdit = (s: SeriesResponse) => {
    setEditTarget(s);
    setForm({
      title: s.title,
      description: s.description,
      subject: s.subject,
      targetGrade: s.targetGrade,
      totalDuration: s.totalDuration,
      tags: s.tags.join(", "),
      objectives: s.objectives.join("\n"),
      courseIds: s.courseIds,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim()) {
      toast({ title: "请填写专题名称", variant: "destructive" });
      return;
    }
    const objectives = form.objectives.split("\n").map(o => o.trim()).filter(Boolean);
    const tags = form.tags.split(/[,，]/).map(t => t.trim()).filter(Boolean);

    const body = {
      title: form.title,
      description: form.description,
      subject: form.subject,
      targetGrade: form.targetGrade,
      totalDuration: form.totalDuration,
      tags,
      courseIds: form.courseIds,
      objectives,
      courseCount: form.courseIds.length,
      coverGradient: editTarget?.coverGradient ?? GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)],
    };

    if (editTarget) {
      updateMutation.mutate({ id: editTarget.id, data: body });
    } else {
      createMutation.mutate({ data: body });
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate({ id: deleteTarget.id });
  };

  const toggleCourse = (courseId: string) => {
    setForm(f => ({
      ...f,
      courseIds: f.courseIds.includes(courseId)
        ? f.courseIds.filter(id => id !== courseId)
        : [...f.courseIds, courseId],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">专题管理</h1>
          <p className="text-slate-500 mt-1">共 {series.length} 个学习专题</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          新建专题
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="搜索专题名称、学科..."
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
                <TableHead className="pl-6">专题名称</TableHead>
                <TableHead>学科</TableHead>
                <TableHead>适用学段</TableHead>
                <TableHead>课程数</TableHead>
                <TableHead>总时长</TableHead>
                <TableHead>标签</TableHead>
                <TableHead className="text-right pr-6">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(s => (
                <TableRow key={s.id}>
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg ${s.coverGradient} flex items-center justify-center`}>
                        <Layers className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-800 text-sm">{s.title}</p>
                        <p className="text-xs text-slate-400 truncate max-w-[200px]">{s.description}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{s.subject}</TableCell>
                  <TableCell className="text-sm text-slate-500">{s.targetGrade}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-blue-600">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span className="text-sm font-medium">{s.courseCount}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{s.totalDuration}</TableCell>
                  <TableCell>
                    <div className="flex gap-1 flex-wrap">
                      {s.tags.slice(0, 2).map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs px-1.5 py-0">{tag}</Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-blue-600" onClick={() => openEdit(s)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-red-600" onClick={() => setDeleteTarget(s)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-slate-400">
                    未找到相关专题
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
            <DialogTitle>{editTarget ? "编辑专题" : "新建专题"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="sm:col-span-2 space-y-1.5">
              <Label>专题名称 *</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="请输入专题名称" />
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
              <Label>适用学段</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.targetGrade}
                onChange={e => setForm(f => ({ ...f, targetGrade: e.target.value }))}
              >
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>总时长</Label>
              <Input value={form.totalDuration} onChange={e => setForm(f => ({ ...f, totalDuration: e.target.value }))} placeholder="如：25h" />
            </div>
            <div className="space-y-1.5">
              <Label>标签（逗号分隔）</Label>
              <Input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="如：新课标, 核心素养" />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>专题简介</Label>
              <textarea
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background min-h-[72px] resize-none"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="专题简介..."
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>学习目标（每行一条）</Label>
              <textarea
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background min-h-[72px] resize-none"
                value={form.objectives}
                onChange={e => setForm(f => ({ ...f, objectives: e.target.value }))}
                placeholder="理解新课标核心理念&#10;掌握大单元设计方法"
              />
            </div>
            <div className="sm:col-span-2 space-y-2">
              <Label>包含课程（已选 {form.courseIds.length} 门）</Label>
              <div className="grid grid-cols-1 gap-1 max-h-[200px] overflow-y-auto border border-input rounded-md p-2">
                {allApiCourses.map(c => (
                  <label
                    key={c.id}
                    className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={form.courseIds.includes(c.id)}
                      onChange={() => toggleCourse(c.id)}
                      className="h-4 w-4 accent-blue-600"
                    />
                    <span className="text-sm text-slate-700 truncate">{c.title}</span>
                    <span className="text-xs text-slate-400 shrink-0">{c.subject}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="pt-2">
            <DialogClose asChild>
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editTarget ? "保存修改" : "创建专题"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除专题？</AlertDialogTitle>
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
