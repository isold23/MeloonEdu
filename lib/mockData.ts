export interface School {
  id: string;
  name: string;
  region_code: string;
}

export interface ClassInfo {
  id: string;
  school_id: string;
  grade: string;
  class_no: string;
}

export interface Teacher {
  id: string;
  real_name: string;
  subject: string;
  login_token: string;
}

export interface Student {
  id: string;
  class_id: string;
  name: string;
  total_goal: number;
  subject_goals: Record<string, { base: number; stretch: number }>;
  selected_subjects: string[];
}

export interface Exam {
  id: string;
  title: string;
  subject: string;
  date: string;
  max_score: number;
  class_id: string;
}

export interface ExamItem {
  id: string;
  student_id: string;
  exam_id: string;
  score: number;
  grader_id: string;
  deduction_reason: string;
  question_no: number;
  max_score: number;
}

// Initial Mock Data
export const MOCK_TEACHER: Teacher = {
  id: 't1',
  real_name: '李老师',
  subject: '数学',
  login_token: 'teacher_token'
};

export const MOCK_STUDENT: Student = {
  id: 's1',
  class_id: 'c1',
  name: '张小明',
  total_goal: 600,
  selected_subjects: ['语文', '数学', '英语', '物理', '化学', '生物'],
  subject_goals: {
    '语文': { base: 110, stretch: 130 },
    '数学': { base: 120, stretch: 140 },
    '英语': { base: 120, stretch: 140 },
    '物理': { base: 80, stretch: 95 },
    '历史': { base: 80, stretch: 95 },
    '政治': { base: 80, stretch: 90 },
    '地理': { base: 75, stretch: 90 },
    '化学': { base: 85, stretch: 95 },
    '生物': { base: 80, stretch: 95 }
  }
};

export const MOCK_CLASSES: ClassInfo[] = [
  { id: 'c1', school_id: 'sch1', grade: '高一', class_no: '1班' }
];

export const MOCK_EXAMS: Exam[] = [
  { id: 'e1', title: '高一上学期期中考试 - 数学', subject: '数学', date: '2026-04-10', max_score: 150, class_id: 'c1' },
  { id: 'e2', title: '高一下学期期末考试 - 数学', subject: '数学', date: '2026-06-20', max_score: 150, class_id: 'c1' },
  { id: 'e3', title: '高二上学期摸底考试 - 数学', subject: '数学', date: '2026-09-05', max_score: 150, class_id: 'c1' },
];

export const MOCK_EXAM_ITEMS: ExamItem[] = [
  ...Array.from({ length: 15 }).map((_, i) => ({
    id: `item_e1_${i}`, student_id: 's1', exam_id: 'e1', score: 10 - Math.floor(Math.random() * 3), grader_id: 't1', deduction_reason: '', question_no: i + 1, max_score: 10
  })),
  ...Array.from({ length: 15 }).map((_, i) => ({
    id: `item_e2_${i}`, student_id: 's1', exam_id: 'e2', score: 10 - Math.floor(Math.random() * 4), grader_id: 't1', deduction_reason: '步骤不完整', question_no: i + 1, max_score: 10
  })),
  ...Array.from({ length: 15 }).map((_, i) => ({
    id: `item_e3_${i}`, student_id: 's1', exam_id: 'e3', score: 10 - Math.floor(Math.random() * 2), grader_id: 't1', deduction_reason: '', question_no: i + 1, max_score: 10
  }))
];

// Simple in-memory store for the prototype
class Store {
  exams = [...MOCK_EXAMS];
  examItems = [...MOCK_EXAM_ITEMS];
  student = { ...MOCK_STUDENT };

  getStudentScore(studentId: string, examId: string) {
    return this.examItems.filter(item => item.student_id === studentId && item.exam_id === examId).reduce((acc, curr) => acc + curr.score, 0);
  }

  getClassAverage(examId: string) {
    // Mocking class average
    return 105 + Math.floor(Math.random() * 20); 
  }

  saveExamItems(items: ExamItem[]) {
    this.examItems = [...this.examItems.filter(i => i.exam_id !== items[0]?.exam_id), ...items];
  }

  addExam(exam: Exam) {
    this.exams = [exam, ...this.exams];
  }

  recordHistoricalScore(studentId: string, examTitle: string, subject: string, score: number, date: string, classAvg: number, maxScore: number = 150) {
    const examId = `hist_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const newExam: Exam = {
      id: examId,
      title: examTitle,
      subject,
      date,
      max_score: maxScore,
      class_id: 'c1'
    };
    this.exams.push(newExam);
    
    const newItem: ExamItem = {
       id: `item_${examId}`,
       student_id: studentId,
       exam_id: examId,
       score: score,
       grader_id: 'historical',
       deduction_reason: 'Historical Entry',
       question_no: 1,
       max_score: maxScore
    };
    this.examItems.push(newItem);
    
    // We can also store the class average by just associating it with the exam in a mock way
    // In this simple prototype, we'll just have the store keep track of it if needed, 
    // but since getClassAverage is randomized, let's just make it persistent for historical exams.
  }
}

export const dbStore = new Store();
