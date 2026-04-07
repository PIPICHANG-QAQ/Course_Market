export const mockUsers = [
  {
    id: "user-1",
    email: "teacher@edu.cn",
    password: "123456",
    role: "teacher" as const,
    name: "李晓梅",
    avatarInitials: "李",
  },
  {
    id: "user-2",
    email: "admin@edu.cn",
    password: "123456",
    role: "admin" as const,
    name: "张管理员",
    avatarInitials: "张",
  }
];

export type Course = {
  id: string;
  title: string;
  instructor: string;
  instructorTitle: string;
  subject: string;
  gradeLevel: string;
  courseType: string;
  tags: string[];
  description: string;
  duration: string;
  lessonCount: number;
  rating: number;
  ratingCount: number;
  coverGradient: string;
  isFeatured: boolean;
  isRecommended: boolean;
  status: "published" | "draft" | "archived";
  chapters: { title: string; lessons: { title: string; duration: string; isFree: boolean }[] }[];
  assets: { id: string; type: string; title: string; fileFormat: string; fileSize: string; description: string; previewAvailable: boolean }[];
  relatedCourseIds: string[];
};

export const mockCourses: Course[] = [
  {
    id: "c1",
    title: "项目式学习在小学数学中的实践",
    instructor: "陈名师",
    instructorTitle: "特级教师 / 教育学博士",
    subject: "数学",
    gradeLevel: "小学",
    courseType: "精品课",
    tags: ["项目式学习", "核心素养", "新课标"],
    description: "本课程从真实的课堂案例出发，详细讲解如何在小学数学教学中设计并实施项目式学习，帮助学生在真实情境中解决问题，培养核心素养。",
    duration: "4.5h",
    lessonCount: 12,
    rating: 4.9,
    ratingCount: 1284,
    coverGradient: "bg-gradient-to-br from-blue-400 to-indigo-600",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    chapters: [
      {
        title: "第一章：项目式学习基础认知",
        lessons: [
          { title: "什么是数学项目式学习", duration: "15:20", isFree: true },
          { title: "项目式学习与传统教学的区别", duration: "18:45", isFree: false },
        ]
      },
      {
        title: "第二章：如何设计好问题",
        lessons: [
          { title: "真实情境的创设技巧", duration: "22:10", isFree: false },
          { title: "驱动性问题的设计框架", duration: "25:00", isFree: false },
        ]
      }
    ],
    assets: [
      { id: "a1", type: "lesson_plan", title: "《校园花坛设计》项目式教案", fileFormat: "DOCX", fileSize: "2.4MB", description: "包含完整的驱动问题、课时安排和学生活动设计", previewAvailable: true },
      { id: "a2", type: "ppt", title: "课件：面积与周长", fileFormat: "PPTX", fileSize: "15.8MB", description: "互动式课件，包含多个探究环节", previewAvailable: true },
      { id: "a3", type: "rubric", title: "项目表现评价量表", fileFormat: "PDF", fileSize: "1.2MB", description: "用于评价学生在项目过程中的合作、表达与数学应用能力", previewAvailable: true },
      { id: "a4", type: "worksheet", title: "学生探究手册", fileFormat: "PDF", fileSize: "3.5MB", description: "供学生在实地测量和计算时使用的记录单", previewAvailable: true }
    ],
    relatedCourseIds: ["c4", "c8"]
  },
  {
    id: "c2",
    title: "初中语文整本书阅读教学设计",
    instructor: "王老师",
    instructorTitle: "市级学科带头人",
    subject: "语文",
    gradeLevel: "初中",
    courseType: "精品课",
    tags: ["深度学习", "新课标", "思维可视化"],
    description: "针对初中名著阅读教学痛点，提供结构化的阅读指导策略和课堂活动设计方案。",
    duration: "6h",
    lessonCount: 18,
    rating: 4.8,
    ratingCount: 956,
    coverGradient: "bg-gradient-to-br from-emerald-400 to-teal-600",
    isFeatured: false,
    isRecommended: true,
    status: "published",
    chapters: [
      {
        title: "第一章：整本书阅读的困境与突破",
        lessons: [
          { title: "阅读教学的现状分析", duration: "20:00", isFree: true },
          { title: "破局策略：任务驱动与支架搭建", duration: "25:30", isFree: false }
        ]
      }
    ],
    assets: [
      { id: "a5", type: "lesson_plan", title: "《骆驼祥子》导读课教案", fileFormat: "DOCX", fileSize: "1.8MB", description: "基于批注式阅读的导读设计", previewAvailable: true },
      { id: "a6", type: "ppt", title: "人物关系图谱绘制指导", fileFormat: "PPTX", fileSize: "8.5MB", description: "思维可视化工具教学", previewAvailable: true },
      { id: "a7", type: "guide", title: "整本书阅读教学指南", fileFormat: "PDF", fileSize: "4.2MB", description: "从导读、推进到汇报的完整流程说明", previewAvailable: true }
    ],
    relatedCourseIds: ["c12"]
  },
  {
    id: "c3",
    title: "新课标下高中英语读写结合教学",
    instructor: "林教授",
    instructorTitle: "师范大学外语学院客座教授",
    subject: "英语",
    gradeLevel: "高中",
    courseType: "系列课",
    tags: ["新课标", "核心素养"],
    description: "全面解读英语新课标中的读写结合要求，提供大量真实的高中课堂教学案例与素材。",
    duration: "8h",
    lessonCount: 24,
    rating: 4.7,
    ratingCount: 1540,
    coverGradient: "bg-gradient-to-br from-purple-400 to-indigo-600",
    isFeatured: true,
    isRecommended: false,
    status: "published",
    chapters: [],
    assets: [
      { id: "a8", type: "worksheet", title: "写作支架学习单", fileFormat: "DOCX", fileSize: "1.1MB", description: "各体裁写作的高效脚手架", previewAvailable: true },
      { id: "a9", type: "prompt", title: "AI批改作文Prompt库", fileFormat: "TXT", fileSize: "0.5MB", description: "用于快速生成针对性写作反馈的提示词", previewAvailable: true }
    ],
    relatedCourseIds: ["c11"]
  },
  {
    id: "c4",
    title: "小学科学探究式学习设计",
    instructor: "赵科学家",
    instructorTitle: "科学教育专家",
    subject: "科学",
    gradeLevel: "小学",
    courseType: "工作坊",
    tags: ["跨学科", "项目式学习"],
    description: "通过动手实验与跨学科探究，培养小学生的科学思维与动手能力。",
    duration: "5h",
    lessonCount: 15,
    rating: 4.8,
    ratingCount: 890,
    coverGradient: "bg-gradient-to-br from-amber-400 to-orange-600",
    isFeatured: false,
    isRecommended: true,
    status: "published",
    chapters: [],
    assets: [
      { id: "a10", type: "lesson_plan", title: "植物的生长周期探究", fileFormat: "DOCX", fileSize: "2.2MB", description: "长周期探究活动设计", previewAvailable: true }
    ],
    relatedCourseIds: ["c1"]
  },
  {
    id: "c5",
    title: "初中历史议题式教学实践",
    instructor: "刘讲师",
    instructorTitle: "历史教研员",
    subject: "历史",
    gradeLevel: "初中",
    courseType: "精品课",
    tags: ["深度学习", "核心素养"],
    description: "探讨如何在初中历史教学中引入议题式学习，提升学生的史料实证能力。",
    duration: "6h",
    lessonCount: 16,
    rating: 4.9,
    ratingCount: 1120,
    coverGradient: "bg-gradient-to-br from-red-400 to-rose-600",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    chapters: [],
    assets: [
      { id: "a11", type: "ppt", title: "工业革命议题课件", fileFormat: "PPTX", fileSize: "12MB", description: "丰富的史料与问题链设计", previewAvailable: true }
    ],
    relatedCourseIds: []
  },
  {
    id: "c6",
    title: "AI工具在课堂教学中的应用",
    instructor: "张先锋",
    instructorTitle: "教育技术先锋",
    subject: "信息技术",
    gradeLevel: "全学段",
    courseType: "专题讲座",
    tags: ["AI融合", "创新教学"],
    description: "了解前沿AI工具，并掌握将其融入日常教学设计的实用技巧。",
    duration: "3h",
    lessonCount: 8,
    rating: 4.9,
    ratingCount: 3400,
    coverGradient: "bg-gradient-to-br from-cyan-400 to-blue-600",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    chapters: [],
    assets: [
      { id: "a12", type: "prompt", title: "教师提效AI Prompt大全", fileFormat: "PDF", fileSize: "3MB", description: "覆盖备课、出题、评价等全场景的100+提示词", previewAvailable: true },
      { id: "a13", type: "guide", title: "主流AI工具操作手册", fileFormat: "PDF", fileSize: "5MB", description: "图文并茂的工具使用说明", previewAvailable: true }
    ],
    relatedCourseIds: []
  },
  {
    id: "c7",
    title: "高中数学思维可视化教学",
    instructor: "高名师",
    instructorTitle: "数学特级教师",
    subject: "数学",
    gradeLevel: "高中",
    courseType: "系列课",
    tags: ["思维可视化", "深度学习"],
    description: "帮助高中生构建数学模型，提升解题思维的可视化表达能力。",
    duration: "10h",
    lessonCount: 30,
    rating: 4.8,
    ratingCount: 800,
    coverGradient: "bg-gradient-to-br from-indigo-400 to-blue-600",
    isFeatured: false,
    isRecommended: false,
    status: "published",
    chapters: [
      { title: "第一章：数形结合思维", lessons: [{ title: "数形结合的基本思想", duration: "20:00", isFree: true }, { title: "案例：函数图像分析", duration: "25:00", isFree: false }] }
    ],
    assets: [
      { id: "c7a1", type: "lesson_plan", title: "函数图像分析教案", fileFormat: "DOCX", fileSize: "1.8MB", description: "基于数形结合的高中函数教案设计", previewAvailable: true },
      { id: "c7a2", type: "ppt", title: "思维导图工具课件", fileFormat: "PPTX", fileSize: "14MB", description: "可视化思维工具的使用示范", previewAvailable: true },
      { id: "c7a3", type: "worksheet", title: "学生思维可视化训练单", fileFormat: "PDF", fileSize: "2.1MB", description: "配套练习单，引导学生绘制思维过程", previewAvailable: true }
    ],
    relatedCourseIds: ["c1"]
  },
  {
    id: "c8",
    title: "小学道德与法治生活化教学",
    instructor: "李教育",
    instructorTitle: "教研员",
    subject: "道德与法治",
    gradeLevel: "小学",
    courseType: "精品课",
    tags: ["新课标"],
    description: "将道德与法治课堂与学生真实生活连接，打造有温度的课堂。",
    duration: "4h",
    lessonCount: 10,
    rating: 4.6,
    ratingCount: 450,
    coverGradient: "bg-gradient-to-br from-pink-400 to-red-500",
    isFeatured: false,
    isRecommended: true,
    status: "published",
    chapters: [
      { title: "第一章：生活化教学理念", lessons: [{ title: "什么是生活化道法课", duration: "15:00", isFree: true }, { title: "情境创设的艺术", duration: "20:00", isFree: false }] }
    ],
    assets: [
      { id: "c8a1", type: "lesson_plan", title: "《我的家乡》生活化教案", fileFormat: "DOCX", fileSize: "1.5MB", description: "引导学生从生活中发现德育主题", previewAvailable: true },
      { id: "c8a2", type: "ppt", title: "生活情境课件模板", fileFormat: "PPTX", fileSize: "9MB", description: "可替换本地素材的课件框架", previewAvailable: true },
      { id: "c8a3", type: "guide", title: "家校共育活动指引", fileFormat: "PDF", fileSize: "1.8MB", description: "配套家庭作业与亲子活动设计", previewAvailable: true }
    ],
    relatedCourseIds: ["c1"]
  },
  {
    id: "c9",
    title: "跨学科主题学习设计与实施",
    instructor: "吴专家",
    instructorTitle: "跨学科研究员",
    subject: "综合",
    gradeLevel: "初中",
    courseType: "工作坊",
    tags: ["跨学科", "项目式学习"],
    description: "从0到1带你设计跨学科主题活动。",
    duration: "7h",
    lessonCount: 20,
    rating: 4.8,
    ratingCount: 670,
    coverGradient: "bg-gradient-to-br from-violet-400 to-purple-600",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    chapters: [
      { title: "第一章：跨学科设计基础", lessons: [{ title: "跨学科学习的理论支撑", duration: "22:00", isFree: true }, { title: "主题选择与边界确定", duration: "28:00", isFree: false }] }
    ],
    assets: [
      { id: "c9a1", type: "lesson_plan", title: "《城市水资源》跨学科单元教案", fileFormat: "DOCX", fileSize: "3.2MB", description: "整合地理、生物、语文的综合主题教案", previewAvailable: true },
      { id: "c9a2", type: "ppt", title: "跨学科主题教学框架", fileFormat: "PPTX", fileSize: "11MB", description: "设计流程的可视化指导课件", previewAvailable: true },
      { id: "c9a3", type: "rubric", title: "跨学科项目评价工具", fileFormat: "PDF", fileSize: "1.6MB", description: "多维度评价量表", previewAvailable: true },
      { id: "c9a4", type: "prompt", title: "跨学科选题AI辅助Prompt", fileFormat: "TXT", fileSize: "0.3MB", description: "利用AI帮助筛选和优化跨学科主题", previewAvailable: true }
    ],
    relatedCourseIds: ["c4", "c13"]
  },
  {
    id: "c10",
    title: "差异化教学策略与实践",
    instructor: "周教授",
    instructorTitle: "教育心理学教授",
    subject: "综合",
    gradeLevel: "全学段",
    courseType: "专题讲座",
    tags: ["差异化教学"],
    description: "如何在班级授课制下关注每一个学生的个体差异并提供针对性教学。",
    duration: "4.5h",
    lessonCount: 12,
    rating: 4.9,
    ratingCount: 1200,
    coverGradient: "bg-gradient-to-br from-fuchsia-400 to-pink-600",
    isFeatured: false,
    isRecommended: false,
    status: "published",
    chapters: [
      { title: "第一章：了解学生差异", lessons: [{ title: "学习差异的成因分析", duration: "18:00", isFree: true }, { title: "学习风格测评工具", duration: "22:00", isFree: false }] }
    ],
    assets: [
      { id: "c10a1", type: "lesson_plan", title: "差异化分层教学教案框架", fileFormat: "DOCX", fileSize: "2.0MB", description: "适合不同学情的教案设计模板", previewAvailable: true },
      { id: "c10a2", type: "guide", title: "学习风格自测问卷", fileFormat: "PDF", fileSize: "1.2MB", description: "用于了解班级学生学习特点的工具", previewAvailable: true },
      { id: "c10a3", type: "prompt", title: "AI个性化任务生成Prompt", fileFormat: "TXT", fileSize: "0.4MB", description: "快速生成难度分层学习任务", previewAvailable: true }
    ],
    relatedCourseIds: ["c6"]
  },
  {
    id: "c11",
    title: "初中英语任务型教学设计",
    instructor: "郑讲师",
    instructorTitle: "市级骨干教师",
    subject: "英语",
    gradeLevel: "初中",
    courseType: "精品课",
    tags: ["新课标"],
    description: "基于真实语境的任务型英语教学实践。",
    duration: "5h",
    lessonCount: 14,
    rating: 4.7,
    ratingCount: 890,
    coverGradient: "bg-gradient-to-br from-blue-300 to-cyan-500",
    isFeatured: false,
    isRecommended: true,
    status: "published",
    chapters: [
      { title: "第一章：任务型教学理论", lessons: [{ title: "任务型教学的内涵与原则", duration: "20:00", isFree: true }, { title: "任务类型与设计要点", duration: "24:00", isFree: false }] }
    ],
    assets: [
      { id: "c11a1", type: "lesson_plan", title: "任务型教学示范教案（初中）", fileFormat: "DOCX", fileSize: "2.3MB", description: "完整的课前-课中-课后任务链设计", previewAvailable: true },
      { id: "c11a2", type: "ppt", title: "真实情境创设课件", fileFormat: "PPTX", fileSize: "10MB", description: "包含听说读写四技能整合任务", previewAvailable: true },
      { id: "c11a3", type: "worksheet", title: "学生任务卡模板", fileFormat: "DOCX", fileSize: "0.9MB", description: "可直接打印使用的学生活动卡", previewAvailable: true }
    ],
    relatedCourseIds: ["c3"]
  },
  {
    id: "c12",
    title: "高中语文整本书阅读与研讨",
    instructor: "王特级",
    instructorTitle: "语文特级教师",
    subject: "语文",
    gradeLevel: "高中",
    courseType: "系列课",
    tags: ["深度学习"],
    description: "高中阶段整本书阅读的深度研讨模式探讨。",
    duration: "9h",
    lessonCount: 25,
    rating: 4.8,
    ratingCount: 1050,
    coverGradient: "bg-gradient-to-br from-teal-400 to-emerald-600",
    isFeatured: false,
    isRecommended: false,
    status: "published",
    chapters: [
      { title: "第一章：整本书阅读的系统设计", lessons: [{ title: "导读课的设计策略", duration: "22:00", isFree: true }, { title: "推进课与汇报课设计", duration: "28:00", isFree: false }] }
    ],
    assets: [
      { id: "c12a1", type: "lesson_plan", title: "《红楼梦》整本书阅读序列教案", fileFormat: "DOCX", fileSize: "4.5MB", description: "覆盖导读、推进、汇报三段式设计", previewAvailable: true },
      { id: "c12a2", type: "ppt", title: "文本研读策略指导课件", fileFormat: "PPTX", fileSize: "13MB", description: "批注、摘录与思维导图结合", previewAvailable: true },
      { id: "c12a3", type: "rubric", title: "阅读汇报评价量表", fileFormat: "PDF", fileSize: "1.4MB", description: "结构化口头报告的量化评价工具", previewAvailable: true }
    ],
    relatedCourseIds: ["c2"]
  },
  {
    id: "c13",
    title: "小学美术项目化学习设计",
    instructor: "孙艺术",
    instructorTitle: "美术教研员",
    subject: "美术",
    gradeLevel: "小学",
    courseType: "工作坊",
    tags: ["项目式学习", "跨学科"],
    description: "将艺术创作与实际问题解决相结合的美术项目课设计。",
    duration: "3.5h",
    lessonCount: 10,
    rating: 4.8,
    ratingCount: 600,
    coverGradient: "bg-gradient-to-br from-rose-400 to-orange-500",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    chapters: [
      { title: "第一章：美术项目课概述", lessons: [{ title: "什么是美术项目化学习", duration: "15:00", isFree: true }, { title: "主题选择与材料准备", duration: "18:00", isFree: false }] }
    ],
    assets: [
      { id: "c13a1", type: "lesson_plan", title: "《我的校园地图》美术项目教案", fileFormat: "DOCX", fileSize: "2.8MB", description: "结合地图绘制与色彩设计的跨学科美术项目", previewAvailable: true },
      { id: "c13a2", type: "ppt", title: "艺术家案例欣赏课件", fileFormat: "PPTX", fileSize: "20MB", description: "优质图文并茂的艺术赏析资源", previewAvailable: true },
      { id: "c13a3", type: "rubric", title: "美术作品综合评价量表", fileFormat: "PDF", fileSize: "1.0MB", description: "从创意、技能、表达三维度评价学生作品", previewAvailable: true },
      { id: "c13a4", type: "guide", title: "材料采购与安全使用指南", fileFormat: "PDF", fileSize: "0.8MB", description: "小学美术课常用材料清单与使用注意事项", previewAvailable: true }
    ],
    relatedCourseIds: ["c4", "c9"]
  },
  {
    id: "c14",
    title: "核心素养导向的单元教学设计",
    instructor: "陈专家",
    instructorTitle: "课程研究专家",
    subject: "综合",
    gradeLevel: "全学段",
    courseType: "精品课",
    tags: ["核心素养", "新课标"],
    description: "大单元教学设计的理论框架与实操步骤。",
    duration: "8h",
    lessonCount: 22,
    rating: 4.9,
    ratingCount: 2100,
    coverGradient: "bg-gradient-to-br from-slate-600 to-slate-800",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    chapters: [
      { title: "第一章：大单元教学设计理论", lessons: [{ title: "单元教学设计的核心逻辑", duration: "25:00", isFree: true }, { title: "教-学-评一致性设计", duration: "30:00", isFree: false }] }
    ],
    assets: [
      { id: "c14a1", type: "lesson_plan", title: "大单元教学设计通用模板", fileFormat: "DOCX", fileSize: "3.0MB", description: "适用于各学科的大单元设计工具框架", previewAvailable: true },
      { id: "c14a2", type: "ppt", title: "核心素养目标拆解课件", fileFormat: "PPTX", fileSize: "16MB", description: "以案例驱动的素养目标表述方法指导", previewAvailable: true },
      { id: "c14a3", type: "rubric", title: "单元整体评价设计工具", fileFormat: "PDF", fileSize: "2.2MB", description: "从目标到评价的完整工具链", previewAvailable: true },
      { id: "c14a4", type: "prompt", title: "单元设计AI辅助Prompt集", fileFormat: "TXT", fileSize: "0.6MB", description: "大单元逆向设计全流程AI辅助提示词", previewAvailable: true }
    ],
    relatedCourseIds: ["c1", "c9"]
  }
];

export type Series = {
  id: string;
  title: string;
  description: string;
  coverGradient: string;
  courseCount: number;
  totalDuration: string;
  targetGrade: string;
  subject: string;
  tags: string[];
  courseIds: string[];
  objectives: string[];
};

export const mockSeries: Series[] = [

  {
    id: "s1",
    title: "新课标全面解读与实践",
    description: "从理论到落地，全面覆盖新课标在语文、数学、英语三科中的具体教学实践策略。",
    coverGradient: "bg-gradient-to-tr from-blue-600 to-indigo-800",
    courseCount: 4,
    totalDuration: "25h",
    targetGrade: "全学段",
    subject: "综合",
    tags: ["新课标", "核心素养"],
    courseIds: ["c1", "c3", "c11", "c14"],
    objectives: ["理解新课标核心理念", "掌握大单元设计方法", "能够设计素养导向的课堂活动", "建立教-学-评一致性意识"]
  },
  {
    id: "s2",
    title: "项目式学习设计完整路径",
    description: "系统学习PBL的设计流程，从问题驱动、项目规划到实施评价的完整闭环。",
    coverGradient: "bg-gradient-to-tr from-emerald-600 to-teal-800",
    courseCount: 3,
    totalDuration: "15h",
    targetGrade: "小学/初中",
    subject: "综合",
    tags: ["项目式学习", "跨学科"],
    courseIds: ["c1", "c4", "c13"],
    objectives: ["掌握PBL基本概念", "学会设计驱动性问题", "制定跨学科项目评价量表"]
  },
  {
    id: "s3",
    title: "AI赋能课堂教学实战",
    description: "紧跟技术前沿，将人工智能无缝融入备课、授课、批改等真实教学场景。",
    coverGradient: "bg-gradient-to-tr from-violet-600 to-purple-800",
    courseCount: 2,
    totalDuration: "11h",
    targetGrade: "全学段",
    subject: "信息技术",
    tags: ["AI融合", "创新教学"],
    courseIds: ["c6", "c10"],
    objectives: ["熟练使用5种以上教学AI工具", "构建个人专属的AI Prompt库", "利用AI实现差异化教学策略"]
  },
  {
    id: "s4",
    title: "深度学习理论与课堂实践",
    description: "基于深度学习理论构建高阶课堂，帮助教师设计能激活学生思维的教学活动。",
    coverGradient: "bg-gradient-to-tr from-amber-500 to-orange-700",
    courseCount: 4,
    totalDuration: "28h",
    targetGrade: "初中/高中",
    subject: "综合",
    tags: ["深度学习", "思维可视化", "核心素养"],
    courseIds: ["c5", "c7", "c9", "c12"],
    objectives: ["理解深度学习的核心概念", "掌握高阶思维培育策略", "设计能促进深度学习的课堂活动", "运用思维可视化工具提升教学效果"]
  },
  {
    id: "s5",
    title: "跨学科主题学习设计",
    description: "系统学习跨学科教学设计方法，从理论框架到真实案例，帮助教师打破学科边界，培育学生综合素养。",
    coverGradient: "bg-gradient-to-tr from-teal-500 to-cyan-700",
    courseCount: 3,
    totalDuration: "15.5h",
    targetGrade: "小学/初中",
    subject: "综合",
    tags: ["跨学科", "项目式学习", "核心素养"],
    courseIds: ["c4", "c9", "c13"],
    objectives: ["理解跨学科教学的价值与挑战", "掌握主题式学习的设计框架", "学会整合不同学科的知识与方法", "开发至少一个完整的跨学科主题单元"]
  }
];

export const mockLearningRecords = [
  { courseId: "c1", progress: 65, lastWatched: "2023-10-25T10:30:00Z", isCompleted: false, isFavorited: true, startedAt: "2023-10-10T08:00:00Z" },
  { courseId: "c6", progress: 30, lastWatched: "2023-10-26T14:15:00Z", isCompleted: false, isFavorited: false, startedAt: "2023-10-20T09:00:00Z" },
  { courseId: "c14", progress: 100, lastWatched: "2023-09-15T16:45:00Z", isCompleted: true, isFavorited: true, startedAt: "2023-09-01T10:00:00Z" },
  { courseId: "c2", progress: 0, lastWatched: null, isCompleted: false, isFavorited: true, startedAt: null }
];
