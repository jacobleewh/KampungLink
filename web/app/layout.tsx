import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Lexend, Noto_Sans_SC, Noto_Sans_Tamil } from "next/font/google";
import { TextSizeProvider } from "@/components/TextSizeProvider";
import { textSizeInitScript } from "@/lib/text-size";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
  display: "swap",
});
const lexend = Lexend({ subsets: ["latin"], variable: "--font-lexend", display: "swap" });
// CJK and Tamil fonts are large, so they are not preloaded; the browser only
// fetches them when those scripts appear on the page.
const notoSC = Noto_Sans_SC({ preload: false, variable: "--font-noto-sc", display: "swap" });
const notoTamil = Noto_Sans_Tamil({
  preload: false,
  variable: "--font-noto-tamil",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KampungLink",
  description: "Someone is always looking out for you.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the init script sets the text-size variable on
    // <html> before React hydrates.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${atkinson.variable} ${lexend.variable} ${notoSC.variable} ${notoTamil.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: textSizeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <TextSizeProvider>{children}</TextSizeProvider>
      </body>
    </html>
  );
}
