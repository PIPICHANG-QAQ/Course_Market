import { useState } from "react";
import { useListUsers, useListOrganizations, useCreateUser, useUpdateUser, useDeleteUser, type UserResponse } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useDict } from "@/contexts/DictContext";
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
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Search, ShieldCheck, UserCheck, UserX, Pencil, Trash2, Eye,
  BookOpen, Clock, Building2, GraduationCap, Tag, PenLine,
} from "lucide-react";
import { cn } from "@/lib/utils";

type UserForm = {
  name: string;
  email: string;
  role: "admin" | "teacher" | "creator";
  subject: string;
  school: string;
  gradeLevel: string;
  status: "active" | "inactive";
  orgId: string;
  tags: string[];
};

const defaultForm: UserForm = {
  name: "",
  email: "",
  role: "teacher",
  subject: "综合",
  school: "",
  gradeLevel: "全学段",
  status: "active",
  orgId: "",
  tags: [],
};

const AVATAR_PALETTE = [
  "bg-blue-100 text-blue-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-cyan-100 text-cyan-700",
];
const avatarColor = (id: string) => {
  const n = id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_PALETTE[n % AVATAR_PALETTE.length];
};

export default function AdminUsersPage() {
  const { getEnabledItems } = useDict();
  const subjectItems = getEnabledItems("SUBJECT");
  const gradeItems = getEnabledItems("GRADE");
  const userTagItems = getEnabledItems("USER_TAG");

  const queryClient = useQueryClient();
  const { data: userData } = useListUsers({ limit: 200 });
  const { data: orgData } = useListOrganizations({ limit: 200 });
  const users = userData?.data ?? [];
  const apiOrgs = orgData?.data ?? [];

  const invalidateUsers = () => queryClient.invalidateQueries({ queryKey: ["/api/users"] });

  const createUserMutation = useCreateUser({
    mutation: {
      onSuccess: () => { invalidateUsers(); toast({ title: "用户已添加" }); setDialogOpen(false); },
      onError: () => toast({ title: "创建失败，请重试", variant: "destructive" }),
    },
  });
  const updateUserMutation = useUpdateUser({
    mutation: {
      onSuccess: () => { invalidateUsers(); toast({ title: "用户信息已更新" }); setDialogOpen(false); },
      onError: () => toast({ title: "更新失败，请重试", variant: "destructive" }),
    },
  });
  const deleteUserMutation = useDeleteUser({
    mutation: {
      onSuccess: () => { invalidateUsers(); toast({ title: "用户已删除", variant: "destructive" }); setDeleteTarget(null); },
      onError: () => toast({ title: "删除失败，请重试", variant: "destructive" }),
    },
  });

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "teacher" | "creator">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [drawerUser, setDrawerUser] = useState<UserResponse | null>(null);
  const [editTarget, setEditTarget] = useState<UserResponse | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserResponse | null>(null);
  const [roleToggleTarget, setRoleToggleTarget] = useState<UserResponse | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<UserForm>(defaultForm);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const getOrg = (orgId: string) => apiOrgs.find(o => o.id === orgId);

  const filtered = users.filter(u => {
    const matchSearch = u.name.includes(search) || u.email.includes(search) || (u.school ?? "").includes(search);
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    const matchStatus = statusFilter === "all" || u.status === statusFilter;
    return matchSearch && matchRole && matchStatus;
  });

  const openCreate = () => {
    setEditTarget(null);
    setForm({
      ...defaultForm,
      subject: subjectItems[0]?.value ?? "综合",
      gradeLevel: gradeItems[0]?.value ?? "全学段",
    });
    setDialogOpen(true);
  };

  const openEdit = (u: UserResponse, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditTarget(u);
    setForm({
      name: u.name,
      email: u.email,
      role: u.role as "admin" | "teacher" | "creator",
      subject: u.subject ?? "综合",
      school: u.school ?? "",
      gradeLevel: u.gradeLevel ?? "全学段",
      status: u.status as "active" | "inactive",
      orgId: u.orgId ?? "",
      tags: u.tags ?? [],
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast({ title: "请填写姓名和邮箱", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      if (editTarget) {
        await updateUserMutation.mutateAsync({
          id: editTarget.id,
          data: {
            name: form.name,
            email: form.email,
            role: form.role,
            subject: form.subject || undefined,
            gradeLevel: form.gradeLevel || undefined,
            school: form.school || undefined,
            orgId: form.orgId || null,
            status: form.status,
            tags: form.tags,
          },
        });
        if (drawerUser?.id === editTarget.id) setDrawerUser(null);
      } else {
        await createUserMutation.mutateAsync({
          data: {
            name: form.name,
            email: form.email,
            password: "123456",
            role: form.role,
            avatarInitials: form.name.slice(0, 2),
            subject: form.subject || undefined,
            gradeLevel: form.gradeLevel || undefined,
            school: form.school || undefined,
            orgId: form.orgId || null,
            status: form.status,
            tags: form.tags,
          },
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteUserMutation.mutateAsync({ id: deleteTarget.id });
    if (drawerUser?.id === deleteTarget.id) setDrawerUser(null);
  };

  const toggleStatus = async (u: UserResponse, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = u.status === "active" ? "inactive" : "active";
    await updateUserMutation.mutateAsync({
      id: u.id,
      data: { status: next },
    });
    if (drawerUser?.id === u.id) setDrawerUser(null);
  };

  const ROLE_LABEL: Record<string, string> = { admin: "管理员", teacher: "教师", creator: "创作者" };
  const confirmRoleToggle = async () => {
    if (!roleToggleTarget) return;
    const newRole: "admin" | "teacher" | "creator" =
      roleToggleTarget.role === "admin" ? "teacher" :
      roleToggleTarget.role === "creator" ? "teacher" : "admin";
    await updateUserMutation.mutateAsync({
      id: roleToggleTarget.id,
      data: { role: newRole },
    });
    if (drawerUser?.id === roleToggleTarget.id) setDrawerUser(null);
    toast({ title: `已将 ${roleToggleTarget.name} 设为${ROLE_LABEL[newRole]}` });
    setRoleToggleTarget(null);
  };

  const toggleFormTag = (val: string) => {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(val) ? f.tags.filter(v => v !== val) : [...f.tags, val],
    }));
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
            <div className="flex gap-2 flex-wrap">
              {(["all", "teacher", "creator", "admin"] as const).map(r => (
                <Button
                  key={r}
                  variant={roleFilter === r ? "default" : "outline"}
                  size="sm"
                  onClick={() => setRoleFilter(r)}
                  className="text-xs"
                >
                  {r === "all" ? "全部" : r === "teacher" ? "教师" : r === "creator" ? "创作者" : "管理员"}
                </Button>
              ))}
              <Button
                variant={statusFilter === "inactive" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter(s => s === "inactive" ? "all" : "inactive")}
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
                <TableHead>所属机构</TableHead>
                <TableHead>学科 / 学段</TableHead>
                <TableHead>标签</TableHead>
                <TableHead>角色</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>注册日期</TableHead>
                <TableHead className="text-right pr-6">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(u => {
                const org = getOrg(u.orgId ?? "");
                return (
                  <TableRow
                    key={u.id}
                    className="cursor-pointer hover:bg-blue-50/30 transition-colors"
                    onClick={() => setDrawerUser(u)}
                  >
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 shrink-0">
                          <AvatarFallback className={cn("text-xs font-semibold", avatarColor(u.id))}>
                            {u.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{u.name}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {org ? (
                        <span className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                          {org.name}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-slate-600">{u.subject ?? "-"}</p>
                      <p className="text-xs text-slate-400">{u.gradeLevel ?? "-"}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {(u.tags ?? []).map(tag => {
                          const item = userTagItems.find(i => i.value === tag);
                          return (
                            <span
                              key={tag}
                              className="text-[10px] px-1.5 py-0.5 rounded-full font-medium text-white"
                              style={{ backgroundColor: item?.color ?? "#64748b" }}
                            >
                              {tag}
                            </span>
                          );
                        })}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs cursor-pointer hover:opacity-80 border",
                          u.role === "admin"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : u.role === "creator"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        )}
                        onClick={e => { e.stopPropagation(); setRoleToggleTarget(u); }}
                      >
                        {u.role === "admin"
                          ? <><ShieldCheck className="h-3 w-3 mr-1" />管理员</>
                          : u.role === "creator"
                          ? <><PenLine className="h-3 w-3 mr-1" />创作者</>
                          : "教师"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={e => toggleStatus(u, e)}
                        className={cn(
                          "flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium transition-colors",
                          u.status === "active"
                            ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                        )}
                      >
                        {u.status === "active"
                          ? <><UserCheck className="h-3 w-3" />活跃</>
                          : <><UserX className="h-3 w-3" />停用</>}
                      </button>
                    </TableCell>
                    <TableCell className="text-sm text-slate-400">{u.createdAt ? new Date(u.createdAt).toLocaleDateString("zh-CN") : "-"}</TableCell>
                    <TableCell className="text-right pr-6" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600" onClick={() => setDrawerUser(u)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600" onClick={e => openEdit(u, e)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600" onClick={e => { e.stopPropagation(); setDeleteTarget(u); }}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-slate-400">
                    未找到相关用户
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ─── Detail Drawer ─── */}
      <Sheet open={!!drawerUser} onOpenChange={open => !open && setDrawerUser(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {drawerUser && (() => {
            const org = getOrg(drawerUser.orgId ?? "");
            return (
              <>
                <SheetHeader className="pb-4 border-b border-slate-100">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-14 w-14 shrink-0">
                      <AvatarFallback className={cn("text-2xl font-bold", avatarColor(drawerUser.id))}>
                        {drawerUser.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <SheetTitle className="text-lg font-bold text-slate-900">{drawerUser.name}</SheetTitle>
                      <p className="text-sm text-slate-400">{drawerUser.email}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs border",
                            drawerUser.role === "admin"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : drawerUser.role === "creator"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-slate-50 text-slate-600 border-slate-200"
                          )}
                        >
                          {drawerUser.role === "admin"
                            ? <><ShieldCheck className="h-3 w-3 mr-1" />管理员</>
                            : drawerUser.role === "creator"
                            ? <><PenLine className="h-3 w-3 mr-1" />创作者</>
                            : "教师"}
                        </Badge>
                        <span className={cn(
                          "text-xs px-2 py-0.5 rounded-full font-medium",
                          drawerUser.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                        )}>
                          {drawerUser.status === "active" ? "活跃" : "停用"}
                        </span>
                      </div>
                    </div>
                  </div>
                </SheetHeader>

                <div className="py-4 space-y-5">
                  {/* Quick actions */}
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={() => toggleStatus(drawerUser)}>
                      {drawerUser.status === "active" ? <><UserX className="h-3.5 w-3.5" />停用账号</> : <><UserCheck className="h-3.5 w-3.5" />启用账号</>}
                    </Button>
                    <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={() => setRoleToggleTarget(drawerUser)}>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {drawerUser.role === "admin" ? "设为教师" : drawerUser.role === "creator" ? "设为教师" : "设为管理员"}
                    </Button>
                    <Button size="sm" variant="outline" className="gap-1.5 text-xs ml-auto" onClick={() => openEdit(drawerUser)}>
                      <Pencil className="h-3.5 w-3.5" />编辑
                    </Button>
                  </div>

                  {/* Learning stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs text-blue-500 mb-1">
                        <BookOpen className="h-3.5 w-3.5" />完课数
                      </div>
                      <p className="text-2xl font-bold text-blue-700">—</p>
                      <p className="text-xs text-blue-400">门课程</p>
                    </div>
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs text-indigo-500 mb-1">
                        <Clock className="h-3.5 w-3.5" />学习时长
                      </div>
                      <p className="text-2xl font-bold text-indigo-700">—</p>
                      <p className="text-xs text-indigo-400">小时</p>
                    </div>
                  </div>

                  {/* Tags */}
                  {(drawerUser.tags ?? []).length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                        <Tag className="h-3 w-3" />用户标签
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {(drawerUser.tags ?? []).map(tag => {
                          const item = userTagItems.find(i => i.value === tag);
                          return (
                            <span
                              key={tag}
                              className="text-xs px-2.5 py-0.5 rounded-full font-medium text-white"
                              style={{ backgroundColor: item?.color ?? "#64748b" }}
                            >
                              {tag}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Basic info */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide">基本信息</h3>
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 divide-y divide-slate-100">
                      <InfoRow icon={<Building2 className="h-3.5 w-3.5 text-slate-400" />} label="所属机构">
                        {org ? (
                          <span className="text-sm text-slate-700">{org.name}
                            <span className="text-xs text-slate-400 ml-1.5">({org.type})</span>
                          </span>
                        ) : <span className="text-slate-400">未分配</span>}
                      </InfoRow>
                      <InfoRow icon={<Tag className="h-3.5 w-3.5 text-slate-400" />} label="学科">
                        <span className="text-sm text-slate-700">{drawerUser.subject ?? "-"}</span>
                      </InfoRow>
                      <InfoRow icon={<GraduationCap className="h-3.5 w-3.5 text-slate-400" />} label="学段">
                        <span className="text-sm text-slate-700">{drawerUser.gradeLevel ?? "-"}</span>
                      </InfoRow>
                      <InfoRow icon={<UserCheck className="h-3.5 w-3.5 text-slate-400" />} label="注册日期">
                        <span className="text-sm text-slate-700">{drawerUser.createdAt ? new Date(drawerUser.createdAt).toLocaleDateString("zh-CN") : "-"}</span>
                      </InfoRow>
                    </div>
                  </div>

                  {/* Danger zone */}
                  <div className="pt-2 border-t border-slate-100">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 gap-1.5 w-full justify-start"
                      onClick={() => setDeleteTarget(drawerUser)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />删除用户
                    </Button>
                  </div>
                </div>
              </>
            );
          })()}
        </SheetContent>
      </Sheet>

      {/* ─── Create / Edit Dialog ─── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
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
                onChange={e => setForm(f => ({ ...f, role: e.target.value as "admin" | "teacher" | "creator" }))}
              >
                <option value="teacher">教师</option>
                <option value="creator">创作者</option>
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
              <Label>所属机构</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.orgId}
                onChange={e => setForm(f => ({ ...f, orgId: e.target.value }))}
              >
                <option value="">— 不指定机构 —</option>
                {apiOrgs.map(o => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>学校名称</Label>
              <Input value={form.school} onChange={e => setForm(f => ({ ...f, school: e.target.value }))} placeholder="所在学校（可与机构不同）" />
            </div>
            <div className="space-y-1.5">
              <Label>学科</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.subject}
                onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
              >
                {subjectItems.map(s => <option key={s.id} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>学段</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.gradeLevel}
                onChange={e => setForm(f => ({ ...f, gradeLevel: e.target.value }))}
              >
                {gradeItems.map(g => <option key={g.id} value={g.value}>{g.label}</option>)}
              </select>
            </div>
            {userTagItems.length > 0 && (
              <div className="sm:col-span-2 space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-slate-400" />
                  用户标签
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {userTagItems.map(t => {
                    const selected = form.tags.includes(t.value);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleFormTag(t.value)}
                        className={cn(
                          "text-xs px-2.5 py-1 rounded-full border font-medium transition-all",
                          selected
                            ? "border-transparent text-white shadow-sm"
                            : "border-slate-200 text-slate-500 hover:border-slate-300 bg-white"
                        )}
                        style={selected ? { backgroundColor: t.color ?? "#3b82f6" } : undefined}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="pt-2">
            <DialogClose asChild>
              <Button variant="outline">取消</Button>
            </DialogClose>
            <Button onClick={handleSave} disabled={saving}>{saving ? "保存中…" : editTarget ? "保存修改" : "添加用户"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Delete Confirm ─── */}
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

      {/* ─── Role Toggle Confirm ─── */}
      <AlertDialog open={!!roleToggleTarget} onOpenChange={open => !open && setRoleToggleTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认切换角色？</AlertDialogTitle>
            <AlertDialogDescription>
              即将将「{roleToggleTarget?.name}」的角色从
              {roleToggleTarget ? `${ROLE_LABEL[roleToggleTarget.role]}切换为${roleToggleTarget.role === "admin" ? "教师" : roleToggleTarget.role === "creator" ? "教师" : "管理员"}` : ""}，请确认此操作。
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

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 px-3 py-2.5">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <span className="text-xs text-slate-400 block">{label}</span>
        {children}
      </div>
    </div>
  );
}
