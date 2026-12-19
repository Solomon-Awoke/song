import dbConnect from "@/lib/db";
import User from "@/models/User";
import Song from "@/models/Song";
import { errorResponse, getAuthUser, successResponse } from "@/lib/api-helpers";
import { updateProfileSchema } from "@/lib/validations";

async function currentUserId() {
  const user = (await getAuthUser()) as { id?: string } | null;
  return user?.id ?? null;
}

// GET /api/me: the signed-in user's profile and their song submissions
export async function GET() {
  const id = await currentUserId();
  if (!id) return errorResponse("Unauthorized", 401);

  await dbConnect();
  const user = await User.findById(id)
    .select("name email role password createdAt")
    .lean<{ name?: string; email?: string; role: string; password?: string; createdAt: Date }>();
  if (!user) return errorResponse("User not found", 404);

  const submissions = await Song.find({ createdBy: id })
    .sort({ createdAt: -1 })
    .limit(200)
    .select("titleAm titleEn slug isApproved createdAt")
    .lean();

  return successResponse({
    name: user.name ?? "",
    email: user.email ?? "",
    role: user.role,
    hasPassword: !!user.password,
    createdAt: user.createdAt,
    submissions,
  });
}

// PATCH /api/me: change display name
export async function PATCH(request: Request) {
  const id = await currentUserId();
  if (!id) return errorResponse("Unauthorized", 401);

  const parsed = updateProfileSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  await dbConnect();
  await User.updateOne({ _id: id }, { name: parsed.data.name });
  return successResponse({ name: parsed.data.name });
}
