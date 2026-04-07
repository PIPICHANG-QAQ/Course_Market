import { useState } from "react";
import { useDict } from "@/contexts/DictContext";
import { DictGroup, Dict, DictItem } from "@/data/dictData";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Database,
  Plus,
  Pencil,
  Trash2,
  ChevronRight,
  Layers,
  Tag,
  ArrowUp,
  ArrowDown,
  FolderOpen,
  Circle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type EditingGroup = Partial<DictGroup> & { isNew?: boolean };
type EditingDict = Partial<Dict> & { isNew?: boolean };
type EditingItem = Partial<DictItem> & { isNew?: boolean };

export default function AdminDictionaryPage() {
  const {
    groups, dicts,
    getDictsByGroup, getDictItems,
    addGroup, updateGroup, deleteGroup,
    addDict, updateDict, deleteDict,
    addItem, updateItem, deleteItem, reorderItems,
  } = useDict();
  const { toast } = useToast();

  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id ?? "");
  const [selectedDictId, setSelectedDictId] = useState<string>("");

  const [groupDialog, setGroupDialog] = useState<{ open: boolean; data: EditingGroup }>({
    open: false, data: {},
  });
  const [dictDialog, setDictDialog] = useState<{ open: boolean; data: EditingDict }>({
    open: false, data: {},
  });
  const [itemDialog, setItemDialog] = useState<{ open: boolean; data: EditingItem }>({
    open: false, data: {},
  });
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean; kind: "group" | "dict" | "item"; id: string; name: string; dictId?: string;
  } | null>(null);

  const selectedGroup = groups.find(g => g.id === selectedGroupId);
  const groupDicts = getDictsByGroup(selectedGroupId);
  const selectedDict = dicts.find(d => d.id === selectedDictId);
  const dictItems = selectedDict ? getDictItems(selectedDict.code) : [];

  const handleSelectGroup = (gId: string) => {
    setSelectedGroupId(gId);
    setSelectedDictId("");
  };

  const openNewGroup = () =>
    setGroupDialog({ open: true, data: { isNew: true, name: "", description: "", sort: groups.length + 1 } });

  const openEditGroup = (g: DictGroup) =>
    setGroupDialog({ open: true, data: { ...g } });

  const saveGroup = () => {
    const { isNew, ...data } = groupDialog.data;
    if (!data.name?.trim()) { toast({ title: "请输入项目名称", variant: "destructive" }); return; }
    if (isNew) {
      addGroup({ name: data.name!, description: data.description ?? "", sort: data.sort ?? 1 });
      toast({ title: "字典项目已创建" });
    } else {
      updateGroup(data.id!, { name: data.name!, description: data.description, sort: data.sort });
      toast({ title: "字典项目已更新" });
    }
    setGroupDialog({ open: false, data: {} });
  };

  const openNewDict = () =>
    setDictDialog({
      open: true,
      data: { isNew: true, groupId: selectedGroupId, name: "", code: "", description: "", usedIn: [], items: [] },
    });

  const openEditDict = (d: Dict) =>
    setDictDialog({ open: true, data: { ...d, usedIn: [...d.usedIn] } });

  const saveDict = () => {
    const { isNew, ...data } = dictDialog.data;
    if (!data.name?.trim()) { toast({ title: "请输入字典名称", variant: "destructive" }); return; }
    if (!data.code?.trim()) { toast({ title: "请输入字典编码", variant: "destructive" }); return; }
    if (isNew) {
      addDict({
        groupId: data.groupId!,
        name: data.name!,
        code: data.code!.toUpperCase(),
        description: data.description ?? "",
        usedIn: data.usedIn ?? [],
        items: [],
      });
      toast({ title: "字典已创建" });
    } else {
      updateDict(data.id!, {
        name: data.name!,
        code: data.code!.toUpperCase(),
        description: data.description,
        usedIn: data.usedIn,
      });
      toast({ title: "字典已更新" });
    }
    setDictDialog({ open: false, data: {} });
  };

  const openNewItem = () =>
    setItemDialog({
      open: true,
      data: { isNew: true, label: "", value: "", sort: dictItems.length + 1, enabled: true, description: "" },
    });

  const openEditItem = (item: DictItem) =>
    setItemDialog({ open: true, data: { ...item } });

  const saveItem = () => {
    const { isNew, ...data } = itemDialog.data;
    if (!data.label?.trim()) { toast({ title: "请输入显示名称", variant: "destructive" }); return; }
    if (!data.value?.trim()) { toast({ title: "请输入字典值", variant: "destructive" }); return; }
    if (isNew) {
      addItem(selectedDictId, {
        label: data.label!,
        value: data.value!,
        sort: data.sort ?? dictItems.length + 1,
        enabled: data.enabled ?? true,
        description: data.description,
        color: data.color,
      });
      toast({ title: "字典项已添加" });
    } else {
      updateItem(selectedDictId, data.id!, {
        label: data.label!,
        value: data.value!,
        sort: data.sort!,
        enabled: data.enabled!,
        description: data.description,
        color: data.color,
      });
      toast({ title: "字典项已更新" });
    }
    setItemDialog({ open: false, data: {} });
  };

  const confirmDelete = () => {
    if (!deleteDialog) return;
    const { kind, id, dictId } = deleteDialog;
    if (kind === "group") {
      deleteGroup(id);
      if (selectedGroupId === id) { setSelectedGroupId(groups[0]?.id ?? ""); setSelectedDictId(""); }
      toast({ title: "字典项目已删除" });
    } else if (kind === "dict") {
      deleteDict(id);
      if (selectedDictId === id) setSelectedDictId("");
      toast({ title: "字典已删除" });
    } else {
      deleteItem(dictId!, id);
      toast({ title: "字典项已删除" });
    }
    setDeleteDialog(null);
  };

  const moveItem = (item: DictItem, dir: -1 | 1) => {
    const sorted = [...dictItems];
    const idx = sorted.findIndex(i => i.id === item.id);
    if (idx + dir < 0 || idx + dir >= sorted.length) return;
    const swapped = [...sorted];
    [swapped[idx], swapped[idx + dir]] = [swapped[idx + dir], swapped[idx]];
    const reindexed = swapped.map((it, i) => ({ ...it, sort: i + 1 }));
    reorderItems(selectedDictId, reindexed);
  };

  const totalItems = dicts.reduce((a, d) => a + d.items.length, 0);
  const enabledItems = dicts.reduce((a, d) => a + d.items.filter(i => i.enabled).length, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">字典管理</h1>
          <p className="text-sm text-slate-500 mt-0.5">全平台数据字典中枢，统一管理所有枚举、标签与下拉选项</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "字典项目", value: groups.length, icon: FolderOpen, color: "text-blue-600 bg-blue-50" },
          { label: "字典数量", value: dicts.length, icon: Database, color: "text-violet-600 bg-violet-50" },
          { label: "字典项总数", value: totalItems, icon: Layers, color: "text-green-600 bg-green-50" },
          { label: "已启用项", value: enabledItems, icon: Circle, color: "text-orange-600 bg-orange-50" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
            <div className={cn("p-2.5 rounded-lg", color)}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-4 items-start">
        <div className="col-span-3 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4 text-slate-500" />
              <span className="text-sm font-semibold text-slate-700">字典项目</span>
            </div>
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={openNewGroup}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="divide-y divide-slate-100">
            {groups.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-8">暂无项目</p>
            )}
            {groups.map(g => {
              const dictCount = getDictsByGroup(g.id).length;
              const active = selectedGroupId === g.id;
              return (
                <div
                  key={g.id}
                  onClick={() => handleSelectGroup(g.id)}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 cursor-pointer transition-colors group",
                    active ? "bg-blue-50 border-l-2 border-blue-500" : "hover:bg-slate-50 border-l-2 border-transparent"
                  )}
                >
                  <div className="min-w-0">
                    <p className={cn("text-sm font-medium truncate", active ? "text-blue-700" : "text-slate-700")}>
                      {g.name}
                    </p>
                    <p className="text-xs text-slate-400">{dictCount} 个字典</p>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 shrink-0 ml-2">
                    <Button
                      size="sm" variant="ghost" className="h-6 w-6 p-0"
                      onClick={e => { e.stopPropagation(); openEditGroup(g); }}
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                      onClick={e => { e.stopPropagation(); setDeleteDialog({ open: true, kind: "group", id: g.id, name: g.name }); }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  {active && <ChevronRight className="h-3.5 w-3.5 text-blue-400 shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-3 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-slate-500" />
              <span className="text-sm font-semibold text-slate-700">
                {selectedGroup ? selectedGroup.name : "字典列表"}
              </span>
            </div>
            {selectedGroupId && (
              <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={openNewDict}>
                <Plus className="h-4 w-4" />
              </Button>
            )}
          </div>
          <div className="divide-y divide-slate-100">
            {!selectedGroupId && (
              <p className="text-xs text-slate-400 text-center py-8">请先选择左侧字典项目</p>
            )}
            {selectedGroupId && groupDicts.length === 0 && (
              <div className="text-center py-10">
                <Database className="h-8 w-8 text-slate-200 mx-auto mb-2" />
                <p className="text-xs text-slate-400">暂无字典</p>
                <Button size="sm" variant="outline" className="mt-3 text-xs" onClick={openNewDict}>
                  <Plus className="h-3 w-3 mr-1" />新建字典
                </Button>
              </div>
            )}
            {groupDicts.map(d => {
              const active = selectedDictId === d.id;
              const enabledCount = d.items.filter(i => i.enabled).length;
              return (
                <div
                  key={d.id}
                  onClick={() => setSelectedDictId(d.id)}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 cursor-pointer transition-colors group",
                    active ? "bg-blue-50 border-l-2 border-blue-500" : "hover:bg-slate-50 border-l-2 border-transparent"
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className={cn("text-sm font-medium truncate", active ? "text-blue-700" : "text-slate-700")}>
                        {d.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-xs font-mono text-slate-400">{d.code}</span>
                      <span className="text-xs text-slate-300">·</span>
                      <span className="text-xs text-slate-400">{enabledCount}/{d.items.length} 项</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 shrink-0 ml-2">
                    <Button
                      size="sm" variant="ghost" className="h-6 w-6 p-0"
                      onClick={e => { e.stopPropagation(); openEditDict(d); }}
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                      onClick={e => { e.stopPropagation(); setDeleteDialog({ open: true, kind: "dict", id: d.id, name: d.name }); }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  {active && <ChevronRight className="h-3.5 w-3.5 text-blue-400 shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-6 bg-white rounded-xl border border-slate-200 overflow-hidden">
          {!selectedDict ? (
            <div className="flex flex-col items-center justify-center py-24 text-slate-300">
              <Tag className="h-12 w-12 mb-3" />
              <p className="text-sm font-medium text-slate-400">请从左侧选择一个字典</p>
              <p className="text-xs text-slate-300 mt-1">选择后可在此管理字典项</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50">
                <div>
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-slate-500" />
                    <span className="text-sm font-semibold text-slate-700">{selectedDict.name}</span>
                    <span className="text-xs font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                      {selectedDict.code}
                    </span>
                  </div>
                  {selectedDict.description && (
                    <p className="text-xs text-slate-400 mt-0.5 ml-6">{selectedDict.description}</p>
                  )}
                  {selectedDict.usedIn.length > 0 && (
                    <div className="flex items-center gap-1 mt-1 ml-6 flex-wrap">
                      <span className="text-xs text-slate-400">引用于：</span>
                      {selectedDict.usedIn.map(u => (
                        <Badge key={u} variant="secondary" className="text-xs px-1.5 py-0 h-4">{u}</Badge>
                      ))}
                    </div>
                  )}
                </div>
                <Button size="sm" className="gap-1.5 text-xs" onClick={openNewItem}>
                  <Plus className="h-3.5 w-3.5" />添加字典项
                </Button>
              </div>

              {dictItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-slate-300">
                  <Layers className="h-10 w-10 mb-2" />
                  <p className="text-xs text-slate-400">暂无字典项</p>
                  <Button size="sm" variant="outline" className="mt-3 text-xs" onClick={openNewItem}>
                    <Plus className="h-3 w-3 mr-1" />添加第一个字典项
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50">
                        <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500 w-8">序</th>
                        <th className="text-left px-3 py-2.5 text-xs font-medium text-slate-500">显示名称</th>
                        <th className="text-left px-3 py-2.5 text-xs font-medium text-slate-500">字典值</th>
                        <th className="text-left px-3 py-2.5 text-xs font-medium text-slate-500">说明</th>
                        <th className="text-center px-3 py-2.5 text-xs font-medium text-slate-500 w-16">启用</th>
                        <th className="text-center px-3 py-2.5 text-xs font-medium text-slate-500 w-24">排序</th>
                        <th className="text-center px-3 py-2.5 text-xs font-medium text-slate-500 w-20">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dictItems.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-slate-50/60 transition-colors group">
                          <td className="px-5 py-2.5 text-xs text-slate-400">{idx + 1}</td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-2">
                              {item.color && (
                                <span
                                  className="inline-block h-3 w-3 rounded-full shrink-0"
                                  style={{ backgroundColor: item.color }}
                                />
                              )}
                              <span className="font-medium text-slate-800">{item.label}</span>
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <span className="font-mono text-xs text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              {item.value}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-xs text-slate-400 max-w-[120px] truncate">
                            {item.description || "—"}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <Switch
                              checked={item.enabled}
                              onCheckedChange={v => updateItem(selectedDictId, item.id, { enabled: v })}
                              className="scale-75"
                            />
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center justify-center gap-0.5">
                              <Button
                                size="sm" variant="ghost" className="h-6 w-6 p-0 text-slate-400 hover:text-slate-700"
                                disabled={idx === 0}
                                onClick={() => moveItem(item, -1)}
                              >
                                <ArrowUp className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm" variant="ghost" className="h-6 w-6 p-0 text-slate-400 hover:text-slate-700"
                                disabled={idx === dictItems.length - 1}
                                onClick={() => moveItem(item, 1)}
                              >
                                <ArrowDown className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100">
                              <Button
                                size="sm" variant="ghost" className="h-6 w-6 p-0"
                                onClick={() => openEditItem(item)}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm" variant="ghost"
                                className="h-6 w-6 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                                onClick={() => setDeleteDialog({ open: true, kind: "item", id: item.id, name: item.label, dictId: selectedDictId })}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <Dialog open={groupDialog.open} onOpenChange={o => !o && setGroupDialog({ open: false, data: {} })}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{groupDialog.data.isNew ? "新建字典项目" : "编辑字典项目"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>项目名称 <span className="text-red-500">*</span></Label>
              <Input
                placeholder="例：课程分类字典"
                value={groupDialog.data.name ?? ""}
                onChange={e => setGroupDialog(p => ({ ...p, data: { ...p.data, name: e.target.value } }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>说明</Label>
              <Textarea
                rows={2}
                placeholder="可选，描述该项目的用途"
                value={groupDialog.data.description ?? ""}
                onChange={e => setGroupDialog(p => ({ ...p, data: { ...p.data, description: e.target.value } }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setGroupDialog({ open: false, data: {} })}>取消</Button>
            <Button onClick={saveGroup}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dictDialog.open} onOpenChange={o => !o && setDictDialog({ open: false, data: {} })}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{dictDialog.data.isNew ? "新建字典" : "编辑字典"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>字典名称 <span className="text-red-500">*</span></Label>
                <Input
                  placeholder="例：学科分类"
                  value={dictDialog.data.name ?? ""}
                  onChange={e => setDictDialog(p => ({ ...p, data: { ...p.data, name: e.target.value } }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>字典编码 <span className="text-red-500">*</span></Label>
                <Input
                  placeholder="例：SUBJECT"
                  className="font-mono uppercase"
                  value={dictDialog.data.code ?? ""}
                  onChange={e => setDictDialog(p => ({ ...p, data: { ...p.data, code: e.target.value.toUpperCase() } }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>说明</Label>
              <Input
                placeholder="可选"
                value={dictDialog.data.description ?? ""}
                onChange={e => setDictDialog(p => ({ ...p, data: { ...p.data, description: e.target.value } }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>引用模块</Label>
              <Input
                placeholder="用逗号分隔，例：课程管理, 前台筛选"
                value={(dictDialog.data.usedIn ?? []).join(", ")}
                onChange={e =>
                  setDictDialog(p => ({
                    ...p,
                    data: {
                      ...p.data,
                      usedIn: e.target.value.split(",").map(s => s.trim()).filter(Boolean),
                    },
                  }))
                }
              />
              <p className="text-xs text-slate-400">声明该字典被哪些业务模块引用（仅用于展示）</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDictDialog({ open: false, data: {} })}>取消</Button>
            <Button onClick={saveDict}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={itemDialog.open} onOpenChange={o => !o && setItemDialog({ open: false, data: {} })}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{itemDialog.data.isNew ? "添加字典项" : "编辑字典项"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>显示名称 <span className="text-red-500">*</span></Label>
                <Input
                  placeholder="例：数学"
                  value={itemDialog.data.label ?? ""}
                  onChange={e => setItemDialog(p => ({ ...p, data: { ...p.data, label: e.target.value } }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>字典值 <span className="text-red-500">*</span></Label>
                <Input
                  placeholder="例：math"
                  value={itemDialog.data.value ?? ""}
                  onChange={e => setItemDialog(p => ({ ...p, data: { ...p.data, value: e.target.value } }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>标签颜色（可选）</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="h-9 w-12 rounded border border-input cursor-pointer"
                    value={itemDialog.data.color ?? "#3b82f6"}
                    onChange={e => setItemDialog(p => ({ ...p, data: { ...p.data, color: e.target.value } }))}
                  />
                  <Input
                    placeholder="#3b82f6"
                    className="font-mono text-xs"
                    value={itemDialog.data.color ?? ""}
                    onChange={e => setItemDialog(p => ({ ...p, data: { ...p.data, color: e.target.value } }))}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>排序号</Label>
                <Input
                  type="number"
                  min={1}
                  value={itemDialog.data.sort ?? 1}
                  onChange={e => setItemDialog(p => ({ ...p, data: { ...p.data, sort: Number(e.target.value) } }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>说明</Label>
              <Input
                placeholder="可选"
                value={itemDialog.data.description ?? ""}
                onChange={e => setItemDialog(p => ({ ...p, data: { ...p.data, description: e.target.value } }))}
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={itemDialog.data.enabled ?? true}
                onCheckedChange={v => setItemDialog(p => ({ ...p, data: { ...p.data, enabled: v } }))}
              />
              <Label className="cursor-pointer">启用此字典项</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setItemDialog({ open: false, data: {} })}>取消</Button>
            <Button onClick={saveItem}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteDialog?.open} onOpenChange={o => !o && setDeleteDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteDialog?.kind === "group"
                ? `删除字典项目「${deleteDialog.name}」将同时删除其下所有字典和字典项，此操作不可撤销。`
                : deleteDialog?.kind === "dict"
                ? `删除字典「${deleteDialog?.name}」将同时删除其下所有字典项，业务模块将无法读取此字典数据。`
                : `确认删除字典项「${deleteDialog?.name}」？`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={confirmDelete}
            >
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
