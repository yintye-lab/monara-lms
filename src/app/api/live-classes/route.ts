import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateRoomId } from "@/lib/utils";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as { id: string; role: string };
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};

    if (user.role === "TEACHER") {
      where.teacherId = user.id;
    } else if (user.role === "STUDENT") {
      where.course = {
        enrollments: { some: { studentId: user.id } },
      };
    }

    if (status) where.status = status;

    const liveClasses = await prisma.liveClass.findMany({
      where,
      include: {
        course: { select: { id: true, title: true } },
        teacher: { select: { id: true, name: true, avatar: true } },
        _count: { select: { attendances: true } },
      },
      orderBy: { scheduledAt: "desc" },
    });

    return NextResponse.json(liveClasses);
  } catch (error) {
    console.error("Error fetching live classes:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as { id: string; role: string };
    if (user.role !== "TEACHER" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Only teachers can create live classes" }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, courseId, scheduledAt, duration, maxParticipants } = body;

    if (!title || !courseId || !scheduledAt) {
      return NextResponse.json({ error: "Title, course, and scheduled time are required" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const liveClass = await prisma.liveClass.create({
      data: {
        title,
        description,
        courseId,
        teacherId: user.id,
        roomId: generateRoomId(),
        scheduledAt: new Date(scheduledAt),
        duration: duration || 60,
        maxParticipants: maxParticipants || 100,
      },
      include: {
        course: { select: { id: true, title: true } },
        teacher: { select: { id: true, name: true, avatar: true } },
      },
    });

    const enrolledStudents = await prisma.enrollment.findMany({
      where: { courseId },
      select: { studentId: true },
    });

    if (enrolledStudents.length > 0) {
      await prisma.notification.createMany({
        data: enrolledStudents.map((e) => ({
          userId: e.studentId,
          title: "New Live Class Scheduled",
          message: `"${title}" is scheduled for ${new Date(scheduledAt).toLocaleString()}`,
          type: "LIVE_CLASS",
          link: `/live-classes/${liveClass.id}`,
        })),
      });
    }

    return NextResponse.json(liveClass, { status: 201 });
  } catch (error) {
    console.error("Error creating live class:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
