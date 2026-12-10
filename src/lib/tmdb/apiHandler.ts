import type { NextApiRequest, NextApiResponse } from "next";
import { UpstreamApiError } from "./client";

export function parsePositiveInt(
  raw: string | string[] | undefined,
  fallback: number,
  max = 500
): number | null {
  if (raw === undefined) return fallback;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > max) {
    return null;
  }
  return parsed;
}

export function getSingleParam(
  raw: string | string[] | undefined
): string | undefined {
  if (raw === undefined) return undefined;
  return Array.isArray(raw) ? raw[0] : raw;
}

export function handleApiError(res: NextApiResponse, error: unknown) {
  if (error instanceof UpstreamApiError) {
    return res.status(error.statusCode).json({
      error: error.message,
    });
  }

  console.error("Unexpected API error:", error);
  return res.status(500).json({
    error: "Internal server error",
  });
}

export function rejectNonGet(req: NextApiRequest, res: NextApiResponse): boolean {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ error: "Method not allowed" });
    return true;
  }
  return false;
}
