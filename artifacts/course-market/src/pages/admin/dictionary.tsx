import { useState } from "react";
import { useDict } from "@/contexts/DictContext";
import type { DictGroupResponse, DictItemResponse } from "@workspace/api-client-react";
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
  Layers,
  Tag,
  ArrowUp,
  ArrowDown,
  FolderOpen,
  Circle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type EditingGroup = {
  isNew: boolean;
  id?: string;
  code: string;
  name: string;
  description: string;
};

type EditingItem = {
  isNew: boolean;
  id?: string;
  groupCode: string;
  dictCode: string;
  dictName: string;
  dictLocked?: boolean;
  label: string;
  value: string;
  sortOrder: number;
  enabled: boolean;
  description: string;
  color?: string;
};

export default function AdminDictionaryPage() {
  const {
    groups,
    getDictItems,
    addGroup,
    updateGroup,
    deleteGroup,
    addItem,
    updateItemById,
    deleteItemById,
    refetch,
  } = useDict();
  const { toast } = useToast();

  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id ?? "");

  const [groupDialog, setGroupDialog] = useState<{ open: boolean; data: EditingGroup | null }>({
    open: false,
    data: null,
  });
  const [itemDialog, setItemDialog] = useState<{ open: boolean; data: EditingItem | null }>({
    open: false,
    data: null,
  });
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    kind: "group" | "item";
    id: string;
    name: string;
  } | null>(null);

  const selectedGroup = groups.find(g => g.id === selectedGroupId);
  const items = selectedGroup ? getDictItems(selectedGroup.code) : [];

  const totalItems = groups.reduce((a, g) => a + g.items.length, 0);
  const enabledItems = groups.reduce(
    (a, g) => a + g.items.filter(i => i.enabled).length,
    0
  );

  const openNewGroup = () =>
    setGroupDialog({
      open: true,
      data: { isNew: true, code: "", name: "", description: "" },
    });

  const openEditGroup = (g: DictGroupResponse) =>
    setGroupDialog({
      open: true,
      data: { isNew: false, id: g.id, code: g.code, name: g.name, description: g.description ?? "" },
    });

  const saveGroup = async () => {
    const d = groupDialog.data;
    if (!d) return;
    if (!d.name.trim() || !d.code.trim()) {
      toast({ title: "请填写名称和编码", variant: "destructive" });
      return;
    }
    try {
      if (d.isNew) {
        await addGroup({ code: d.code.toUpperCase(), name: d.name, description: d.description });
        toast({ title: "字典分组已创建" });
      } else {
        await updateGroup(d.id!, { name: d.name, description: d.description });
        toast({ title: "字典分组已更新" });
      }
    } catch {
      toast({ title: "操作失败", variant: "destructive" });
    }
    setGroupDialog({ open: false, data: null });
  };

  const openNewItem = (presetDictCode?: string, presetDictName?: string, locked?: boolean) => {
    if (!selectedGroup) return;
    let dictCode = presetDictCode ?? "";
    let dictName = presetDictName ?? "";
    if (!dictCode && items.length > 0) {
      dictCode = items[0].dictCode;
      dictName = items[0].dictName;
    }
    const subItems = dictCode ? items.filter(i => i.dictCode === dictCode) : items;
    setItemDialog({
      open: true,
      data: {
        isNew: true,
        groupCode: selectedGroup.code,
        dictCode,
        dictName,
        dictLocked: locked ?? false,
        label: "",
        value: "",
        sortOrder: subItems.length + 1,
        enabled: true,
        description: "",
      },
    });
  };

  const openEditItem = (item: DictItemResponse) =>
    setItemDialog({
      open: true,
      data: {
        isNew: false,
        id: item.id,
        groupCode: selectedGroup?.code ?? "",
        dictCode: item.dictCode,
        dictName: item.dictName,
        label: item.label,
        value: item.value,
        sortOrder: item.sortOrder,
        enabled: item.enabled,
        description: item.description ?? "",
        color: item.color ?? undefined,
      },
    });

  const saveItem = async () => {
    const d = itemDialog.data;
    if (!d) return;
    if (!d.label.trim() || !d.value.trim()) {
      toast({ title: "请填写显示名称和值", variant: "destructive" });
      return;
    }
    if (d.isNew && (!d.dictCode.trim() || d.dictCode === "__NEW__" || !d.dictName.trim())) {
      toast({ title: "请填写子分类编码和名称", variant: "destructive" });
      return;
    }
    try {
      if (d.isNew) {
        await addItem({
          groupId: selectedGroup?.id ?? "",
          dictCode: d.dictCode,
          dictName: d.dictName,
          label: d.label,
          value: d.value,
          sortOrder: d.sortOrder,
          enabled: d.enabled,
          description: d.description || undefined,
          color: d.color || undefined,
        });
        toast({ title: "字典项已添加" });
      } else {
        await updateItemById(d.id!, {
          label: d.label,
          value: d.value,
          sortOrder: d.sortOrder,
          enabled: d.enabled,
          description: d.description || undefined,
          color: d.color || undefined,
        });
        toast({ title: "字典项已更新" });
      }
    } catch {
      toast({ title: "操作失败", variant: "destructive" });
    }
    setItemDialog({ open: false, data: null });
  };

  const confirmDelete = async () => {
    if (!deleteDialog) return;
    try {
      if (deleteDialog.kind === "group") {
        await deleteGroup(deleteDialog.id);
        if (selectedGroupId === deleteDialog.id) {
          setSelectedGroupId(groups.find(g => g.id !== deleteDialog.id)?.id ?? "");
        }
        toast({ title: "字典分组已删除" });
      } else {
        await deleteItemById(deleteDialog.id);
        toast({ title: "字典项已删除" });
      }
    } catch {
      toast({ title: "删除失败", variant: "destructive" });
    }
    setDeleteDialog(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">字典管理</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            全平台数据字典中枢，统一管理所有枚举、标签与下拉选项
          </p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "字典分组", value: groups.length, icon: FolderOpen, color: "text-blue-600 bg-blue-50" },
          { label: "字典项总数", value: totalItems, icon: Layers, color: "text-violet-600 bg-violet-50" },
          { label: "已启用项", value: enabledItems, icon: Circle, color: "text-green-600 bg-green-50" },
          { label: "已停用项", value: totalItems - enabledItems, icon: Database, color: "text-orange-600 bg-orange-50" },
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
        <div className="col-span-4 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4 text-slate-500" />
              <span className="text-sm font-semibold text-slate-700">字典分组</span>
            </div>
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={openNewGroup}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="divide-y divide-slate-100">
            {groups.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-8">暂无分组</p>
            )}
            {groups.map(g => {
              const itemCount = g.items.length;
              const active = selectedGroupId === g.id;
              return (
                <div
                  key={g.id}
                  onClick={() => setSelectedGroupId(g.id)}
                  className={cn(
                    "px-4 py-3 cursor-pointer transition-colors group",
                    active ? "bg-blue-50 border-l-2 border-l-blue-500" : "hover:bg-slate-50"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className={cn("text-sm font-medium", active ? "text-blue-700" : "text-slate-700")}>
                        {g.name}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                        <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-mono">{g.code}</code>
                        {itemCount} 项
                      </p>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={e => { e.stopPropagation(); openEditGroup(g); }}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-red-500"
                        onClick={e => {
                          e.stopPropagation();
                          setDeleteDialog({ open: true, kind: "group", id: g.id, name: g.name });
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  {g.description && (
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{g.description}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-span-8 bg-white rounded-xl border border-slate-200 overflow-hidden">
          {!selectedGroup ? (
            <div className="text-center py-20 text-slate-400">
              <Database className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">请在左侧选择一个字典分组</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-slate-500" />
                  <span className="text-sm font-semibold text-slate-700">{selectedGroup.name}</span>
                  <code className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono ml-1">
                    {selectedGroup.code}
                  </code>
                  <span className="text-xs text-slate-400">· {items.length} 项</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" className="h-7 gap-1.5 text-xs" onClick={() => openNewItem()}>
                    <Plus className="h-3.5 w-3.5" />
                    添加字典项
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 gap-1.5 text-xs text-blue-600 border-blue-200 hover:bg-blue-50" onClick={() => {
                    if (!selectedGroup) return;
                    setItemDialog({
                      open: true,
                      data: {
                        isNew: true,
                        groupCode: selectedGroup.code,
                        dictCode: "__NEW__",
                        dictName: "",
                        label: "",
                        value: "",
                        sortOrder: items.length + 1,
                        enabled: true,
                        description: "",
                      },
                    });
                  }}>
                    <FolderOpen className="h-3.5 w-3.5" />
                    新建子分类
                  </Button>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {items.length === 0 ? (
                  <div className="text-center py-16 text-slate-400">
                    <Layers className="h-8 w-8 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">暂无字典项</p>
                    <p className="text-xs mt-1">点击右上角添加</p>
                  </div>
                ) : (
                  (() => {
                    const subGroups: Record<string, typeof items> = {};
                    for (const item of items) {
                      const key = item.dictName || item.dictCode;
                      if (!subGroups[key]) subGroups[key] = [];
                      subGroups[key].push(item);
                    }
                    const subGroupEntries = Object.entries(subGroups);
                    return subGroupEntries.map(([subName, subItems]) => (
                      <div key={subName}>
                        {subGroupEntries.length >= 1 && (
                          <div className="flex items-center gap-2 px-5 py-2 bg-slate-50/80 border-b border-slate-100 group/sub">
                            <div className="w-1 h-4 rounded-full bg-blue-400" />
                            <span className="text-xs font-semibold text-slate-600">{subName}</span>
                            <code className="text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                              {subItems[0]?.dictCode}
                            </code>
                            <span className="text-[10px] text-slate-400">· {subItems.length} 项</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 ml-auto opacity-0 group-hover/sub:opacity-100 transition-opacity text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                              onClick={() => openNewItem(subItems[0]?.dictCode, subName, true)}
                              title={`向「${subName}」添加字典项`}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                        {subItems.map((item, idx) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50 group transition-colors"
                          >
                            <div className="flex flex-col gap-0.5">
                              <button
                                className="text-slate-300 hover:text-slate-600 disabled:opacity-20"
                                disabled={idx === 0}
                                onClick={async () => {
                                  const prev = subItems[idx - 1];
                                  await updateItemById(item.id, { sortOrder: prev.sortOrder });
                                  await updateItemById(prev.id, { sortOrder: item.sortOrder });
                                }}
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                className="text-slate-300 hover:text-slate-600 disabled:opacity-20"
                                disabled={idx === subItems.length - 1}
                                onClick={async () => {
                                  const next = subItems[idx + 1];
                                  await updateItemById(item.id, { sortOrder: next.sortOrder });
                                  await updateItemById(next.id, { sortOrder: item.sortOrder });
                                }}
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>

                            {item.color && (
                              <div
                                className="w-4 h-4 rounded-full border border-slate-200 shrink-0"
                                style={{ backgroundColor: item.color }}
                              />
                            )}

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-slate-800">{item.label}</span>
                                <code className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                                  {item.value}
                                </code>
                              </div>
                              {item.description && (
                                <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{item.description}</p>
                              )}
                            </div>

                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px] px-1.5 py-0",
                                item.enabled
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-slate-50 text-slate-400 border-slate-200"
                              )}
                            >
                              {item.enabled ? "启用" : "停用"}
                            </Badge>

                            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => openEditItem(item)}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-red-500"
                                onClick={() =>
                                  setDeleteDialog({ open: true, kind: "item", id: item.id, name: item.label })
                                }
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ));
                  })()
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <Dialog open={groupDialog.open} onOpenChange={open => !open && setGroupDialog({ open: false, data: null })}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{groupDialog.data?.isNew ? "新建字典分组" : "编辑字典分组"}</DialogTitle>
          </DialogHeader>
          {groupDialog.data && (
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label>分组编码</Label>
                <Input
                  placeholder="如 SUBJECT（英文大写）"
                  value={groupDialog.data.code}
                  onChange={e =>
                    setGroupDialog(prev => ({
                      ...prev,
                      data: prev.data ? { ...prev.data, code: e.target.value } : null,
                    }))
                  }
                  disabled={!groupDialog.data.isNew}
                />
              </div>
              <div className="space-y-1.5">
                <Label>分组名称</Label>
                <Input
                  placeholder="如「学科」"
                  value={groupDialog.data.name}
                  onChange={e =>
                    setGroupDialog(prev => ({
                      ...prev,
                      data: prev.data ? { ...prev.data, name: e.target.value } : null,
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>描述（选填）</Label>
                <Textarea
                  placeholder="分组用途说明…"
                  value={groupDialog.data.description}
                  onChange={e =>
                    setGroupDialog(prev => ({
                      ...prev,
                      data: prev.data ? { ...prev.data, description: e.target.value } : null,
                    }))
                  }
                  rows={2}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setGroupDialog({ open: false, data: null })}>
              取消
            </Button>
            <Button onClick={saveGroup}>{groupDialog.data?.isNew ? "创建" : "保存"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={itemDialog.open} onOpenChange={open => !open && setItemDialog({ open: false, data: null })}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{itemDialog.data?.isNew ? "添加字典项" : "编辑字典项"}</DialogTitle>
          </DialogHeader>
          {itemDialog.data && (
            <div className="space-y-4 py-2">
              {itemDialog.data.isNew && (() => {
                const existingCodes = [...new Map(items.map(i => [i.dictCode, i.dictName])).entries()];
                const isCustomNew = itemDialog.data.dictCode === "__NEW__" || (itemDialog.data.dictCode === "" && existingCodes.length === 0);
                const isLocked = itemDialog.data.dictLocked === true;
                return (
                  <div className="space-y-3">
                    {existingCodes.length > 0 && (
                      <div className="space-y-1.5">
                        <Label>所属子分类</Label>
                        <select
                          className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background"
                          value={isCustomNew ? "__NEW__" : itemDialog.data.dictCode}
                          onChange={e => {
                            const val = e.target.value;
                            if (val === "__NEW__") {
                              setItemDialog(prev => ({
                                ...prev,
                                data: prev.data ? { ...prev.data, dictCode: "__NEW__", dictName: "" } : null,
                              }));
                            } else {
                              const name = existingCodes.find(([c]) => c === val)?.[1] ?? val;
                              setItemDialog(prev => ({
                                ...prev,
                                data: prev.data ? { ...prev.data, dictCode: val, dictName: name } : null,
                              }));
                            }
                          }}
                          disabled={isLocked}
                        >
                          {existingCodes.map(([code, name]) => (
                            <option key={code} value={code}>{name}（{code}）</option>
                          ))}
                          <option value="__NEW__">＋ 新建子分类…</option>
                        </select>
                      </div>
                    )}
                    {(isCustomNew || existingCodes.length === 0) && (
                      <div className="grid grid-cols-2 gap-4 p-3 rounded-lg border border-blue-100 bg-blue-50/30">
                        <div className="space-y-1.5">
                          <Label className="text-blue-700">子分类编码</Label>
                          <Input
                            placeholder="如 SUBJECT"
                            value={itemDialog.data.dictCode === "__NEW__" ? "" : itemDialog.data.dictCode}
                            onChange={e =>
                              setItemDialog(prev => ({
                                ...prev,
                                data: prev.data ? { ...prev.data, dictCode: e.target.value.toUpperCase() } : null,
                              }))
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-blue-700">子分类名称</Label>
                          <Input
                            placeholder="如「学科」"
                            value={itemDialog.data.dictName}
                            onChange={e =>
                              setItemDialog(prev => ({
                                ...prev,
                                data: prev.data ? { ...prev.data, dictName: e.target.value } : null,
                              }))
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>显示名称</Label>
                  <Input
                    placeholder="如「数学」"
                    value={itemDialog.data.label}
                    onChange={e =>
                      setItemDialog(prev => ({
                        ...prev,
                        data: prev.data ? { ...prev.data, label: e.target.value } : null,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>字典值</Label>
                  <Input
                    placeholder="如「数学」或 math"
                    value={itemDialog.data.value}
                    onChange={e =>
                      setItemDialog(prev => ({
                        ...prev,
                        data: prev.data ? { ...prev.data, value: e.target.value } : null,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>排序</Label>
                  <Input
                    type="number"
                    value={itemDialog.data.sortOrder}
                    onChange={e =>
                      setItemDialog(prev => ({
                        ...prev,
                        data: prev.data ? { ...prev.data, sortOrder: parseInt(e.target.value) || 0 } : null,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>颜色（选填）</Label>
                  <Input
                    type="color"
                    value={itemDialog.data.color ?? "#6366f1"}
                    onChange={e =>
                      setItemDialog(prev => ({
                        ...prev,
                        data: prev.data ? { ...prev.data, color: e.target.value } : null,
                      }))
                    }
                    className="h-9 p-1"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>描述（选填）</Label>
                <Input
                  placeholder="补充说明…"
                  value={itemDialog.data.description}
                  onChange={e =>
                    setItemDialog(prev => ({
                      ...prev,
                      data: prev.data ? { ...prev.data, description: e.target.value } : null,
                    }))
                  }
                />
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  checked={itemDialog.data.enabled}
                  onCheckedChange={v =>
                    setItemDialog(prev => ({
                      ...prev,
                      data: prev.data ? { ...prev.data, enabled: v } : null,
                    }))
                  }
                />
                <Label>启用</Label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setItemDialog({ open: false, data: null })}>
              取消
            </Button>
            <Button onClick={saveItem}>{itemDialog.data?.isNew ? "添加" : "保存"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteDialog} onOpenChange={open => !open && setDeleteDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              确认删除{deleteDialog?.kind === "group" ? "字典分组" : "字典项"}？
            </AlertDialogTitle>
            <AlertDialogDescription>
              即将删除「{deleteDialog?.name}」
              {deleteDialog?.kind === "group" && "及其下所有字典项"}，此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
