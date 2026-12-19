import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/db";

// Pinged daily by a Vercel cron and a GitHub Action so the free Atlas
// cluster sees traffic and is not auto-paused for inactivity.
export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    await dbConnect();
    await mongoose.connection.db!.admin().ping();
    return NextResponse.json({ ok: true, db: "up", ms: Date.now() - started });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json({ ok: false, db: "down" }, { status: 503 });
  }
}
