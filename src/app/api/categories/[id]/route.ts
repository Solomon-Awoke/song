import dbConnect from "@/lib/db";
import Category from "@/models/Category";
import mongoose from "mongoose";
import { successResponse, errorResponse, requireRole } from "@/lib/api-helpers";
import { updateCategorySchema } from "@/lib/validations";

const isValidId = (id: string) => mongoose.isValidObjectId(id);

// GET /api/categories/[id]
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidId(id)) return errorResponse("Category not found", 404);
  await dbConnect();
  const category = await Category.findById(id);
  if (!category) return errorResponse("Category not found", 404);
  return successResponse(category);
}

// PUT /api/categories/[id] — update (admin only)
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("admin");
  if (!user) return errorResponse("Unauthorized", 403);

  const { id } = await params;
  if (!isValidId(id)) return errorResponse("Category not found", 404);
  const parsed = updateCategorySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return errorResponse(parsed.error.issues[0]?.message ?? "Invalid input", 400);
  }
  await dbConnect();

  const category = await Category.findByIdAndUpdate(id, { $set: parsed.data }, {
    new: true,
    runValidators: true,
  });
  if (!category) return errorResponse("Category not found", 404);
  return successResponse(category);
}

// DELETE /api/categories/[id] — delete (admin only)
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("admin");
  if (!user) return errorResponse("Unauthorized", 403);

  const { id } = await params;
  if (!isValidId(id)) return errorResponse("Category not found", 404);
  await dbConnect();
  const category = await Category.findByIdAndDelete(id);
  if (!category) return errorResponse("Category not found", 404);
  return successResponse({ deleted: true });
}
