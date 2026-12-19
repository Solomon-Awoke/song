export type Role = "viewer" | "contributor" | "editor" | "admin";

export const MODERATOR_ROLES: Role[] = ["editor", "admin"];

export function isModerator(role: unknown): boolean {
  return role === "editor" || role === "admin";
}

/** Who may see a song that is not approved yet: moderators and its author. */
export function canViewSong(
  song: { isApproved?: boolean; createdBy?: unknown },
  user: { id?: string; role?: string } | null
): boolean {
  if (song.isApproved) return true;
  if (!user) return false;
  if (isModerator(user.role)) return true;
  const createdBy = song.createdBy as { _id?: unknown } | string | undefined;
  const creatorId =
    createdBy && typeof createdBy === "object" && "_id" in createdBy
      ? String(createdBy._id)
      : createdBy
        ? String(createdBy)
        : undefined;
  return !!user.id && creatorId === user.id;
}
