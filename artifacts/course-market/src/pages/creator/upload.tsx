import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Upload, FileText, X, CheckCircle2, ChevronRight, BookOpen, Info,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const SUBJECTS = ["语文", "数学", "英语", "物理", "化学", "生物", "历史", "地理", "政治/道法", "音乐", "美术", "体育", "科学", "信息技术", "道德与法治", "其他"];
const GRADE_LEVELS = ["小学低段（1-2年级）", "小学中段（3-4年级）", "小学高段（5-6年级）", "初中", "高中", "全学段"];
const COURSE_TYPES = ["精品课", "系列课", "工作坊", "专题讲座", "微课"];

type FileItem = { id: string; name: string; size: string; type: string };

const steps = [
  { id: 1, label: "基本信息" },
  { id: 2, label: "课程内容" },
  { id: 3, label: "发布设置" },
];

export default function CreatorUploadPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    subject: "",
    gradeLevel: "",
    type: "",
    description: "",
    objectives: "",
    targetAudience: "",
    prerequisites: "",
    submitAsDraft: false,
  });

  const [files, setFiles] = useState<FileItem[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const set = (k: keyof typeof form, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));

  const addMockFile = () => {
    const names = [
      "第一讲-导论.pptx", "第二讲-核心方法.docx", "教学设计方案.pdf",
      "学习资料包.zip", "课件素材.pptx", "参考文献.pdf",
    ];
    const sizes = ["2.3 MB", "1.1 MB", "856 KB", "4.2 MB", "3.7 MB", "620 KB"];
    const types = ["PPT", "Word", "PDF", "ZIP", "PPT", "PDF"];
    const idx = files.length % names.length;
    setFiles(f => [...f, { id: `f-${Date.now()}`, name: names[idx], size: sizes[idx], type: types[idx] }]);
  };

  const removeFile = (id: string) => setFiles(f => f.filter(fi => fi.id !== id));

  const canProceed = () => {
    if (step === 1) return form.title && form.subject && form.gradeLevel && form.type;
    if (step === 2) return form.description;
    return true;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1400));
    setSubmitting(false);
    toast({
      title: form.submitAsDraft ? "已保存为草稿" : "课程已提交审核",
      description: form.submitAsDraft
        ? `您可以在「我的课程」中继续完善内容`
        : "课程将在 1-3 个工作日内完成审核，请耐心等待",
    });
    navigate("/creator/courses");
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">上传新课程</h1>
        <p className="text-slate-500 mt-1">填写课程信息并上传教学材料</p>
      </div>

      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2">
            <div
              className={`flex items-center gap-2 cursor-pointer ${step >= s.id ? "text-violet-600" : "text-slate-400"}`}
              onClick={() => step > s.id && setStep(s.id)}
            >
              <div className={`h-7 w-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-colors ${
                step > s.id ? "bg-violet-600 border-violet-600 text-white" :
                step === s.id ? "border-violet-600 text-violet-600" :
                "border-slate-200 text-slate-400"
              }`}>
                {step > s.id ? <CheckCircle2 className="h-4 w-4" /> : s.id}
              </div>
              <span className={`text-sm font-medium ${step === s.id ? "text-violet-700" : step > s.id ? "text-slate-600" : "text-slate-400"}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <ChevronRight className="h-4 w-4 text-slate-300 mx-1" />
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        {step === 1 && (
          <>
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-violet-500" /> 基本信息
            </h2>

            <div className="space-y-1.5">
              <Label className="text-slate-700 font-medium">课程标题 <span className="text-red-500">*</span></Label>
              <Input
                placeholder="请输入课程标题（建议 20 字以内，简明扼要）"
                value={form.title}
                onChange={e => set("title", e.target.value)}
                className="border-slate-200"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label className="text-slate-700 font-medium">学科 <span className="text-red-500">*</span></Label>
                <select
                  value={form.subject}
                  onChange={e => set("subject", e.target.value)}
                  className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-violet-400/50"
                >
                  <option value="">请选择</option>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 font-medium">适用学段 <span className="text-red-500">*</span></Label>
                <select
                  value={form.gradeLevel}
                  onChange={e => set("gradeLevel", e.target.value)}
                  className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-violet-400/50"
                >
                  <option value="">请选择</option>
                  {GRADE_LEVELS.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-slate-700 font-medium">课程类型 <span className="text-red-500">*</span></Label>
                <select
                  value={form.type}
                  onChange={e => set("type", e.target.value)}
                  className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-violet-400/50"
                >
                  <option value="">请选择</option>
                  {COURSE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-700 font-medium">目标学员</Label>
              <Input
                placeholder="例：小学数学教师、有一定教学经验的初中语文教师"
                value={form.targetAudience}
                onChange={e => set("targetAudience", e.target.value)}
                className="border-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-700 font-medium">前置要求</Label>
              <Input
                placeholder="例：需具备 2 年以上教学经验（可留空）"
                value={form.prerequisites}
                onChange={e => set("prerequisites", e.target.value)}
                className="border-slate-200"
              />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <FileText className="h-4 w-4 text-violet-500" /> 课程内容
            </h2>

            <div className="space-y-1.5">
              <Label className="text-slate-700 font-medium">课程简介 <span className="text-red-500">*</span></Label>
              <textarea
                rows={4}
                placeholder="描述课程的核心内容、教学方法和价值，帮助教师快速了解课程..."
                value={form.description}
                onChange={e => set("description", e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-violet-400/50 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-slate-700 font-medium">学习目标</Label>
              <textarea
                rows={3}
                placeholder="学员完成课程后将能够...（每行一个目标）"
                value={form.objectives}
                onChange={e => set("objectives", e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:ring-2 focus:ring-violet-400/50 resize-none"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-slate-700 font-medium">课程材料</Label>

              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={e => { e.preventDefault(); setDragOver(false); addMockFile(); }}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                  dragOver ? "border-violet-400 bg-violet-50" : "border-slate-200 bg-slate-50 hover:border-violet-300 hover:bg-violet-50/30"
                }`}
                onClick={addMockFile}
              >
                <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="font-medium text-slate-600 text-sm">点击或拖拽上传文件</p>
                <p className="text-xs text-slate-400 mt-1">支持 PDF、PPT、Word、视频文件，单文件最大 500MB</p>
              </div>

              {files.length > 0 && (
                <div className="space-y-2">
                  {files.map(f => (
                    <div key={f.id} className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-lg px-4 py-2.5">
                      <div className="h-8 w-8 rounded bg-violet-100 text-violet-700 flex items-center justify-center text-xs font-bold shrink-0">
                        {f.type}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 truncate">{f.name}</p>
                        <p className="text-xs text-slate-400">{f.size}</p>
                      </div>
                      <button
                        onClick={() => removeFile(f.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-violet-500" /> 发布设置
            </h2>

            <div className="bg-slate-50 rounded-xl p-5 space-y-3 border border-slate-100">
              <h3 className="font-medium text-slate-700 text-sm">课程摘要</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: "课程标题", value: form.title || "（未填写）" },
                  { label: "学科", value: form.subject || "（未选择）" },
                  { label: "适用学段", value: form.gradeLevel || "（未选择）" },
                  { label: "课程类型", value: form.type || "（未选择）" },
                  { label: "上传材料", value: `${files.length} 个文件` },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <span className="text-slate-400">{label}：</span>
                    <span className="text-slate-700 font-medium">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3">
              <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-700">
                <p className="font-medium mb-1">审核说明</p>
                <p className="text-amber-600 leading-relaxed">课程提交后将由管理员在 1-3 个工作日内完成审核。审核通过后将在平台正式发布，教师可在课程超市中找到并学习您的课程。</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
              <input
                id="draft-toggle"
                type="checkbox"
                checked={form.submitAsDraft}
                onChange={e => set("submitAsDraft", e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-violet-600 accent-violet-600"
              />
              <label htmlFor="draft-toggle" className="text-sm text-slate-700 cursor-pointer">
                先保存为草稿，稍后再提交审核
              </label>
            </div>
          </>
        )}
      </div>

      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={() => step > 1 ? setStep(s => s - 1) : navigate("/creator/courses")}
          className="border-slate-200"
        >
          {step > 1 ? "上一步" : "取消"}
        </Button>
        {step < 3 ? (
          <Button
            className="bg-violet-600 hover:bg-violet-700 gap-1.5"
            disabled={!canProceed()}
            onClick={() => setStep(s => s + 1)}
          >
            下一步 <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            className="bg-violet-600 hover:bg-violet-700"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "提交中..." : form.submitAsDraft ? "保存草稿" : "提交审核"}
          </Button>
        )}
      </div>
    </div>
  );
}
