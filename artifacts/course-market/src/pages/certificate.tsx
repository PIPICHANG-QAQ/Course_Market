import { useParams, Link } from "react-router-dom";
import { mockCourses } from "@/data/mockData";
import { useLearning } from "@/contexts/LearningContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Award, ArrowLeft, Download, Share2, CheckCircle2, Calendar, GraduationCap, FileText, ImageIcon } from "lucide-react";

export default function CertificatePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { hasCertificate } = useLearning();

  const course = mockCourses.find(c => c.id === id);

  if (!course) {
    return (
      <div className="container mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">课程未找到</h2>
        <Button asChild><Link to="/my-learning">返回我的学习</Link></Button>
      </div>
    );
  }

  if (!course.certificate.enabled || !hasCertificate(course.id)) {
    return (
      <div className="container mx-auto py-20 text-center space-y-4">
        <Award className="h-16 w-16 text-muted-foreground/30 mx-auto" />
        <h2 className="text-2xl font-bold">暂无证书</h2>
        <p className="text-muted-foreground">完成课程「{course.title}」的全部学习内容后即可获得证书</p>
        <Button asChild><Link to={`/courses/${id}`}>继续学习</Link></Button>
      </div>
    );
  }

  const completionDate = new Date().toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" });
  const certTitle = course.certificate.title || `${course.title}结业证书`;
  const issuer = course.certificate.issuer || "课程超市 · 教师专业发展平台";
  const sealText = course.certificate.sealText || "官方认证";
  const isCustom = course.certificate.mode === "custom" && !!course.certificate.customFile;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/my-learning"><ArrowLeft className="h-4 w-4 mr-1" />返回我的学习</Link>
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={() => window.print()}>
            <Download className="h-4 w-4" />保存PDF
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="h-4 w-4" />分享
          </Button>
        </div>
      </div>

      {isCustom ? (
        /* Custom certificate display */
        <div className="space-y-4">
          <div className="bg-card border border-border/50 rounded-2xl overflow-hidden shadow-xl">
            {course.certificate.customFile!.fileType === "image" ? (
              <div className="text-center p-8 space-y-4">
                <div className="bg-gradient-to-br from-blue-50 to-slate-50 rounded-xl p-6 border border-border/30">
                  <ImageIcon className="h-16 w-16 text-blue-300 mx-auto mb-3" />
                  <p className="font-semibold text-slate-700">{certTitle}</p>
                  <p className="text-sm text-slate-500 mt-1">{course.certificate.customFile!.filename}</p>
                  <p className="text-xs text-muted-foreground mt-3">自定义证书图片</p>
                </div>
                <div className="text-center space-y-1 pt-2">
                  <p className="text-sm text-slate-500">颁发给</p>
                  <p className="text-2xl font-bold text-slate-800">{user?.name ?? "学员"}</p>
                  <p className="text-sm text-slate-500 flex items-center justify-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />{completionDate}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center p-12 space-y-4">
                <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl p-8 border border-border/30">
                  <FileText className="h-20 w-20 text-blue-300 mx-auto mb-4" />
                  <p className="text-lg font-semibold text-slate-700">{certTitle}</p>
                  <p className="text-sm text-slate-500 mt-1">{course.certificate.customFile!.filename}</p>
                  <p className="text-xs text-muted-foreground mt-2">· PDF 证书文档 ·</p>
                </div>
                <div className="text-center space-y-1">
                  <p className="text-sm text-slate-500">颁发给</p>
                  <p className="text-2xl font-bold text-slate-800">{user?.name ?? "学员"}</p>
                  <p className="text-sm text-slate-500 flex items-center justify-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />{completionDate}
                  </p>
                </div>
              </div>
            )}
          </div>
          <p className="text-center text-xs text-muted-foreground">
            证书编号：CERT-{course.id.toUpperCase()}-{Date.now().toString(36).toUpperCase()}
          </p>
        </div>
      ) : (
        /* Template certificate */
        <>
          <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 border-4 border-double border-amber-300 rounded-2xl p-10 text-center space-y-6 shadow-xl print:shadow-none">
            <div className="flex items-center justify-center gap-3">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-300" />
              <GraduationCap className="h-8 w-8 text-amber-600" />
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-300" />
            </div>

            <div className="space-y-1">
              <p className="text-amber-600 text-sm font-medium uppercase tracking-[0.2em]">{issuer}</p>
              <h1 className="text-3xl font-bold text-amber-900">结 业 证 书</h1>
            </div>

            <div className="flex justify-center">
              <div className="w-20 h-1 bg-gradient-to-r from-amber-300 via-orange-400 to-amber-300 rounded-full" />
            </div>

            <div className="space-y-2">
              <p className="text-slate-500 text-sm">兹证明</p>
              <p className="text-3xl font-bold text-slate-800">{user?.name ?? "学员"}</p>
              <p className="text-slate-500 text-sm">已成功完成以下课程的全部学习内容：</p>
            </div>

            <div className="bg-white/70 border border-amber-200 rounded-xl px-8 py-5 space-y-1 shadow-sm">
              <p className="text-xl font-bold text-slate-800">{course.title}</p>
              <p className="text-sm text-slate-500">{course.instructor} · {course.instructorTitle}</p>
              <p className="text-xs text-slate-400 mt-1">{course.duration} · {course.sections.reduce((a, s) => a + s.lectures.length, 0)} 讲次</p>
            </div>

            <div className="bg-amber-100/60 rounded-xl px-6 py-4 space-y-3">
              <p className="text-sm font-semibold text-amber-800">{certTitle}</p>
              {course.certificate.description && (
                <p className="text-xs text-amber-700">{course.certificate.description}</p>
              )}
              <div className="grid grid-cols-3 gap-4 text-center mt-3">
                {course.whatYouLearn.slice(0, 3).map((w, i) => (
                  <div key={i} className="flex flex-col items-center gap-1">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span className="text-xs text-slate-600 leading-tight">{w}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-amber-200">
              <div className="text-center">
                <div className="w-24 h-px bg-slate-400 mb-2 mx-auto" />
                <p className="text-xs text-slate-500">学员签名</p>
              </div>
              <div className="flex flex-col items-center">
                <Award className="h-10 w-10 text-amber-500 mb-1" />
                <p className="text-xs font-medium text-amber-700">{sealText}</p>
              </div>
              <div className="text-center">
                <div className="w-24 h-px bg-slate-400 mb-2 mx-auto" />
                <p className="text-xs text-slate-500 flex items-center gap-1"><Calendar className="h-3 w-3" />{completionDate}</p>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-4">
            证书编号：CERT-{course.id.toUpperCase()}-{Date.now().toString(36).toUpperCase()}
          </p>
        </>
      )}
    </div>
  );
}
