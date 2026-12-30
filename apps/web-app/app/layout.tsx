import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./portfolio.css";
import Cursor from "@/components/Cursor";
import StructuredData from "@/components/StructuredData";
import { getSiteUrl } from "@/lib/siteUrl";

// Headings: Bricolage Grotesque (bold, characterful); body: DM Sans (friendly, very readable); labels/code: JetBrains Mono.
// All three are variable fonts, self-hosted by next/font (no request to Google at runtime).
const displayFont = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const bodyFont = DM_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const monoFont = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fdfbf7' },
    { media: '(prefers-color-scheme: dark)', color: '#120d1c' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Dhananjeyan M | AI-Powered Portfolio & Software Engineer",
    template: "%s | Dhananjeyan M",
  },
  description:
    "Official portfolio of Dhananjeyan M — Junior Software Engineer & AI Engineer with expertise in Java, React.js, Spring Boot, and Generative AI (LLMs, Ollama, RAG). Interactive showcase with a custom AI personal assistant.",
  keywords: [
    "Dhananjeyan M",
    "Dhananjeyan",
    "Dhanan jeyan",
    "Dhanan20jeyan122003",
    "Dhananjeyan Portfolio",
    "dhananjeyanportfolio-ai",
    "jeyamportfolio",
    "AI Engineer Portfolio",
    "Software Developer Portfolio",
    "Junior Software Engineer",
    "WBC Software Lab",
    "Generative AI Developer",
    "Full Stack Developer India",
    "React Developer",
    "Spring Boot Developer",
    "RAG AI Assistant",
    "Dhananjeyan's Personal Assistant",
    "Electronics and Communication Engineering graduate",
    "Tamil Nadu developer"
  ],
  authors: [{ name: "Dhananjeyan M", url: "https://github.com/Dhanan20jeyan122003" }],
  creator: "Dhananjeyan M",
  publisher: "Dhananjeyan M",
  category: "technology",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "Dhananjeyan M | AI-Powered Portfolio & Software Engineer",
    description:
      "Explore the interactive portfolio of Dhananjeyan M featuring his RAG-powered personal assistant, full-stack projects, and machine learning models.",
    url: siteUrl,
    siteName: "Dhananjeyan M Portfolio",
    images: [
      {
        url: "/profile.png",
        width: 800,
        height: 800,
        alt: "Dhananjeyan M - Software Developer and AI Engineer",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dhananjeyan M | AI-Powered Portfolio",
    description:
      "Official portfolio of Dhananjeyan M — Junior Software Engineer & AI Engineer with an interactive AI personal assistant.",
    images: ["/profile.png"],
    creator: "@Dhanan20jeyan122003",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: '/profile.png' },
      { url: '/profile.png', sizes: '192x192', type: 'image/png' },
      { url: '/profile.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/profile.png' },
    ],
  },
  manifest: '/manifest.webmanifest',
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || 'KNB3BWF6i6i9i6UkFgh8_-zjkPn8o2GN5YbT7dU_qzw',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Font variables live on <html> so the :root design tokens in portfolio.css can use them.
    // suppressHydrationWarning: the inline script below may add a class before React hydrates.
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`} suppressHydrationWarning>
      <head>
        <StructuredData />
        {/* skip the intro animation on repeat visits in the same session, before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{if(sessionStorage.getItem('pf-intro-seen'))document.documentElement.classList.add('no-intro')}catch(e){}",
          }}
        />
      </head>
      <body>
        <div className="grain"></div>
        <Cursor />
        <div className="bg-blobs">
          <span className="b1"></span>
          <span className="b2"></span>
          <span className="b3"></span>
        </div>
        {children}
      </body>
    </html>
  );
}
