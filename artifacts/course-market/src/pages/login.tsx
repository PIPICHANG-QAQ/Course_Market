import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BookOpen, GraduationCap, Award, Layers, CheckCircle2, ArrowLeft, Eye, EyeOff,
} from "lucide-react";

const FEATURES = [
  { icon: GraduationCap, title: "海量优质课程", desc: "覆盖全学段全学科，精选 300+ 专业发展课程" },
  { icon: Layers, title: "系统化学习路径", desc: "专题系列课程，循序渐进构建教学能力体系" },
  { icon: Award, title: "结业证书认证", desc: "完成课程获得专属证书，记录您的成长历程" },
];

export default function LoginPage() {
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
    const user = await login(email, password);
    setLoading(false);
    if (user) {
      navigate(user.role === "admin" ? "/admin/overview" : "/home");
    } else {
      setError("邮箱或密码错误，请重试");
    }
  };

  const fillTeacher = () => {
    setEmail("teacher@edu.cn");
    setPassword("123456");
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative bg-gradient-to-br from-blue-700 via-indigo-700 to-violet-800 flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-20 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-1/4 w-48 h-48 bg-indigo-300/10 rounded-full blur-2xl" />
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white/20 rounded-full"
              style={{ top: `${Math.sin(i * 0.8) * 40 + 50}%`, left: `${(i / 20) * 100}%` }}
            />
          ))}
        </div>

        <div className="relative flex items-center gap-3">
          <div className="bg-white/20 backdrop-blur-sm p-2.5 rounded-xl border border-white/20">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-xl">课程超市</span>
            <span className="block text-blue-200 text-xs -mt-0.5">教师学习平台</span>
          </div>
        </div>

        <div className="relative space-y-3">
          <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight">
            专业成长<br />
            从这里开始
          </h2>
          <p className="text-blue-100/80 text-lg leading-relaxed max-w-sm">
            为 K12 教师量身打造的专业发展平台，助力每位教师成就卓越教学
          </p>
        </div>

        <div className="relative space-y-4">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
              <div className="bg-white/20 p-2 rounded-lg shrink-0 mt-0.5">
                <Icon className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{title}</p>
                <p className="text-blue-100/70 text-xs mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center bg-white p-8 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center gap-2 mb-4">
            <div className="bg-blue-600/10 p-2 rounded-lg">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <span className="font-bold text-slate-800">课程超市</span>
              <span className="text-xs text-slate-400 ml-1">教师学习平台</span>
            </div>
          </div>

          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-1.5">欢迎回来</h1>
            <p className="text-slate-500 text-sm">登录以继续您的专业成长之旅</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" data-testid="form-login">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-700 font-medium">邮箱地址</Label>
              <Input
                id="email"
                type="email"
                placeholder="请输入邮箱"
                value={email}
                onChange={e => setEmail(e.target.value)}
                data-testid="input-email"
                required
                className="h-11 border-slate-200 focus-visible:ring-blue-500"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-slate-700 font-medium">密码</Label>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPw ? "text" : "password"}
                  placeholder="请输入密码"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  data-testid="input-password"
                  required
                  className="h-11 border-slate-200 focus-visible:ring-blue-500 pr-10"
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
              <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2.5 text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-base font-medium"
              disabled={loading}
              data-testid="button-submit"
            >
              {loading ? "登录中..." : "登录"}
            </Button>
          </form>

          <div className="border border-dashed border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50/60">
            <p className="text-xs text-slate-400 font-medium text-center">演示账号快速填充</p>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs border-blue-200 text-blue-700 hover:bg-blue-50"
              onClick={fillTeacher}
              data-testid="button-teacher-login"
            >
              教师账号登录
            </Button>
          </div>

          <div className="flex items-center justify-center gap-4 text-xs text-slate-400">
            <Link to="/portal" className="flex items-center gap-1 hover:text-slate-600 transition-colors">
              <ArrowLeft className="h-3 w-3" />
              返回门户选择
            </Link>
            <span>·</span>
            <Link to="/admin/login" className="hover:text-slate-600 transition-colors">
              管理员入口
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
