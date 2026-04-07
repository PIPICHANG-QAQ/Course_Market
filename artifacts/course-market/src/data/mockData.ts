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
  },
  {
    id: "user-3",
    email: "creator@edu.cn",
    password: "123456",
    role: "creator" as const,
    name: "王创作者",
    avatarInitials: "王",
  },
];

export type CourseMaterial = {
  id: string;
  filename: string;
  size: string;
  type: string;
};

export type AttachmentCategory = "template" | "ppt" | "prompt" | "worksheet" | "reference";

export type CourseAttachment = {
  id: string;
  name: string;
  description: string;
  category: AttachmentCategory;
  filename: string;
  size: string;
  requiresEnrollment: boolean;
};

export type Lecture = {
  id: string;
  title: string;
  type: "video" | "article" | "quiz";
  duration: string;
  isFree: boolean;
  video?: { filename: string; size: string };
  materials: CourseMaterial[];
  description?: string;
};

export type Section = {
  id: string;
  title: string;
  lectures: Lecture[];
};

export type Certificate = {
  enabled: boolean;
  mode?: "template" | "custom";
  title: string;
  description: string;
  issuer?: string;
  sealText?: string;
  customFile?: { filename: string; size: string; fileType: "image" | "pdf" };
};

export type Course = {
  id: string;
  title: string;
  instructor: string;
  instructorTitle: string;
  instructorBio: string;
  subject: string;
  gradeLevel: string;
  courseType: string;
  level: "beginner" | "intermediate" | "advanced" | "all";
  tags: string[];
  description: string;
  whatYouLearn: string[];
  requirements: string[];
  targetAudience: string[];
  duration: string;
  lessonCount: number;
  enrollCount: number;
  rating: number;
  ratingCount: number;
  coverGradient: string;
  isFeatured: boolean;
  isRecommended: boolean;
  status: "published" | "draft" | "archived";
  sections: Section[];
  certificate: Certificate;
  attachments: CourseAttachment[];
  relatedCourseIds: string[];
  requiredLectureIds?: string[];
};

function makeLecture(id: string, title: string, duration: string, isFree: boolean, videoFile?: string): Lecture {
  return {
    id,
    title,
    type: "video",
    duration,
    isFree,
    video: videoFile ? { filename: videoFile, size: "120MB" } : undefined,
    materials: [],
  };
}

export const mockCourses: Course[] = [
  {
    id: "c1",
    title: "项目式学习在小学数学中的实践",
    instructor: "陈名师",
    instructorTitle: "特级教师 / 教育学博士",
    instructorBio: "国家级教学名师，从事小学数学教育30年，主导省级课题5项，出版专著3本。",
    subject: "数学",
    gradeLevel: "小学",
    courseType: "精品课",
    level: "intermediate",
    tags: ["项目式学习", "核心素养", "新课标"],
    description: "本课程从真实的课堂案例出发，详细讲解如何在小学数学教学中设计并实施项目式学习，帮助学生在真实情境中解决问题，培养核心素养。",
    whatYouLearn: [
      "掌握项目式学习的核心设计原则",
      "能够独立设计驱动性问题",
      "学会创设真实的数学情境",
      "构建完整的项目评价体系",
    ],
    requirements: ["具备小学数学教学经验", "了解基本的课程设计方法"],
    targetAudience: ["小学数学教师", "教研员", "师范生"],
    duration: "4.5h",
    lessonCount: 12,
    enrollCount: 3856,
    rating: 4.9,
    ratingCount: 1284,
    coverGradient: "bg-gradient-to-br from-blue-400 to-indigo-600",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s1-1",
        title: "第一章：项目式学习基础认知",
        lectures: [
          { ...makeLecture("l1-1", "什么是数学项目式学习", "15:20", true, "lesson1_intro.mp4"), materials: [{ id: "m1", filename: "项目式学习概念导图.pdf", size: "1.2MB", type: "pdf" }] },
          { ...makeLecture("l1-2", "项目式学习与传统教学的区别", "18:45", false, "lesson1_compare.mp4"), materials: [] },
          { ...makeLecture("l1-3", "国内外成功案例赏析", "20:00", false, "lesson1_cases.mp4"), materials: [{ id: "m2", filename: "案例集.docx", size: "2.4MB", type: "docx" }] },
        ],
      },
      {
        id: "s1-2",
        title: "第二章：如何设计好问题",
        lectures: [
          { ...makeLecture("l2-1", "真实情境的创设技巧", "22:10", false, "lesson2_context.mp4"), materials: [] },
          { ...makeLecture("l2-2", "驱动性问题的设计框架", "25:00", false, "lesson2_framework.mp4"), materials: [{ id: "m3", filename: "问题设计模板.docx", size: "0.8MB", type: "docx" }] },
        ],
      },
      {
        id: "s1-3",
        title: "第三章：课堂实施与评价",
        lectures: [
          { ...makeLecture("l3-1", "课堂实施的关键节点", "24:00", false, "lesson3_impl.mp4"), materials: [] },
          { ...makeLecture("l3-2", "形成性评价工具的使用", "22:30", false, "lesson3_eval.mp4"), materials: [{ id: "m4", filename: "评价量表.pdf", size: "1.5MB", type: "pdf" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "项目式学习实践认证", description: "完成本课程全部内容后颁发" },
    attachments: [
      { id: "a1-1", name: "项目式学习单元设计模板", description: "包含驱动性问题、学习目标、评价规划的完整设计框架，可直接填写使用", category: "template", filename: "PBL_单元设计模板.docx", size: "1.8 MB", requiresEnrollment: true },
      { id: "a1-2", name: "课程配套PPT合集", description: "全课程12讲次对应PPT，含教学设计图解与案例分析", category: "ppt", filename: "PBL数学教学_全套PPT.pptx", size: "24.6 MB", requiresEnrollment: true },
      { id: "a1-3", name: "AI备课提示词模板", description: "使用ChatGPT/文心一言辅助设计PBL课程的高质量Prompt合集", category: "prompt", filename: "PBL备课Prompt模板集.txt", size: "0.2 MB", requiresEnrollment: true },
      { id: "a1-4", name: "学生项目评价量表", description: "适用于小学数学项目的多维度评价工具，含自评、互评与教师评三个版本", category: "worksheet", filename: "项目评价量表_三版本.pdf", size: "0.9 MB", requiresEnrollment: true },
      { id: "a1-5", name: "课程参考文献目录", description: "本课程引用的核心文献与推荐延伸阅读书单", category: "reference", filename: "参考文献与书单.pdf", size: "0.3 MB", requiresEnrollment: false },
    ],
    relatedCourseIds: ["c4", "c8"],
  },
  {
    id: "c2",
    title: "初中语文整本书阅读教学设计",
    instructor: "王老师",
    instructorTitle: "市级学科带头人",
    instructorBio: "从事初中语文教学20年，市级骨干教师，参与编写省级教材辅助读本。",
    subject: "语文",
    gradeLevel: "初中",
    courseType: "精品课",
    level: "intermediate",
    tags: ["深度学习", "新课标", "思维可视化"],
    description: "针对初中名著阅读教学痛点，提供结构化的阅读指导策略和课堂活动设计方案。",
    whatYouLearn: ["掌握整本书阅读的三段式教学法", "设计多样化的阅读任务", "培养学生的批注式阅读习惯", "构建阅读汇报与展示平台"],
    requirements: ["初中语文教学经验1年以上"],
    targetAudience: ["初中语文教师", "教研员"],
    duration: "6h",
    lessonCount: 18,
    enrollCount: 2140,
    rating: 4.8,
    ratingCount: 956,
    coverGradient: "bg-gradient-to-br from-emerald-400 to-teal-600",
    isFeatured: false,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s2-1",
        title: "第一章：整本书阅读的困境与突破",
        lectures: [
          { ...makeLecture("l2-1-1", "阅读教学的现状分析", "20:00", true, "c2_l1.mp4"), materials: [] },
          { ...makeLecture("l2-1-2", "破局策略：任务驱动与支架搭建", "25:30", false, "c2_l2.mp4"), materials: [{ id: "c2m1", filename: "教学支架设计手册.pdf", size: "2.1MB", type: "pdf" }] },
        ],
      },
      {
        id: "s2-2",
        title: "第二章：导读课设计",
        lectures: [
          { ...makeLecture("l2-2-1", "导读课的核心目标", "18:00", false, "c2_l3.mp4"), materials: [] },
          { ...makeLecture("l2-2-2", "实战：《骆驼祥子》导读设计", "30:00", false, "c2_l4.mp4"), materials: [{ id: "c2m2", filename: "骆驼祥子导读教案.docx", size: "1.8MB", type: "docx" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "整本书阅读教学设计证书", description: "完成所有章节学习后颁发" },
    attachments: [
      { id: "a2-1", name: "整本书阅读教学设计模板", description: "三段式教学法（导读课/推进课/汇报课）完整教案模板，含填写说明", category: "template", filename: "整本书阅读_教案模板.docx", size: "2.3 MB", requiresEnrollment: true },
      { id: "a2-2", name: "阅读任务单系列", description: "8套不同名著适用的学生阅读任务单，可直接印发", category: "worksheet", filename: "阅读任务单_8套合集.pdf", size: "3.1 MB", requiresEnrollment: true },
      { id: "a2-3", name: "AI生成阅读问题提示词", description: "输入书目即可自动生成分层阅读问题的Prompt模板", category: "prompt", filename: "阅读问题生成Prompt.txt", size: "0.1 MB", requiresEnrollment: true },
      { id: "a2-4", name: "推荐书目与资源汇总", description: "初中阶段经典名著推荐清单及配套阅读资源链接", category: "reference", filename: "初中整本书推荐书目.pdf", size: "0.5 MB", requiresEnrollment: false },
    ],
    relatedCourseIds: ["c12"],
  },
  {
    id: "c3",
    title: "新课标下高中英语读写结合教学",
    instructor: "林教授",
    instructorTitle: "师范大学外语学院客座教授",
    instructorBio: "外语教学研究专家，主持国家级教研课题2项，发表核心期刊论文20余篇。",
    subject: "英语",
    gradeLevel: "高中",
    courseType: "系列课",
    level: "advanced",
    tags: ["新课标", "核心素养"],
    description: "全面解读英语新课标中的读写结合要求，提供大量真实的高中课堂教学案例与素材。",
    whatYouLearn: ["理解读写结合的理论依据", "设计基于语篇的写作任务", "运用支架策略指导写作过程", "建立写作评价与反馈机制"],
    requirements: ["高中英语教学经验", "了解新课标基本要求"],
    targetAudience: ["高中英语教师", "学科教研员"],
    duration: "8h",
    lessonCount: 24,
    enrollCount: 4210,
    rating: 4.7,
    ratingCount: 1540,
    coverGradient: "bg-gradient-to-br from-purple-400 to-indigo-600",
    isFeatured: true,
    isRecommended: false,
    status: "published",
    sections: [
      {
        id: "s3-1",
        title: "第一章：读写结合理论框架",
        lectures: [
          { ...makeLecture("l3-1-1", "新课标视角下的读写结合", "22:00", true, "c3_l1.mp4"), materials: [] },
          { ...makeLecture("l3-1-2", "语篇分析与写作输入", "28:00", false, "c3_l2.mp4"), materials: [{ id: "c3m1", filename: "语篇分析工具表.docx", size: "1.1MB", type: "docx" }] },
        ],
      },
      {
        id: "s3-2",
        title: "第二章：课堂实践设计",
        lectures: [
          { ...makeLecture("l3-2-1", "读后续写任务设计", "25:00", false, "c3_l3.mp4"), materials: [] },
          { ...makeLecture("l3-2-2", "评价标准与反馈策略", "20:00", false, "c3_l4.mp4"), materials: [{ id: "c3m2", filename: "写作评价量表.pdf", size: "0.9MB", type: "pdf" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "高中英语读写教学证书", description: "完成本课程所有内容后颁发" },
    attachments: [
      { id: "a3-1", name: "读写结合课型教案模板", description: "覆盖阅读输入→语言内化→写作输出三环节的标准教案框架", category: "template", filename: "读写结合教案模板.docx", size: "1.5 MB", requiresEnrollment: true },
      { id: "a3-2", name: "课程全套PPT课件", description: "24讲次完整PPT，含语篇范例、任务设计图示与板书提示", category: "ppt", filename: "高中英语读写_全套课件.pptx", size: "31.2 MB", requiresEnrollment: true },
      { id: "a3-3", name: "写作任务设计提示词", description: "用于AI辅助生成不同话题、不同难度写作任务的Prompt模板集", category: "prompt", filename: "写作任务设计Prompt库.txt", size: "0.2 MB", requiresEnrollment: true },
      { id: "a3-4", name: "写作评价量表（学生版）", description: "英语议论文/说明文写作分项评分量表，适合师生共同使用", category: "worksheet", filename: "英语写作评价量表.pdf", size: "0.7 MB", requiresEnrollment: true },
      { id: "a3-5", name: "推荐语篇与素材包", description: "精选30篇适合高中读写教学的英语语篇，含体裁、话题标注", category: "reference", filename: "推荐语篇素材包.pdf", size: "2.8 MB", requiresEnrollment: false },
    ],
    relatedCourseIds: ["c11"],
  },
  {
    id: "c4",
    title: "小学科学探究式学习设计",
    instructor: "赵科学家",
    instructorTitle: "科学教育专家",
    instructorBio: "中国科学教育学会会员，长期致力于小学科学探究课程设计与推广。",
    subject: "科学",
    gradeLevel: "小学",
    courseType: "工作坊",
    level: "beginner",
    tags: ["跨学科", "项目式学习"],
    description: "通过动手实验与跨学科探究，培养小学生的科学思维与动手能力。",
    whatYouLearn: ["设计基于探究的科学活动", "引导学生提出科学问题", "整合多学科知识解决问题", "建立实验记录与反思习惯"],
    requirements: ["小学阶段任意学科教学经验"],
    targetAudience: ["小学科学教师", "跨学科课程开发者"],
    duration: "5h",
    lessonCount: 15,
    enrollCount: 1920,
    rating: 4.8,
    ratingCount: 890,
    coverGradient: "bg-gradient-to-br from-amber-400 to-orange-600",
    isFeatured: false,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s4-1",
        title: "第一章：探究式学习基础",
        lectures: [
          { ...makeLecture("l4-1-1", "什么是探究式学习", "18:00", true, "c4_l1.mp4"), materials: [] },
          { ...makeLecture("l4-1-2", "提问驱动：如何引导学生发现问题", "22:00", false, "c4_l2.mp4"), materials: [] },
        ],
      },
      {
        id: "s4-2",
        title: "第二章：实验设计与记录",
        lectures: [
          { ...makeLecture("l4-2-1", "控制变量法在小学的教法", "20:00", false, "c4_l3.mp4"), materials: [{ id: "c4m1", filename: "实验记录单模板.pdf", size: "0.8MB", type: "pdf" }] },
          { ...makeLecture("l4-2-2", "实验结论的表达与分享", "18:30", false, "c4_l4.mp4"), materials: [] },
        ],
      },
    ],
    certificate: { enabled: false, title: "", description: "" },
    attachments: [],
    relatedCourseIds: ["c1"],
  },
  {
    id: "c5",
    title: "初中历史议题式教学实践",
    instructor: "刘讲师",
    instructorTitle: "历史教研员",
    instructorBio: "区级历史教研员，从事历史教学研究15年，多次荣获省市级教学优秀奖。",
    subject: "历史",
    gradeLevel: "初中",
    courseType: "精品课",
    level: "intermediate",
    tags: ["深度学习", "核心素养"],
    description: "探讨如何在初中历史教学中引入议题式学习，提升学生的史料实证能力。",
    whatYouLearn: ["理解议题式教学的理论依据", "筛选和提炼历史议题", "设计基于史料的探究活动", "培养学生历史解释能力"],
    requirements: ["初中历史教学经验"],
    targetAudience: ["初中历史教师", "历史教研员"],
    duration: "6h",
    lessonCount: 16,
    enrollCount: 2580,
    rating: 4.9,
    ratingCount: 1120,
    coverGradient: "bg-gradient-to-br from-red-400 to-rose-600",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s5-1",
        title: "第一章：议题式教学的本质",
        lectures: [
          { ...makeLecture("l5-1-1", "议题式教学溯源与意义", "20:00", true, "c5_l1.mp4"), materials: [] },
          { ...makeLecture("l5-1-2", "好议题的标准", "24:00", false, "c5_l2.mp4"), materials: [{ id: "c5m1", filename: "议题筛选清单.pdf", size: "0.7MB", type: "pdf" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "历史议题式教学认证", description: "完成全部课程后颁发" },
    attachments: [],
    relatedCourseIds: [],
  },
  {
    id: "c6",
    title: "AI工具在课堂教学中的应用",
    instructor: "张先锋",
    instructorTitle: "教育技术先锋",
    instructorBio: "教育科技创业者，前硅谷工程师，致力于将AI技术落地到K12课堂。",
    subject: "信息技术",
    gradeLevel: "全学段",
    courseType: "专题讲座",
    level: "beginner",
    tags: ["AI融合", "创新教学"],
    description: "了解前沿AI工具，并掌握将其融入日常教学设计的实用技巧。",
    whatYouLearn: ["熟练使用ChatGPT辅助备课", "用AI快速生成分层练习题", "利用AI工具个性化批改作文", "搭建个人AI提示词库"],
    requirements: ["无需技术背景，有手机/电脑即可"],
    targetAudience: ["所有学段教师", "教育管理者"],
    duration: "3h",
    lessonCount: 8,
    enrollCount: 8920,
    rating: 4.9,
    ratingCount: 3400,
    coverGradient: "bg-gradient-to-br from-cyan-400 to-blue-600",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s6-1",
        title: "第一章：AI工具入门",
        lectures: [
          { ...makeLecture("l6-1-1", "2024年最值得教师关注的AI工具", "18:00", true, "c6_l1.mp4"), materials: [{ id: "c6m1", filename: "AI工具清单.pdf", size: "1.2MB", type: "pdf" }] },
          { ...makeLecture("l6-1-2", "如何写出高质量的提示词", "22:00", false, "c6_l2.mp4"), materials: [] },
        ],
      },
      {
        id: "s6-2",
        title: "第二章：AI融入教学设计",
        lectures: [
          { ...makeLecture("l6-2-1", "AI辅助备课：10分钟完成教案", "25:00", false, "c6_l3.mp4"), materials: [] },
          { ...makeLecture("l6-2-2", "用AI批改作文的实战演示", "20:00", false, "c6_l4.mp4"), materials: [{ id: "c6m2", filename: "AI批改Prompt模板.txt", size: "0.3MB", type: "txt" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "AI教学融合应用证书", description: "完成课程并通过测验后颁发" },
    attachments: [],
    relatedCourseIds: [],
  },
  {
    id: "c7",
    title: "高中数学思维可视化教学",
    instructor: "高名师",
    instructorTitle: "数学特级教师",
    instructorBio: "全国优秀教师，高中数学特级教师，执教30年，擅长思维可视化教学法。",
    subject: "数学",
    gradeLevel: "高中",
    courseType: "系列课",
    level: "advanced",
    tags: ["思维可视化", "深度学习"],
    description: "帮助高中生构建数学模型，提升解题思维的可视化表达能力。",
    whatYouLearn: ["掌握数形结合的教学方法", "设计思维导图辅助解题活动", "运用几何画板等工具", "建立数学建模思维框架"],
    requirements: ["高中数学教学经验", "了解基本的几何与代数内容"],
    targetAudience: ["高中数学教师", "数学竞赛辅导教师"],
    duration: "10h",
    lessonCount: 30,
    enrollCount: 1680,
    rating: 4.8,
    ratingCount: 800,
    coverGradient: "bg-gradient-to-br from-indigo-400 to-blue-600",
    isFeatured: false,
    isRecommended: false,
    status: "published",
    sections: [
      {
        id: "s7-1",
        title: "第一章：数形结合思维",
        lectures: [
          { ...makeLecture("l7-1-1", "数形结合的基本思想", "20:00", true, "c7_l1.mp4"), materials: [] },
          { ...makeLecture("l7-1-2", "案例：函数图像分析", "25:00", false, "c7_l2.mp4"), materials: [{ id: "c7m1", filename: "函数图像教案.docx", size: "1.8MB", type: "docx" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "高中数学思维可视化证书", description: "完成全部内容后颁发" },
    attachments: [],
    relatedCourseIds: ["c1"],
  },
  {
    id: "c8",
    title: "小学道德与法治生活化教学",
    instructor: "李教育",
    instructorTitle: "教研员",
    instructorBio: "小学品德教育专家，区级教研员，主编校本德育教材两套。",
    subject: "道德与法治",
    gradeLevel: "小学",
    courseType: "精品课",
    level: "beginner",
    tags: ["新课标"],
    description: "将道德与法治课堂与学生真实生活连接，打造有温度的课堂。",
    whatYouLearn: ["挖掘生活化教学素材", "设计情境化道法课堂", "开展家校共育活动", "构建道法学科素养评价"],
    requirements: ["小学阶段教师均可学习"],
    targetAudience: ["小学道德与法治教师", "班主任"],
    duration: "4h",
    lessonCount: 10,
    enrollCount: 1120,
    rating: 4.6,
    ratingCount: 450,
    coverGradient: "bg-gradient-to-br from-pink-400 to-red-500",
    isFeatured: false,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s8-1",
        title: "第一章：生活化教学理念",
        lectures: [
          { ...makeLecture("l8-1-1", "什么是生活化道法课", "15:00", true, "c8_l1.mp4"), materials: [] },
          { ...makeLecture("l8-1-2", "情境创设的艺术", "20:00", false, "c8_l2.mp4"), materials: [] },
        ],
      },
    ],
    certificate: { enabled: false, title: "", description: "" },
    attachments: [],
    relatedCourseIds: ["c1"],
  },
  {
    id: "c9",
    title: "跨学科主题学习设计与实施",
    instructor: "吴专家",
    instructorTitle: "跨学科研究员",
    instructorBio: "教育部跨学科课程研究项目成员，参与多省新课标落地实施工作。",
    subject: "综合",
    gradeLevel: "初中",
    courseType: "工作坊",
    level: "intermediate",
    tags: ["跨学科", "项目式学习"],
    description: "从0到1带你设计跨学科主题活动。",
    whatYouLearn: ["理解跨学科学习的课标依据", "选择合适的跨学科主题", "设计多学科协同教学方案", "建立跨学科项目评价体系"],
    requirements: ["有至少一门学科教学经验"],
    targetAudience: ["初中各学科教师", "学校课程负责人"],
    duration: "7h",
    lessonCount: 20,
    enrollCount: 1430,
    rating: 4.8,
    ratingCount: 670,
    coverGradient: "bg-gradient-to-br from-violet-400 to-purple-600",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s9-1",
        title: "第一章：跨学科设计基础",
        lectures: [
          { ...makeLecture("l9-1-1", "跨学科学习的理论支撑", "22:00", true, "c9_l1.mp4"), materials: [] },
          { ...makeLecture("l9-1-2", "主题选择与边界确定", "28:00", false, "c9_l2.mp4"), materials: [{ id: "c9m1", filename: "主题选择工具表.pdf", size: "1.0MB", type: "pdf" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "跨学科主题学习设计证书", description: "完成全部模块后颁发" },
    attachments: [],
    relatedCourseIds: ["c4", "c13"],
  },
  {
    id: "c10",
    title: "差异化教学策略与实践",
    instructor: "周教授",
    instructorTitle: "教育心理学教授",
    instructorBio: "华东师范大学教育心理学教授，研究方向为学习差异与个性化教学。",
    subject: "综合",
    gradeLevel: "全学段",
    courseType: "专题讲座",
    level: "intermediate",
    tags: ["差异化教学"],
    description: "如何在班级授课制下关注每一个学生的个体差异并提供针对性教学。",
    whatYouLearn: ["了解学生学习差异的成因", "设计分层教学任务", "运用弹性分组策略", "利用AI辅助差异化教学"],
    requirements: ["无特殊要求，各学段教师均可"],
    targetAudience: ["各学科教师", "教育管理者", "教研员"],
    duration: "4.5h",
    lessonCount: 12,
    enrollCount: 2860,
    rating: 4.9,
    ratingCount: 1200,
    coverGradient: "bg-gradient-to-br from-fuchsia-400 to-pink-600",
    isFeatured: false,
    isRecommended: false,
    status: "published",
    sections: [
      {
        id: "s10-1",
        title: "第一章：了解学生差异",
        lectures: [
          { ...makeLecture("l10-1-1", "学习差异的成因分析", "18:00", true, "c10_l1.mp4"), materials: [] },
          { ...makeLecture("l10-1-2", "学习风格测评工具", "22:00", false, "c10_l2.mp4"), materials: [{ id: "c10m1", filename: "学习风格问卷.pdf", size: "1.2MB", type: "pdf" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "差异化教学实践证书", description: "完成全部章节后颁发" },
    attachments: [],
    relatedCourseIds: ["c6"],
  },
  {
    id: "c11",
    title: "初中英语任务型教学设计",
    instructor: "郑讲师",
    instructorTitle: "市级骨干教师",
    instructorBio: "初中英语骨干教师，市级课题主持人，多次执教公开课并获奖。",
    subject: "英语",
    gradeLevel: "初中",
    courseType: "精品课",
    level: "intermediate",
    tags: ["新课标"],
    description: "基于真实语境的任务型英语教学实践。",
    whatYouLearn: ["理解任务型教学的三阶段模式", "设计不同层级的语言任务", "创设真实的语言交际情境", "建立任务型教学评价标准"],
    requirements: ["初中英语教学经验"],
    targetAudience: ["初中英语教师"],
    duration: "5h",
    lessonCount: 14,
    enrollCount: 1760,
    rating: 4.7,
    ratingCount: 890,
    coverGradient: "bg-gradient-to-br from-blue-300 to-cyan-500",
    isFeatured: false,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s11-1",
        title: "第一章：任务型教学理论",
        lectures: [
          { ...makeLecture("l11-1-1", "任务型教学的内涵与原则", "20:00", true, "c11_l1.mp4"), materials: [] },
          { ...makeLecture("l11-1-2", "任务类型与设计要点", "24:00", false, "c11_l2.mp4"), materials: [] },
        ],
      },
    ],
    certificate: { enabled: false, title: "", description: "" },
    attachments: [],
    relatedCourseIds: ["c3"],
  },
  {
    id: "c12",
    title: "高中语文整本书阅读与研讨",
    instructor: "王特级",
    instructorTitle: "语文特级教师",
    instructorBio: "国家级语文特级教师，曾多次担任高考语文评卷专家组成员。",
    subject: "语文",
    gradeLevel: "高中",
    courseType: "系列课",
    level: "advanced",
    tags: ["深度学习"],
    description: "高中阶段整本书阅读的深度研讨模式探讨。",
    whatYouLearn: ["建构整本书阅读的完整路径", "设计文本研读的支架与活动", "组织有深度的课堂研讨", "评价学生的阅读汇报质量"],
    requirements: ["高中语文教学经验"],
    targetAudience: ["高中语文教师", "语文教研员"],
    duration: "9h",
    lessonCount: 25,
    enrollCount: 2240,
    rating: 4.8,
    ratingCount: 1050,
    coverGradient: "bg-gradient-to-br from-teal-400 to-emerald-600",
    isFeatured: false,
    isRecommended: false,
    status: "published",
    sections: [
      {
        id: "s12-1",
        title: "第一章：整本书阅读的系统设计",
        lectures: [
          { ...makeLecture("l12-1-1", "导读课的设计策略", "22:00", true, "c12_l1.mp4"), materials: [] },
          { ...makeLecture("l12-1-2", "推进课与汇报课设计", "28:00", false, "c12_l2.mp4"), materials: [{ id: "c12m1", filename: "阅读汇报评价量表.pdf", size: "1.4MB", type: "pdf" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "高中语文整本书阅读证书", description: "完成全部章节后颁发" },
    attachments: [],
    relatedCourseIds: ["c2"],
  },
  {
    id: "c13",
    title: "小学美术项目化学习设计",
    instructor: "孙艺术",
    instructorTitle: "美术教研员",
    instructorBio: "区级美术教研员，从事美术项目课程开发多年，作品曾在全国展览。",
    subject: "美术",
    gradeLevel: "小学",
    courseType: "工作坊",
    level: "beginner",
    tags: ["项目式学习", "跨学科"],
    description: "将艺术创作与实际问题解决相结合的美术项目课设计。",
    whatYouLearn: ["理解美术项目化学习的设计逻辑", "选择合适的艺术项目主题", "整合跨学科知识创作作品", "建立美术多维评价量表"],
    requirements: ["小学美术教学经验或美术基础"],
    targetAudience: ["小学美术教师", "综合实践课教师"],
    duration: "3.5h",
    lessonCount: 10,
    enrollCount: 1240,
    rating: 4.8,
    ratingCount: 600,
    coverGradient: "bg-gradient-to-br from-rose-400 to-orange-500",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s13-1",
        title: "第一章：美术项目课概述",
        lectures: [
          { ...makeLecture("l13-1-1", "什么是美术项目化学习", "15:00", true, "c13_l1.mp4"), materials: [] },
          { ...makeLecture("l13-1-2", "主题选择与材料准备", "18:00", false, "c13_l2.mp4"), materials: [] },
        ],
      },
    ],
    certificate: { enabled: false, title: "", description: "" },
    attachments: [],
    relatedCourseIds: ["c4", "c9"],
  },
  {
    id: "c14",
    title: "核心素养导向的单元教学设计",
    instructor: "陈专家",
    instructorTitle: "课程研究专家",
    instructorBio: "教育部课程改革专家委员会成员，主持全国课程标准修订工作。",
    subject: "综合",
    gradeLevel: "全学段",
    courseType: "精品课",
    level: "advanced",
    tags: ["核心素养", "新课标"],
    description: "大单元教学设计的理论框架与实操步骤。",
    whatYouLearn: ["理解核心素养的结构与内涵", "建构大单元教学逆向设计流程", "设计教-学-评一致性方案", "制作单元整体评价工具"],
    requirements: ["有教学工作经验", "了解本学科课程标准"],
    targetAudience: ["各学段骨干教师", "学校教学管理者", "教研员"],
    duration: "8h",
    lessonCount: 22,
    enrollCount: 5340,
    rating: 4.9,
    ratingCount: 2100,
    coverGradient: "bg-gradient-to-br from-slate-600 to-slate-800",
    isFeatured: true,
    isRecommended: true,
    status: "published",
    sections: [
      {
        id: "s14-1",
        title: "第一章：大单元教学设计理论",
        lectures: [
          { ...makeLecture("l14-1-1", "单元教学设计的核心逻辑", "25:00", true, "c14_l1.mp4"), materials: [] },
          { ...makeLecture("l14-1-2", "教-学-评一致性设计", "30:00", false, "c14_l2.mp4"), materials: [{ id: "c14m1", filename: "大单元设计模板.docx", size: "3.0MB", type: "docx" }] },
        ],
      },
      {
        id: "s14-2",
        title: "第二章：素养目标的拆解与落地",
        lectures: [
          { ...makeLecture("l14-2-1", "核心素养目标的表述方法", "22:00", false, "c14_l3.mp4"), materials: [] },
          { ...makeLecture("l14-2-2", "实战：某学科大单元设计全流程", "35:00", false, "c14_l4.mp4"), materials: [{ id: "c14m2", filename: "完整单元设计案例.pdf", size: "2.8MB", type: "pdf" }] },
        ],
      },
    ],
    certificate: { enabled: true, title: "核心素养单元设计专业认证", description: "完成全部学习并通过结业测验后颁发" },
    attachments: [],
    relatedCourseIds: ["c1", "c9"],
  },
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
    totalDuration: "23h",
    targetGrade: "初中/高中",
    subject: "综合",
    tags: ["深度学习", "思维可视化"],
    courseIds: ["c2", "c5", "c7", "c12"],
    objectives: ["理解深度学习的内涵", "设计高阶思维任务", "构建思维可视化课堂", "开展研讨式教学"]
  },
];

export type LearningRecord = {
  courseId: string;
  progress: number;
  isCompleted: boolean;
  isFavorited: boolean;
  completedLectureIds: string[];
};

export const mockLearningRecords: LearningRecord[] = [
  { courseId: "c1", progress: 65, isCompleted: false, isFavorited: true, completedLectureIds: ["l1-1", "l1-2", "l1-3", "l2-1"] },
  { courseId: "c3", progress: 100, isCompleted: true, isFavorited: false, completedLectureIds: ["l3-1-1", "l3-1-2", "l3-2-1", "l3-2-2"] },
  { courseId: "c6", progress: 30, isCompleted: false, isFavorited: true, completedLectureIds: ["l6-1-1"] },
  { courseId: "c14", progress: 100, isCompleted: true, isFavorited: true, completedLectureIds: ["l14-1-1", "l14-1-2", "l14-2-1", "l14-2-2"] },
];
