import { createHash, timingSafeEqual } from "crypto";
import type { NextApiRequest } from "next";

/**
 * Server-to-server publishing auth for the newsroom poster and desk scripts.
 *
 * When PIPELINE_SECRET is set and at least 32 characters long, a request that
 * sends "Authorization: Bearer <PIPELINE_SECRET>" is treated as an
 * admin-equivalent caller on the article create, article edit and article upload endpoints.
 * Anything else (missing header, wrong value, short or unset secret) returns
 * false, so the existing NextAuth session checks stay exactly as they were.
 */
export const PIPELINE_SECRET_MIN_LENGTH = 32;

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function pipelineBearerMatches(
  authorization: string | string[] | undefined,
  secret: string | undefined
): boolean {
  if (typeof secret !== "string" || secret.length < PIPELINE_SECRET_MIN_LENGTH) {
    return false;
  }
  if (typeof authorization !== "string") return false;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(authorization);
  if (!match) return false;
  // Compare fixed-length digests so the comparison time does not leak length.
  return timingSafeEqual(digest(match[1]), digest(secret));
}

export function hasPipelineBearer(req: Pick<NextApiRequest, "headers">): boolean {
  return pipelineBearerMatches(
    req.headers?.authorization,
    process.env.PIPELINE_SECRET
  );
}
