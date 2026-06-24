"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Video, Plus, Users, Clock, Calendar, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime, getInitials } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/modal";

interface LiveClass {
  id: string;
  title: string;
  description: string | null;
  scheduledAt: string;
  duration: number;
  status: string;
  roomId: string;
  course: { id: string; title: string };
  teacher: { id: string; name: string; avatar: string | null };
  _count: { attendances: number };
}

interface CourseOption {
  id: string;
  title: string;
}

export default function LiveClassesPage() {
  const { data: session } = useSession();
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    courseId: "",
    scheduledAt: "",
    duration: 60,
    maxParticipants: 100,
  });
  const user = session?.user as { role?: string } | undefined;

  useEffect(() => {
    Promise.all([
      fetch("/api/live-classes").then((r) => r.json()),
      fetch("/api/courses").then((r) => r.json()),
    ]).then(([classData, courseData]) => {
      setClasses(classData);
      setCourses(courseData.map((c: CourseOption) => ({ id: c.id, title: c.title })));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/live-classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        const newClass = await res.json();
        setClasses([newClass, ...classes]);
        setDialogOpen(false);
        setFormData({ title: "", description: "", courseId: "", scheduledAt: "", duration: 60, maxParticipants: 100 });
      }
    } finally {
      setCreating(false);
    }
  };

  const statusColors: Record<string, "live" | "default" | "success" | "secondary"> = {
    LIVE: "live",
    SCHEDULED: "default",
    ENDED: "secondary",
    CANCELLED: "secondary",
  };

  const now = new Date();

  const upcomingClasses = classes.filter(
    (c) => c.status === "SCHEDULED" && new Date(c.scheduledAt) > now
  );
  const liveNow = classes.filter((c) => c.status === "LIVE");
  const pastClasses = classes.filter(
    (c) => c.status === "ENDED" || (c.status === "SCHEDULED" && new Date(c.scheduledAt) <= now)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            <span className="flex items-center gap-2">
              <Video className="w-7 h-7 text-purple-600" />
              Monara Live Classes
            </span>
          </h1>
          <p className="text-gray-500 mt-1">Interactive video sessions powered by Monara Engine</p>
        </div>
        {(user?.role === "TEACHER" || user?.role === "ADMIN") && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Schedule Live Class
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Schedule Live Class</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Live class title"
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
                    placeholder="What will be covered..."
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                    <Input
                      type="datetime-local"
                      value={formData.scheduledAt}
                      onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
                    <Input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 60 })}
                      min={15}
                    />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={creating}>
                  {creating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Schedule Class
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
      ) : (
        <div className="space-y-8">
          {liveNow.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                Live Now
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {liveNow.map((lc) => (
                  <Link key={lc.id} href={`/live-classes/${lc.id}`}>
                    <Card className="border-red-200 bg-red-50/50 hover:shadow-lg transition-all">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900">{lc.title}</h3>
                            <p className="text-sm text-gray-500">{lc.course.title}</p>
                          </div>
                          <Badge variant="live">LIVE</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-[10px]">{getInitials(lc.teacher.name)}</AvatarFallback>
                            </Avatar>
                            {lc.teacher.name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {lc._count.attendances}
                          </span>
                        </div>
                        <Button className="w-full mt-4" variant="destructive">Join Now</Button>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {upcomingClasses.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                Upcoming Classes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingClasses.map((lc) => (
                  <Link key={lc.id} href={`/live-classes/${lc.id}`}>
                    <Card className="hover:shadow-lg transition-all h-full">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-2">
                          <Badge variant={statusColors[lc.status]}>{lc.status}</Badge>
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-1">{lc.title}</h3>
                        <p className="text-sm text-gray-500 mb-3">{lc.course.title}</p>
                        {lc.description && (
                          <p className="text-xs text-gray-400 mb-3 line-clamp-2">{lc.description}</p>
                        )}
                        <div className="space-y-2 text-sm text-gray-500">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-[10px]">{getInitials(lc.teacher.name)}</AvatarFallback>
                            </Avatar>
                            {lc.teacher.name}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-gray-400">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDateTime(lc.scheduledAt)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {lc.duration} min
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {pastClasses.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Past Classes</h2>
              <div className="space-y-3">
                {pastClasses.map((lc) => (
                  <Link key={lc.id} href={`/live-classes/${lc.id}`}>
                    <Card className="hover:bg-gray-50 transition-colors mb-3">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Video className="w-5 h-5 text-gray-400" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900 text-sm">{lc.title}</h4>
                            <p className="text-xs text-gray-500">{lc.course.title} | {formatDateTime(lc.scheduledAt)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400">{lc._count.attendances} attended</span>
                          <Badge variant="secondary">{lc.status}</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {classes.length === 0 && (
            <div className="text-center py-16">
              <Video className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No live classes</h3>
              <p className="text-gray-500">
                {user?.role === "TEACHER" ? "Schedule your first live class." : "No classes available yet."}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
