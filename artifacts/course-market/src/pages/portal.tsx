import { useNavigate } from "react-router-dom";
import {
  BookOpen, LayoutDashboard, GraduationCap, Users, BarChart2,
  Award, ArrowRight, Database, Layers, PenLine, Upload, Eye, Star,
} from "lucide-react";

export default function PortalPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/30 flex flex-col">
      <header className="flex items-center justify-center pt-14 pb-2 gap-3">
        <div className="bg-blue-600 p-2.5 rounded-xl shadow-sm shadow-blue-200">
          <BookOpen className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 leading-none">课程超市</h1>
          <p className="text-xs text-slate-400 mt-0.5">专业教师能力成长平台</p>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold text-slate-900 mb-3 tracking-tight">请选择登录入口</h2>
          <p className="text-slate-500">根据您的身份选择对应的入口</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-4xl">
          {/* Teacher card */}
          <button
            onClick={() => navigate("/login")}
            className="group bg-white rounded-2xl p-8 text-left border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400/50 relative"
          >
            <div className="absolute top-5 right-5 h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowRight className="h-4 w-4 text-blue-500" />
            </div>

            <div className="bg-blue-50 w-12 h-12 rounded-xl flex items-center justify-center mb-5 border border-blue-100">
              <GraduationCap className="h-6 w-6 text-blue-600" />
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-1">教师学习平台</h3>
            <p className="text-sm text-slate-500 mb-5 leading-relaxed">
              探索专业发展课程，追踪学习进度，获取结业证书
            </p>

            <div className="space-y-2">
              {[
                { icon: BookOpen, text: "海量优质课程资源" },
                { icon: Award, text: "结业证书认证" },
                { icon: Layers, text: "系统化学习路径" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-sm text-slate-600">
                  <Icon className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                  {text}
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-1.5 text-blue-600 text-sm font-semibold group-hover:gap-2.5 transition-all">
              进入学习平台
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Creator card */}
          <button
            onClick={() => navigate("/login")}
            className="group bg-white rounded-2xl p-8 text-left border border-slate-200 shadow-sm hover:shadow-md hover:border-violet-300 hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-violet-400/50 relative"
          >
            <div className="absolute top-5 right-5 h-8 w-8 rounded-full bg-violet-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowRight className="h-4 w-4 text-violet-500" />
            </div>

            <div className="bg-violet-50 w-12 h-12 rounded-xl flex items-center justify-center mb-5 border border-violet-100">
              <PenLine className="h-6 w-6 text-violet-600" />
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-1">创作者工作台</h3>
            <p className="text-sm text-slate-500 mb-5 leading-relaxed">
              上传分享您的优质课程，帮助更多教师成长
            </p>

            <div className="space-y-2">
              {[
                { icon: Upload, text: "课程上传与管理" },
                { icon: Eye, text: "浏览量与数据统计" },
                { icon: Star, text: "课程审核状态跟踪" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-sm text-slate-600">
                  <Icon className="h-3.5 w-3.5 text-violet-500 shrink-0" />
                  {text}
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-1.5 text-violet-600 text-sm font-semibold group-hover:gap-2.5 transition-all">
              进入创作者工作台
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          {/* Admin card */}
          <button
            onClick={() => navigate("/admin/login")}
            className="group bg-white rounded-2xl p-8 text-left border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-400 hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-400/40 relative"
          >
            <div className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowRight className="h-4 w-4 text-slate-600" />
            </div>

            <div className="bg-slate-100 w-12 h-12 rounded-xl flex items-center justify-center mb-5 border border-slate-200">
              <LayoutDashboard className="h-6 w-6 text-slate-700" />
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-1">管理后台</h3>
            <p className="text-sm text-slate-500 mb-5 leading-relaxed">
              管理课程内容，维护用户数据，查看平台运营报表
            </p>

            <div className="space-y-2">
              {[
                { icon: BookOpen, text: "课程与专题管理" },
                { icon: Users, text: "用户与权限管理" },
                { icon: BarChart2, text: "数据报表与分析" },
                { icon: Database, text: "字典与配置管理" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-sm text-slate-600">
                  <Icon className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  {text}
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-1.5 text-slate-700 text-sm font-semibold group-hover:gap-2.5 transition-all">
              进入管理后台
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>
        </div>
      </main>

      <footer className="pb-10 text-center">
        <p className="text-xs text-slate-400">© 2025 课程超市 · 专业教师能力成长平台</p>
      </footer>
    </div>
  );
}
