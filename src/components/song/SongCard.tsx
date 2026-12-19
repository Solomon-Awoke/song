import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Card } from "@/components/ui/Card";
import type { SearchableSong } from "@/lib/search";

interface SongCardProps {
  song: SearchableSong;
  highlighted?: boolean;
  onHover?: () => void;
  highlightedQuery?: string;
}

/**
 * Highlights matching query text within a string, returning React nodes.
 * Matched segments wrapped in <mark> with gold styling.
 */
function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded bg-gold/30 text-gold">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/** First real lyric line: skips blank lines and section labels like "[አዝ]". */
function firstLyricLine(lyrics: string): string {
  for (const raw of lyrics.split("\n")) {
    const line = raw.trim();
    if (!line || /^\[[^\]]*\]$/.test(line)) continue;
    return line.replace(/[[\]]/g, "").trim();
  }
  return "";
}

export default function SongCard({
  song,
  highlighted = false,
  onHover,
  highlightedQuery = "",
}: SongCardProps) {
  const locale = useLocale();
  const t = useTranslations("SongCard");
  const isEn = locale === "en";
  const lyricsPreview = firstLyricLine(
    (isEn && song.lyricsEn) || song.lyricsAm || song.lyricsEn || "",
  );
  const categoryName = song.category
    ? (isEn
        ? song.category.nameEn || song.category.nameAm || ""
        : song.category.nameAm || song.category.nameEn || "")
    : "";
  // Main title follows the UI language (falling back to Amharic); the other
  // language's title is shown as the small secondary title.
  const primaryTitle = isEn && song.titleEn ? song.titleEn : song.titleAm;
  const secondaryTitle = isEn && song.titleEn ? song.titleAm : song.titleEn;

  return (
    <Link
      href={`/songs/${song.slug}`}
      className="block"
      onMouseEnter={onHover}
    >
      <Card
        variant="song-card"
        className={[
          "p-4 sm:p-5",
          highlighted ? "border-gold-light ring-1 ring-gold/30" : "",
        ].join(" ")}
      >
        <div className="flex flex-col gap-2">
          {/* Title row */}
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-bold leading-tight text-gold">
              {highlightedQuery
                ? highlightText(primaryTitle, highlightedQuery)
                : primaryTitle}
            </h3>
            {secondaryTitle && (
              <span className="hidden shrink-0 text-right text-xs italic text-text-primary/50 sm:block">
                {highlightedQuery
                  ? highlightText(secondaryTitle, highlightedQuery)
                  : secondaryTitle}
              </span>
            )}
          </div>

          {/* Singer and category */}
          {(song.author || categoryName) && (
            <div className="flex flex-wrap items-center gap-2">
              {song.author && (
                <span className="text-sm text-text-primary/80">
                  {t("singer")}{" "}
                  {highlightedQuery
                    ? highlightText(song.author, highlightedQuery)
                    : song.author}
                </span>
              )}
              {categoryName && (
                <span className="w-fit rounded-full bg-gold/10 px-2.5 py-0.5 text-xs font-medium text-gold-mid">
                  {categoryName}
                </span>
              )}
            </div>
          )}

          {/* Lyrics preview */}
          {lyricsPreview && (
            <p className="line-clamp-1 text-sm italic leading-relaxed text-text-primary/70">
              {highlightedQuery
                ? highlightText(lyricsPreview, highlightedQuery)
                : lyricsPreview}
            </p>
          )}
        </div>
      </Card>
    </Link>
  );
}
