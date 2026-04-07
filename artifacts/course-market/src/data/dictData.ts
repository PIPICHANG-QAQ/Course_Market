export interface DictItem {
  id: string;
  label: string;
  value: string;
  sort: number;
  enabled: boolean;
  description?: string;
  color?: string;
}

export interface Dict {
  id: string;
  groupId: string;
  name: string;
  code: string;
  description?: string;
  usedIn: string[];
  items: DictItem[];
}

export interface DictGroup {
  id: string;
  name: string;
  description?: string;
  sort: number;
}

export const defaultDictGroups: DictGroup[] = [
  { id: "g1", name: "课程分类字典", description: "课程管理相关的分类与枚举配置", sort: 1 },
  { id: "g2", name: "用户相关字典", description: "用户角色、状态等枚举配置", sort: 2 },
  { id: "g3", name: "通用枚举字典", description: "跨模块通用枚举配置", sort: 3 },
  { id: "g4", name: "机构相关字典", description: "机构类型、标签等枚举配置", sort: 4 },
];

export const defaultDicts: Dict[] = [
  {
    id: "d1",
    groupId: "g1",
    name: "学科分类",
    code: "SUBJECT",
    description: "课程所属学科",
    usedIn: ["课程管理", "专题管理", "前台筛选", "用户管理"],
    items: [
      { id: "d1i1", label: "数学", value: "数学", sort: 1, enabled: true, color: "#3b82f6" },
      { id: "d1i2", label: "语文", value: "语文", sort: 2, enabled: true, color: "#ef4444" },
      { id: "d1i3", label: "英语", value: "英语", sort: 3, enabled: true, color: "#22c55e" },
      { id: "d1i4", label: "科学", value: "科学", sort: 4, enabled: true, color: "#a855f7" },
      { id: "d1i5", label: "历史", value: "历史", sort: 5, enabled: true, color: "#f97316" },
      { id: "d1i6", label: "道德与法治", value: "道德与法治", sort: 6, enabled: true, color: "#14b8a6" },
      { id: "d1i7", label: "信息技术", value: "信息技术", sort: 7, enabled: true, color: "#6366f1" },
      { id: "d1i8", label: "美术", value: "美术", sort: 8, enabled: true, color: "#ec4899" },
      { id: "d1i9", label: "综合", value: "综合", sort: 9, enabled: true, color: "#64748b" },
    ],
  },
  {
    id: "d2",
    groupId: "g1",
    name: "学段分类",
    code: "GRADE",
    description: "课程适用学段",
    usedIn: ["课程管理", "专题管理", "前台筛选", "用户管理"],
    items: [
      { id: "d2i1", label: "小学", value: "小学", sort: 1, enabled: true },
      { id: "d2i2", label: "初中", value: "初中", sort: 2, enabled: true },
      { id: "d2i3", label: "高中", value: "高中", sort: 3, enabled: true },
      { id: "d2i4", label: "全学段", value: "全学段", sort: 4, enabled: true },
    ],
  },
  {
    id: "d3",
    groupId: "g1",
    name: "课程类型",
    code: "COURSE_TYPE",
    description: "课程形式分类",
    usedIn: ["课程管理", "前台筛选"],
    items: [
      { id: "d3i1", label: "精品课", value: "精品课", sort: 1, enabled: true },
      { id: "d3i2", label: "系列课", value: "系列课", sort: 2, enabled: true },
      { id: "d3i3", label: "工作坊", value: "工作坊", sort: 3, enabled: true },
      { id: "d3i4", label: "专题讲座", value: "专题讲座", sort: 4, enabled: true },
    ],
  },
  {
    id: "d4",
    groupId: "g1",
    name: "课程标签",
    code: "COURSE_TAG",
    description: "课程技能/特色标签，支持多选",
    usedIn: ["课程管理", "前台筛选", "首页推荐"],
    items: [
      { id: "d4i1", label: "项目式学习", value: "项目式学习", sort: 1, enabled: true },
      { id: "d4i2", label: "核心素养", value: "核心素养", sort: 2, enabled: true },
      { id: "d4i3", label: "新课标", value: "新课标", sort: 3, enabled: true },
      { id: "d4i4", label: "深度学习", value: "深度学习", sort: 4, enabled: true },
      { id: "d4i5", label: "思维可视化", value: "思维可视化", sort: 5, enabled: true },
      { id: "d4i6", label: "AI融合", value: "AI融合", sort: 6, enabled: true },
      { id: "d4i7", label: "创新教学", value: "创新教学", sort: 7, enabled: true },
      { id: "d4i8", label: "差异化教学", value: "差异化教学", sort: 8, enabled: true },
      { id: "d4i9", label: "跨学科", value: "跨学科", sort: 9, enabled: true },
      { id: "d4i10", label: "STEM", value: "STEM", sort: 10, enabled: true },
    ],
  },
  {
    id: "d5",
    groupId: "g1",
    name: "难度级别",
    code: "LEVEL",
    description: "课程学习难度",
    usedIn: ["课程管理"],
    items: [
      { id: "d5i1", label: "入门", value: "beginner", sort: 1, enabled: true },
      { id: "d5i2", label: "进阶", value: "intermediate", sort: 2, enabled: true },
      { id: "d5i3", label: "高级", value: "advanced", sort: 3, enabled: true },
      { id: "d5i4", label: "全阶段", value: "all", sort: 4, enabled: true },
    ],
  },
  {
    id: "d6",
    groupId: "g2",
    name: "用户角色",
    code: "USER_ROLE",
    description: "系统用户角色类型",
    usedIn: ["用户管理"],
    items: [
      { id: "d6i1", label: "管理员", value: "admin", sort: 1, enabled: true },
      { id: "d6i2", label: "教师", value: "teacher", sort: 2, enabled: true },
      { id: "d6i3", label: "创作者", value: "creator", sort: 3, enabled: true },
    ],
  },
  {
    id: "d7",
    groupId: "g2",
    name: "账号状态",
    code: "USER_STATUS",
    description: "用户账号启用状态",
    usedIn: ["用户管理"],
    items: [
      { id: "d7i1", label: "正常", value: "active", sort: 1, enabled: true },
      { id: "d7i2", label: "禁用", value: "inactive", sort: 2, enabled: true },
    ],
  },
  {
    id: "d8",
    groupId: "g3",
    name: "课程状态",
    code: "COURSE_STATUS",
    description: "课程发布状态",
    usedIn: ["课程管理"],
    items: [
      { id: "d8i1", label: "草稿", value: "draft", sort: 1, enabled: true },
      { id: "d8i2", label: "已发布", value: "published", sort: 2, enabled: true },
      { id: "d8i3", label: "已归档", value: "archived", sort: 3, enabled: true },
    ],
  },
  {
    id: "d9",
    groupId: "g3",
    name: "讲次类型",
    code: "LECTURE_TYPE",
    description: "课程讲次内容形式",
    usedIn: ["课程管理"],
    items: [
      { id: "d9i1", label: "视频", value: "video", sort: 1, enabled: true },
      { id: "d9i2", label: "图文", value: "article", sort: 2, enabled: true },
      { id: "d9i3", label: "测验", value: "quiz", sort: 3, enabled: true },
    ],
  },
  {
    id: "d10",
    groupId: "g4",
    name: "机构类型",
    code: "ORG_TYPE",
    description: "机构/学校的办学类型",
    usedIn: ["机构管理"],
    items: [
      { id: "d10i1", label: "小学", value: "小学", sort: 1, enabled: true },
      { id: "d10i2", label: "初中", value: "初中", sort: 2, enabled: true },
      { id: "d10i3", label: "高中", value: "高中", sort: 3, enabled: true },
      { id: "d10i4", label: "完全中学", value: "完全中学", sort: 4, enabled: true },
      { id: "d10i5", label: "九年一贯制", value: "九年一贯制", sort: 5, enabled: true },
      { id: "d10i6", label: "职业学校", value: "职业学校", sort: 6, enabled: true },
      { id: "d10i7", label: "教育机构", value: "教育机构", sort: 7, enabled: true },
      { id: "d10i8", label: "其他", value: "其他", sort: 8, enabled: true },
    ],
  },
  {
    id: "d11",
    groupId: "g4",
    name: "机构标签",
    code: "ORG_TAG",
    description: "机构运营与管理标签，支持多选",
    usedIn: ["机构管理"],
    items: [
      { id: "d11i1", label: "示范校", value: "示范校", sort: 1, enabled: true, color: "#2563eb" },
      { id: "d11i2", label: "重点合作", value: "重点合作", sort: 2, enabled: true, color: "#7c3aed" },
      { id: "d11i3", label: "待跟进", value: "待跟进", sort: 3, enabled: true, color: "#d97706" },
      { id: "d11i4", label: "新开通", value: "新开通", sort: 4, enabled: true, color: "#059669" },
      { id: "d11i5", label: "VIP机构", value: "VIP机构", sort: 5, enabled: true, color: "#dc2626" },
      { id: "d11i6", label: "试用中", value: "试用中", sort: 6, enabled: true, color: "#64748b" },
    ],
  },
  {
    id: "d12",
    groupId: "g2",
    name: "用户标签",
    code: "USER_TAG",
    description: "用户运营与管理标签，支持多选",
    usedIn: ["用户管理"],
    items: [
      { id: "d12i1", label: "骨干教师", value: "骨干教师", sort: 1, enabled: true, color: "#2563eb" },
      { id: "d12i2", label: "新手教师", value: "新手教师", sort: 2, enabled: true, color: "#059669" },
      { id: "d12i3", label: "活跃用户", value: "活跃用户", sort: 3, enabled: true, color: "#7c3aed" },
      { id: "d12i4", label: "课程顾问", value: "课程顾问", sort: 4, enabled: true, color: "#d97706" },
      { id: "d12i5", label: "班主任", value: "班主任", sort: 5, enabled: true, color: "#0891b2" },
      { id: "d12i6", label: "待联系", value: "待联系", sort: 6, enabled: true, color: "#64748b" },
    ],
  },
];
