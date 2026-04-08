import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import {
  listDicts,
  createDictGroup,
  updateDictGroup,
  createDictItem,
  updateDictItem,
  deleteDictItem,
} from "@workspace/api-client-react";
import type {
  DictGroupResponse,
  DictItemResponse,
  CreateDictGroupRequest,
  UpdateDictGroupRequest,
  CreateDictItemRequest,
  UpdateDictItemRequest,
} from "@workspace/api-client-react";

interface DictContextValue {
  groups: DictGroupResponse[];
  isLoading: boolean;

  getGroupByCode: (code: string) => DictGroupResponse | undefined;
  getDictItems: (code: string) => DictItemResponse[];
  getEnabledItems: (code: string) => DictItemResponse[];

  addGroup: (data: CreateDictGroupRequest) => Promise<void>;
  updateGroup: (id: string, data: UpdateDictGroupRequest) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;

  addItem: (data: CreateDictItemRequest) => Promise<void>;
  updateItemById: (id: string, data: UpdateDictItemRequest) => Promise<void>;
  deleteItemById: (id: string) => Promise<void>;

  refetch: () => Promise<void>;
}

const DictContext = createContext<DictContextValue | null>(null);

export function DictProvider({ children }: { children: ReactNode }) {
  const [groups, setGroups] = useState<DictGroupResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDicts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await listDicts();
      setGroups(data);
    } catch {
      setGroups([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDicts();
  }, [fetchDicts]);

  const getGroupByCode = (code: string) => groups.find(g => g.code === code);

  const getDictItems = (code: string): DictItemResponse[] => {
    const g = getGroupByCode(code);
    return g ? [...g.items].sort((a, b) => a.sortOrder - b.sortOrder) : [];
  };

  const getEnabledItems = (code: string): DictItemResponse[] =>
    getDictItems(code).filter(i => i.enabled);

  const addGroup = async (data: CreateDictGroupRequest) => {
    await createDictGroup(data);
    await fetchDicts();
  };

  const handleUpdateGroup = async (id: string, data: UpdateDictGroupRequest) => {
    await updateDictGroup(id, data);
    await fetchDicts();
  };

  const deleteGroupById = async (id: string) => {
    const res = await fetch(`/api/dicts/groups/${id}`, { method: "DELETE", credentials: "include" });
    if (!res.ok) throw new Error("delete failed");
    await fetchDicts();
  };

  const addItem = async (data: CreateDictItemRequest) => {
    await createDictItem(data);
    await fetchDicts();
  };

  const handleUpdateItem = async (id: string, data: UpdateDictItemRequest) => {
    await updateDictItem(id, data);
    await fetchDicts();
  };

  const handleDeleteItem = async (id: string) => {
    await deleteDictItem(id);
    await fetchDicts();
  };

  return (
    <DictContext.Provider
      value={{
        groups,
        isLoading,
        getGroupByCode,
        getDictItems,
        getEnabledItems,
        addGroup,
        updateGroup: handleUpdateGroup,
        deleteGroup: deleteGroupById,
        addItem,
        updateItemById: handleUpdateItem,
        deleteItemById: handleDeleteItem,
        refetch: fetchDicts,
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
