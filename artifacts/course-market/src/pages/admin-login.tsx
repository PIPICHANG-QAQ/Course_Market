import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BookOpen, LayoutDashboard, Users, BarChart2, Database,
  ShieldCheck, ArrowLeft, Eye, EyeOff, AlertCircle,
} from "lucide-react";

const ADMIN_FEATURES = [
  { icon: LayoutDashboard, label: "全局概览", desc: "实时监控平台运营数据" },
  { icon: BookOpen, label: "课程管理", desc: "发布、编辑、归档课程内容" },
  { icon: Users, label: "用户管理", desc: "管理账号权限与状态" },
  { icon: BarChart2, label: "数据报表", desc: "多维度运营数据可视化" },
  { icon: Database, label: "字典管理", desc: "配置全平台枚举与标签" },
];

export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const loggedIn = await login(email, password);
    setLoading(false);
    if (loggedIn) {
      if (loggedIn.role === "admin") {
        navigate("/admin/overview");
      } else {
        setError("该账号无管理员权限，请使用管理员账号登录");
      }
    } else {
      setError("邮箱或密码错误，请重试");
    }
  };

  const fillAdmin = () => {
    setEmail("admin@edu.cn");
    setPassword("123456");
  };

  return (
    <div className="min-h-screen flex bg-slate-950">
      <div className="hidden lg:flex lg:w-2/5 xl:w-1/2 flex-col justify-between p-12 border-r border-slate-800/60 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -left-32 w-80 h-80 bg-blue-600/5 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-0 w-64 h-64 bg-slate-700/30 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-indigo-600/5 rounded-full blur-2xl" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: "radial-gradient(circle, #ffffff 1px, transparent 1px)", backgroundSize: "32px 32px" }}
          />
        </div>

        <div className="relative flex items-center gap-3">
          <div className="bg-slate-800 border border-slate-700 p-2.5 rounded-xl">
            <BookOpen className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <span className="text-white font-bold text-xl">课程超市</span>
            <span className="block text-slate-500 text-xs -mt-0.5">管理后台</span>
          </div>
        </div>

        <div className="relative space-y-4">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs px-3 py-1.5 rounded-full">
            <ShieldCheck className="h-3.5 w-3.5" />
            管理员专属入口
          </div>
          <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight">
            后台管理<br />
            <span className="text-slate-400">控制中心</span>
          </h2>
          <p className="text-slate-400 text-base leading-relaxed max-w-xs">
            统一管理平台内容、用户数据及运营配置，提升教学管理效率
          </p>
        </div>

        <div className="relative grid grid-cols-1 gap-2">
          {ADMIN_FEATURES.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-center gap-3 bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5">
              <div className="bg-slate-800 p-1.5 rounded-lg shrink-0">
                <Icon className="h-4 w-4 text-slate-400" />
              </div>
              <div>
                <p className="text-slate-200 text-sm font-medium">{label}</p>
                <p className="text-slate-500 text-xs">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center gap-2 mb-4">
            <div className="bg-slate-800 border border-slate-700 p-2 rounded-lg">
              <BookOpen className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <span className="font-bold text-white">课程超市</span>
              <span className="text-xs text-slate-500 ml-1">管理后台</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-blue-500/10 border border-blue-500/20 p-1.5 rounded-lg">
                <ShieldCheck className="h-4 w-4 text-blue-400" />
              </div>
              <span className="text-xs text-blue-400 font-medium">管理员身份验证</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-1.5">后台登录</h1>
            <p className="text-slate-400 text-sm">请使用管理员账号登录管理后台</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" data-testid="form-admin-login">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300 font-medium text-sm">邮箱地址</Label>
              <Input
                id="email"
                type="email"
                placeholder="请输入管理员邮箱"
                value={email}
                onChange={e => setEmail(e.target.value)}
                data-testid="input-email"
                required
                className="h-11 bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-blue-500 focus-visible:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-300 font-medium text-sm">密码</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPw ? "text" : "password"}
                  placeholder="请输入密码"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  data-testid="input-password"
                  required
                  className="h-11 bg-slate-900 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-blue-500 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2.5 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-11 bg-blue-600 hover:bg-blue-500 text-base font-medium"
              disabled={loading}
              data-testid="button-submit"
            >
              {loading ? "验证中..." : "登录管理后台"}
            </Button>
          </form>

          <div className="border border-dashed border-slate-700 rounded-xl p-4 space-y-3 bg-slate-900/40">
            <p className="text-xs text-slate-500 font-medium text-center">演示账号快速填充</p>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs border-slate-700 text-slate-300 bg-transparent hover:bg-slate-800 hover:text-white hover:border-slate-600"
              onClick={fillAdmin}
              data-testid="button-admin-login"
            >
              管理员账号登录
            </Button>
          </div>

          <div className="flex items-center justify-center gap-4 text-xs text-slate-500">
            <Link to="/portal" className="flex items-center gap-1 hover:text-slate-300 transition-colors">
              <ArrowLeft className="h-3 w-3" />
              返回门户选择
            </Link>
            <span>·</span>
            <Link to="/login" className="hover:text-slate-300 transition-colors">
              教师入口</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
