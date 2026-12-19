"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { FiFlag } from "react-icons/fi";
import Modal from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { showToast } from "@/components/ui/Toast";

export default function ReportButton({ slug }: { slug: string }) {
  const t = useTranslations("Report");
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) {
      setError(t("tooShort"));
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ slug, message: message.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || t("failed"));
      }
      setOpen(false);
      setMessage("");
      showToast(t("thanks"), "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("failed"));
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-gold/20 px-3 py-1.5 text-xs font-medium text-text-primary/60 transition-colors hover:border-gold/50 hover:text-gold"
      >
        <FiFlag aria-hidden="true" />
        {t("button")}
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title={t("title")}>
        <form onSubmit={submit} className="space-y-4">
          <p className="text-sm text-text-primary/60">{t("hint")}</p>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            maxLength={2000}
            placeholder={t("placeholder")}
            aria-label={t("title")}
            className="w-full rounded-lg border border-gold/20 bg-bg-deep px-3 py-2 text-sm text-text-primary focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
          />
          {error && <p className="text-sm text-red-accent">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
              {t("cancel")}
            </Button>
            <Button type="submit" size="sm" loading={sending}>
              {sending ? t("sending") : t("submit")}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
