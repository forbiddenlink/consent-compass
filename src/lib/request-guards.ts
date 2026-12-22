import { NextResponse } from "next/server";

/** Client identity for the in-memory rate limiter. */
export function getClientId(req: Request): string {
  // Try to get real IP from various headers
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }
  // Fallback to a hash of user-agent + some request properties
  return "anonymous";
}

/** 503 sent when every scan slot is taken. */
export function serverBusyResponse(headers: Record<string, string> = {}): NextResponse {
  return NextResponse.json(
    {
      status: "error",
      error: "Server is busy. Please try again in a moment.",
      code: "SERVER_BUSY",
      retryAfter: 10,
    },
    {
      status: 503,
      headers: {
        ...headers,
        "Retry-After": "10",
      },
    },
  );
}
