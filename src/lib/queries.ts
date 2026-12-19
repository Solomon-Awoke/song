import dbConnect from "@/lib/db";
import Song from "@/models/Song";
import Category from "@/models/Category";
import { auth } from "@/lib/auth";

// Unapproved songs are visible only to their author, editors and admins
function canViewSong(
  song: { isApproved?: boolean; createdBy?: unknown },
  user: { id?: string; role?: string } | null,
): boolean {
  if (song.isApproved) return true;
  if (!user) return false;
  if (user.role === "admin" || user.role === "editor") return true;
  return !!user.id && String(song.createdBy) === user.id;
}

/**
 * Database reads for server components. Pages use these directly instead of
 * calling the app's own API over HTTP.
 */

// Turn Mongoose docs (ObjectIds, Dates) into plain JSON for client components
function toPlain<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function getCategories<T = unknown>(): Promise<T[]> {
  await dbConnect();
  const categories = await Category.find().sort({ order: 1 }).lean();
  return toPlain<T[]>(categories);
}

export async function getSongs<T = unknown>(opts: {
  category?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const page = Math.max(1, opts.page ?? 1);
  const limit = Math.min(50, Math.max(1, opts.limit ?? 20));
  await dbConnect();

  const query: Record<string, unknown> = { isApproved: true };
  if (opts.category) {
    const cat = await Category.findOne({ slug: String(opts.category) }).select("_id").lean();
    if (!cat) return { items: [], pagination: { page, limit, total: 0, totalPages: 0 } };
    query.category = (cat as { _id: unknown })._id;
  }

  const [total, songs] = await Promise.all([
    Song.countDocuments(query),
    Song.find(query)
      .populate("category", "nameAm nameEn slug")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  return {
    items: toPlain<T[]>(songs),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

/** A song by slug, if the current visitor is allowed to see it. */
export async function getSongBySlug<T = unknown>(slug: string): Promise<T | null> {
  await dbConnect();
  const song = await Song.findOne({ slug: String(slug) })
    .populate("category", "nameAm nameEn slug")
    .lean();
  if (!song) return null;

  if (!(song as { isApproved?: boolean }).isApproved) {
    const session = await auth();
    const user = (session?.user ?? null) as { id?: string; role?: string } | null;
    if (!canViewSong(song as { isApproved?: boolean; createdBy?: unknown }, user)) return null;
  }

  return toPlain<T>(song);
}
