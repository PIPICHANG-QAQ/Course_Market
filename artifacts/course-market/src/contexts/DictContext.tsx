import { createContext, useContext, useState, ReactNode } from "react";
import {
  DictGroup,
  Dict,
  DictItem,
  defaultDictGroups,
  defaultDicts,
} from "@/data/dictData";

interface DictContextValue {
  groups: DictGroup[];
  dicts: Dict[];

  getDictsByGroup: (groupId: string) => Dict[];
  getDictByCode: (code: string) => Dict | undefined;
  getDictItems: (code: string) => DictItem[];
  getEnabledItems: (code: string) => DictItem[];

  addGroup: (group: Omit<DictGroup, "id">) => void;
  updateGroup: (id: string, patch: Partial<DictGroup>) => void;
  deleteGroup: (id: string) => void;

  addDict: (dict: Omit<Dict, "id">) => void;
  updateDict: (id: string, patch: Partial<Omit<Dict, "items">>) => void;
  deleteDict: (id: string) => void;

  addItem: (dictId: string, item: Omit<DictItem, "id">) => void;
  updateItem: (dictId: string, itemId: string, patch: Partial<DictItem>) => void;
  deleteItem: (dictId: string, itemId: string) => void;
  reorderItems: (dictId: string, items: DictItem[]) => void;
}

const DictContext = createContext<DictContextValue | null>(null);

let _gidx = 100;
let _didx = 100;
let _iidx = 1000;
const gid = () => `g${++_gidx}`;
const did = () => `d${++_didx}`;
const iid = () => `i${++_iidx}`;

export function DictProvider({ children }: { children: ReactNode }) {
  const [groups, setGroups] = useState<DictGroup[]>(defaultDictGroups);
  const [dicts, setDicts] = useState<Dict[]>(defaultDicts);

  const getDictsByGroup = (groupId: string) =>
    dicts.filter(d => d.groupId === groupId).sort((a, b) => a.name.localeCompare(b.name));

  const getDictByCode = (code: string) => dicts.find(d => d.code === code);

  const getDictItems = (code: string): DictItem[] => {
    const d = getDictByCode(code);
    return d ? [...d.items].sort((a, b) => a.sort - b.sort) : [];
  };

  const getEnabledItems = (code: string): DictItem[] =>
    getDictItems(code).filter(i => i.enabled);

  const addGroup = (group: Omit<DictGroup, "id">) =>
    setGroups(prev => [...prev, { ...group, id: gid() }]);

  const updateGroup = (id: string, patch: Partial<DictGroup>) =>
    setGroups(prev => prev.map(g => g.id === id ? { ...g, ...patch } : g));

  const deleteGroup = (id: string) => {
    setGroups(prev => prev.filter(g => g.id !== id));
    setDicts(prev => prev.filter(d => d.groupId !== id));
  };

  const addDict = (dict: Omit<Dict, "id">) =>
    setDicts(prev => [...prev, { ...dict, id: did() }]);

  const updateDict = (id: string, patch: Partial<Omit<Dict, "items">>) =>
    setDicts(prev => prev.map(d => d.id === id ? { ...d, ...patch } : d));

  const deleteDict = (id: string) =>
    setDicts(prev => prev.filter(d => d.id !== id));

  const addItem = (dictId: string, item: Omit<DictItem, "id">) =>
    setDicts(prev =>
      prev.map(d =>
        d.id === dictId ? { ...d, items: [...d.items, { ...item, id: iid() }] } : d
      )
    );

  const updateItem = (dictId: string, itemId: string, patch: Partial<DictItem>) =>
    setDicts(prev =>
      prev.map(d =>
        d.id === dictId
          ? { ...d, items: d.items.map(i => i.id === itemId ? { ...i, ...patch } : i) }
          : d
      )
    );

  const deleteItem = (dictId: string, itemId: string) =>
    setDicts(prev =>
      prev.map(d =>
        d.id === dictId ? { ...d, items: d.items.filter(i => i.id !== itemId) } : d
      )
    );

  const reorderItems = (dictId: string, items: DictItem[]) =>
    setDicts(prev =>
      prev.map(d => d.id === dictId ? { ...d, items } : d)
    );

  return (
    <DictContext.Provider
      value={{
        groups,
        dicts,
        getDictsByGroup,
        getDictByCode,
        getDictItems,
        getEnabledItems,
        addGroup,
        updateGroup,
        deleteGroup,
        addDict,
        updateDict,
        deleteDict,
        addItem,
        updateItem,
        deleteItem,
        reorderItems,
      }}
    >
      {children}
    </DictContext.Provider>
  );
}

export function useDict() {
  const ctx = useContext(DictContext);
  if (!ctx) throw new Error("useDict must be used within DictProvider");
  return ctx;
}
