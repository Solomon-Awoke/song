import type { Metadata } from "next";
import { notoSansEthiopic, lora } from "@/lib/fonts";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import AuthProvider from "@/components/AuthProvider";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://song-henna.vercel.app";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Meta");
  const siteName = t("siteName");
  const description = t("description");

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: siteName,
      template: `%s | ${t("shortName")}`,
    },
    description,
    applicationName: siteName,
    openGraph: {
      type: "website",
      siteName,
      locale: locale === "en" ? "en_US" : "am_ET",
      alternateLocale: locale === "en" ? ["am_ET"] : ["en_US"],
      title: siteName,
      description,
      url: "/",
      // images come from src/app/opengraph-image.tsx (file convention)
    },
    twitter: {
      card: "summary_large_image",
      title: siteName,
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${notoSansEthiopic.variable} ${lora.variable} antialiased`}>
      <body className="min-h-screen bg-bg-deep text-text-primary font-sans">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <AuthProvider>{children}</AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
