import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

import { requireEnv } from "@/lib/env";

let r2Client: S3Client | null = null;

export function getR2Client() {
  if (!r2Client) {
    r2Client = new S3Client({
      region: "auto",
      endpoint: requireEnv("R2_ENDPOINT"),
      credentials: {
        accessKeyId: requireEnv("R2_ACCESS_KEY_ID"),
        secretAccessKey: requireEnv("R2_SECRET_ACCESS_KEY"),
      },
    });
  }

  return r2Client;
}

export async function uploadSnapshot(key: string, data: unknown) {
  return getR2Client().send(
    new PutObjectCommand({
      Bucket: requireEnv("R2_BUCKET"),
      Key: key,
      Body: JSON.stringify(data),
      ContentType: "application/json",
    }),
  );
}
