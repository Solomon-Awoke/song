import dbConnect from "@/lib/db";
import Song from "@/models/Song";
import Category from "@/models/Category";
import { successResponse, errorResponse, requireRole, getAuthUser } from "@/lib/api-helpers";
import { canViewSong } from "@/lib/roles";
import { updateSongSchema } from "@/lib/validations";

type Params = { params: Promise<{ slug: string }> };

// GET /api/songs/[slug] (public if approved; otherwise editors/admins and the author)
export async function GET(_request: Request, { params }: Params) {
  const { slug } = await params;
  await dbConnect();

  const song = await Song.findOne({ slug: String(slug) }).populate("category", "nameAm nameEn slug");
  if (!song) return errorResponse("Song not found", 404);

  if (!song.isApproved) {
    const user = (await getAuthUser()) as { id?: string; role?: string } | null;
    if (!canViewSong(song, user)) return errorResponse("Song not found", 404);
  }

  return successResponse(song);
}

// PUT /api/songs/[slug] — update (editor/admin only)
export async function PUT(request: Request, { params }: Params) {
  const user = await requireRole("admin", "editor");
  if (!user) return errorResponse("Unauthorized", 403);

  const parsed = updateSongSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  const { slug } = await params;
  await dbConnect();

  if (parsed.data.category && !(await Category.exists({ _id: parsed.data.category }))) {
    return errorResponse("Category not found", 400);
  }

  const song = await Song.findOneAndUpdate({ slug: String(slug) }, { $set: parsed.data }, {
    new: true,
    runValidators: true,
  });
  if (!song) return errorResponse("Song not found", 404);
  return successResponse(song);
}

// DELETE /api/songs/[slug] — delete (editors may reject pending songs; admins delete any)
export async function DELETE(_request: Request, { params }: Params) {
  const user = (await requireRole("admin", "editor")) as { role?: string } | null;
  if (!user) return errorResponse("Unauthorized", 403);

  const { slug } = await params;
  await dbConnect();

  const filter: Record<string, unknown> = { slug: String(slug) };
  if (user.role !== "admin") filter.isApproved = false;

  const song = await Song.findOneAndDelete(filter);
  if (!song) return errorResponse("Song not found", 404);
  return successResponse({ deleted: true });
}
