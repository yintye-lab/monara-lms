import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as { id: string; role: string };
    const body = await request.json();
    const { assignmentId, content, fileUrl } = body;

    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
    });

    if (!assignment) {
      return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }

    if (assignment.status === "CLOSED") {
      return NextResponse.json({ error: "Assignment is closed" }, { status: 400 });
    }

    const existingSubmission = await prisma.submission.findUnique({
      where: { studentId_assignmentId: { studentId: user.id, assignmentId } },
    });

    if (existingSubmission) {
      const updated = await prisma.submission.update({
        where: { id: existingSubmission.id },
        data: { content, fileUrl, status: "SUBMITTED", submittedAt: new Date() },
      });
      return NextResponse.json(updated);
    }

    const submission = await prisma.submission.create({
      data: {
        studentId: user.id,
        assignmentId,
        content,
        fileUrl,
      },
    });

    return NextResponse.json(submission, { status: 201 });
  } catch (error) {
    console.error("Error submitting:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as { id: string; role: string };
    if (user.role !== "TEACHER" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Only teachers can grade" }, { status: 403 });
    }

    const body = await request.json();
    const { submissionId, marks, feedback } = body;

    const submission = await prisma.submission.update({
      where: { id: submissionId },
      data: {
        marks,
        feedback,
        status: "GRADED",
        gradedAt: new Date(),
      },
    });

    await prisma.notification.create({
      data: {
        userId: submission.studentId,
        title: "Assignment Graded",
        message: `You received ${marks} marks. ${feedback || ""}`,
        type: "SUCCESS",
        link: `/assignments/${submission.assignmentId}`,
      },
    });

    return NextResponse.json(submission);
  } catch (error) {
    console.error("Error grading:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
