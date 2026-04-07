import { useState } from "react";
import { mockAdminUsers, AdminUser } from "@/data/adminUsers";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Plus, Search, Pencil, Trash2, ShieldCheck, UserCheck, UserX } from "lucide-react";

const SUBJECTS = ["数学", "语文", "英语", "科学", "历史", "道德与法治", "信息技术", "美术", "综合"];
const GRADES = ["小学", "初中", "高中", "全学段"];

type UserForm = {
  name: string;
  email: string;
  role: "admin" | "teacher";
  subject: string;
  school: string;
  gradeLevel: string;
  status: "active" | "inactive";
};

const defaultForm: UserForm = {
  name: "",
  email: "",
  role: "teacher",
  subject: "综合",
  school: "",
  gradeLevel: "全学段",
  status: "active",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>(mockAdminUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "teacher">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [editTarget, setEditTarget] = useState<AdminUser | null>(null);
  const [roleToggleTarget, setRoleToggleTarget] = useState<AdminUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<UserForm>(defaultForm);
  const { toast } = useToast();

  const filtered = users.filter(u => {
    const matchSearch = u.name.includes(search) || u.email.includes(search) || u.school.includes(search);
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    const matchStatus = statusFilter === "all" || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const openCreate = () => {
    setEditTarget(null);
    setForm(defaultForm);
    setDialogOpen(true);
  };

  const openEdit = (u: AdminUser) => {
    setEditTarget(u);
    setForm({
      name: u.name,
      email: u.email,
      role: u.role,
      subject: u.subject,
      school: u.school,
      gradeLevel: u.gradeLevel,
      status: u.status,
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast({ title: "请填写姓名和邮箱", variant: "destructive" });
      return;
    }
    if (editTarget) {
      setUsers(prev => prev.map(u =>
        u.id === editTarget.id ? { ...u, ...form } : u
      ));
      toast({ title: "用户信息已更新" });
    } else {
      const initials = form.name.charAt(0);
      const newUser: AdminUser = {
        id: `user-${Date.now()}`,
        avatarInitials: initials,
        joinedAt: new Date().toISOString().split("T")[0],
        coursesCompleted: 0,
        learningHours: 0,
        ...form,
      };
      setUsers(prev => [newUser, ...prev]);
      toast({ title: "用户已添加" });
    }
    setDialogOpen(false);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setUsers(prev => prev.filter(u => u.id !== deleteTarget.id));
    toast({ title: "用户已删除", variant: "destructive" });
    setDeleteTarget(null);
  };

  const toggleStatus = (u: AdminUser) => {
    setUsers(prev => prev.map(user =>
      user.id === u.id ? { ...user, status: user.status === "active" ? "inactive" : "active" } : user
    ));
    toast({ title: u.status === "active" ? "账号已停用" : "账号已启用" });
  };

  const confirmRoleToggle = () => {
    if (!roleToggleTarget) return;
    const newRole = roleToggleTarget.role === "admin" ? "teacher" : "admin";
    setUsers(prev => prev.map(user =>
      user.id === roleToggleTarget.id ? { ...user, role: newRole } : user
    ));
    toast({ title: `已将 ${roleToggleTarget.name} 设为${newRole === "admin" ? "管理员" : "教师"}` });
    setRoleToggleTarget(null);
  };

  const activeCount = users.filter(u => u.status === "active").length;
  const adminCount = users.filter(u => u.role === "admin").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">用户管理</h1>
          <p className="text-slate-500 mt-1">
            共 {users.length} 名用户 · {activeCount} 名活跃 · {adminCount} 名管理员
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          添加用户
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="搜索姓名、邮箱、学校..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              {(["all", "teacher", "admin"] as const).map(r => (
                <Button
                  key={r}
                  variant={roleFilter === r ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRoleFilter(r)}
                  className="text-xs"
                >
                  {r === "all" ? "全部" : r === "teacher" ? "教师" : "管理员"}
                </Button>
              ))}
              <Button
                variant={statusFilter === "inactive" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(statusFilter === "inactive" ? "all" : "inactive")}
                className="text-xs"
              >
                已停用
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead className="pl-6">用户</TableHead>
                <TableHead>学校</TableHead>
                <TableHead>学科 / 学段</TableHead>
                <TableHead>角色</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>完课数</TableHead>
                <TableHead>学时</TableHead>
                <TableHead>注册日期</TableHead>
                <TableHead className="text-right pr-6">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(u => (
                <TableRow key={u.id}>
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">
                          {u.avatarInitials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-slate-800">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[140px] truncate">{u.school}</TableCell>
                  <TableCell>
                    <p className="text-sm text-slate-600">{u.subject}</p>
                    <p className="text-xs text-slate-400">{u.gradeLevel}</p>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={u.role === "admin" ? "default" : "secondary"}
                      className="text-xs cursor-pointer"
                      onClick={() => setRoleToggleTarget(u)}
                    >
                      {u.role === "admin" ? (
                        <><ShieldCheck className="h-3 w-3 mr-1" />管理员</>
                      ) : "教师"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <button
                      onClick={() => toggleStatus(u)}
                      className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium transition-colors ${
                        u.status === "active"
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {u.status === "active" ? (
                        <><UserCheck className="h-3 w-3" />活跃</>
                      ) : (
                        <><UserX className="h-3 w-3" />停用</>
                      )}
                    </button>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{u.coursesCompleted}</TableCell>
                  <TableCell className="text-sm text-slate-600">{u.learningHours}h</TableCell>
                  <TableCell className="text-sm text-slate-400">{u.joinedAt}</TableCell>
                  <TableCell className="text-right pr-6">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-blue-600" onClick={() => openEdit(u)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-red-600" onClick={() => setDeleteTarget(u)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-400">
                    未找到相关用户
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editTarget ? "编辑用户" : "添加用户"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label>姓名 *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="用户姓名" />
            </div>
            <div className="space-y-1.5">
              <Label>邮箱 *</Label>
              <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="邮箱地址" />
            </div>
            <div className="space-y-1.5">
              <Label>角色</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value as "admin" | "teacher" }))}
              >
                <option value="teacher">教师</option>
                <option value="admin">管理员</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>状态</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value as "active" | "inactive" }))}
              >
                <option value="active">活跃</option>
                <option value="inactive">停用</option>
              </select>
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>学校</Label>
              <Input value={form.school} onChange={e => setForm(f => ({ ...f, school: e.target.value }))} placeholder="所在学校" />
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
          </div>
          <DialogFooter className="pt-2">
            <DialogClose asChild>
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button onClick={handleSave}>{editTarget ? "保存修改" : "添加用户"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除用户？</AlertDialogTitle>
            <AlertDialogDescription>
              即将删除用户「{deleteTarget?.name}」（{deleteTarget?.email}），此操作不可撤销。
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

      <AlertDialog open={!!roleToggleTarget} onOpenChange={open => !open && setRoleToggleTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认切换角色？</AlertDialogTitle>
            <AlertDialogDescription>
              即将将「{roleToggleTarget?.name}」的角色从
              {roleToggleTarget?.role === "admin" ? "管理员切换为教师" : "教师切换为管理员"}，
              请确认此操作。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRoleToggle}>确认切换</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
