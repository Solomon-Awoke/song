/**
 * Sends email through Resend's HTTP API when RESEND_API_KEY is set.
 * Without a key, emails are only logged on the server in development.
 */
export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Mezmur <onboarding@resend.dev>";

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[email] (not sent, RESEND_API_KEY missing) to=${message.to} subject=${message.subject}\n${message.text}`);
    } else {
      console.error("[email] RESEND_API_KEY is not set; email not sent");
    }
    return false;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, ...message }),
  });

  if (!res.ok) {
    console.error("[email] Resend error", res.status, await res.text().catch(() => ""));
    return false;
  }
  return true;
}

export function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}
