import dbConnect from "@/lib/db";
import Report from "@/models/Report";
import { errorResponse, getAuthUser, successResponse } from "@/lib/api-helpers";
import { isModerator } from "@/lib/roles";
import { updateReportSchema } from "@/lib/validations";

// PATCH /api/reports/:id: editors and admins mark a report resolved or dismissed
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = (await getAuthUser()) as { id?: string; role?: string } | null;
  if (!isModerator(user?.role)) return errorResponse("Forbidden", 403);

  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return errorResponse("Invalid report ID", 400);

  const parsed = updateReportSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return errorResponse("Invalid status", 400);

  const { status } = parsed.data;
  await dbConnect();
  const report = await Report.findByIdAndUpdate(
    id,
    status === "open"
      ? { status, $unset: { resolvedBy: 1, resolvedAt: 1 } }
      : { status, resolvedBy: user?.id, resolvedAt: new Date() },
    { new: true }
  ).lean();
  if (!report) return errorResponse("Report not found", 404);

  return successResponse(report);
}
