import { Suspense } from "react";
import { getTranslations, getLocale } from "next-intl/server";
import type { SearchableSong } from "@/lib/search";
import SongCard from "@/components/song/SongCard";
import CategoryCard from "@/components/song/CategoryCard";
import { getCategories, getSongs } from "@/lib/queries";

// ---------- Types ----------

interface CategoryItem {
  _id: string;
  nameAm: string;
  nameEn?: string;
  slug: string;
  order: number;
  icon?: string;
}

// ---------- Helpers ----------

// ---------- Hero Section ----------

async function HeroSection() {
  const t = await getTranslations("Home");
  return (
    <section className="px-4 pb-8 pt-20 text-center sm:pt-28">
      {/* Ethiopian cross decorative element */}
      <div
        className="ethiopian-cross mb-6 text-5xl sm:text-6xl"
        aria-hidden="true"
      />

      <h1 className="text-3xl font-bold leading-tight text-gold sm:text-4xl md:text-5xl lg:text-6xl">
        {t("heroTitle")}
      </h1>

      <p className="mx-auto mt-4 max-w-2xl text-base text-gold-light/80 sm:text-lg md:text-xl">
        {t("heroSubtitle")}
      </p>
    </section>
  );
}

// ---------- Categories Grid ----------

async function CategoriesGrid() {
  const t = await getTranslations("Home");
  const locale = await getLocale();
  let categories: CategoryItem[] = [];

  try {
    categories = await getCategories<CategoryItem>();
  } catch {
    // Graceful fallback — render nothing if API unavailable
  }

  // Show at most 9
  const display = categories.slice(0, 9);

  if (display.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <h2 className="mb-8 text-center text-2xl font-bold text-gold">
        {t("categoriesHeading")}
      </h2>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {display.map((cat) => (
          <CategoryCard
            key={cat._id}
            nameAm={locale === "en" && cat.nameEn ? cat.nameEn : cat.nameAm}
            nameEn={locale === "en" && cat.nameEn ? cat.nameAm : cat.nameEn}
            slug={cat.slug}
            icon={cat.icon}
          />
        ))}
      </div>
    </section>
  );
}

async function CategoriesFallback() {
  const t = await getTranslations("Home");
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <h2 className="mb-8 text-center text-2xl font-bold text-gold">
        {t("categoriesHeading")}
      </h2>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-lg bg-bg-mid p-5 opacity-50"
          >
            <div className="mb-3 h-12 w-12 rounded-lg bg-gold/10" />
            <div className="mb-2 h-5 w-32 rounded bg-gold/10" />
            <div className="h-4 w-24 rounded bg-gold/10" />
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------- Recent Songs ----------

async function RecentSongs() {
  const t = await getTranslations("Home");
  let songs: SearchableSong[] = [];

  try {
    songs = (await getSongs<SearchableSong>({ limit: 6 })).items;
  } catch {
    // Graceful fallback
  }

  if (songs.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <h2 className="mb-8 text-center text-2xl font-bold text-gold">
        {t("recentHeading")}
      </h2>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {songs.map((song) => (
          <SongCard key={song._id} song={song} />
        ))}
      </div>
    </section>
  );
}

async function RecentSongsFallback() {
  const t = await getTranslations("Home");
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <h2 className="mb-8 text-center text-2xl font-bold text-gold">
        {t("recentHeading")}
      </h2>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-lg bg-bg-mid p-5 opacity-50"
          >
            <div className="mb-2 h-4 w-20 rounded bg-gold/10" />
            <div className="mb-2 h-6 w-48 rounded bg-gold/10" />
            <div className="h-4 w-36 rounded bg-gold/10" />
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------- Page ----------

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <div>
      <HeroSection />

      <Suspense fallback={<CategoriesFallback />}>
        <CategoriesGrid />
      </Suspense>

      <Suspense fallback={<RecentSongsFallback />}>
        <RecentSongs />
      </Suspense>
    </div>
  );
}
