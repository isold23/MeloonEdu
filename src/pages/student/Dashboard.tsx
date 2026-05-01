import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Target, TrendingUp, AlertTriangle, BookOpen, Star, Sparkles, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { dbStore, MOCK_STUDENT, MOCK_TEACHER } from "@/lib/mockData";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { History } from "lucide-react";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(MOCK_STUDENT.selected_subjects || ['语文', '数学', '英语', '物理', '化学', '生物']);
  const [totalGoal, setTotalGoal] = useState<number>(MOCK_STUDENT.total_goal);
  const [subjectGoals, setSubjectGoals] = useState<Record<string, { base: number; stretch: number }>>(MOCK_STUDENT.subject_goals);

  const [isSubjectsDialogOpen, setIsSubjectsDialogOpen] = useState(false);
  const [tempSubjects, setTempSubjects] = useState<string[]>([]);

  const [isGoalsDialogOpen, setIsGoalsDialogOpen] = useState(false);
  const [tempTotalGoal, setTempTotalGoal] = useState<number>(totalGoal);
  const [tempSubjectGoals, setTempSubjectGoals] = useState<Record<string, { base: number; stretch: number }>>({});

  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  const [histTitle, setHistTitle] = useState("");
  const [histSubject, setHistSubject] = useState("数学");
  const [histScore, setHistScore] = useState("");
  const [histDate, setHistDate] = useState(new Date().toISOString().split('T')[0]);
  const [histAvg, setHistAvg] = useState("");

  const handleOpenSubjectDialog = () => {
    setTempSubjects([...selectedSubjects]);
    setIsSubjectsDialogOpen(true);
  };

  const handleOpenGoalsDialog = () => {
    setTempTotalGoal(totalGoal);
    const initialGoals: Record<string, { base: number; stretch: number }> = {};
    selectedSubjects.forEach(sub => {
      initialGoals[sub] = subjectGoals[sub] || { base: 60, stretch: 80 };
    });
    setTempSubjectGoals(initialGoals);
    setIsGoalsDialogOpen(true);
  };

  const updateTempSubjectGoal = (subject: string, type: 'base' | 'stretch', value: string) => {
    const num = parseInt(value, 10) || 0;
    setTempSubjectGoals(prev => ({
      ...prev,
      [subject]: {
        ...prev[subject],
        [type]: num
      }
    }));
  };

  const handleSaveGoals = () => {
    setTotalGoal(tempTotalGoal);
    setSubjectGoals(tempSubjectGoals);
    MOCK_STUDENT.total_goal = tempTotalGoal;
    MOCK_STUDENT.subject_goals = tempSubjectGoals;
    setIsGoalsDialogOpen(false);
  };

  const handleSaveHistory = () => {
    if (!histTitle || !histScore) return;
    dbStore.recordHistoricalScore(
      MOCK_STUDENT.id,
      histTitle,
      histSubject,
      Number(histScore),
      histDate,
      Number(histAvg) || 100
    );
    setIsHistoryDialogOpen(false);
    // Refresh history
    const updatedHistory = dbStore.exams
      .filter(e => dbStore.examItems.some(i => i.exam_id === e.id && i.student_id === MOCK_STUDENT.id))
      .map(e => ({
        name: e.title,
        score: dbStore.getStudentScore(MOCK_STUDENT.id, e.id),
        classAvg: dbStore.getClassAverage(e.id),
        date: e.date
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    setLocalHistory(updatedHistory);
    // Reset form
    setHistTitle("");
    setHistScore("");
  };

  const toggleSubject = (subject: string) => {
    if (tempSubjects.includes(subject)) {
       setTempSubjects(tempSubjects.filter(s => s !== subject));
    } else {
       setTempSubjects([...tempSubjects, subject]);
    }
  };

  const handleSaveSubjects = () => {
    setSelectedSubjects(tempSubjects);
    MOCK_STUDENT.selected_subjects = tempSubjects; // persist mock logic
    setIsSubjectsDialogOpen(false);
  };

  const availableSubjects = ['语文', '数学', '英语', '物理', '历史', '政治', '地理', '化学', '生物'];

  // Dynamic exam history data
  const [localHistory, setLocalHistory] = useState(
    dbStore.exams
      .filter(e => dbStore.examItems.some(i => i.exam_id === e.id && i.student_id === MOCK_STUDENT.id))
      .map(e => ({
        name: e.title,
        score: dbStore.getStudentScore(MOCK_STUDENT.id, e.id),
        classAvg: dbStore.getClassAverage(e.id),
        date: e.date
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  );

  const examHistory = localHistory;

  // Subject Balance (Radar)
  const allSubjectRadar = [
    { subject: '语文', 个人: 115, 班均: 105, fullMark: 150 },
    { subject: '数学', 个人: 125, 班均: 110, fullMark: 150 },
    { subject: '英语', 个人: 130, 班均: 120, fullMark: 150 },
    { subject: '物理', 个人: 85, 班均: 70, fullMark: 100 },
    { subject: '历史', 个人: 80, 班均: 85, fullMark: 100 },
    { subject: '政治', 个人: 88, 班均: 80, fullMark: 100 },
    { subject: '地理', 个人: 75, 班均: 82, fullMark: 100 },
    { subject: '化学', 个人: 92, 班均: 85, fullMark: 100 },
    { subject: '生物', 个人: 80, 班均: 75, fullMark: 100 },
  ];

  const subjectRadar = allSubjectRadar.filter(s => selectedSubjects.includes(s.subject));

  // Calculate RSR (Relative Score Rate)
  // RSR = (个人分 / 满分) / (班级平均 / 满分) = 个人分 / 班级平均
  const rsrData = subjectRadar.map(item => ({
    ...item,
    rsr: (item.个人 / item.班均).toFixed(2),
    status: (item.个人 / item.班均) >= 1.2 ? '优势' : (item.个人 / item.班均) <= 0.8 ? '劣势' : '平稳'
  }));

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header Banner */}
      <div className="bg-indigo-600 text-white p-6 pb-24">
        <div className="max-w-6xl mx-auto">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="text-white hover:bg-white/20">
                <ArrowLeft className="w-5 h-5 flex-shrink-0" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">学情洞察档案室</h1>
                <p className="text-indigo-200">你好，{MOCK_STUDENT.name} · 目标分: {totalGoal}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Dialog open={isHistoryDialogOpen} onOpenChange={setIsHistoryDialogOpen}>
                <DialogTrigger render={<Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white">
                  <History className="w-4 h-4 mr-2" />
                  录入历史成绩
                </Button>}>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>录入过往成绩</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                       <Label>考试名称</Label>
                       <Input value={histTitle} onChange={(e) => setHistTitle(e.target.value)} placeholder="例如：三月月考" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>科目</Label>
                        <Select value={histSubject} onValueChange={setHistSubject}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {availableSubjects.map(s => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>考试日期</Label>
                        <Input type="date" value={histDate} onChange={(e) => setHistDate(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>我的得分</Label>
                        <Input type="number" value={histScore} onChange={(e) => setHistScore(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>班级均分 (选填)</Label>
                        <Input type="number" value={histAvg} onChange={(e) => setHistAvg(e.target.value)} placeholder="100" />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsHistoryDialogOpen(false)}>取消</Button>
                    <Button onClick={handleSaveHistory} className="bg-indigo-600 text-white hover:bg-indigo-700">保存记录</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={isSubjectsDialogOpen} onOpenChange={setIsSubjectsDialogOpen}>
                <DialogTrigger render={<Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white" onClick={handleOpenSubjectDialog} />}>
                  <SlidersHorizontal className="w-4 h-4 mr-2" />
                  选科设置
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>调整我的选科</DialogTitle>
                  </DialogHeader>
                  <div className="grid grid-cols-3 gap-3 py-4">
                    {availableSubjects.map((subject) => {
                      const isSelected = tempSubjects.includes(subject);
                      return (
                        <button
                          key={subject}
                          onClick={() => toggleSubject(subject)}
                          className={`h-12 rounded-lg border flex items-center justify-center font-medium transition-colors ${
                            isSelected 
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {subject}
                        </button>
                      );
                    })}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsSubjectsDialogOpen(false)}>取消</Button>
                    <Button onClick={handleSaveSubjects} className="bg-indigo-600 text-white hover:bg-indigo-700">保存修改</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Dialog open={isGoalsDialogOpen} onOpenChange={setIsGoalsDialogOpen}>
                <DialogTrigger render={<Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white" onClick={handleOpenGoalsDialog} />}>
                  <Target className="w-4 h-4 mr-2" />
                  调整我的目标
                </DialogTrigger>
                <DialogContent className="max-w-xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>设定学习目标</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-6 py-4">
                    <div className="space-y-2 pb-4 border-b">
                      <Label className="text-base font-semibold">总分挑战目标</Label>
                      <Input 
                        type="number" 
                        value={tempTotalGoal} 
                        onChange={(e) => setTempTotalGoal(parseInt(e.target.value) || 0)} 
                        className="text-lg w-full max-w-[200px]"
                      />
                    </div>
                    <div>
                      <Label className="text-base font-semibold mb-4 block">单科阶段目标</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {selectedSubjects.map(sub => (
                          <div key={sub} className="bg-slate-50 p-3 rounded-lg border flex flex-col gap-2">
                            <div className="font-medium text-slate-800">{sub}</div>
                            <div className="flex items-center gap-2">
                              <Label className="w-10 text-xs text-slate-500">保底</Label>
                              <Input 
                                type="number" 
                                value={tempSubjectGoals[sub]?.base || 0} 
                                onChange={(e) => updateTempSubjectGoal(sub, 'base', e.target.value)} 
                                className="h-8 shadow-none"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <Label className="w-10 text-xs text-slate-500">冲刺</Label>
                              <Input 
                                type="number" 
                                value={tempSubjectGoals[sub]?.stretch || 0} 
                                onChange={(e) => updateTempSubjectGoal(sub, 'stretch', e.target.value)} 
                                className="h-8 shadow-none"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsGoalsDialogOpen(false)}>取消</Button>
                    <Button onClick={handleSaveGoals} className="bg-indigo-600 text-white hover:bg-indigo-700">保存修改</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </header>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-16 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main Info Card */}
          <div className="col-span-1 md:col-span-2">
            <Card className="shadow-lg border-0 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <TrendingUp className="w-5 h-5 text-indigo-500" />
                  近期成绩趋势 vs 班级均线
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={examHistory} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <XAxis dataKey="name" tickLine={false} axisLine={false} />
                      <YAxis domain={['dataMin - 10', 'dataMax + 10']} tickLine={false} axisLine={false} />
                      <Tooltip />
                      <Line type="monotone" dataKey="score" name="我的得分" stroke="#4f46e5" strokeWidth={3} dot={{r: 6}} activeDot={{r: 8}} />
                      <Line type="monotone" dataKey="classAvg" name="班级均分" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RSR Radar */}
          <div className="col-span-1">
            <Card className="shadow-lg border-0 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <BookOpen className="w-5 h-5 text-indigo-500" />
                  学科雷达与诊断
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={subjectRadar}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" />
                      <PolarRadiusAxis angle={30} domain={[0, 150]} />
                      <Radar name="个人得分" dataKey="个人" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.5} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  {rsrData.map(subject => (
                    <Badge key={subject.subject} variant={subject.status === '优势' ? 'default' : subject.status === '劣势' ? 'destructive' : 'secondary'}
                           className={subject.status === '优势' ? 'bg-emerald-500' : ''}>
                      {subject.subject}: {subject.status} ({subject.rsr})
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Actionable Report */}
        <Card className="shadow-lg border-0 overflow-hidden relative">
          {/* subtle background pattern */}
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Sparkles className="w-48 h-48" />
          </div>
          <CardHeader className="bg-amber-50/50 pb-8">
            <CardTitle className="flex items-center gap-2 text-amber-800">
              <Sparkles className="w-6 h-6 text-amber-500" />
              Smart-Report 智能提升建议
            </CardTitle>
          </CardHeader>
          <CardContent className="-mt-4">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white rounded-xl shadow-sm p-6 border border-amber-100">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 font-bold text-slate-800">
                    <Target className="w-5 h-5 text-blue-500" /> 基础题失分 (数学)
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    系统诊断发现数学基础题失分率较高。<br/><strong className="text-blue-600">建议：</strong>强化基础概念，建议每日进行 15 分钟基础题型打卡。
                  </p>
                </div>
                <div className="space-y-3 border-l md:pl-6 border-slate-100 border-t md:border-t-0 pt-6 md:pt-0">
                  <div className="flex items-center gap-2 font-bold text-slate-800">
                    <Star className="w-5 h-5 text-emerald-500" /> 优势科目 (英语)
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    英语 RSR={rsrData.find(s=>s.subject==='英语')?.rsr}。<br/><strong className="text-emerald-600">建议：</strong>保持当前节奏，尝试挑战进阶题型，提升逻辑推导深度。
                  </p>
                </div>
                <div className="space-y-3 border-l md:pl-6 border-slate-100 border-t md:border-t-0 pt-6 md:pt-0">
                  <div className="flex items-center gap-2 font-bold text-slate-800">
                    <AlertTriangle className="w-5 h-5 text-rose-500" /> 波动风险 (物理)
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    物理成绩历史波动过大。<br/><strong className="text-rose-600">建议：</strong>关注知识盲区，针对薄弱章节进行错题重做，稳固答题感觉。
                  </p>
                </div>
             </div>
          </CardContent>
          <div className="p-4 bg-slate-50 border-t text-sm text-slate-500 text-center flex items-center justify-center gap-2">
            当前数学科目最新试卷评分人：<span className="font-medium text-slate-700">{MOCK_TEACHER.real_name}老师</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
