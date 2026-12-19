import { z } from "zod";

const shortText = (max: number) => z.string().trim().max(max);

export const createCategorySchema = z.object({
  nameAm: shortText(200).min(1, "Amharic name is required"),
  nameEn: shortText(200).optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  order: z.coerce.number().int().min(0).default(0),
  icon: shortText(50).optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid category ID");

export const createSongSchema = z.object({
  titleAm: shortText(300).min(1, "Amharic title is required"),
  titleEn: shortText(300).optional(),
  lyricsAm: z.string().min(1, "Amharic lyrics are required").max(50_000),
  lyricsEn: z.string().max(50_000).optional(),
  category: objectId,
  tags: z.array(shortText(50)).max(30).default([]),
  author: shortText(200).optional(),
  biblicalRefs: z.array(shortText(100)).max(30).default([]),
});

/** Editors and admins can also change approval when updating. */
export const updateSongSchema = createSongSchema
  .partial()
  .extend({ isApproved: z.boolean().optional() })
  .strict();

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(200, "Password is too long");

export const signupSchema = z.object({
  name: shortText(100).optional(),
  email: z.string().trim().email("A valid email is required").max(254),
  password: passwordSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/, "Invalid or expired token"),
  password: passwordSchema,
});

export const updateRoleSchema = z.object({
  userId: z.string().regex(/^[a-f0-9]{24}$/i),
  role: z.enum(["viewer", "contributor", "editor", "admin"]),
});

export const createReportSchema = z.object({
  slug: z.string().trim().min(1).max(300),
  message: shortText(2000).min(5, "Please describe the mistake"),
});

export const updateReportSchema = z.object({
  status: z.enum(["open", "resolved", "dismissed"]),
});

export const updateProfileSchema = z.object({
  name: shortText(100).min(1, "Name is required"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().max(200).optional(),
  newPassword: passwordSchema,
});
