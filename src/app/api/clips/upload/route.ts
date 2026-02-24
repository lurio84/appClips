import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";
import ffmpeg from "fluent-ffmpeg";
import { v4 as uuidv4 } from "uuid";

// Configure FFmpeg path if needed for local Windows dev, but we are running in Docker primarily
// However, ensure fluent-ffmpeg knows where the binary is if running locally without docker
// (We assume ffmpeg is in the PATH)

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;
    const title = formData.get("title") as string || "Clip sin título";

    if (!file) {
      return new NextResponse("No file uploaded", { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure upload directory exists
    const publicDir = path.join(process.cwd(), "public");
    const clipsDir = path.join(publicDir, "clips");
    const tempDir = path.join(process.cwd(), "tmp");
    
    if (!fs.existsSync(clipsDir)) {
      fs.mkdirSync(clipsDir, { recursive: true });
    }
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const uniqueId = uuidv4();
    const tempFilePath = path.join(tempDir, `${uniqueId}_raw.mp4`);
    const finalFilename = `${uniqueId}.mp4`;
    const finalThumbnail = `${uniqueId}.jpg`;
    
    const finalFilePath = path.join(clipsDir, finalFilename);
    const thumbnailPath = path.join(clipsDir, finalThumbnail);

    // Save the raw file to a temporary location
    fs.writeFileSync(tempFilePath, buffer);

    // Process with FFmpeg asynchronously
    // In a real production app for 2TB of videos, you'd want a job queue (like BullMQ)
    // but for a private friends app, we can wait or do it in the background
    
    // We will do it in a Promise to wait for it before returning 200, 
    // though if files are huge, waiting might timeout the Vercel/NextJS request.
    // For local Docker deployment, timeouts are much higher.
    
    await new Promise<void>((resolve, reject) => {
      ffmpeg(tempFilePath)
        // Video compression settings (H.264, web optimized)
        .videoCodec('libx264')
        .outputOptions([
          '-preset veryfast',
          '-crf 28', // Constant Rate Factor (0-51) - lower is better quality. 28 is good for streaming without massive size
          '-movflags +faststart', // Web optimization: allows video to start playing before fully downloaded
          '-vf scale=-2:720' // Resize to 720p maximum to save space, keeping aspect ratio
        ])
        .audioCodec('aac')
        .audioBitrate('128k')
        .on('end', () => {
          console.log(`FFmpeg: Successfully compressed ${uniqueId}`);
          resolve();
        })
        .on('error', (err) => {
          console.error(`FFmpeg Error during compression:`, err);
          reject(err);
        })
        .save(finalFilePath);
    });

    // Generate thumbnail
    await new Promise<void>((resolve, reject) => {
      ffmpeg(tempFilePath)
        .on('end', () => {
          resolve();
        })
        .on('error', (err) => {
          reject(err);
        })
        .screenshots({
          count: 1,
          timemarks: ['00:00:02.000'], // Take screenshot at 2 seconds
          filename: finalThumbnail,
          folder: clipsDir,
          size: '?x720' // Match height of 720
        });
    });

    // Clean up temporary file
    if (fs.existsSync(tempFilePath)) {
      fs.unlinkSync(tempFilePath);
    }

    // Save metadata to database
    const clip = await prisma.clip.create({
      data: {
        title,
        filename: finalFilename,
        thumbnail: finalThumbnail,
        authorId: session.user.id
      }
    });

    return NextResponse.json(clip);

  } catch (error) {
    console.error("Upload error:", error);
    return new NextResponse("Error during upload or processing", { status: 500 });
  }
}
