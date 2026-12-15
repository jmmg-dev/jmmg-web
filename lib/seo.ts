import { GITHUB_ORG, SITE_URL } from "@/lib/constants";
import { PROJECTS } from "@/lib/projects";
import { Lang } from "@/models/enums";
import type { Information, PageSeo } from "@/models/interfaces";
import type { Metadata } from "next";

/** Language used for x-default and as the site's main language */
export const DEFAULT_LANG = Lang.en;
const LANGS = Object.values(Lang);

/** Region codes for hreflang and og:locale */
const LOCALES: Record<Lang, { hreflang: string; og: string }> = {
  [Lang.en]: { hreflang: "en-US", og: "en_US" },
  [Lang.es]: { hreflang: "es-ES", og: "es_ES" },
};

/**
 * Metadata of a page in one language: title, description, canonical URL, hreflang for every
 * language plus x-default, Open Graph and Twitter card. Built from the language list, so adding
 * a language needs no changes here. The social image comes from app/[lang]/opengraph-image.tsx.
 *
 * @param path Path after the language, e.g. "" for the home page or "/cv"
 */
export const pageMetadata = (
  lang: Lang,
  path: string,
  seo: PageSeo,
  siteName: string,
): Metadata => {
  const url = `/${lang}${path}`;
  const languages = Object.fromEntries(
    LANGS.map((l) => [LOCALES[l].hreflang, `/${l}${path}`]),
  );

  return {
    metadataBase: new URL(SITE_URL),
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: url,
      languages: { ...languages, "x-default": `/${DEFAULT_LANG}${path}` },
    },
    openGraph: {
      type: "website",
      url,
      siteName,
      title: seo.title,
      description: seo.description,
      locale: LOCALES[lang].og,
      alternateLocale: LANGS.filter((l) => l !== lang).map(
        (l) => LOCALES[l].og,
      ),
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
    },
  };
};

// ---------- Structured data (JSON-LD) ----------

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const person = (data: Information) => ({
  "@type": "Person",
  "@id": PERSON_ID,
  name: data.personalInfo.name,
  jobTitle: data.personalInfo.position,
  worksFor: { "@type": "Organization", name: "Plexus Tech" },
  email: `mailto:${data.personalInfo.email}`,
  url: SITE_URL,
  sameAs: [data.personalInfo.urlIn, GITHUB_ORG],
  address: {
    "@type": "PostalAddress",
    addressLocality: data.personalInfo.city,
    addressCountry: "ES",
  },
  knowsAbout: [
    "Solution architecture",
    "Software architecture",
    "System design",
    "Micro-frontends",
    "Module Federation",
    "Design systems",
    "UX/UI",
    "Angular",
    "React",
    "Next.js",
    "TypeScript",
    "Node.js",
    "NestJS",
    "AWS",
    "Docker",
    "AI integration",
    "LLM agents",
    "Model Context Protocol",
    "MCP servers",
  ],
});

/**
 * The projects of the catalog as web applications by the author and, for those that have
 * one, their MCP server (to use them from an AI assistant) as a part of the application.
 */
const projectNodes = (lang: Lang) =>
  PROJECTS.filter((p) => p.url).flatMap((p) => {
    const appId = `${p.url}/#app`;
    const app = {
      "@type": "WebApplication",
      "@id": appId,
      name: p.name,
      url: p.url,
      description: p.description[lang],
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      author: { "@id": PERSON_ID },
      ...(p.repo ? { sameAs: [p.repo] } : {}),
    };
    if (!p.mcp) return [app];
    return [
      { ...app, hasPart: { "@id": `${p.url}/#mcp` } },
      {
        "@type": "SoftwareApplication",
        "@id": `${p.url}/#mcp`,
        name: `${p.name} MCP server`,
        alternateName: `${p.name} Model Context Protocol server`,
        url: `${p.url}/${lang}/mcp`,
        description: p.mcp.text[lang],
        applicationCategory: "DeveloperApplication",
        applicationSubCategory: "MCP server",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        keywords:
          "MCP, Model Context Protocol, AI assistant, Claude, Cursor, VS Code",
        isPartOf: { "@id": appId },
        author: { "@id": PERSON_ID },
      },
    ];
  });

/** Home page: the website, its author and the author's projects with their MCP servers */
export const homeJsonLd = (lang: Lang, data: Information) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: SITE_URL,
      name: data.seo.siteName,
      description: data.seo.home.description,
      inLanguage: LOCALES[lang].hreflang,
      publisher: { "@id": PERSON_ID },
    },
    person(data),
    ...projectNodes(lang),
  ],
});

/** CV page: a profile page about its author */
export const cvJsonLd = (lang: Lang, data: Information) => ({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE_URL}/${lang}/cv`,
  name: data.seo.cv.title,
  description: data.seo.cv.description,
  inLanguage: LOCALES[lang].hreflang,
  isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, url: SITE_URL },
  mainEntity: person(data),
});
