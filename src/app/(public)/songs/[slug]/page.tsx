import { type Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import LyricsDisplay from "@/components/song/LyricsDisplay";
import ShareButton from "@/components/song/ShareButton";
import ToastProvider from "@/components/ui/Toast";

// ---------- Types ----------

interface PageProps {
  params: Promise<{ slug: string }>;
}

interface SongData {
  titleAm: string;
  titleEn?: string;
  lyricsAm: string;
  lyricsEn?: string;
  slug: string;
  author?: string;
  biblicalRefs?: string[];
  category?: { nameAm?: string; nameEn?: string; slug?: string };
}

// ---------- Helpers ----------

async function getBaseUrl(): Promise<string> {
  try {
    const headersList = await headers();
    const host = headersList.get("host") ?? "localhost:3000";
    const protocol = headersList.get("x-forwarded-proto") ?? "http";
    return `${protocol}://${host}`;
  } catch {
    return "http://localhost:3000";
  }
}

async function fetchSong(slug: string): Promise<SongData | null> {
  try {
    const baseUrl = await getBaseUrl();
    const res = await fetch(`${baseUrl}/api/songs/${slug}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as SongData;
  } catch {
    return null;
  }
}

// ---------- Metadata ----------

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const song = await fetchSong(slug);
  const t = await getTranslations("SongDetail");

  if (!song) {
    return {
      title: t("notFoundMetaTitle"),
      description: t("notFoundMetaDescription"),
    };
  }

  const locale = await getLocale();
  const displayTitle =
    locale === "en" ? song.titleEn || song.titleAm : song.titleAm;

  const description =
    song.lyricsAm
      ?.replace(/[\[\]]/g, "")
      .split("\n")
      .filter(Boolean)
      .slice(0, 2)
      .join(" • ")
      .slice(0, 100) ?? "";

  const songUrl = `/songs/${slug}`;

  const openGraph = {
    title: displayTitle,
    description,
    url: songUrl,
    siteName: t("siteName"),
    type: "music.song" as const,
    images: ["/opengraph-image"],
  };

  return {
    title: displayTitle,
    description,
    openGraph,
    twitter: {
      card: "summary_large_image",
      images: ["/opengraph-image"],
      title: displayTitle,
      description,
    },
    alternates: {
      canonical: songUrl,
    },
  };
}

// ---------- Loading State ----------

function SongLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-6 text-center">
        <div className="mx-auto h-6 w-6 rounded-full bg-gold/20" />
        <div className="mx-auto h-8 w-64 rounded-md bg-gold/10" />
        <div className="mx-auto h-5 w-48 rounded-md bg-gold/10" />
        <div className="mx-auto mt-8 h-px w-24 bg-gold/10" />
        <div className="mx-auto mt-8 h-96 max-w-4xl rounded-xl border border-gold/5 bg-bg-mid/20 p-8">
          <div className="space-y-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className={`h-4 rounded bg-gold/10 ${
                  i % 3 === 0 ? "w-3/4" : i % 3 === 1 ? "w-full" : "w-5/6"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Not Found ----------

function SongNotFound() {
  const t = useTranslations("SongDetail");
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 text-4xl text-gold/40" aria-hidden="true">
        ✠
      </div>
      <h1 className="font-sans mb-3 text-2xl font-bold text-gold">
        {t("notFoundTitle")}
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-text-primary/40">
        {t("notFoundMessage")}
      </p>
      <a
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-bg-mid px-5 py-2.5 text-sm font-medium text-gold transition-all duration-150 hover:bg-gold/10 hover:border-gold/50"
      >
        ← {t("backToHome")}
      </a>
    </div>
  );
}

// ---------- JSON-LD Structured Data ----------

function SongJsonLd({
  song,
  songUrl,
}: {
  song: SongData;
  songUrl: string;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: song.titleAm,
    ...(song.titleEn && { alternateName: song.titleEn }),
    description: song.lyricsAm
      .replace(/[\[\]]/g, "")
      .split("\n")
      .filter(Boolean)
      .slice(0, 2)
      .join(" • ")
      .slice(0, 160),
    url: songUrl,
    ...(song.author && { byArtist: { "@type": "MusicGroup", name: song.author } }),
    ...(song.category?.nameAm && {
      genre: song.category.nameAm,
    }),
    inLanguage: ["am", "en"],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

// ---------- Content Fetcher ----------

async function SongContent({ slug }: { slug: string }) {
  const song = await fetchSong(slug);
  const t = await getTranslations("SongDetail");

  if (!song) {
    return <SongNotFound />;
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (await getBaseUrl());
  const songUrl = `${baseUrl}/songs/${slug}`;

  return (
    <>
      <SongJsonLd song={song} songUrl={songUrl} />

      <ToastProvider>
        <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-text-primary/80">
              {song.author && (
                <>
                  <span className="text-text-primary/50">{t("singer")}</span>{" "}
                  <span className="font-medium text-gold-mid">{song.author}</span>
                </>
              )}
            </p>
            <ShareButton
              url={songUrl}
              titleAm={song.titleAm}
              titleEn={song.titleEn}
            />
          </div>
        </div>
        <LyricsDisplay
          lyricsAm={song.lyricsAm}
          lyricsEn={song.lyricsEn}
          titleAm={song.titleAm}
          titleEn={song.titleEn}
          slug={song.slug}
        />
      </ToastProvider>
    </>
  );
}

// ---------- Page ----------

export default async function SongPage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <Suspense fallback={<SongLoading />}>
      <SongContent slug={slug} />
    </Suspense>
  );
}



