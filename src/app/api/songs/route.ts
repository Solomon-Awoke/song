import { NextRequest } from "next/server";
import dbConnect from "@/lib/db";
import Song from "@/models/Song";
import Category from "@/models/Category";
import { successResponse, errorResponse, paginatedResponse, getAuthUser } from "@/lib/api-helpers";
import { safeSearchRegex } from "@/lib/regex";
import { isModerator } from "@/lib/roles";
import { createSongSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

// GET /api/songs — list with filters (public; unapproved only for editors/admins)
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20") || 20));

  let includeUnapproved = false;
  if (searchParams.get("includeUnapproved") === "true") {
    const user = await getAuthUser();
    if (!user || !isModerator((user as { role?: string }).role)) {
      return errorResponse("Forbidden", 403);
    }
    includeUnapproved = true;
  }

  await dbConnect();
  const query: Record<string, unknown> = {};

  if (category) {
    const cat = await Category.findOne({ slug: String(category) });
    if (!cat) return paginatedResponse([], 0, page, limit);
    query.category = cat._id;
  }

  if (!includeUnapproved) {
    query.isApproved = true;
  } else if (searchParams.get("status") === "pending") {
    query.isApproved = false;
  }

  if (search && search.trim()) {
    const regex = safeSearchRegex(search);
    query.$or = [
      { titleAm: regex },
      { titleEn: regex },
      { lyricsAm: regex },
      { lyricsEn: regex },
      { tags: regex },
      { author: regex },
    ];
  }

  const total = await Song.countDocuments(query);
  let find = Song.find(query).populate("category", "nameAm nameEn slug");
  if (includeUnapproved) find = find.populate("createdBy", "name email");
  const songs = await find
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return paginatedResponse(songs, total, page, limit);
}

// POST /api/songs — create (signed-in users; unapproved unless editor/admin)
export async function POST(request: Request) {
  const user = await getAuthUser();
  if (!user) return errorResponse("Unauthorized", 401);
  const { id, role } = user as { id?: string; role?: string };

  if (!rateLimit(`create-song:${id}`, 30, 60 * 60 * 1000).allowed) {
    return errorResponse("Too many submissions. Please try again later.", 429);
  }

  const parsed = createSongSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  await dbConnect();
  if (!(await Category.exists({ _id: parsed.data.category }))) {
    return errorResponse("Category not found", 400);
  }

  const song = await Song.create({
    ...parsed.data,
    createdBy: id,
    isApproved: isModerator(role),
  });

  return successResponse(song, 201);
}
