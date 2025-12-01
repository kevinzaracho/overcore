import { getAuth } from "@/lib/auth";
import { Jimp } from "jimp";
import { nanoid } from "nanoid";
import { minioClient } from "../../../lib/minioClient";
import prisma from "../../../lib/prisma";
import { error, notFound, success, unauthorized } from "../../../lib/response";

export async function POST(request: Request) {
  const auth = await getAuth(request);

  if (!auth.authenticated) {
    return unauthorized();
  }

  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: { id: true, avatarFilename: true },
  });

  if (!user) {
    return notFound("User not found");
  }

  const formData = await request.formData();

  const avatar = formData.get("avatar");

  if (!(avatar instanceof Blob)) {
    return error("Invalid avatar file", 400);
  }

  const avatarBuffer = Buffer.from(await avatar.arrayBuffer());

  if (avatarBuffer.length === 0) {
    return error("Empty avatar file", 400);
  }

  // Process image with Jimp (pure JS, no native dependencies)
  const image = await Jimp.read(avatarBuffer);
  image.cover({ w: 300, h: 300 });
  const processedAvatar = await image.getBuffer("image/png");

  const fileName = nanoid() + ".png";

  const bucket = "avatar";

  await minioClient.putObject(bucket, fileName, processedAvatar, processedAvatar.length, {
    ContentType: "image/png",
  });

  if (user.avatarFilename) {
    await minioClient.removeObject(bucket, user.avatarFilename);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { avatarFilename: fileName },
  });

  return success({ message: "Avatar received" });
}
