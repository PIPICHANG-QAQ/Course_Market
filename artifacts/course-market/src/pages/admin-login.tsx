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
    <div className="min-h-screen flex bg-slate-50">
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between p-12 bg-white border-r border-slate-100 relative">
        <div className="absolute top-0 right-0 w-48 h-48 bg-slate-50 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <div className="bg-slate-800 p-2.5 rounded-xl">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-slate-900 text-lg">课程超市</span>
            <span className="block text-slate-400 text-xs">管理后台</span>
          </div>
        </div>

        <div className="relative space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 text-xs px-3 py-1.5 rounded-full font-medium">
            <ShieldCheck className="h-3.5 w-3.5" />
            管理员专属入口
          </div>
          <h2 className="text-4xl xl:text-5xl font-bold text-slate-900 leading-tight">
            后台管理<br />
            <span className="text-slate-400">控制中心</span>
          </h2>
          <p className="text-slate-500 text-base leading-relaxed max-w-xs">
            统一管理平台内容、用户数据及运营配置，提升教学管理效率
          </p>
        </div>

        <div className="relative grid grid-cols-1 gap-2">
          {ADMIN_FEATURES.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-center gap-3 border border-slate-100 bg-slate-50 rounded-xl p-3">
              <div className="bg-white border border-slate-200 p-1.5 rounded-lg shrink-0">
                <Icon className="h-4 w-4 text-slate-600" />
              </div>
              <div>
                <p className="text-slate-800 text-sm font-medium">{label}</p>
                <p className="text-slate-400 text-xs">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-6">
          <div className="lg:hidden flex items-center gap-2">
            <div className="bg-slate-800 p-2 rounded-lg">
              <BookOpen className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-slate-800 text-sm">课程超市管理后台</span>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-3">
              <ShieldCheck className="h-4 w-4 text-slate-500" />
              <span className="text-xs text-slate-500 font-medium">管理员身份验证</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">后台登录</h1>
            <p className="text-slate-500 text-sm">请使用管理员账号登录</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="form-admin-login">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-slate-700 text-sm font-medium">邮箱地址</Label>
              <Input
                id="email"
                type="email"
                placeholder="请输入管理员邮箱"
                value={email}
                onChange={e => setEmail(e.target.value)}
                data-testid="input-email"
                required
                className="h-10 border-slate-200 focus-visible:ring-slate-400 text-slate-900"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-slate-700 text-sm font-medium">密码</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPw ? "text" : "password"}
                  placeholder="请输入密码"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  data-testid="input-password"
                  required
                  className="h-10 border-slate-200 focus-visible:ring-slate-400 pr-9 text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2 text-sm">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-10 bg-slate-800 hover:bg-slate-700 font-medium"
              disabled={loading}
              data-testid="button-submit"
            >
              {loading ? "验证中..." : "登录管理后台"}
            </Button>
          </form>

          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <p className="text-xs text-slate-400 text-center">演示账号快速填充</p>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs border-slate-200 text-slate-700 hover:bg-slate-100"
              onClick={fillAdmin}
              data-testid="button-admin-login"
            >
              管理员账号登录
            </Button>
          </div>

          <div className="flex items-center justify-center gap-4 text-xs text-slate-400">
            <Link to="/portal" className="flex items-center gap-1 hover:text-slate-600 transition-colors">
              <ArrowLeft className="h-3 w-3" />
              返回门户选择
            </Link>
            <span>·</span>
            <Link to="/login" className="hover:text-slate-600 transition-colors">教师入口</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
