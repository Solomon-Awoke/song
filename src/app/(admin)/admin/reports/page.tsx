"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

type Status = "open" | "resolved" | "dismissed";

interface ReportItem {
  _id: string;
  songSlug: string;
  songTitle: string;
  message: string;
  status: Status;
  createdAt: string;
  reportedBy?: { name?: string; email?: string } | null;
}

const TABS: Status[] = ["open", "resolved", "dismissed"];

export default function ReportsPage() {
  const t = useTranslations("Admin");
  const [tab, setTab] = useState<Status>("open");
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (status: Status) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports?status=${status}`, { credentials: "include" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setReports(data.items ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(tab);
  }, [tab, load]);

  async function setStatus(report: ReportItem, status: Status) {
    setBusyId(report._id);
    try {
      const res = await fetch(`/api/reports/${report._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setReports((prev) => prev.filter((r) => r._id !== report._id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gold">{t("reports")}</h1>

      <div className="flex gap-2" role="tablist">
        {TABS.map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={tab === s}
            onClick={() => setTab(s)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              tab === s ? "bg-gold text-bg-deep" : "text-text-primary/60 hover:bg-gold/10 hover:text-gold"
            }`}
          >
            {t(s)}
          </button>
        ))}
      </div>

      {error && (
        <Card>
          <div className="flex items-center justify-between gap-4">
            <p className="text-red-accent">{error}</p>
            <Button variant="secondary" size="sm" onClick={() => load(tab)}>
              {t("retry")}
            </Button>
          </div>
        </Card>
      )}

      {loading ? (
        <LoadingSpinner variant="medium" />
      ) : reports.length === 0 ? (
        <Card>
          <p className="py-8 text-center text-text-primary/50">{t("reportsEmpty")}</p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {reports.map((r) => (
            <li key={r._id}>
              <Card>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <p className="font-semibold text-gold">{r.songTitle}</p>
                    <p className="whitespace-pre-wrap break-words text-sm text-text-primary/80">{r.message}</p>
                    <p className="text-xs text-text-primary/40">
                      {t("reportedBy")}: {r.reportedBy?.name || r.reportedBy?.email || t("anonymous")} ·{" "}
                      {new Date(r.createdAt).toLocaleString()}
                    </p>
                    <div className="flex gap-3 pt-1 text-xs">
                      <Link href={`/songs/${r.songSlug}`} target="_blank" className="text-gold/80 hover:text-gold">
                        {t("viewSong")}
                      </Link>
                      <Link href={`/admin/songs/${r.songSlug}/edit`} className="text-gold/80 hover:text-gold">
                        {t("editSong")}
                      </Link>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {r.status === "open" ? (
                      <>
                        <Button size="sm" loading={busyId === r._id} onClick={() => setStatus(r, "resolved")}>
                          {t("resolve")}
                        </Button>
                        <Button size="sm" variant="ghost" disabled={busyId === r._id} onClick={() => setStatus(r, "dismissed")}>
                          {t("dismiss")}
                        </Button>
                      </>
                    ) : (
                      <Button size="sm" variant="secondary" loading={busyId === r._id} onClick={() => setStatus(r, "open")}>
                        {t("reopen")}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
