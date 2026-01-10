import { getAuth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { Jimp } from "jimp";
import { nanoid } from "nanoid";
import { minioClient } from "../../../lib/minioClient";
import prisma from "../../../lib/prisma";
import { to } from "@/lib/to";

export async function POST(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return Response.json(
      { error: true, message: "Not authenticated" },
      { status: 401 }
    );
  }

  const [userErr, user] = await to(
    prisma.user.findUnique({
      where: { id: auth.userId },
      select: { id: true, avatarFilename: true },
    })
  );

  if (userErr) {
    logger.error("[avatar] Error fetching user:", userErr);
    return Response.json(
      { error: true, message: "Unable to fetch user data" },
      { status: 500 }
    );
  }

  if (!user) {
    return Response.json(
      { error: true, message: "User not found" },
      { status: 404 }
    );
  }

  const [formDataErr, formData] = await to(request.formData());

  if (formDataErr || !formData) {
    return Response.json(
      { error: true, message: "Invalid form data" },
      { status: 400 }
    );
  }

  const avatar = formData.get("avatar");

  if (!(avatar instanceof Blob)) {
    return Response.json(
      { error: true, message: "Invalid avatar file" },
      { status: 400 }
    );
  }

  const [bufferErr, avatarBuffer] = await to(
    avatar.arrayBuffer().then((ab) => Buffer.from(ab))
  );

  if (bufferErr || !avatarBuffer || avatarBuffer.length === 0) {
    return Response.json(
      { error: true, message: "Empty or invalid avatar file" },
      { status: 400 }
    );
  }

  // Process image with Jimp (pure JS, no native dependencies)
  const [processErr, processedAvatar] = await to(
    (async () => {
      const image = await Jimp.read(avatarBuffer);
      image.cover({ w: 300, h: 300 });
      return image.getBuffer("image/png");
    })()
  );

  if (processErr || !processedAvatar) {
    logger.error("[avatar] Error processing image:", processErr);
    return Response.json(
      { error: true, message: "Unable to process image" },
      { status: 500 }
    );
  }

  const fileName = nanoid() + ".png";
  const bucket = "avatar";

  const [uploadErr] = await to(
    minioClient.putObject(bucket, fileName, processedAvatar, processedAvatar.length, {
      ContentType: "image/png",
    })
  );

  if (uploadErr) {
    logger.error("[avatar] Error uploading to storage:", uploadErr);
    return Response.json(
      { error: true, message: "Unable to upload avatar" },
      { status: 500 }
    );
  }

  // Delete old avatar if exists
  if (user.avatarFilename) {
    const [deleteErr] = await to(minioClient.removeObject(bucket, user.avatarFilename));
    if (deleteErr) {
      logger.error("[avatar] Error deleting old avatar:", deleteErr);
      // Continue - non-critical
    }
  }

  // Update user with new avatar filename
  const [updateErr] = await to(
    prisma.user.update({
      where: { id: user.id },
      data: { avatarFilename: fileName },
    })
  );

  if (updateErr) {
    logger.error("[avatar] Error updating user:", updateErr);
    return Response.json(
      { error: true, message: "Unable to save avatar" },
      { status: 500 }
    );
  }

  return Response.json(
    { success: true, message: "Avatar updated" },
    { status: 200 }
  );
}
