import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { checkRateLimit } from "@/lib/rateLimit";

export async function GET() {
  return NextResponse.json(store.list());
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const body = await req.json();
  if (!body.title || typeof body.title !== "string") {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }
  const issue = store.create(body);
  return NextResponse.json(issue, { status: 201 });
}
