import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as { id: string; role: string };
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get("courseId");

    const where: Record<string, unknown> = {};

    if (user.role === "TEACHER") {
      where.teacherId = user.id;
    } else if (user.role === "STUDENT") {
      where.course = {
        enrollments: { some: { studentId: user.id } },
      };
    }

    if (courseId) where.courseId = courseId;

    const assignments = await prisma.assignment.findMany({
      where,
      include: {
        course: { select: { id: true, title: true } },
        teacher: { select: { id: true, name: true } },
        _count: { select: { submissions: true } },
      },
      orderBy: { dueDate: "desc" },
    });

    return NextResponse.json(assignments);
  } catch (error) {
    console.error("Error fetching assignments:", error);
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
      return NextResponse.json({ error: "Only teachers can create assignments" }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, courseId, dueDate, totalMarks } = body;

    if (!title || !description || !courseId || !dueDate) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const assignment = await prisma.assignment.create({
      data: {
        title,
        description,
        courseId,
        teacherId: user.id,
        dueDate: new Date(dueDate),
        totalMarks: totalMarks || 100,
      },
      include: {
        course: { select: { id: true, title: true } },
        teacher: { select: { id: true, name: true } },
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
          title: "New Assignment",
          message: `"${title}" is due by ${new Date(dueDate).toLocaleDateString()}`,
          type: "WARNING",
          link: `/assignments/${assignment.id}`,
        })),
      });
    }

    return NextResponse.json(assignment, { status: 201 });
  } catch (error) {
    console.error("Error creating assignment:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
