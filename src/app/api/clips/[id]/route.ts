import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { id } = await params;

    const clip = await prisma.clip.findUnique({
      where: { id },
    });

    if (!clip) {
      return new NextResponse("Clip not found", { status: 404 });
    }

    // Authorization checks: Admin can delete any, User can only delete their own
    if (session.user.role !== "ADMIN" && clip.authorId !== session.user.id) {
      return new NextResponse("Forbidden - You can only delete your own clips", { status: 403 });
    }

    // Delete files from filesystem
    const publicDir = path.join(process.cwd(), "public");
    const videoPath = path.join(publicDir, "clips", clip.filename);
    
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }

    if (clip.thumbnail) {
      const thumbPath = path.join(publicDir, "clips", clip.thumbnail);
      if (fs.existsSync(thumbPath)) {
        fs.unlinkSync(thumbPath);
      }
    }

    // Delete record from DB
    await prisma.clip.delete({
      where: { id },
    });

    return new NextResponse("Deleted", { status: 200 });
  } catch (error) {
    console.error("Error deleting clip:", error);
    return new NextResponse("Internal server error", { status: 500 });
  }
}
