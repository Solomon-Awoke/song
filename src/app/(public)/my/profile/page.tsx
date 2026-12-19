"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";

interface Submission {
  _id: string;
  titleAm: string;
  titleEn?: string;
  slug: string;
  isApproved: boolean;
  createdAt: string;
}

interface Profile {
  name: string;
  email: string;
  role: string;
  hasPassword: boolean;
  submissions: Submission[];
}

const inputClass =
  "w-full rounded-lg border border-gold/20 bg-bg-deep px-3 py-2 text-sm text-text-primary focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-gold/10 bg-bg-mid p-5">
      <h2 className="mb-4 text-lg font-semibold text-gold">{title}</h2>
      {children}
    </section>
  );
}

function Notice({ ok, text }: { ok: boolean; text: string }) {
  return <p className={`text-sm ${ok ? "text-green-400" : "text-red-accent"}`}>{text}</p>;
}

export default function ProfilePage() {
  const t = useTranslations("Profile");
  const { status, update } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadError, setLoadError] = useState(false);

  const [name, setName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [nameMsg, setNameMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/me", { credentials: "include" });
      if (!res.ok) throw new Error();
      const data: Profile = await res.json();
      setProfile(data);
      setName(data.name);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    if (status === "authenticated") load();
  }, [status, load]);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setSavingName(true);
    setNameMsg(null);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || t("error"));
      await update({ name: data.name });
      setNameMsg({ ok: true, text: t("nameSaved") });
    } catch (err) {
      setNameMsg({ ok: false, text: err instanceof Error ? err.message : t("error") });
    } finally {
      setSavingName(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword !== confirmPassword) {
      setPwMsg({ ok: false, text: t("passwordsDoNotMatch") });
      return;
    }
    setSavingPw(true);
    try {
      const res = await fetch("/api/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || t("error"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setProfile((p) => (p ? { ...p, hasPassword: true } : p));
      setPwMsg({ ok: true, text: t("passwordChanged") });
    } catch (err) {
      setPwMsg({ ok: false, text: err instanceof Error ? err.message : t("error") });
    } finally {
      setSavingPw(false);
    }
  }

  if (status === "unauthenticated") {
    return (
      <div className="py-24 text-center">
        <p className="text-text-primary/60">{t("loginRequired")}</p>
        <Link
          href="/login?callbackUrl=/my/profile"
          className="mt-6 inline-block rounded-lg bg-gold px-5 py-2.5 text-sm font-medium text-bg-deep hover:bg-gold-mid"
        >
          {t("login")}
        </Link>
      </div>
    );
  }

  if (loadError) {
    return <p className="py-24 text-center text-red-accent">{t("error")}</p>;
  }

  if (!profile) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gold/30 border-t-gold" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-gold">{t("title")}</h1>

      <Section title={t("name")}>
        <form onSubmit={saveName} className="space-y-3">
          <p className="text-sm text-text-primary/50">
            {t("email")}: <span className="text-text-primary/80">{profile.email}</span>
          </p>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            required
            aria-label={t("name")}
            className={inputClass}
          />
          {nameMsg && <Notice {...nameMsg} />}
          <Button type="submit" size="sm" loading={savingName}>
            {t("saveName")}
          </Button>
        </form>
      </Section>

      <Section title={profile.hasPassword ? t("changePassword") : t("setPassword")}>
        <form onSubmit={savePassword} className="space-y-3">
          {profile.hasPassword && (
            <input
              type="password"
              autoComplete="current-password"
              placeholder={t("currentPassword")}
              aria-label={t("currentPassword")}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className={inputClass}
            />
          )}
          <input
            type="password"
            autoComplete="new-password"
            placeholder={t("newPassword")}
            aria-label={t("newPassword")}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
            required
            className={inputClass}
          />
          <input
            type="password"
            autoComplete="new-password"
            placeholder={t("confirmPassword")}
            aria-label={t("confirmPassword")}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            required
            className={inputClass}
          />
          {pwMsg && <Notice {...pwMsg} />}
          <Button type="submit" size="sm" loading={savingPw}>
            {t("updatePassword")}
          </Button>
        </form>
      </Section>

      <Section title={t("submissions")}>
        {profile.submissions.length === 0 ? (
          <p className="text-sm text-text-primary/50">{t("noSubmissions")}</p>
        ) : (
          <ul className="divide-y divide-gold/10">
            {profile.submissions.map((s) => (
              <li key={s._id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  {s.isApproved ? (
                    <Link href={`/songs/${s.slug}`} className="truncate text-sm text-text-primary hover:text-gold">
                      {s.titleAm}
                    </Link>
                  ) : (
                    <span className="truncate text-sm text-text-primary/80">{s.titleAm}</span>
                  )}
                  <p className="text-xs text-text-primary/40">{new Date(s.createdAt).toLocaleDateString()}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    s.isApproved ? "bg-green-500/10 text-green-400" : "bg-gold/10 text-gold"
                  }`}
                >
                  {s.isApproved ? t("approved") : t("pending")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
