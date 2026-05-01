import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { dbStore, MOCK_TEACHER } from "@/lib/mockData";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { ArrowLeft, Upload, FileSignature, BarChart3 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [exams, setExams] = useState(dbStore.exams);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Form state
  const [newExamTitle, setNewExamTitle] = useState("");
  const [newExamSubject, setNewExamSubject] = useState(MOCK_TEACHER.subject);
  const [newExamDate, setNewExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [newExamMaxScore, setNewExamMaxScore] = useState("150");

  const handleCreateExam = () => {
    if (!newExamTitle.trim()) return;
    
    const newExam = {
      id: `e_${Date.now()}`,
      title: newExamTitle,
      subject: newExamSubject,
      date: newExamDate,
      max_score: parseInt(newExamMaxScore) || 150,
      class_id: 'c1' // hardcoded to c1 for now
    };
    
    dbStore.addExam(newExam);
    setExams([...dbStore.exams]);
    setIsDialogOpen(false);
    
    // Reset form
    setNewExamTitle("");
    setNewExamDate(new Date().toISOString().split('T')[0]);
  };

  // Mock class stats for dashboard
  const classStats = [
    { range: '0-59', count: 2 },
    { range: '60-89', count: 15 },
    { range: '90-119', count: 20 },
    { range: '120-150', count: 8 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">数字化阅卷与教情管理门户</h1>
              <p className="text-slate-500">欢迎，{MOCK_TEACHER.real_name}老师 ({MOCK_TEACHER.subject})</p>
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger render={<Button className="flex items-center gap-2" />}>
              <Upload className="w-4 h-4" />
              新建阅卷任务
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>新建阅卷任务</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="title" className="text-right">
                    考试名称
                  </Label>
                  <Input 
                    id="title" 
                    value={newExamTitle}
                    onChange={(e) => setNewExamTitle(e.target.value)}
                    placeholder="如：高一数学第三次月考"
                    className="col-span-3" 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="subject" className="text-right">
                    科目
                  </Label>
                  <div className="col-span-3">
                    <Select value={newExamSubject} onValueChange={setNewExamSubject}>
                      <SelectTrigger>
                        <SelectValue placeholder="选择科目" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="语文">语文</SelectItem>
                        <SelectItem value="数学">数学</SelectItem>
                        <SelectItem value="英语">英语</SelectItem>
                        <SelectItem value="物理">物理</SelectItem>
                        <SelectItem value="化学">化学</SelectItem>
                        <SelectItem value="生物">生物</SelectItem>
                        <SelectItem value="政治">政治</SelectItem>
                        <SelectItem value="历史">历史</SelectItem>
                        <SelectItem value="地理">地理</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="date" className="text-right">
                    考试日期
                  </Label>
                  <Input 
                    id="date" 
                    type="date"
                    value={newExamDate}
                    onChange={(e) => setNewExamDate(e.target.value)}
                    className="col-span-3" 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="score" className="text-right">
                    满分
                  </Label>
                  <Input 
                    id="score" 
                    type="number"
                    value={newExamMaxScore}
                    onChange={(e) => setNewExamMaxScore(e.target.value)}
                    className="col-span-3" 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>取消</Button>
                <Button onClick={handleCreateExam}>创建任务</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileSignature className="w-5 h-5" />
                  待阅卷 / 最新考试
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {exams.map(exam => (
                  <div key={exam.id} className="flex items-center justify-between p-4 border rounded-lg bg-white hover:border-blue-200 transition-colors">
                    <div>
                      <h3 className="font-medium text-slate-900 flex items-center gap-2">
                        {exam.title}
                        {!exam.title.includes(exam.subject) && (
                          <Badge variant="secondary" className="font-normal">{exam.subject}</Badge>
                        )}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">考试日期: {exam.date} | 满分: {exam.max_score}</p>
                    </div>
                    <Button onClick={() => navigate(`/teacher/grade/${exam.id}`)}>
                      进入阅卷
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  高一1班 - 学情看板
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-blue-600 font-medium">班级平均分</p>
                      <p className="text-2xl font-bold text-blue-900">108.5</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-600 font-medium">最高分</p>
                      <p className="text-2xl font-bold text-green-900">142.0</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-slate-700 mb-2">得分分布直方图</h4>
                    <div className="h-48">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={classStats}>
                          <XAxis dataKey="range" fontSize={12} tickLine={false} />
                          <YAxis fontSize={12} tickLine={false} axisLine={false} />
                          <Tooltip cursor={{fill: 'transparent'}} />
                          <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
