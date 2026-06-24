"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  Calendar,
  Loader2,
  Send,
  CheckCircle,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDateTime, getInitials } from "@/lib/utils";

interface AssignmentDetail {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  totalMarks: number;
  status: string;
  course: { id: string; title: string };
  teacher: { id: string; name: string };
  submissions: Array<{
    id: string;
    studentId: string;
    content: string;
    marks: number | null;
    feedback: string | null;
    status: string;
    submittedAt: string;
    student: { id: string; name: string; avatar: string | null };
  }>;
  _count: { submissions: number };
}

export default function AssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const [assignment, setAssignment] = useState<AssignmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submissionContent, setSubmissionContent] = useState("");
  const [gradingId, setGradingId] = useState<string | null>(null);
  const [gradeMarks, setGradeMarks] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");
  const user = session?.user as { id?: string; role?: string } | undefined;

  useEffect(() => {
    fetchAssignment();
  }, [id]);

  const fetchAssignment = () => {
    fetch(`/api/assignments/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setAssignment(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleSubmit = async () => {
    if (!submissionContent.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId: id, content: submissionContent }),
      });
      if (res.ok) {
        fetchAssignment();
        setSubmissionContent("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGrade = async (submissionId: string) => {
    try {
      const res = await fetch("/api/submissions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId,
          marks: parseInt(gradeMarks),
          feedback: gradeFeedback,
        }),
      });
      if (res.ok) {
        setGradingId(null);
        setGradeMarks("");
        setGradeFeedback("");
        fetchAssignment();
      }
    } catch { /* empty */ }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!assignment) {
    return <div className="text-center py-16 text-gray-500">Assignment not found</div>;
  }

  const isTeacher = user?.role === "TEACHER" || user?.role === "ADMIN";
  const mySubmission = assignment.submissions?.find((s) => s.studentId === user?.id);
  const isPastDue = new Date(assignment.dueDate) < new Date();

  return (
    <div className="space-y-6">
      <Link href="/assignments" className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm">
        <ArrowLeft className="w-4 h-4" />
        Back to Assignments
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ClipboardList className="w-5 h-5 text-amber-600" />
              <Badge variant="outline">{assignment.course.title}</Badge>
              <Badge variant={assignment.status === "ACTIVE" ? "success" : "secondary"}>
                {assignment.status}
              </Badge>
              {isPastDue && <Badge variant="destructive">Past Due</Badge>}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{assignment.title}</h1>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <Calendar className="w-4 h-4" />
              Due: {formatDateTime(assignment.dueDate)}
            </div>
            <p className="text-sm font-medium text-gray-700 mt-1">{assignment.totalMarks} marks</p>
          </div>
        </div>
        <div className="prose prose-sm max-w-none text-gray-600">
          <p>{assignment.description}</p>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
          <span>By {assignment.teacher.name}</span>
          <span>|</span>
          <span>{assignment._count.submissions} submissions</span>
        </div>
      </div>

      {user?.role === "STUDENT" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Your Submission</CardTitle>
          </CardHeader>
          <CardContent>
            {mySubmission ? (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant={mySubmission.status === "GRADED" ? "success" : "default"}>
                    {mySubmission.status}
                  </Badge>
                  <span className="text-xs text-gray-400">
                    Submitted {formatDateTime(mySubmission.submittedAt)}
                  </span>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 mb-3">
                  {mySubmission.content}
                </div>
                {mySubmission.status === "GRADED" && (
                  <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span className="font-medium text-emerald-700">
                        Grade: {mySubmission.marks} / {assignment.totalMarks}
                      </span>
                    </div>
                    {mySubmission.feedback && (
                      <p className="text-sm text-emerald-600">{mySubmission.feedback}</p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div>
                <Textarea
                  value={submissionContent}
                  onChange={(e) => setSubmissionContent(e.target.value)}
                  placeholder="Write your submission here..."
                  rows={6}
                  disabled={isPastDue}
                />
                <Button
                  onClick={handleSubmit}
                  disabled={submitting || isPastDue || !submissionContent.trim()}
                  className="mt-3"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  Submit Assignment
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {isTeacher && assignment.submissions && assignment.submissions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Submissions ({assignment.submissions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {assignment.submissions.map((sub) => (
                <div key={sub.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">
                          {getInitials(sub.student.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm text-gray-900">{sub.student.name}</p>
                        <p className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDateTime(sub.submittedAt)}
                        </p>
                      </div>
                    </div>
                    <Badge variant={sub.status === "GRADED" ? "success" : "default"}>
                      {sub.status}
                      {sub.marks !== null && ` - ${sub.marks}/${assignment.totalMarks}`}
                    </Badge>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 mb-3">
                    {sub.content}
                  </div>
                  {sub.status !== "GRADED" && gradingId !== sub.id && (
                    <Button size="sm" onClick={() => setGradingId(sub.id)}>
                      Grade Submission
                    </Button>
                  )}
                  {gradingId === sub.id && (
                    <div className="space-y-3 bg-indigo-50 rounded-lg p-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Marks (out of {assignment.totalMarks})
                          </label>
                          <Input
                            type="number"
                            value={gradeMarks}
                            onChange={(e) => setGradeMarks(e.target.value)}
                            max={assignment.totalMarks}
                            min={0}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Feedback</label>
                        <Textarea
                          value={gradeFeedback}
                          onChange={(e) => setGradeFeedback(e.target.value)}
                          placeholder="Provide feedback..."
                          rows={2}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleGrade(sub.id)}>
                          Submit Grade
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setGradingId(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
