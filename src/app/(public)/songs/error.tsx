"use client";

import { useTranslations } from "next-intl";

export default function SongsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("SongsPage");
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 text-center">
      <div
        className="ethiopian-cross mb-4 text-4xl text-gold/40"
        aria-hidden="true"
      />

      <h2 className="mb-3 text-2xl font-bold text-gold">
        {t("errorTitle")}
      </h2>

      <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-text-primary/40">
        {t("errorMessage")}
      </p>

      <button
        onClick={reset}
        className={[
          "inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-bg-mid",
          "px-6 py-2.5 text-sm font-medium text-gold",
          "transition-all duration-150 hover:bg-gold/10 hover:border-gold/50",
        ].join(" ")}
      >
        {t("tryAgain")}
      </button>
    </div>
  );
}
