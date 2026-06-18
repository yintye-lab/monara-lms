"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Video,
  ClipboardList,
  Users,
  Clock,
  Loader2,
  Play,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDateTime, getInitials } from "@/lib/utils";

interface CourseDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  status: string;
  maxStudents: number;
  teacher: { id: string; name: string; email: string; avatar: string | null; bio: string | null };
  lessons: Array<{ id: string; title: string; content: string; duration: number | null; orderIndex: number }>;
  liveClasses: Array<{
    id: string;
    title: string;
    scheduledAt: string;
    duration: number;
    status: string;
    teacher: { id: string; name: string; avatar: string | null };
    _count: { attendances: number };
  }>;
  assignments: Array<{
    id: string;
    title: string;
    dueDate: string;
    totalMarks: number;
    status: string;
    _count: { submissions: number };
  }>;
  _count: { enrollments: number; lessons: number; liveClasses: number };
  isEnrolled: boolean;
  enrollment: { id: string; progress: number; status: string } | null;
}

export default function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const user = session?.user as { id?: string; role?: string } | undefined;

  useEffect(() => {
    fetch(`/api/courses/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setCourse(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: id }),
      });
      if (res.ok) {
        setCourse((prev) => prev ? { ...prev, isEnrolled: true } : prev);
      }
    } finally {
      setEnrolling(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const res = await fetch(`/api/courses/${id}/publish`, { method: "POST" });
      if (res.ok) {
        const updated = await res.json();
        setCourse((prev) => prev ? { ...prev, status: updated.status } : prev);
      }
    } finally {
      setPublishing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!course) {
    return <div className="text-center py-16 text-gray-500">Course not found</div>;
  }

  const isTeacher = user?.id === course.teacher.id;
  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="space-y-6">
      <Link href="/courses" className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm">
        <ArrowLeft className="w-4 h-4" />
        Back to Courses
      </Link>

      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/5 rounded-full" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="outline" className="bg-white/20 text-white border-white/30">
              {course.category}
            </Badge>
            <Badge variant="outline" className="bg-white/20 text-white border-white/30">
              {course.level}
            </Badge>
            <Badge
              variant={course.status === "PUBLISHED" ? "success" : "secondary"}
              className="bg-white/20 text-white border-white/30"
            >
              {course.status}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
          <p className="text-indigo-100 mb-6 max-w-2xl">{course.description}</p>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Avatar className="h-10 w-10 border-2 border-white/30">
                <AvatarFallback>{getInitials(course.teacher.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{course.teacher.name}</p>
                <p className="text-xs text-indigo-200">Instructor</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm text-indigo-100">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {course._count.enrollments} / {course.maxStudents}
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                {course._count.lessons} lessons
              </span>
              <span className="flex items-center gap-1">
                <Video className="w-4 h-4" />
                {course._count.liveClasses} live classes
              </span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            {user?.role === "STUDENT" && !course.isEnrolled && (
              <Button
                onClick={handleEnroll}
                disabled={enrolling}
                className="bg-white text-indigo-700 hover:bg-indigo-50"
              >
                {enrolling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Enroll Now
              </Button>
            )}
            {course.isEnrolled && (
              <Badge variant="success" className="text-sm px-4 py-2">
                <CheckCircle className="w-4 h-4 mr-1" /> Enrolled
              </Badge>
            )}
            {(isTeacher || isAdmin) && (
              <Button
                onClick={handlePublish}
                disabled={publishing}
                variant={course.status === "PUBLISHED" ? "outline" : "default"}
                className={course.status === "PUBLISHED" ? "border-white/30 text-white hover:bg-white/10" : "bg-white text-indigo-700 hover:bg-indigo-50"}
              >
                {publishing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {course.status === "PUBLISHED" ? "Unpublish" : "Publish"}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                Course Lessons ({course.lessons.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {course.lessons.length > 0 ? (
                <div className="space-y-3">
                  {course.lessons.map((lesson, index) => (
                    <div
                      key={lesson.id}
                      className="flex items-center gap-4 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-medium text-sm">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 text-sm">{lesson.title}</h4>
                        <p className="text-xs text-gray-500 line-clamp-1">{lesson.content}</p>
                      </div>
                      {lesson.duration && (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock className="w-3.5 h-3.5" />
                          {lesson.duration} min
                        </span>
                      )}
                      <Play className="w-4 h-4 text-gray-400" />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-8">No lessons added yet</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-amber-600" />
                Assignments ({course.assignments.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {course.assignments.length > 0 ? (
                <div className="space-y-3">
                  {course.assignments.map((assignment) => (
                    <Link key={assignment.id} href={`/assignments/${assignment.id}`}>
                      <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors mb-3">
                        <div>
                          <h4 className="font-medium text-gray-900 text-sm">{assignment.title}</h4>
                          <p className="text-xs text-gray-500">
                            Due: {formatDateTime(assignment.dueDate)} | {assignment.totalMarks} marks
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={assignment.status === "ACTIVE" ? "success" : "secondary"}>
                            {assignment.status}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {assignment._count.submissions} submitted
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-8">No assignments yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="w-5 h-5 text-purple-600" />
                Live Classes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {course.liveClasses.length > 0 ? (
                <div className="space-y-3">
                  {course.liveClasses.map((lc) => (
                    <Link key={lc.id} href={`/live-classes/${lc.id}`}>
                      <div className="p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors mb-3">
                        <div className="flex items-start justify-between mb-1">
                          <h4 className="font-medium text-sm text-gray-900 line-clamp-1">{lc.title}</h4>
                          <Badge variant={lc.status === "LIVE" ? "live" : "secondary"} className="ml-2 shrink-0">
                            {lc.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
                          <Clock className="w-3.5 h-3.5" />
                          {formatDateTime(lc.scheduledAt)}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                          <Users className="w-3.5 h-3.5" />
                          {lc._count.attendances} attendees
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-8">No live classes scheduled</p>
              )}
            </CardContent>
          </Card>

          {course.teacher.bio && (
            <Card>
              <CardHeader>
                <CardTitle>About the Instructor</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>{getInitials(course.teacher.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-gray-900">{course.teacher.name}</p>
                    <p className="text-xs text-gray-500">{course.teacher.email}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{course.teacher.bio}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
