import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as { id: string; role: string };

    if (user.role === "ADMIN") {
      const [totalStudents, totalTeachers, totalCourses, totalLiveClasses, totalAssignments] =
        await Promise.all([
          prisma.user.count({ where: { role: "STUDENT" } }),
          prisma.user.count({ where: { role: "TEACHER" } }),
          prisma.course.count(),
          prisma.liveClass.count(),
          prisma.assignment.count(),
        ]);

      const upcomingClasses = await prisma.liveClass.findMany({
        where: { scheduledAt: { gte: new Date() }, status: { in: ["SCHEDULED", "LIVE"] } },
        include: {
          course: { select: { id: true, title: true } },
          teacher: { select: { id: true, name: true, avatar: true } },
          _count: { select: { attendances: true } },
        },
        orderBy: { scheduledAt: "asc" },
        take: 5,
      });

      const recentCourses = await prisma.course.findMany({
        include: {
          teacher: { select: { id: true, name: true, email: true, avatar: true } },
          _count: { select: { enrollments: true, lessons: true, liveClasses: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      });

      return NextResponse.json({
        totalStudents,
        totalTeachers,
        totalCourses,
        totalLiveClasses,
        totalAssignments,
        upcomingClasses,
        recentCourses,
      });
    }

    if (user.role === "TEACHER") {
      const [totalCourses, totalStudents, totalLiveClasses, totalAssignments] =
        await Promise.all([
          prisma.course.count({ where: { teacherId: user.id } }),
          prisma.enrollment.count({
            where: { course: { teacherId: user.id } },
          }),
          prisma.liveClass.count({ where: { teacherId: user.id } }),
          prisma.assignment.count({ where: { teacherId: user.id } }),
        ]);

      const upcomingClasses = await prisma.liveClass.findMany({
        where: {
          teacherId: user.id,
          scheduledAt: { gte: new Date() },
          status: { in: ["SCHEDULED", "LIVE"] },
        },
        include: {
          course: { select: { id: true, title: true } },
          teacher: { select: { id: true, name: true, avatar: true } },
          _count: { select: { attendances: true } },
        },
        orderBy: { scheduledAt: "asc" },
        take: 5,
      });

      const recentCourses = await prisma.course.findMany({
        where: { teacherId: user.id },
        include: {
          teacher: { select: { id: true, name: true, email: true, avatar: true } },
          _count: { select: { enrollments: true, lessons: true, liveClasses: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      });

      return NextResponse.json({
        totalStudents,
        totalCourses,
        totalLiveClasses,
        totalAssignments,
        upcomingClasses,
        recentCourses,
      });
    }

    // STUDENT
    const [totalCourses, totalLiveClasses, totalAssignments] = await Promise.all([
      prisma.enrollment.count({ where: { studentId: user.id } }),
      prisma.liveClass.count({
        where: {
          course: { enrollments: { some: { studentId: user.id } } },
          scheduledAt: { gte: new Date() },
        },
      }),
      prisma.assignment.count({
        where: { course: { enrollments: { some: { studentId: user.id } } } },
      }),
    ]);

    const upcomingClasses = await prisma.liveClass.findMany({
      where: {
        course: { enrollments: { some: { studentId: user.id } } },
        scheduledAt: { gte: new Date() },
        status: { in: ["SCHEDULED", "LIVE"] },
      },
      include: {
        course: { select: { id: true, title: true } },
        teacher: { select: { id: true, name: true, avatar: true } },
        _count: { select: { attendances: true } },
      },
      orderBy: { scheduledAt: "asc" },
      take: 5,
    });

    const recentCourses = await prisma.course.findMany({
      where: { enrollments: { some: { studentId: user.id } } },
      include: {
        teacher: { select: { id: true, name: true, email: true, avatar: true } },
        _count: { select: { enrollments: true, lessons: true, liveClasses: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 6,
    });

    return NextResponse.json({
      totalStudents: 0,
      totalCourses,
      totalLiveClasses,
      totalAssignments,
      upcomingClasses,
      recentCourses,
    });
  } catch (error) {
    console.error("Error fetching dashboard:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
