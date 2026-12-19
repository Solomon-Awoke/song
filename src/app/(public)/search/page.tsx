import type { Metadata } from "next";
import { preloadAllSongs } from "@/lib/song-preloader";
import { getTranslations } from "next-intl/server";
import SearchClient from "./SearchClient";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("SearchPage");
  return { title: t("metaTitle"), description: t("metaDescription") };
}

export default async function SearchPage() {
  const songs = await preloadAllSongs();
  const t = await getTranslations("SearchPage");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-2 text-3xl font-bold text-gold">{t("title")}</h1>
      <p className="mb-8 text-text-primary/70">{t("subtitle")}</p>
      <SearchClient songs={songs} />
    </div>
  );
}
