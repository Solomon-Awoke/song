import dbConnect from "@/lib/db";
import Report from "@/models/Report";
import Song from "@/models/Song";
import { errorResponse, getAuthUser, successResponse } from "@/lib/api-helpers";
import { isModerator } from "@/lib/roles";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { createReportSchema } from "@/lib/validations";

// POST /api/reports: anyone can report a mistake on an approved song
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    if (!rateLimit(`report:${ip}`, 10, 60 * 60 * 1000).allowed) {
      return errorResponse("Too many reports. Please try again later.", 429);
    }

    const parsed = createReportSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? "Invalid input", 400);
    }

    await dbConnect();
    const song = await Song.findOne({ slug: parsed.data.slug, isApproved: true })
      .select("_id slug titleAm")
      .lean<{ _id: unknown; slug: string; titleAm: string }>();
    if (!song) return errorResponse("Song not found", 404);

    const user = (await getAuthUser()) as { id?: string } | null;
    await Report.create({
      song: song._id,
      songSlug: song.slug,
      songTitle: song.titleAm,
      message: parsed.data.message,
      reportedBy: user?.id,
    });

    return successResponse({ ok: true }, 201);
  } catch (error) {
    console.error("Create report error:", error);
    return errorResponse("Internal server error", 500);
  }
}

// GET /api/reports?status=open: editors and admins
export async function GET(request: Request) {
  const user = (await getAuthUser()) as { role?: string } | null;
  if (!isModerator(user?.role)) return errorResponse("Forbidden", 403);

  const status = new URL(request.url).searchParams.get("status") ?? "open";
  const filter = ["open", "resolved", "dismissed"].includes(status) ? { status } : {};

  await dbConnect();
  const items = await Report.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("reportedBy", "name email")
    .lean();

  return successResponse({ items });
}
