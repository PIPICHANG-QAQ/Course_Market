import { useAuth } from "@/contexts/AuthContext";
import { useLearning } from "@/contexts/LearningContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, CheckCircle2, Heart, TrendingUp } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  const { records } = useLearning();

  if (!user) return null;

  const inProgressCount = records.filter(r => !r.isCompleted && r.progress > 0).length;
  const completedCount = records.filter(r => r.isCompleted).length;
  const favoritedCount = records.filter(r => r.isFavorited).length;
  const totalProgress = records.length > 0
    ? Math.round(records.reduce((acc, r) => acc + r.progress, 0) / records.length)
    : 0;

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-1/3 flex flex-col items-center gap-6">
          <Card className="w-full border-border/50 text-center pb-6">
            <CardHeader className="items-center pb-4">
              <Avatar className="w-24 h-24 border-4 border-muted/50 mb-2">
                <AvatarFallback className="text-3xl bg-primary/10 text-primary font-bold">
                  {user.avatarInitials}
                </AvatarFallback>
              </Avatar>
              <CardTitle className="text-xl">{user.name}</CardTitle>
              <Badge variant="secondary" className="mt-1 bg-primary/10 text-primary font-normal">
                {user.role === 'teacher' ? '认证教师' : user.role === 'creator' ? '课程创作者' : '管理员'}
              </Badge>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </CardContent>
          </Card>

          <Card className="w-full border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" /> 学习统计
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-border/40">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BookOpen className="h-4 w-4 text-blue-500" />
                  <span>学习中</span>
                </div>
                <span className="font-semibold text-foreground">{inProgressCount} 门</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border/40">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>已完成</span>
                </div>
                <span className="font-semibold text-foreground">{completedCount} 门</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border/40">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Heart className="h-4 w-4 text-rose-500" />
                  <span>已收藏</span>
                </div>
                <span className="font-semibold text-foreground">{favoritedCount} 门</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span>平均进度</span>
                </div>
                <span className="font-semibold text-primary">{totalProgress}%</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="w-full md:w-2/3 space-y-6">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">基本信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">姓名</Label>
                  <Input id="name" defaultValue={user.name} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">邮箱</Label>
                  <Input id="email" defaultValue={user.email} disabled className="bg-muted/50 text-muted-foreground" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="school">所在学校</Label>
                  <Input id="school" defaultValue={user.school ?? ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">任教学科</Label>
                  <Input id="subject" defaultValue={user.subject ?? ""} />
                </div>
              </div>
              <Button className="mt-4">保存修改</Button>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">账号安全</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-border/50">
                <div>
                  <div className="font-medium">登录密码</div>
                  <div className="text-sm text-muted-foreground">已设置</div>
                </div>
                <Button variant="outline" size="sm">修改密码</Button>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium">绑定手机</div>
                  <div className="text-sm text-muted-foreground">未绑定</div>
                </div>
                <Button variant="outline" size="sm">去绑定</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
