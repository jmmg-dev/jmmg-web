import { ThemeProviders } from "@/app/theme/ThemeProviders";
import { Lang, Theme } from "@/models/enums";
import { Analytics } from "@vercel/analytics/next";
import { Geist_Mono, Inter } from "next/font/google";
import "../../styles/globals.css";

// The site fonts. Calling them adds their @font-face rules ("Inter", "Geist Mono"), which
// globals.css uses by name; their variables also go on <html> for anything that needs them.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

/**
 * Applies the saved theme (the "theme" cookie) before the first paint, in the browser.
 *
 * Static pages: the server no longer reads the cookie, so the HTML is the same for everyone
 * (dark by default) and Vercel can serve it from its CDN cache instead of rendering it on every
 * visit. This script runs at the start of <body>, before anything is painted, so there is no
 * flash of the wrong theme. Without a cookie (first visit) the page stays dark, as before.
 *
 * Before (dynamic pages): app/layout.tsx did
 *   const theme = (await cookies()).get("theme")?.value || Theme.dark;
 * and put it in <html className>, which made every page render on demand.
 * To go back, restore that layout from git (see the commit that added this file).
 */
const themeScript = `(function(){try{var m=document.cookie.match(/(?:^|; )theme=(light|dark)/);var t=m?m[1]:"${Theme.dark}";var c=document.documentElement.classList;c.remove("${Theme.light}","${Theme.dark}");c.add(t);}catch(e){}})();`;

/**
 * The <html> and <body> shared by the pages ([lang]/layout.tsx) and the 404 page
 * (global-not-found.tsx). `lang` comes from the URL, not from a cookie.
 */
export function RootDocument({
  lang,
  children,
}: {
  lang: Lang;
  children: React.ReactNode;
}) {
  return (
    <html
      lang={lang}
      className={`${Theme.dark} ${inter.variable} ${geistMono.variable}`}
      // The theme script changes the class before React hydrates
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        {/* First thing in <body>: it runs before the browser parses (and paints) the content */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <ThemeProviders>{children}</ThemeProviders>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
