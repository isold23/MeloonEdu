import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, UserCog } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-slate-900">学校智能阅卷与学情分析系统</CardTitle>
          <CardDescription>V1.2 演示版 (本地存储)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-amber-50 text-amber-800 text-sm rounded-lg border border-amber-200 mb-6">
            提示：Firebase 云端初始化因权限问题失败，系统已自动切换至本地缓存模式为您演示完整功能。
          </div>
          <Button 
            className="w-full h-16 text-lg flex items-center gap-2" 
            onClick={() => navigate('/teacher')}
          >
            <UserCog className="w-6 h-6" />
            我是教师 (进入阅卷与教情管理)
          </Button>
          <Button 
            variant="outline" 
            className="w-full h-16 text-lg flex items-center gap-2"
            onClick={() => navigate('/student')}
          >
            <GraduationCap className="w-6 h-6" />
            我是学生 (查看学情与目标)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
