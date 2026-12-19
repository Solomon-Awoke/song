import { NextResponse } from "next/server";
import { z } from "zod";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { createResetToken } from "@/lib/tokens";
import { sendEmail, appUrl } from "@/lib/email";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

const schema = z.object({ email: z.string().trim().email().max(254) });

const GENERIC_MESSAGE = "If an account exists, a reset link has been sent.";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request.headers);
    if (!rateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000).allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const parsed = schema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ error: "A valid email is required" }, { status: 400 });
    }
    const { email } = parsed.data;

    // Limit per email too, so one inbox can't be flooded
    if (!rateLimit(`forgot-email:${email}`, 3, 60 * 60 * 1000).allowed) {
      return NextResponse.json({ message: GENERIC_MESSAGE });
    }

    await dbConnect();
    const user = await User.findOne({ email });

    if (user) {
      const { token, hash } = createResetToken();
      user.resetToken = hash; // only the hash is stored
      user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await user.save();

      // Never build the link from request headers: they can be forged.
      const resetUrl = `${appUrl()}/reset-password?token=${token}`;
      await sendEmail({
        to: email,
        subject: "Reset your password / የይለፍ ቃል ዳግም ማስጀመሪያ",
        text: `Use this link to reset your password (valid for 1 hour):\n${resetUrl}\n\nIf you didn't ask for this, ignore this email.`,
        html: `<p>Use this link to reset your password (valid for 1 hour):</p><p><a href="${resetUrl}">Reset password</a></p><p>If you didn't ask for this, ignore this email.</p>`,
      });
    }

    // Same answer either way, so nobody can tell whether the email exists
    return NextResponse.json({ message: GENERIC_MESSAGE });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
