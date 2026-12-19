import bcrypt from "bcryptjs";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { errorResponse, getAuthUser, successResponse } from "@/lib/api-helpers";
import { rateLimit } from "@/lib/rate-limit";
import { changePasswordSchema } from "@/lib/validations";

// POST /api/me/password: change password (current password required if one is set)
export async function POST(request: Request) {
  const session = (await getAuthUser()) as { id?: string } | null;
  if (!session?.id) return errorResponse("Unauthorized", 401);

  if (!rateLimit(`change-password:${session.id}`, 5, 15 * 60 * 1000).allowed) {
    return errorResponse("Too many attempts. Please try again later.", 429);
  }

  const parsed = changePasswordSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  await dbConnect();
  const user = await User.findById(session.id);
  if (!user) return errorResponse("User not found", 404);

  if (user.password) {
    const ok = await bcrypt.compare(parsed.data.currentPassword ?? "", user.password);
    if (!ok) return errorResponse("Current password is wrong", 400);
  }

  user.password = await bcrypt.hash(parsed.data.newPassword, 12);
  user.resetToken = undefined;
  user.resetTokenExpiry = undefined;
  await user.save();

  return successResponse({ ok: true });
}
