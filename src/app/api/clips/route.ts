import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const clips = await prisma.clip.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: { name: true, username: true },
        },
      },
    });

    return NextResponse.json(clips);
  } catch (error) {
    console.error("Error fetching clips:", error);
    return new NextResponse("Internal server error", { status: 500 });
  }
}
