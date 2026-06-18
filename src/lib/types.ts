export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  image?: string;
}

export interface CourseWithRelations {
  id: string;
  title: string;
  description: string;
  thumbnail: string | null;
  category: string;
  level: string;
  status: string;
  teacherId: string;
  maxStudents: number;
  createdAt: Date;
  updatedAt: Date;
  teacher: { id: string; name: string; email: string; avatar: string | null };
  _count?: { enrollments: number; lessons: number; liveClasses: number };
}

export interface LiveClassWithRelations {
  id: string;
  title: string;
  description: string | null;
  courseId: string;
  teacherId: string;
  roomId: string;
  scheduledAt: Date;
  duration: number;
  status: string;
  recordingUrl: string | null;
  maxParticipants: number;
  createdAt: Date;
  updatedAt: Date;
  course: { id: string; title: string };
  teacher: { id: string; name: string; avatar: string | null };
  _count?: { attendances: number };
}

export interface AssignmentWithRelations {
  id: string;
  title: string;
  description: string;
  courseId: string;
  teacherId: string;
  dueDate: Date;
  totalMarks: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  course: { id: string; title: string };
  teacher: { id: string; name: string };
  _count?: { submissions: number };
}

export interface DashboardStats {
  totalStudents: number;
  totalCourses: number;
  totalLiveClasses: number;
  totalAssignments: number;
  upcomingClasses: LiveClassWithRelations[];
  recentCourses: CourseWithRelations[];
}
