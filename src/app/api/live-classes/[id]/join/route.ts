import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const user = session.user as { id: string };

    const liveClass = await prisma.liveClass.findUnique({
      where: { id },
      include: { _count: { select: { attendances: true } } },
    });

    if (!liveClass) {
      return NextResponse.json({ error: "Live class not found" }, { status: 404 });
    }

    if (liveClass.status !== "LIVE" && liveClass.status !== "SCHEDULED") {
      return NextResponse.json({ error: "This class is not available" }, { status: 400 });
    }

    const existingAttendance = await prisma.attendance.findUnique({
      where: { studentId_liveClassId: { studentId: user.id, liveClassId: id } },
    });

    if (existingAttendance) {
      return NextResponse.json({ roomId: liveClass.roomId, attendance: existingAttendance });
    }

    const attendance = await prisma.attendance.create({
      data: { studentId: user.id, liveClassId: id },
    });

    return NextResponse.json({ roomId: liveClass.roomId, attendance }, { status: 201 });
  } catch (error) {
    console.error("Error joining live class:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
