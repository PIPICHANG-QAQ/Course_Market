import { useState } from "react";
import { useListOrganizations, useListUsers, useCreateOrganization, useUpdateOrganization, useDeleteOrganization, type OrgResponse, type UserResponse } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useDict } from "@/contexts/DictContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
  Plus, Search, Building2, MapPin, Phone, Mail, Users,
  Pencil, Trash2, CheckCircle2, XCircle, Eye, Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ORG_TYPE_PALETTE = [
  "bg-sky-100 text-sky-700",
  "bg-blue-100 text-blue-700",
  "bg-indigo-100 text-indigo-700",
  "bg-violet-100 text-violet-700",
  "bg-purple-100 text-purple-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-slate-100 text-slate-600",
];

const ORG_GRAD_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-violet-500 to-purple-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-cyan-500 to-sky-600",
];

const orgGradient = (id: string) => {
  const n = id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return ORG_GRAD_COLORS[n % ORG_GRAD_COLORS.length];
};

type OrgForm = {
  name: string;
  type: string;
  province: string;
  city: string;
  address: string;
  contactName: string;
  contactPhone: string;
  email: string;
  status: string;
  note: string;
  tags: string[];
};

const defaultForm: OrgForm = {
  name: "",
  type: "完全中学",
  province: "",
  city: "",
  address: "",
  contactName: "",
  contactPhone: "",
  email: "",
  status: "active",
  note: "",
  tags: [],
};

export default function AdminOrganizationsPage() {
  const { getEnabledItems } = useDict();
  const orgTypeItems = getEnabledItems("ORG_TYPE");
  const orgTagItems = getEnabledItems("ORG_TAG");

  const getTypeColor = (type: string) => {
    const idx = orgTypeItems.findIndex(i => i.value === type);
    return ORG_TYPE_PALETTE[idx >= 0 ? idx % ORG_TYPE_PALETTE.length : 7];
  };

  const queryClient = useQueryClient();
  const { data: orgData } = useListOrganizations({ limit: 200 });
  const { data: userData } = useListUsers({ limit: 200 });
  const orgs = orgData?.data ?? [];
  const allUsers = userData?.data ?? [];

  const invalidateOrgs = () => queryClient.invalidateQueries({ queryKey: ["/api/organizations"] });

  const createOrgMutation = useCreateOrganization({
    mutation: {
      onSuccess: () => { invalidateOrgs(); toast({ title: "机构已创建" }); setDialogOpen(false); },
      onError: () => toast({ title: "创建失败，请重试", variant: "destructive" }),
    },
  });
  const updateOrgMutation = useUpdateOrganization({
    mutation: {
      onSuccess: () => { invalidateOrgs(); toast({ title: "机构信息已更新" }); setDialogOpen(false); },
      onError: () => toast({ title: "更新失败，请重试", variant: "destructive" }),
    },
  });
  const deleteOrgMutation = useDeleteOrganization({
    mutation: {
      onSuccess: () => { invalidateOrgs(); toast({ title: "机构已删除", variant: "destructive" }); setDeleteTarget(null); },
      onError: () => toast({ title: "删除失败，请重试", variant: "destructive" }),
    },
  });

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("全部");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [drawerOrg, setDrawerOrg] = useState<OrgResponse | null>(null);
  const [editTarget, setEditTarget] = useState<OrgResponse | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OrgResponse | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<OrgForm>(defaultForm);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const orgUserCount = (orgId: string) => allUsers.filter(u => u.orgId === orgId).length;
  const orgUsers = (orgId: string) => allUsers.filter(u => u.orgId === orgId);

  const filtered = orgs.filter(o => {
    const matchSearch = o.name.includes(search) || o.city.includes(search) || (o.contactName ?? "").includes(search);
    const matchType = typeFilter === "全部" || o.type === typeFilter;
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const openCreate = () => {
    setEditTarget(null);
    setForm({ ...defaultForm, type: orgTypeItems[0]?.value ?? "完全中学" });
    setDialogOpen(true);
  };

  const openEdit = (org: OrgResponse, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditTarget(org);
    setForm({
      name: org.name,
      type: org.type,
      province: org.province,
      city: org.city,
      address: org.address ?? "",
      contactName: org.contactName ?? "",
      contactPhone: org.contactPhone ?? "",
      email: org.email ?? "",
      status: org.status,
      note: org.note ?? "",
      tags: org.tags ?? [],
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: "请填写机构名称", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      if (editTarget) {
        await updateOrgMutation.mutateAsync({
          id: editTarget.id,
          data: {
            name: form.name,
            type: form.type,
            province: form.province,
            city: form.city,
            address: form.address || undefined,
            contactName: form.contactName || undefined,
            contactPhone: form.contactPhone || undefined,
            email: form.email || undefined,
            status: form.status,
            note: form.note || null,
            tags: form.tags,
          },
        });
        if (drawerOrg?.id === editTarget.id) setDrawerOrg(null);
      } else {
        await createOrgMutation.mutateAsync({
          data: {
            name: form.name,
            type: form.type,
            province: form.province,
            city: form.city,
            address: form.address || undefined,
            contactName: form.contactName || undefined,
            contactPhone: form.contactPhone || undefined,
            email: form.email || undefined,
            status: form.status,
            note: form.note || undefined,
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
    await deleteOrgMutation.mutateAsync({ id: deleteTarget.id });
    if (drawerOrg?.id === deleteTarget.id) setDrawerOrg(null);
  };

  const toggleStatus = async (org: OrgResponse, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = org.status === "active" ? "inactive" : "active";
    await updateOrgMutation.mutateAsync({
      id: org.id,
      data: { status: next, tags: org.tags },
    });
    if (drawerOrg?.id === org.id) setDrawerOrg(null);
  };

  const toggleFormTag = (val: string) => {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(val) ? f.tags.filter(v => v !== val) : [...f.tags, val],
    }));
  };

  const activeCount = orgs.filter(o => o.status === "active").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="h-6 w-6 text-blue-500" />
            机构管理
          </h1>
          <p className="text-slate-500 mt-1">
            共 {orgs.length} 个机构 · {activeCount} 个已启用 · {allUsers.length} 名用户
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          添加机构
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="搜索机构名称、城市、联系人..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              <Button
                variant={typeFilter === "全部" ? "default" : "outline"}
                size="sm"
                onClick={() => setTypeFilter("全部")}
                className="text-xs"
              >
                全部
              </Button>
              {orgTypeItems.map(t => (
                <Button
                  key={t.id}
                  variant={typeFilter === t.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTypeFilter(t.value)}
                  className="text-xs"
                >
                  {t.label}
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
                <TableHead className="pl-6">机构</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>标签</TableHead>
                <TableHead>所在地</TableHead>
                <TableHead>联系人</TableHead>
                <TableHead>用户数</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>创建日期</TableHead>
                <TableHead className="text-right pr-6">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(org => (
                <TableRow
                  key={org.id}
                  className="cursor-pointer hover:bg-blue-50/30 transition-colors"
                  onClick={() => setDrawerOrg(org)}
                >
                  <TableCell className="pl-6">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center text-white font-bold text-sm shrink-0", orgGradient(org.id))}>
                        {org.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800">{org.name}</p>
                        {org.note && <p className="text-xs text-amber-600">{org.note}</p>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", getTypeColor(org.type))}>
                      {org.type}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {org.tags.map(tag => {
                        const item = orgTagItems.find(i => i.value === tag);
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
                  <TableCell className="text-sm text-slate-600">
                    {org.province} · {org.city}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{org.contactName ?? "-"}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-slate-600">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {orgUserCount(org.id)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <button
                      onClick={e => toggleStatus(org, e)}
                      className={cn(
                        "flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium transition-colors",
                        org.status === "active"
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      )}
                    >
                      {org.status === "active"
                        ? <><CheckCircle2 className="h-3 w-3" />启用</>
                        : <><XCircle className="h-3 w-3" />停用</>}
                    </button>
                  </TableCell>
                  <TableCell className="text-sm text-slate-400">{org.createdAt ? new Date(org.createdAt).toLocaleDateString("zh-CN") : "-"}</TableCell>
                  <TableCell className="text-right pr-6" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600" onClick={() => setDrawerOrg(org)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600" onClick={e => openEdit(org, e)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600" onClick={e => { e.stopPropagation(); setDeleteTarget(org); }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-400">
                    未找到相关机构
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ─── Detail Drawer ─── */}
      <Sheet open={!!drawerOrg} onOpenChange={open => !open && setDrawerOrg(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {drawerOrg && (() => {
            const members = orgUsers(drawerOrg.id);
            return (
              <>
                <SheetHeader className="pb-4 border-b border-slate-100">
                  <div className="flex items-start gap-4">
                    <div className={cn("w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center text-white font-bold text-2xl shrink-0", orgGradient(drawerOrg.id))}>
                      {drawerOrg.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <SheetTitle className="text-lg font-bold text-slate-900 leading-tight">{drawerOrg.name}</SheetTitle>
                      <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium mt-1 inline-block", getTypeColor(drawerOrg.type))}>
                        {drawerOrg.type}
                      </span>
                    </div>
                  </div>
                </SheetHeader>

                <div className="py-4 space-y-5">
                  {/* Status + Actions */}
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full font-medium",
                      drawerOrg.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                    )}>
                      {drawerOrg.status === "active" ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      {drawerOrg.status === "active" ? "已启用" : "已停用"}
                    </div>
                    <Button size="sm" variant="outline" className="gap-1.5" onClick={() => toggleStatus(drawerOrg)}>
                      {drawerOrg.status === "active" ? "停用机构" : "启用机构"}
                    </Button>
                    <Button size="sm" variant="outline" className="gap-1.5 ml-auto" onClick={() => openEdit(drawerOrg)}>
                      <Pencil className="h-3.5 w-3.5" />编辑
                    </Button>
                  </div>

                  {/* Tags */}
                  {drawerOrg.tags.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                        <Tag className="h-3 w-3" />标签
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {drawerOrg.tags.map(tag => {
                          const item = orgTagItems.find(i => i.value === tag);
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

                  {/* Contact info */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide">联系信息</h3>
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 divide-y divide-slate-100">
                      <InfoRow icon={<MapPin className="h-3.5 w-3.5 text-slate-400" />} label="地址">
                        {drawerOrg.province} {drawerOrg.city} · {drawerOrg.address ?? ""}
                      </InfoRow>
                      <InfoRow icon={<Phone className="h-3.5 w-3.5 text-slate-400" />} label="联系人">
                        {drawerOrg.contactName ?? "-"} · {drawerOrg.contactPhone ?? "-"}
                      </InfoRow>
                      <InfoRow icon={<Mail className="h-3.5 w-3.5 text-slate-400" />} label="邮箱">
                        {drawerOrg.email ?? "-"}
                      </InfoRow>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="grid grid-cols-2 gap-3">
                    <StatCard label="创建日期" value={drawerOrg.createdAt ? new Date(drawerOrg.createdAt).toLocaleDateString("zh-CN") : "-"} />
                    <StatCard label="用户总数" value={`${members.length} 名`} accent />
                  </div>

                  {drawerOrg.note && (
                    <div className="text-sm text-amber-700 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
                      备注：{drawerOrg.note}
                    </div>
                  )}

                  {/* Member list */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                      成员列表 ({members.length})
                    </h3>
                    {members.length === 0 ? (
                      <p className="text-sm text-slate-400 text-center py-4 border-2 border-dashed border-slate-200 rounded-lg">
                        暂无成员
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {members.map(u => (
                          <div key={u.id} className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-100 bg-white hover:bg-slate-50 transition-colors">
                            <Avatar className="h-7 w-7 shrink-0">
                              <AvatarFallback className="bg-blue-100 text-blue-700 text-xs font-semibold">
                                {u.avatarInitials}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-slate-800">{u.name}</p>
                              <p className="text-xs text-slate-400">{u.email}</p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <Badge variant={u.role === "admin" ? "default" : "secondary"} className="text-[10px] h-5">
                                {u.role === "admin" ? "管理员" : "教师"}
                              </Badge>
                              <span className={cn(
                                "text-[10px] px-1.5 py-0.5 rounded-full font-medium",
                                u.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                              )}>
                                {u.status === "active" ? "活跃" : "停用"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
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
            <DialogTitle>{editTarget ? "编辑机构" : "添加机构"}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="sm:col-span-2 space-y-1.5">
              <Label>机构名称 *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="学校或机构全称" />
            </div>
            <div className="space-y-1.5">
              <Label>机构类型</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              >
                {orgTypeItems.map(t => <option key={t.id} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>状态</Label>
              <select
                className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value as "active" | "inactive" }))}
              >
                <option value="active">启用</option>
                <option value="inactive">停用</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>省份</Label>
              <Input value={form.province} onChange={e => setForm(f => ({ ...f, province: e.target.value }))} placeholder="如：北京" />
            </div>
            <div className="space-y-1.5">
              <Label>城市</Label>
              <Input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="如：北京" />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>详细地址</Label>
              <Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="街道、门牌号" />
            </div>
            <div className="space-y-1.5">
              <Label>联系人</Label>
              <Input value={form.contactName} onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))} placeholder="联系人姓名" />
            </div>
            <div className="space-y-1.5">
              <Label>联系电话</Label>
              <Input value={form.contactPhone} onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))} placeholder="座机或手机" />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>邮箱</Label>
              <Input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="机构邮箱" />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>备注</Label>
              <Input value={form.note ?? ""} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="可选备注说明" />
            </div>
            {orgTagItems.length > 0 && (
              <div className="sm:col-span-2 space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-slate-400" />
                  机构标签
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {orgTagItems.map(t => {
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
            <Button onClick={handleSave} disabled={saving}>{saving ? "保存中…" : editTarget ? "保存修改" : "添加机构"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Delete Confirm ─── */}
      <AlertDialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除机构？</AlertDialogTitle>
            <AlertDialogDescription>
              即将删除「{deleteTarget?.name}」，该机构下的 {deleteTarget ? orgUserCount(deleteTarget.id) : 0} 名用户将不再归属此机构。此操作不可撤销。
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

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 px-3 py-2.5">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <span className="text-xs text-slate-400 block">{label}</span>
        <span className="text-sm text-slate-700">{children}</span>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={cn("rounded-xl border px-4 py-3", accent ? "border-blue-100 bg-blue-50" : "border-slate-100 bg-slate-50")}>
      <p className="text-xs text-slate-400">{label}</p>
      <p className={cn("text-lg font-bold mt-0.5", accent ? "text-blue-700" : "text-slate-800")}>{value}</p>
    </div>
  );
}
