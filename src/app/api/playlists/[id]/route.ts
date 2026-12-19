import dbConnect from "@/lib/db";
import Playlist from "@/models/Playlist";
import mongoose from "mongoose";
import { z } from "zod";
import { successResponse, errorResponse, getAuthUser } from "@/lib/api-helpers";

const updatePlaylistSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().max(500).optional(),
  })
  .strict();

// GET /api/playlists/[id]
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return errorResponse("Unauthorized", 401);

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return errorResponse("Playlist not found", 404);
  await dbConnect();

  const playlist = await Playlist.findOne({ _id: id, owner: (user as any).id })
    .populate("songs", "titleAm titleEn slug lyricsAm lyricsEn category author")
    .lean();

  if (!playlist) return errorResponse("Playlist not found", 404);
  return successResponse(playlist);
}

// PUT /api/playlists/[id]
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return errorResponse("Unauthorized", 401);

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return errorResponse("Playlist not found", 404);
  const parsed = updatePlaylistSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return errorResponse("Only name and description can be changed", 400);
  await dbConnect();

  // Only name/description are editable: owner and songs can't be overwritten
  const playlist = await Playlist.findOneAndUpdate(
    { _id: id, owner: (user as any).id },
    { $set: parsed.data },
    { new: true, runValidators: true }
  );

  if (!playlist) return errorResponse("Playlist not found", 404);
  return successResponse(playlist);
}

// DELETE /api/playlists/[id]
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser();
  if (!user) return errorResponse("Unauthorized", 401);

  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return errorResponse("Playlist not found", 404);
  await dbConnect();

  const playlist = await Playlist.findOneAndDelete({
    _id: id,
    owner: (user as any).id,
  });

  if (!playlist) return errorResponse("Playlist not found", 404);
  return successResponse({ deleted: true });
}
