import { useNavigate } from "react-router-dom";
import { BookOpen, LayoutDashboard, GraduationCap, Users, BarChart2, Award, ArrowRight, Database, Layers } from "lucide-react";

export default function PortalPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <header className="flex items-center justify-center pt-12 pb-2 gap-3">
        <div className="bg-blue-500/20 p-2.5 rounded-xl">
          <BookOpen className="h-7 w-7 text-blue-400" />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white tracking-tight">课程超市</h1>
          <p className="text-xs text-slate-500 -mt-0.5">专业教师能力成长平台</p>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-3 tracking-tight">请选择入口</h2>
          <p className="text-slate-400 text-base">根据您的身份选择对应的登录入口</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
          <button
            onClick={() => navigate("/login")}
            className="group relative bg-gradient-to-br from-blue-600/20 to-indigo-600/10 border border-blue-500/30 rounded-2xl p-8 text-left hover:border-blue-400/60 hover:from-blue-600/30 hover:to-indigo-600/20 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowRight className="h-5 w-5 text-blue-400" />
            </div>

            <div className="bg-blue-500/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
              <GraduationCap className="h-7 w-7 text-blue-400" />
            </div>

            <h3 className="text-xl font-bold text-white mb-1.5">教师学习平台</h3>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              探索专业发展课程，追踪学习进度，获取结业证书
            </p>

            <div className="space-y-2.5">
              {[
                { icon: BookOpen, text: "海量优质课程资源" },
                { icon: Award, text: "结业证书认证" },
                { icon: Layers, text: "系统化学习路径" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-sm text-slate-400">
                  <div className="bg-blue-500/15 p-1 rounded-md">
                    <Icon className="h-3.5 w-3.5 text-blue-400" />
                  </div>
                  {text}
                </div>
              ))}
            </div>

            <div className="mt-7 flex items-center gap-2 text-blue-400 text-sm font-medium group-hover:gap-3 transition-all">
              进入学习平台
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>

          <button
            onClick={() => navigate("/admin/login")}
            className="group relative bg-gradient-to-br from-slate-800/80 to-slate-800/40 border border-slate-700/60 rounded-2xl p-8 text-left hover:border-slate-600/80 hover:from-slate-800 hover:to-slate-700/60 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-slate-500/50"
          >
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <ArrowRight className="h-5 w-5 text-slate-400" />
            </div>

            <div className="bg-slate-700/60 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
              <LayoutDashboard className="h-7 w-7 text-slate-300" />
            </div>

            <h3 className="text-xl font-bold text-white mb-1.5">管理后台</h3>
            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
              管理课程内容，维护用户数据，查看平台运营报表
            </p>

            <div className="space-y-2.5">
              {[
                { icon: BookOpen, text: "课程与专题管理" },
                { icon: Users, text: "用户与权限管理" },
                { icon: BarChart2, text: "数据报表与分析" },
                { icon: Database, text: "字典与配置管理" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2.5 text-sm text-slate-400">
                  <div className="bg-slate-700/60 p-1 rounded-md">
                    <Icon className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  {text}
                </div>
              ))}
            </div>

            <div className="mt-7 flex items-center gap-2 text-slate-300 text-sm font-medium group-hover:gap-3 transition-all">
              进入管理后台
              <ArrowRight className="h-4 w-4" />
            </div>
          </button>
        </div>
      </main>

      <footer className="pb-8 text-center">
        <p className="text-xs text-slate-600">© 2025 课程超市 · 专业教师能力成长平台</p>
      </footer>
    </div>
  );
}
