"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ClipboardList, Plus, Calendar, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { formatDateTime } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/modal";

interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  totalMarks: number;
  status: string;
  course: { id: string; title: string };
  teacher: { id: string; name: string };
  _count: { submissions: number };
}

interface CourseOption {
  id: string;
  title: string;
}

export default function AssignmentsPage() {
  const { data: session } = useSession();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    courseId: "",
    dueDate: "",
    totalMarks: 100,
  });
  const user = session?.user as { role?: string } | undefined;

  useEffect(() => {
    Promise.all([
      fetch("/api/assignments").then((r) => r.json()),
      fetch("/api/courses").then((r) => r.json()),
    ]).then(([assignmentData, courseData]) => {
      setAssignments(assignmentData);
      setCourses(courseData.map((c: CourseOption) => ({ id: c.id, title: c.title })));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        const newAssignment = await res.json();
        setAssignments([newAssignment, ...assignments]);
        setDialogOpen(false);
        setFormData({ title: "", description: "", courseId: "", dueDate: "", totalMarks: 100 });
      }
    } finally {
      setCreating(false);
    }
  };

  const now = new Date();
  const activeAssignments = assignments.filter(
    (a) => a.status === "ACTIVE" && new Date(a.dueDate) > now
  );
  const pastAssignments = assignments.filter(
    (a) => a.status !== "ACTIVE" || new Date(a.dueDate) <= now
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assignments</h1>
          <p className="text-gray-500 mt-1">
            {user?.role === "STUDENT" ? "View and submit assignments" : "Create and manage assignments"}
          </p>
        </div>
        {(user?.role === "TEACHER" || user?.role === "ADMIN") && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Assignment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Assignment</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Assignment title"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                  <Select
                    value={formData.courseId}
                    onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                    required
                  >
                    <option value="">Select a course</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Assignment instructions..."
                    rows={4}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                    <Input
                      type="datetime-local"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Marks</label>
                    <Input
                      type="number"
                      value={formData.totalMarks}
                      onChange={(e) => setFormData({ ...formData, totalMarks: parseInt(e.target.value) || 100 })}
                      min={1}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={creating}>
                  {creating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Create Assignment
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : assignments.length === 0 ? (
        <div className="text-center py-16">
          <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No assignments</h3>
          <p className="text-gray-500">No assignments found.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {activeAssignments.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Active Assignments</h2>
              <div className="space-y-3">
                {activeAssignments.map((assignment) => (
                  <Link key={assignment.id} href={`/assignments/${assignment.id}`}>
                    <Card className="hover:shadow-md transition-all mb-3">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-gray-900">{assignment.title}</h3>
                              <Badge variant="success">ACTIVE</Badge>
                            </div>
                            <p className="text-sm text-gray-500 mb-2">{assignment.course.title}</p>
                            <p className="text-sm text-gray-400 line-clamp-1">{assignment.description}</p>
                          </div>
                          <div className="text-right ml-4 shrink-0">
                            <div className="flex items-center gap-1 text-sm text-gray-500">
                              <Calendar className="w-4 h-4" />
                              Due: {formatDateTime(assignment.dueDate)}
                            </div>
                            <p className="text-xs text-gray-400 mt-1">
                              {assignment.totalMarks} marks | {assignment._count.submissions} submissions
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {pastAssignments.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Past / Closed</h2>
              <div className="space-y-3">
                {pastAssignments.map((assignment) => (
                  <Link key={assignment.id} href={`/assignments/${assignment.id}`}>
                    <Card className="hover:bg-gray-50 transition-colors opacity-75 mb-3">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900 text-sm">{assignment.title}</h4>
                          <p className="text-xs text-gray-500">
                            {assignment.course.title} | Due: {formatDateTime(assignment.dueDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400">
                            {assignment._count.submissions} submissions
                          </span>
                          <Badge variant="secondary">{assignment.status}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
