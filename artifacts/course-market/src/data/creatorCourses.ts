export type CreatorCourse = {
  id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  type: string;
  status: "draft" | "reviewing" | "published" | "rejected";
  views: number;
  enrollments: number;
  createdAt: string;
  updatedAt: string;
  description: string;
  coverEmoji: string;
};

export const mockCreatorCourses: CreatorCourse[] = [
  {
    id: "cc-1",
    title: "数学核心素养视角下的概率教学设计",
    subject: "数学",
    gradeLevel: "高中",
    type: "精品课",
    status: "published",
    views: 1284,
    enrollments: 312,
    createdAt: "2025-01-10",
    updatedAt: "2025-02-20",
    description: "从核心素养视角重构概率统计单元，融合真实情境与项目式学习，提升学生数据分析能力。",
    coverEmoji: "📊",
  },
  {
    id: "cc-2",
    title: "跨学科视角下的文言文阅读教学策略",
    subject: "语文",
    gradeLevel: "高中",
    type: "系列课",
    status: "published",
    views: 876,
    enrollments: 195,
    createdAt: "2025-02-01",
    updatedAt: "2025-03-05",
    description: "结合历史、哲学多维视角，构建文言文阅读理解的整体框架，突破传统逐字翻译模式。",
    coverEmoji: "📜",
  },
  {
    id: "cc-3",
    title: "初中英语口语表达能力培养系列",
    subject: "英语",
    gradeLevel: "初中",
    type: "系列课",
    status: "reviewing",
    views: 0,
    enrollments: 0,
    createdAt: "2025-03-15",
    updatedAt: "2025-03-18",
    description: "以任务型教学法为核心，设计真实交际场景，系统提升初中生英语口语表达能力。",
    coverEmoji: "🗣️",
  },
  {
    id: "cc-4",
    title: "小学科学探究式实验设计入门",
    subject: "科学",
    gradeLevel: "小学",
    type: "工作坊",
    status: "published",
    views: 543,
    enrollments: 128,
    createdAt: "2025-01-25",
    updatedAt: "2025-02-10",
    description: "以探究为核心，设计适合小学生的科学实验活动，培养科学思维与动手能力。",
    coverEmoji: "🔬",
  },
  {
    id: "cc-5",
    title: "新课标背景下的历史叙事教学法",
    subject: "历史",
    gradeLevel: "初中",
    type: "精品课",
    status: "draft",
    views: 0,
    enrollments: 0,
    createdAt: "2025-03-20",
    updatedAt: "2025-03-20",
    description: "从叙事学理论出发，重构历史课堂的讲述方式，让历史课更有温度和深度。",
    coverEmoji: "🏛️",
  },
  {
    id: "cc-6",
    title: "AI工具辅助备课的实践与反思",
    subject: "信息技术",
    gradeLevel: "全学段",
    type: "专题讲座",
    status: "published",
    views: 2156,
    enrollments: 487,
    createdAt: "2025-02-14",
    updatedAt: "2025-03-01",
    description: "梳理主流AI备课工具的使用方法，结合教学案例分析AI辅助教学的边界与反思。",
    coverEmoji: "🤖",
  },
  {
    id: "cc-7",
    title: "美术欣赏课的情感导入设计",
    subject: "美术",
    gradeLevel: "小学",
    type: "精品课",
    status: "rejected",
    views: 0,
    enrollments: 0,
    createdAt: "2025-03-01",
    updatedAt: "2025-03-12",
    description: "通过感官体验与情感唤醒，设计更具感染力的美术欣赏课导入环节。",
    coverEmoji: "🎨",
  },
  {
    id: "cc-8",
    title: "道法课中的时事热点融合教学",
    subject: "道德与法治",
    gradeLevel: "初中",
    type: "系列课",
    status: "reviewing",
    views: 0,
    enrollments: 0,
    createdAt: "2025-03-22",
    updatedAt: "2025-03-22",
    description: "以时事热点为切入点，构建道法课与真实社会的连接，激发学生主动思考的兴趣。",
    coverEmoji: "⚖️",
  },
];
