import { getInformationAction } from "@/actions/information";
import { RootDocument } from "@/components/layout/RootDocument";
import { pageMetadata } from "@/lib/seo";
import { Lang } from "@/models/enums";
import { Metadata, Viewport } from "next";

type Props = {
  params: Promise<{ lang: string }>;
};

/**
 * Root layout (it holds <html>), so the page language comes from the URL and every page can be
 * generated at build time (SSG): /en and /es, and their subroutes.
 *
 * Before: the root layout was app/layout.tsx and read the "theme" and "lang" cookies, which
 * made every page dynamic (rendered on each visit, never cached by Vercel).
 */
export function generateStaticParams() {
  return Object.values(Lang).map((lang) => ({ lang }));
}

/**
 * Only "en" and "es" are languages. Any other first segment (e.g. /llms.txt, which skips the
 * middleware because of the dot) is a 404 (app/global-not-found.tsx) instead of failing to
 * read its translation file.
 */
export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7fa" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1d2e" },
  ],
  width: "device-width",
  initialScale: 1,
};

/** Home page metadata (and the defaults inherited by the other pages), in the route's language */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const { seo, personalInfo } = await getInformationAction(lang);

  return {
    ...pageMetadata(lang, "", seo.home, seo.siteName),
    authors: [{ name: personalInfo.name, url: personalInfo.urlIn }],
    creator: personalInfo.name,
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = (await params).lang as Lang;
  return <RootDocument lang={lang}>{children}</RootDocument>;
}
