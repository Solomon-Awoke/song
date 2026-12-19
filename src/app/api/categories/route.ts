import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import { successResponse, errorResponse, requireRole } from "@/lib/api-helpers";
import { createCategorySchema } from "@/lib/validations";

// GET /api/categories — list all (public)
export async function GET() {
  await dbConnect();
  const categories = await Category.find().sort({ order: 1 });
  return successResponse(categories);
}

// POST /api/categories — create (admin only)
export async function POST(request: Request) {
  const user = await requireRole("admin");
  if (!user) return errorResponse("Unauthorized", 403);

  const parsed = createCategorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }

  await dbConnect();
  if (await Category.exists({ slug: parsed.data.slug })) {
    return errorResponse("A category with this slug already exists", 409);
  }
  const category = await Category.create(parsed.data);
  return successResponse(category, 201);
}
