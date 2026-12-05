import type { Metadata, Viewport } from "next";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import "./globals.css";

const { profile, siteUrl, projects } = PORTFOLIO_DATA;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1e9d7" },
    { media: "(prefers-color-scheme: dark)", color: "#132625" }
  ]
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} (${profile.brand}) — ${profile.role}`,
    template: `%s | ${profile.brand}`
  },
  description: profile.lead,
  applicationName: profile.brand,
  authors: [{ name: profile.name, url: profile.github }],
  creator: profile.name,
  publisher: profile.name,
  keywords: [
    "Mohammed Saad Hodekar",
    "Saad Hodekar",
    "Embedded Systems Engineer",
    "Firmware Engineer",
    "Full-Stack Web Developer",
    "STM32",
    "ESP32",
    "Arduino",
    "Embedded C",
    "Linux System Programming",
    "CDAC Bangalore PG-DESD",
    "TypeScript",
    "PostgreSQL",
    "REST APIs"
  ],
  alternates: {
    canonical: "/"
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: `${profile.name} — ${profile.brand}`,
    title: `${profile.name} — ${profile.role}`,
    description: profile.lead
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — ${profile.role}`,
    description: profile.lead
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: `${profile.name} — ${profile.brand}`,
      description: profile.lead
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: profile.name,
      alternateName: profile.brand,
      url: siteUrl,
      email: `mailto:${profile.email}`,
      telephone: profile.phone,
      jobTitle: profile.role,
      description: profile.lead,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bengaluru",
        addressRegion: "Karnataka",
        addressCountry: "IN"
      },
      alumniOf: [
        { "@type": "EducationalOrganization", name: "CDAC Bangalore" },
        { "@type": "EducationalOrganization", name: "Finolex Academy of Management and Technology, Ratnagiri" },
        { "@type": "EducationalOrganization", name: "Government Polytechnic, Ratnagiri" }
      ],
      worksFor: {
        "@type": "Organization",
        name: "Digiklug Solutions"
      },
      sameAs: [profile.github, profile.linkedin],
      knowsAbout: [
        "Embedded C",
        "STM32",
        "ESP32",
        "Arduino",
        "Linux",
        "RTOS",
        "UART",
        "SPI",
        "I2C",
        "TypeScript",
        "PostgreSQL",
        "REST APIs"
      ]
    },
    {
      "@type": "ItemList",
      name: "Engineering Projects",
      itemListElement: projects.map((proj, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${siteUrl}/projects/${proj.slug}`,
        name: proj.title
      }))
    }
  ]
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("portfolio-theme");if(t==="dark"||t==="light"){document.documentElement.setAttribute("data-theme",t);}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
