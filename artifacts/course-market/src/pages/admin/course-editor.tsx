import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useGetCourse, useCreateCourse, useUpdateCourse, type CourseDetailResponse, type SectionResponse, type LectureResponse, type MaterialResponse, type CourseListItem, type CertificateConfigResponse } from "@workspace/api-client-react";
import { useDict } from "@/contexts/DictContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Plus, Trash2, ChevronUp, ChevronDown, Upload, FileVideo,
  FileText, GraduationCap, Award, X, Pencil, Check, LayoutTemplate,
  ImageIcon, CheckCircle2, Calendar,
} from "lucide-react";


type CourseForm = {
  title: string;
  instructor: string;
  instructorTitle: string;
  instructorBio: string;
  subject: string;
  gradeLevel: string;
  courseType: string;
  level: string;
  tags: string[];
  description: string;
  whatYouLearn: string[];
  requirements: string[];
  targetAudience: string[];
  duration: string;
  coverGradient: string;
  status: string;
  relatedCourseIds: string[];
  requiredLectureIds: string[];
  sections: SectionResponse[];
  attachments: CourseDetailResponse["attachments"];
  certificate: CourseDetailResponse["certificate"];
};

function emptySection(): SectionResponse {
  return { id: `sec-${Date.now()}`, title: "新章节", sortOrder: 0, lectures: [] };
}

function emptyLecture(): LectureResponse {
  return { id: `lec-${Date.now()}`, title: "新讲次", type: "video", duration: "00:00", isFree: false, sortOrder: 0, materials: [] };
}

function FileUploadButton({
  label, accept, icon: Icon, onUpload, currentFile,
}: {
  label: string; accept: string; icon: React.ElementType;
  onUpload: (filename: string, size: string) => void;
  currentFile?: { filename: string; size: string };
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef} type="file" accept={accept} className="hidden"
        onChange={e => {
          const f = e.target.files?.[0];
          if (!f) return;
          const sizeKB = f.size / 1024;
          const sizeStr = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)}MB` : `${Math.round(sizeKB)}KB`;
          onUpload(f.name, sizeStr);
          e.target.value = "";
        }}
      />
      {currentFile ? (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5 text-sm">
          <Icon className="h-4 w-4 text-emerald-600 shrink-0" />
          <span className="text-emerald-700 truncate max-w-[200px]">{currentFile.filename}</span>
          <span className="text-emerald-500 text-xs shrink-0">({currentFile.size})</span>
        </div>
      ) : (
        <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => inputRef.current?.click()}>
          <Upload className="h-4 w-4" />
          {label}
        </Button>
      )}
      {currentFile && (
        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => onUpload("", "")}>
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

function MaterialUploader({ materials, onChange }: { materials: MaterialResponse[]; onChange: (m: MaterialResponse[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const sizeKB = f.size / 1024;
    const sizeStr = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)}MB` : `${Math.round(sizeKB)}KB`;
    const ext = f.name.split(".").pop()?.toLowerCase() || "file";
    const newMat: MaterialResponse = { id: `mat-${Date.now()}`, filename: f.name, size: sizeStr, type: ext };
    onChange([...materials, newMat]);
    e.target.value = "";
  };
  return (
    <div className="space-y-2">
      <input ref={inputRef} type="file" className="hidden" onChange={handleFile} />
      {materials.map(m => (
        <div key={m.id} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-md px-3 py-1.5 text-sm">
          <FileText className="h-3.5 w-3.5 text-slate-500 shrink-0" />
          <span className="truncate max-w-[220px]">{m.filename}</span>
          <span className="text-slate-400 text-xs shrink-0">({m.size})</span>
          <button type="button" className="ml-auto text-slate-400 hover:text-red-500" onClick={() => onChange(materials.filter(x => x.id !== m.id))}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => inputRef.current?.click()}>
        <Plus className="h-3.5 w-3.5" />上传课件附件
      </Button>
    </div>
  );
}

type AdminCourseEditorProps = { allCourses: CourseListItem[]; onSave: () => void; basePath?: string };

export default function AdminCourseEditor({ allCourses, onSave, basePath = "/admin/courses" }: AdminCourseEditorProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { getEnabledItems } = useDict();
  const isNew = !id || id === "new";

  const SUBJECTS = getEnabledItems("SUBJECT").map(i => i.value);
  const GRADES = getEnabledItems("GRADE").map(i => i.value);
  const TYPES = getEnabledItems("COURSE_TYPE").map(i => i.value);
  const LEVELS = getEnabledItems("LEVEL").map(i => ({ value: i.value, label: i.label }));
  const TAG_OPTIONS = getEnabledItems("COURSE_TAG").map(i => i.value);

  const { data: existingDetail } = useGetCourse(isNew ? "" : (id ?? ""), { query: { enabled: !isNew && !!id, queryKey: ["getCourse", id ?? ""] } });

  const [formInit, setFormInit] = useState(false);
  const [form, setForm] = useState<CourseForm>({
    title: "", instructor: "", instructorTitle: "", instructorBio: "", subject: "数学", gradeLevel: "小学",
    courseType: "精品课", level: "beginner", tags: [], description: "",
    whatYouLearn: [""], requirements: [""], targetAudience: [""],
    duration: "", status: "draft",
    sections: [], certificate: { enabled: false, mode: "template", title: "", description: "", issuer: "", sealText: "" },
    coverGradient: "bg-gradient-to-br from-blue-400 to-indigo-600", relatedCourseIds: [],
    attachments: [], requiredLectureIds: [],
  });

  useEffect(() => {
    if (existingDetail && !formInit) {
      setFormInit(true);
      setForm({
        title: existingDetail.title, instructor: existingDetail.instructor,
        instructorTitle: existingDetail.instructorTitle ?? "", instructorBio: existingDetail.instructorBio ?? "",
        subject: existingDetail.subject, gradeLevel: existingDetail.gradeLevel,
        courseType: existingDetail.courseType, level: existingDetail.level, tags: [...existingDetail.tags],
        description: existingDetail.description, whatYouLearn: [...(existingDetail.whatYouLearn ?? [])],
        requirements: [...(existingDetail.requirements ?? [])], targetAudience: [...(existingDetail.targetAudience ?? [])],
        duration: existingDetail.duration, status: existingDetail.status,
        sections: JSON.parse(JSON.stringify(existingDetail.sections)),
        certificate: existingDetail.certificate ? { ...existingDetail.certificate } : { enabled: false, mode: "template", title: "", description: "", issuer: "", sealText: "" },
        coverGradient: existingDetail.coverGradient, relatedCourseIds: [...(existingDetail.relatedCourseIds ?? [])],
        attachments: [...existingDetail.attachments],
        requiredLectureIds: [...(existingDetail.requiredLectureIds ?? [])],
      });
    }
  }, [existingDetail, formInit]);

  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingLectureId, setEditingLectureId] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [customCertPreview, setCustomCertPreview] = useState<string | null>(null);
  const customCertRef = useRef<HTMLInputElement>(null);

  const updateForm = (patch: Partial<CourseForm>) => setForm(prev => ({ ...prev, ...patch }));

  const updateCert = (patch: Partial<CertificateConfigResponse>) =>
    updateForm({ certificate: { ...(form.certificate ?? { enabled: false, title: "", description: "" }), ...patch } as CertificateConfigResponse });

  const handleCustomCertUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const sizeKB = f.size / 1024;
    const sizeStr = sizeKB > 1024 ? `${(sizeKB / 1024).toFixed(1)}MB` : `${Math.round(sizeKB)}KB`;
    const isPdf = f.type === "application/pdf";
    const fileType: "image" | "pdf" = isPdf ? "pdf" : "image";
    updateCert({ customFilename: f.name, customFileSize: sizeStr, customFileType: fileType });
    if (!isPdf) {
      const reader = new FileReader();
      reader.onload = ev => setCustomCertPreview(ev.target?.result as string);
      reader.readAsDataURL(f);
    } else {
      setCustomCertPreview(null);
    }
    e.target.value = "";
  };

  const totalLectures = form.sections.reduce((a, s) => a + s.lectures.length, 0);

  const addSection = () => {
    const s = emptySection();
    setForm(prev => ({ ...prev, sections: [...prev.sections, s] }));
    setEditingSectionId(s.id);
    setOpenSections(prev => [...prev, s.id]);
  };

  const updateSection = (sId: string, patch: Partial<SectionResponse>) =>
    setForm(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === sId ? { ...s, ...patch } : s),
    }));

  const deleteSection = (sId: string) =>
    setForm(prev => {
      const deletedLectureIds = new Set(
        (prev.sections.find(s => s.id === sId)?.lectures ?? []).map(l => l.id)
      );
      return {
        ...prev,
        sections: prev.sections.filter(s => s.id !== sId),
        requiredLectureIds: prev.requiredLectureIds.filter(id => !deletedLectureIds.has(id)),
      };
    });

  const moveSection = (sId: string, dir: -1 | 1) => {
    setForm(prev => {
      const idx = prev.sections.findIndex(s => s.id === sId);
      if (idx + dir < 0 || idx + dir >= prev.sections.length) return prev;
      const arr = [...prev.sections];
      [arr[idx], arr[idx + dir]] = [arr[idx + dir], arr[idx]];
      return { ...prev, sections: arr };
    });
  };

  const addLecture = (sId: string) => {
    const l = emptyLecture();
    setForm(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sId ? { ...s, lectures: [...s.lectures, l] } : s
      ),
    }));
    setEditingLectureId(l.id);
  };

  const updateLecture = (sId: string, lId: string, patch: Partial<LectureResponse>) =>
    setForm(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sId
          ? { ...s, lectures: s.lectures.map(l => l.id === lId ? { ...l, ...patch } : l) }
          : s
      ),
    }));

  const deleteLecture = (sId: string, lId: string) =>
    setForm(prev => ({
      ...prev,
      sections: prev.sections.map(s =>
        s.id === sId
          ? { ...s, lectures: s.lectures.filter(l => l.id !== lId) }
          : s
      ),
      requiredLectureIds: prev.requiredLectureIds.filter(id => id !== lId),
    }));

  const createCourseMutation = useCreateCourse();
  const updateCourseMutation = useUpdateCourse();

  const handleSave = async () => {
    if (!form.title.trim()) { toast({ title: "请填写课程名称", variant: "destructive" }); return; }
    if (!form.instructor.trim()) { toast({ title: "请填写讲师姓名", variant: "destructive" }); return; }
    try {
      const payload = {
        title: form.title,
        instructor: form.instructor,
        instructorTitle: form.instructorTitle,
        instructorBio: form.instructorBio,
        subject: form.subject,
        gradeLevel: form.gradeLevel,
        courseType: form.courseType,
        level: form.level,
        tags: form.tags,
        description: form.description,
        whatYouLearn: form.whatYouLearn.filter(Boolean),
        requirements: form.requirements.filter(Boolean),
        targetAudience: form.targetAudience.filter(Boolean),
        duration: form.duration,
        coverGradient: form.coverGradient,
        status: form.status,
        lessonCount: form.sections.reduce((a, s) => a + s.lectures.length, 0),
      };
      if (isNew) {
        await createCourseMutation.mutateAsync({ data: payload });
      } else {
        await updateCourseMutation.mutateAsync({ id: id!, data: {
          ...payload,
          relatedCourseIds: form.relatedCourseIds,
          requiredLectureIds: form.requiredLectureIds,
        }});
      }
      onSave();
      toast({ title: isNew ? "课程已创建" : "课程已保存" });
      navigate(basePath);
    } catch {
      toast({ title: "保存失败，请重试", variant: "destructive" });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to={basePath}><ArrowLeft className="h-4 w-4 mr-1" />返回课程列表</Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground">{isNew ? "新建课程" : "编辑课程"}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{isNew ? "创建一门新的专业发展课程" : `正在编辑：${existingDetail?.title}`}</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={form.status} onValueChange={v => updateForm({ status: v })}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">草稿</SelectItem>
              <SelectItem value="published">发布</SelectItem>
              <SelectItem value="archived">归档</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleSave} className="px-6">保存课程</Button>
        </div>
      </div>

      <Tabs defaultValue="info" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-6">
          <TabsTrigger value="info" className="gap-2"><FileText className="h-4 w-4" />基本信息</TabsTrigger>
          <TabsTrigger value="curriculum" className="gap-2"><GraduationCap className="h-4 w-4" />课程大纲</TabsTrigger>
          <TabsTrigger value="certificate" className="gap-2"><Award className="h-4 w-4" />结业证书</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="space-y-6">
          <div className="bg-card border border-border/50 rounded-xl p-6 space-y-5">
            <h2 className="font-semibold text-base">课程基本信息</h2>
            <div className="space-y-2">
              <Label>课程名称 *</Label>
              <Input placeholder="请输入课程名称（建议20字以内）" value={form.title} onChange={e => updateForm({ title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>课程简介 *</Label>
              <Textarea placeholder="简要描述本课程的核心价值与学习体验（100-200字）" rows={4} value={form.description} onChange={e => updateForm({ description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>学科</Label>
                <Select value={form.subject} onValueChange={v => updateForm({ subject: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>适用学段</Label>
                <Select value={form.gradeLevel} onValueChange={v => updateForm({ gradeLevel: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{GRADES.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>课程类型</Label>
                <Select value={form.courseType} onValueChange={v => updateForm({ courseType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>难度级别</Label>
                <Select value={form.level} onValueChange={v => updateForm({ level: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{LEVELS.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>课程标签</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {form.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                    {tag}
                    <button onClick={() => updateForm({ tags: form.tags.filter(t => t !== tag) })}><X className="h-3 w-3" /></button>
                  </Badge>
                ))}
              </div>
              {TAG_OPTIONS.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pb-2 border-b border-dashed border-slate-200">
                  {TAG_OPTIONS.filter(t => !form.tags.includes(t)).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => updateForm({ tags: [...form.tags, t] })}
                      className="text-xs px-2 py-0.5 rounded-full border border-slate-200 text-slate-500 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      + {t}
                    </button>
                  ))}
                  <span className="text-xs text-slate-300 self-center">来自字典</span>
                </div>
              )}
              <div className="flex gap-2">
                <Input placeholder="自定义标签后按回车" value={tagInput} onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && tagInput.trim() && !form.tags.includes(tagInput.trim())) {
                      updateForm({ tags: [...form.tags, tagInput.trim()] });
                      setTagInput("");
                    }
                  }} className="max-w-[200px]" />
              </div>
            </div>
          </div>

          <div className="bg-card border border-border/50 rounded-xl p-6 space-y-5">
            <h2 className="font-semibold text-base">授课讲师</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>讲师姓名 *</Label>
                <Input placeholder="如：陈名师" value={form.instructor} onChange={e => updateForm({ instructor: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>职称 / 头衔</Label>
                <Input placeholder="如：特级教师 / 教育学博士" value={form.instructorTitle} onChange={e => updateForm({ instructorTitle: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>讲师介绍</Label>
              <Textarea placeholder="简要介绍讲师的教学经历与专长" rows={3} value={form.instructorBio} onChange={e => updateForm({ instructorBio: e.target.value })} />
            </div>
          </div>

          <div className="bg-card border border-border/50 rounded-xl p-6 space-y-5">
            <h2 className="font-semibold text-base">学习目标与要求</h2>
            <div className="space-y-2">
              <Label>学员将学到</Label>
              {form.whatYouLearn.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <Input value={item} onChange={e => {
                    const arr = [...form.whatYouLearn]; arr[i] = e.target.value; updateForm({ whatYouLearn: arr });
                  }} placeholder={`学习成果 ${i + 1}`} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => updateForm({ whatYouLearn: form.whatYouLearn.filter((_, j) => j !== i) })}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => updateForm({ whatYouLearn: [...form.whatYouLearn, ""] })}>
                <Plus className="h-4 w-4 mr-1" />添加学习成果
              </Button>
            </div>
            <div className="space-y-2">
              <Label>学习前提</Label>
              {form.requirements.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <Input value={item} onChange={e => {
                    const arr = [...form.requirements]; arr[i] = e.target.value; updateForm({ requirements: arr });
                  }} placeholder={`前提条件 ${i + 1}`} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => updateForm({ requirements: form.requirements.filter((_, j) => j !== i) })}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => updateForm({ requirements: [...form.requirements, ""] })}>
                <Plus className="h-4 w-4 mr-1" />添加前提条件
              </Button>
            </div>
            <div className="space-y-2">
              <Label>目标学员</Label>
              {form.targetAudience.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <Input value={item} onChange={e => {
                    const arr = [...form.targetAudience]; arr[i] = e.target.value; updateForm({ targetAudience: arr });
                  }} placeholder={`目标学员群体 ${i + 1}`} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => updateForm({ targetAudience: form.targetAudience.filter((_, j) => j !== i) })}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => updateForm({ targetAudience: [...form.targetAudience, ""] })}>
                <Plus className="h-4 w-4 mr-1" />添加目标学员
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="curriculum" className="space-y-4">
          <div className="bg-card border border-border/50 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-base">课程大纲</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  共 {form.sections.length} 章节 · {totalLectures} 讲次
                </p>
              </div>
              <Button onClick={addSection} size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />添加章节
              </Button>
            </div>

            {form.sections.length === 0 && (
              <div className="text-center py-16 text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                <GraduationCap className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">还没有章节</p>
                <p className="text-sm mt-1">点击「添加章节」开始构建课程大纲</p>
              </div>
            )}

            <Accordion type="multiple" value={openSections} onValueChange={setOpenSections} className="space-y-3">
              {form.sections.map((section, sIdx) => (
                <AccordionItem key={section.id} value={section.id} className="border border-border/50 rounded-lg overflow-hidden">
                  <div className="flex items-center bg-slate-50 px-4 py-3 gap-2">
                    <div className="flex flex-col gap-0.5">
                      <button type="button" onClick={() => moveSection(section.id, -1)} disabled={sIdx === 0} className="text-slate-400 hover:text-slate-600 disabled:opacity-20"><ChevronUp className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => moveSection(section.id, 1)} disabled={sIdx === form.sections.length - 1} className="text-slate-400 hover:text-slate-600 disabled:opacity-20"><ChevronDown className="h-3.5 w-3.5" /></button>
                    </div>
                    <AccordionTrigger className="flex-1 hover:no-underline py-0">
                      {editingSectionId === section.id ? (
                        <div className="flex items-center gap-2 flex-1" onClick={e => e.stopPropagation()}>
                          <Input className="h-7 text-sm font-medium" value={section.title}
                            onChange={e => updateSection(section.id, { title: e.target.value })}
                            onKeyDown={e => e.key === "Enter" && setEditingSectionId(null)}
                            autoFocus />
                          <button type="button" onClick={() => setEditingSectionId(null)} className="text-emerald-600"><Check className="h-4 w-4" /></button>
                        </div>
                      ) : (
                        <span className="font-medium text-sm text-left flex-1">{section.title}</span>
                      )}
                    </AccordionTrigger>
                    <span className="text-xs text-muted-foreground mr-2">{section.lectures.length} 讲次</span>
                    <button type="button" onClick={e => { e.stopPropagation(); setEditingSectionId(section.id); }} className="text-slate-400 hover:text-slate-700"><Pencil className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={e => { e.stopPropagation(); deleteSection(section.id); }} className="text-slate-400 hover:text-red-500 ml-1"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                  <AccordionContent className="px-4 pt-3 pb-4 space-y-3">
                    {section.lectures.map((lec) => (
                      <div key={lec.id} className="border border-border/50 rounded-lg bg-white">
                        <div className="flex items-center gap-3 px-4 py-3">
                          <FileVideo className="h-4 w-4 text-primary shrink-0" />
                          {editingLectureId === lec.id ? (
                            <Input className="h-7 text-sm flex-1" value={lec.title}
                              onChange={e => updateLecture(section.id, lec.id, { title: e.target.value })}
                              onKeyDown={e => e.key === "Enter" && setEditingLectureId(null)}
                              autoFocus />
                          ) : (
                            <span className="text-sm font-medium flex-1">{lec.title}</span>
                          )}
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs text-muted-foreground">{lec.isFree ? "免费试看" : "付费"}</span>
                              <Switch checked={lec.isFree} onCheckedChange={v => updateLecture(section.id, lec.id, { isFree: v })} className="scale-75" />
                            </div>
                            <label className="flex items-center gap-1.5 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                className="h-3.5 w-3.5 rounded border-slate-300 accent-violet-600"
                                checked={form.requiredLectureIds.includes(lec.id)}
                                onChange={e => {
                                  const checked = e.target.checked;
                                  updateForm({
                                    requiredLectureIds: checked
                                      ? [...form.requiredLectureIds, lec.id]
                                      : form.requiredLectureIds.filter(id => id !== lec.id),
                                  });
                                }}
                              />
                              <span className="text-xs text-violet-700 font-medium">结课必修</span>
                            </label>
                          </div>
                          <button type="button" onClick={() => setEditingLectureId(editingLectureId === lec.id ? null : lec.id)} className="text-slate-400 hover:text-slate-700"><Pencil className="h-3.5 w-3.5" /></button>
                          <button type="button" onClick={() => deleteLecture(section.id, lec.id)} className="text-slate-400 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                        <div className="px-4 pb-4 space-y-3 border-t border-border/30 pt-3">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <Label className="text-xs">讲次类型</Label>
                              <Select value={lec.type} onValueChange={v => updateLecture(section.id, lec.id, { type: v })}>
                                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="video">视频</SelectItem>
                                  <SelectItem value="article">图文</SelectItem>
                                  <SelectItem value="quiz">测验</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">时长（分:秒）</Label>
                              <Input className="h-8 text-xs" placeholder="如 15:30" value={lec.duration}
                                onChange={e => updateLecture(section.id, lec.id, { duration: e.target.value })} />
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">上传视频</Label>
                            <FileUploadButton
                              label="上传视频文件" accept="video/*" icon={FileVideo}
                              currentFile={lec.videoFilename ? { filename: lec.videoFilename, size: lec.videoSize ?? "" } : undefined}
                              onUpload={(filename, size) => updateLecture(section.id, lec.id, {
                                videoFilename: filename || null, videoSize: size || null
                              })}
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs">课件与附件</Label>
                            <MaterialUploader
                              materials={lec.materials}
                              onChange={m => updateLecture(section.id, lec.id, { materials: m })}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" className="w-full gap-1.5 text-xs border-dashed" onClick={() => addLecture(section.id)}>
                      <Plus className="h-3.5 w-3.5" />添加讲次
                    </Button>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </TabsContent>

        <TabsContent value="certificate" className="space-y-4">
          <div className="bg-card border border-border/50 rounded-xl p-6 space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-semibold text-base">结业证书设置</h2>
                <p className="text-sm text-muted-foreground mt-1">学员完成全部课程内容后，可获得电子证书。可选填。</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">{form.certificate?.enabled ? "已开启" : "已关闭"}</span>
                <Switch checked={form.certificate?.enabled ?? false} onCheckedChange={v => updateCert({ enabled: v })} />
              </div>
            </div>

            {!form.certificate?.enabled && (
              <div className="text-center py-10 text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                <Award className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">暂未开启证书</p>
                <p className="text-sm mt-1">开启后学员完成课程即可获得电子证书</p>
              </div>
            )}

            {form.certificate?.enabled && (
              <div className="space-y-5 pt-2 border-t border-border/30">
                {/* Mode selector */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateCert({ mode: "template" })}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-colors ${
                      (form.certificate?.mode ?? "template") === "template"
                        ? "border-amber-400 bg-amber-50"
                        : "border-border/50 hover:border-amber-200 hover:bg-amber-50/30"
                    }`}
                  >
                    <LayoutTemplate className={`h-5 w-5 shrink-0 ${(form.certificate?.mode ?? "template") === "template" ? "text-amber-600" : "text-muted-foreground"}`} />
                    <div>
                      <p className={`text-sm font-semibold ${(form.certificate?.mode ?? "template") === "template" ? "text-amber-800" : "text-foreground"}`}>使用平台模板</p>
                      <p className="text-xs text-muted-foreground mt-0.5">配置字段，自动生成精美证书</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateCert({ mode: "custom" })}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-colors ${
                      form.certificate?.mode === "custom"
                        ? "border-blue-400 bg-blue-50"
                        : "border-border/50 hover:border-blue-200 hover:bg-blue-50/30"
                    }`}
                  >
                    <Upload className={`h-5 w-5 shrink-0 ${form.certificate?.mode === "custom" ? "text-blue-600" : "text-muted-foreground"}`} />
                    <div>
                      <p className={`text-sm font-semibold ${form.certificate?.mode === "custom" ? "text-blue-800" : "text-foreground"}`}>上传自定义证书</p>
                      <p className="text-xs text-muted-foreground mt-0.5">支持图片（JPG/PNG）或 PDF</p>
                    </div>
                  </button>
                </div>

                {/* Template mode */}
                {(form.certificate?.mode ?? "template") === "template" && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>证书标题 <span className="text-muted-foreground font-normal text-xs ml-1">（颁发给学员的证书名称）</span></Label>
                        <Input placeholder="如：高中英语读写教学证书" value={form.certificate?.title}
                          onChange={e => updateCert({ title: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>颁发说明 <span className="text-muted-foreground font-normal text-xs ml-1">（颁发条件）</span></Label>
                        <Input placeholder="如：完成本课程所有内容后颁发" value={form.certificate?.description}
                          onChange={e => updateCert({ description: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>颁发机构 <span className="text-muted-foreground font-normal text-xs ml-1">（选填）</span></Label>
                        <Input placeholder="课程超市 · 教师专业发展平台" value={form.certificate?.issuer ?? ""}
                          onChange={e => updateCert({ issuer: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>认证文字 <span className="text-muted-foreground font-normal text-xs ml-1">（选填）</span></Label>
                        <Input placeholder="官方认证" value={form.certificate?.sealText ?? ""}
                          onChange={e => updateCert({ sealText: e.target.value })} />
                      </div>
                    </div>

                    {/* Live preview */}
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">证书预览</Label>
                      <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 border-2 border-double border-amber-300 rounded-xl p-5 text-center space-y-3 shadow-sm scale-[0.95] origin-top">
                        <div className="flex items-center justify-center gap-2">
                          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-300" />
                          <GraduationCap className="h-5 w-5 text-amber-600" />
                          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-300" />
                        </div>
                        <div>
                          <p className="text-amber-600 text-[10px] font-medium tracking-widest">{form.certificate?.issuer || "课程超市 · 教师专业发展平台"}</p>
                          <p className="text-lg font-bold text-amber-900 tracking-wide">结 业 证 书</p>
                        </div>
                        <div className="w-12 h-0.5 bg-gradient-to-r from-amber-300 via-orange-400 to-amber-300 rounded-full mx-auto" />
                        <div>
                          <p className="text-slate-400 text-[10px]">兹证明</p>
                          <p className="text-base font-bold text-slate-700">学员姓名</p>
                          <p className="text-slate-400 text-[10px]">已成功完成以下课程的全部学习内容：</p>
                        </div>
                        <div className="bg-white/70 border border-amber-200 rounded-lg px-4 py-2">
                          <p className="text-sm font-bold text-slate-700 truncate">{form.title || "课程名称"}</p>
                          <p className="text-[10px] text-slate-400">{form.instructor || "讲师姓名"}</p>
                        </div>
                        <div className="bg-amber-100/60 rounded-lg px-4 py-2.5 space-y-1.5">
                          <p className="text-xs font-semibold text-amber-800">{form.certificate?.title || "证书名称"}</p>
                          {form.certificate?.description && (
                            <p className="text-[10px] text-amber-700">{form.certificate?.description}</p>
                          )}
                          <div className="flex justify-center gap-6 mt-1">
                            {(form.whatYouLearn.filter(w => w.trim()).slice(0, 3)).map((w, i) => (
                              <div key={i} className="flex flex-col items-center gap-0.5">
                                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                                <span className="text-[9px] text-slate-500 max-w-[60px] text-center leading-tight">{w}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-amber-200">
                          <div className="text-center">
                            <div className="w-14 h-px bg-slate-300 mb-1 mx-auto" />
                            <p className="text-[9px] text-slate-400">学员签名</p>
                          </div>
                          <div className="flex flex-col items-center">
                            <Award className="h-6 w-6 text-amber-500" />
                            <p className="text-[9px] font-medium text-amber-700">{form.certificate?.sealText || "官方认证"}</p>
                          </div>
                          <div className="text-center">
                            <div className="w-14 h-px bg-slate-300 mb-1 mx-auto" />
                            <p className="text-[9px] text-slate-400 flex items-center gap-0.5"><Calendar className="h-2.5 w-2.5" />颁发日期</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Custom upload mode */}
                {form.certificate?.mode === "custom" && (
                  <div className="space-y-4">
                    <input
                      ref={customCertRef}
                      type="file"
                      accept="image/*,application/pdf"
                      className="hidden"
                      onChange={handleCustomCertUpload}
                    />
                    {!form.certificate?.customFilename ? (
                      <button
                        type="button"
                        onClick={() => customCertRef.current?.click()}
                        className="w-full border-2 border-dashed border-blue-200 rounded-xl py-12 flex flex-col items-center gap-3 text-muted-foreground hover:border-blue-400 hover:bg-blue-50/30 transition-colors"
                      >
                        <Upload className="h-10 w-10 text-blue-300" />
                        <div className="text-center">
                          <p className="font-medium text-slate-600">点击或拖拽上传证书文件</p>
                          <p className="text-sm text-slate-400 mt-1">支持 JPG、PNG 图片或 PDF 文档</p>
                        </div>
                      </button>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl p-4">
                          {form.certificate?.customFileType === "image"
                            ? <ImageIcon className="h-6 w-6 text-blue-500 shrink-0" />
                            : <FileText className="h-6 w-6 text-blue-500 shrink-0" />
                          }
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-blue-800 truncate">{form.certificate?.customFilename}</p>
                            <p className="text-xs text-blue-500">{form.certificate?.customFileSize} · {form.certificate?.customFileType === "pdf" ? "PDF 文档" : "图片"}</p>
                          </div>
                          <Button
                            type="button" variant="ghost" size="sm"
                            className="text-muted-foreground shrink-0"
                            onClick={() => { updateCert({ customFilename: null, customFileSize: null, customFileType: null }); setCustomCertPreview(null); }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        {form.certificate?.customFileType === "image" && customCertPreview && (
                          <div className="rounded-xl overflow-hidden border border-border/50 shadow-sm">
                            <img src={customCertPreview} alt="证书预览" className="w-full object-contain max-h-[400px]" />
                          </div>
                        )}
                        {form.certificate?.customFileType === "pdf" && (
                          <div className="bg-slate-50 border border-border/50 rounded-xl p-8 text-center space-y-2">
                            <FileText className="h-12 w-12 text-slate-300 mx-auto" />
                            <p className="text-sm text-slate-500">PDF 证书已上传</p>
                            <p className="text-xs text-slate-400">{form.certificate?.customFilename}</p>
                          </div>
                        )}
                        <Button
                          type="button" variant="outline" size="sm"
                          className="gap-2"
                          onClick={() => customCertRef.current?.click()}
                        >
                          <Upload className="h-3.5 w-3.5" />重新上传
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-3 pb-8">
        <Button variant="outline" asChild><Link to={basePath}>取消</Link></Button>
        <Button onClick={handleSave} size="lg">保存课程</Button>
      </div>
    </div>
  );
}
