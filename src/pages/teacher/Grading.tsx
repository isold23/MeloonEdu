import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CheckCircle2, ChevronRight, ChevronLeft } from "lucide-react";
import { dbStore, MOCK_TEACHER, MOCK_STUDENT } from "@/lib/mockData";

export default function GradingInterface() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const exam = dbStore.exams.find(e => e.id === examId);
  
  const [items, setItems] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    // Load student's items for this exam
    let examItems = dbStore.examItems.filter(i => i.exam_id === examId && i.student_id === MOCK_STUDENT.id);
    if(examItems.length === 0) {
      // Mock generate if empty
      examItems = Array.from({ length: 15 }).map((_, i) => ({
        id: `item_new_${examId}_${i}`,
        student_id: MOCK_STUDENT.id,
        exam_id: examId!,
        score: '', // Unscored
        grader_id: MOCK_TEACHER.id,
        deduction_reason: '',
        question_no: i + 1,
        max_score: 10
      }));
    }
    setItems(examItems.sort((a,b) => a.question_no - b.question_no));
  }, [examId]);

  // Keyboard shortcut support (Enter to next)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        if (currentIndex < items.length - 1) setCurrentIndex(currentIndex + 1);
      } else if (e.key === 'ArrowRight') {
        if (currentIndex < items.length - 1) setCurrentIndex(currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, items]);

  if (!exam) return <div>考试不存在</div>;
  if (items.length === 0) return <div>加载中...</div>;

  const currentItem = items[currentIndex];

  const handleScoreChange = (val: string) => {
    const num = Number(val);
    if (!isNaN(num) && num >= 0 && num <= currentItem.max_score) {
      const newItems = [...items];
      newItems[currentIndex] = { ...currentItem, score: num };
      setItems(newItems);
    }
  };

  const handleReasonChange = (val: string) => {
    const newItems = [...items];
    newItems[currentIndex] = { ...currentItem, deduction_reason: val };
    setItems(newItems);
  };

  const saveGrading = () => {
    dbStore.saveExamItems(items);
    alert('阅卷完成并保存！');
    navigate('/teacher');
  };

  const isScored = (score: any) => typeof score === 'number';

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100 p-6">
      <header className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/teacher')} className="border-slate-700 hover:bg-slate-800 text-slate-800">
            <ArrowLeft className="w-5 h-5 flex-shrink-0" />
            <span className="sr-only">Back</span>
          </Button>
          <div>
            <h1 className="text-xl font-bold">{exam.title} - 阅卷室</h1>
            <p className="text-sm text-slate-400">正在批阅: {MOCK_STUDENT.name} | 自动署名: {MOCK_TEACHER.real_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-slate-400">
            进度: <span className="text-blue-400 font-bold">{items.filter(i => isScored(i.score)).length}</span> / {items.length}
          </div>
          <Button onClick={saveGrading} className="bg-blue-600 hover:bg-blue-700 text-white border-transparent">
            完成批阅
          </Button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-4 gap-6">
        {/* Paper Image Mock Area */}
        <div className="col-span-3 bg-slate-800 rounded-lg border border-slate-700 p-8 flex flex-col justify-center items-center relative overflow-hidden">
          <h2 className="text-2xl text-slate-600 font-bold tracking-widest uppercase opacity-20 absolute inset-0 flex items-center justify-center select-none transform -rotate-12">
            [学生答题卡扫描区切片]
          </h2>
          <div className="bg-slate-50 w-full max-w-3xl aspect-video rounded shadow-2xl relative z-10 flex flex-col items-center justify-center text-slate-800 p-12 text-center text-xl font-handwriting">
              <span className="text-slate-400 text-sm mb-4">第 {currentItem.question_no} 题答题区域</span>
              "这是学生的答题步骤展示...\n\n\n[手写字迹模拟]"
          </div>
        </div>

        {/* Grading Panel */}
        <div className="col-span-1 space-y-6">
          <Card className="bg-slate-800 border-slate-700 text-slate-100">
            <CardHeader>
              <CardTitle className="text-blue-400">第 {currentItem.question_no} 题</CardTitle>
              <CardDescription className="text-slate-400">满分：{currentItem.max_score}分</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               <div className="space-y-2">
                 <Label className="text-slate-300">得分 (回车自动下一题)</Label>
                 <Input 
                  autoFocus
                  type="number" 
                  value={currentItem.score} 
                  onChange={(e) => handleScoreChange(e.target.value)}
                  className="bg-slate-900 border-slate-600 h-16 text-3xl text-center font-bold"
                 />
               </div>

               <div className="space-y-2">
                 <Label className="text-slate-300">扣分备注 (选填)</Label>
                 <Input 
                  value={currentItem.deduction_reason || ''} 
                  onChange={(e) => handleReasonChange(e.target.value)}
                  className="bg-slate-900 border-slate-600"
                  placeholder="例如：步骤不完整"
                 />
               </div>

               <div className="flex justify-between pt-4">
                 <Button disabled={currentIndex === 0} onClick={() => setCurrentIndex(currentIndex - 1)} variant="outline" className="border-slate-600 text-slate-800">
                   <ChevronLeft className="w-4 h-4 mr-2" />
                   上一题
                 </Button>
                 <Button disabled={currentIndex === items.length - 1} onClick={() => setCurrentIndex(currentIndex + 1)} className="bg-blue-600 hover:bg-blue-700 border-transparent text-white">
                   下一题
                   <ChevronRight className="w-4 h-4 ml-2" />
                 </Button>
               </div>
            </CardContent>
          </Card>

          {/* Quick Navigation grid */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
            <h3 className="text-sm font-medium mb-3 text-slate-400">题目导航</h3>
            <div className="grid grid-cols-5 gap-2">
              {items.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-10 text-xs font-semibold rounded flex items-center justify-center transition-all ${
                    currentIndex === idx 
                      ? 'ring-2 ring-blue-500 bg-blue-600/20 text-blue-400' 
                      : isScored(item.score)
                        ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/30'
                        : 'bg-slate-700 text-slate-500 hover:bg-slate-600'
                  }`}
                >
                  {item.question_no}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
