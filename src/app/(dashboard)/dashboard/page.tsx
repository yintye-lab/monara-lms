"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import {
  Users,
  BookOpen,
  Video,
  ClipboardList,
  TrendingUp,
  Calendar,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatDateTime, getInitials } from "@/lib/utils";

interface DashboardData {
  totalStudents: number;
  totalTeachers?: number;
  totalCourses: number;
  totalLiveClasses: number;
  totalAssignments: number;
  upcomingClasses: Array<{
    id: string;
    title: string;
    scheduledAt: string;
    duration: number;
    status: string;
    course: { id: string; title: string };
    teacher: { id: string; name: string; avatar: string | null };
    _count: { attendances: number };
  }>;
  recentCourses: Array<{
    id: string;
    title: string;
    description: string;
    category: string;
    level: string;
    status: string;
    teacher: { id: string; name: string; email: string; avatar: string | null };
    _count: { enrollments: number; lessons: number; liveClasses: number };
  }>;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const user = session?.user as { name?: string; role?: string } | undefined;

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then((data) => {
        setDashboardData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  const stats = [
    {
      label: user?.role === "STUDENT" ? "Enrolled Courses" : "Total Courses",
      value: dashboardData?.totalCourses ?? 0,
      icon: BookOpen,
      color: "bg-blue-50 text-blue-600",
      href: "/courses",
    },
    {
      label: user?.role === "ADMIN" ? "Total Students" : "Upcoming Classes",
      value: user?.role === "ADMIN" ? (dashboardData?.totalStudents ?? 0) : (dashboardData?.totalLiveClasses ?? 0),
      icon: user?.role === "ADMIN" ? Users : Video,
      color: "bg-emerald-50 text-emerald-600",
      href: user?.role === "ADMIN" ? "/users" : "/live-classes",
    },
    {
      label: "Live Classes",
      value: dashboardData?.totalLiveClasses ?? 0,
      icon: Video,
      color: "bg-purple-50 text-purple-600",
      href: "/live-classes",
    },
    {
      label: "Assignments",
      value: dashboardData?.totalAssignments ?? 0,
      icon: ClipboardList,
      color: "bg-amber-50 text-amber-600",
      href: "/assignments",
    },
  ];

  const levelColors: Record<string, "default" | "warning" | "destructive"> = {
    BEGINNER: "default",
    INTERMEDIATE: "warning",
    ADVANCED: "destructive",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name?.split(" ")[0] || "User"}
        </h1>
        <p className="text-gray-500 mt-1">
          Here&apos;s what&apos;s happening in your learning journey
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{stat.label}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3 text-sm text-emerald-600">
                  <TrendingUp className="w-4 h-4" />
                  <span>View details</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                {user?.role === "STUDENT" ? "My Courses" : "Recent Courses"}
              </CardTitle>
              <Link href="/courses">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {dashboardData?.recentCourses && dashboardData.recentCourses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {dashboardData.recentCourses.slice(0, 4).map((course) => (
                    <Link key={course.id} href={`/courses/${course.id}`}>
                      <div className="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-medium text-gray-900 text-sm line-clamp-1">
                            {course.title}
                          </h3>
                          <Badge variant={levelColors[course.level] || "default"} className="ml-2 shrink-0">
                            {course.level}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                          {course.description}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-[10px]">
                                {getInitials(course.teacher.name)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-gray-500">{course.teacher.name}</span>
                          </div>
                          <span className="text-xs text-gray-400">
                            {course._count.enrollments} enrolled
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-8">No courses found</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-600" />
                Upcoming Classes
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dashboardData?.upcomingClasses && dashboardData.upcomingClasses.length > 0 ? (
                <div className="space-y-3">
                  {dashboardData.upcomingClasses.map((liveClass) => (
                    <Link key={liveClass.id} href={`/live-classes/${liveClass.id}`}>
                      <div className="border border-gray-200 rounded-lg p-3 hover:border-indigo-300 transition-colors mb-3">
                        <div className="flex items-start justify-between mb-1">
                          <h4 className="font-medium text-sm text-gray-900 line-clamp-1">
                            {liveClass.title}
                          </h4>
                          <Badge
                            variant={liveClass.status === "LIVE" ? "live" : "secondary"}
                            className="ml-2 shrink-0"
                          >
                            {liveClass.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mb-2">{liveClass.course.title}</p>
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <span>{formatDateTime(liveClass.scheduledAt)}</span>
                          <span>{liveClass.duration} min</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-8">No upcoming classes</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
