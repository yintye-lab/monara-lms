import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const liveClass = await prisma.liveClass.findUnique({
      where: { id },
      include: {
        course: { select: { id: true, title: true } },
        teacher: { select: { id: true, name: true, avatar: true } },
        attendances: {
          include: { student: { select: { id: true, name: true, avatar: true } } },
        },
        chatMessages: { orderBy: { createdAt: "asc" } },
        _count: { select: { attendances: true } },
      },
    });

    if (!liveClass) {
      return NextResponse.json({ error: "Live class not found" }, { status: 404 });
    }

    return NextResponse.json(liveClass);
  } catch (error) {
    console.error("Error fetching live class:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
