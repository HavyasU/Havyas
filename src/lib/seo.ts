import type { Metadata } from "next";
import type { Work } from "@/types";

export const seoConfig = {
  siteName: "Havyas U.",
  authorName: "Havyas U",
  brandHandle: "havyas.",
  domain: "havyas.in",
  siteUrl: "https://havyas.in",
  email: "havyasu2005@gmail.com",
  phone: "+91 7483989780",
  location: {
    city: "Mangalore",
    alternateCity: "Mangaluru",
    nearbyTown: "Puttur",
    region: "Coastal Karnataka",
    state: "Karnataka",
    country: "IN",
  },
  serviceAreas: [
    "Mangalore",
    "Mangaluru",
    "Puttur",
    "Dakshina Kannada",
    "Coastal Karnataka",
    "Karnataka",
    "India",
  ],
  defaultTitle:
    "Havyas U | Freelance Software Developer — Mangalore & Puttur",
  titleTemplate: "%s | Havyas U",
  defaultDescription:
    "Full-stack software developer based in Mangalore and Puttur, Karnataka. Engineering business websites, web applications, mobile apps, and custom software solutions.",
  defaultOgImage: "/opengraph-image",
  defaultOgAlt:
    "Havyas U — Full-Stack Software Developer in Mangalore & Puttur",
  socialLinks: [
    "https://github.com/HavyasU",
    "https://www.linkedin.com/in/havyas-u-1220b3230/",
  ],
  githubUrl: "https://github.com/HavyasU",
  linkedinUrl: "https://www.linkedin.com/in/havyas-u-1220b3230/",
  knownTechnologies: [
    "Next.js",
    "React",
    "React Native",
    "TypeScript",
    "Tailwind CSS",
    "Node.js",
    "Express.js",
    "Laravel",
    "PHP",
    "Python",
    "Flask",
    "MongoDB",
    "MySQL",
    "Firebase",
  ],
} as const;

export function absoluteUrl(path = "/"): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${seoConfig.siteUrl}${normalized === "/" ? "" : normalized}`;
}

interface PageMetadataOptions {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article" | "profile";
  noIndex?: boolean;
}

export function createPageMetadata({
  title,
  description = seoConfig.defaultDescription,
  path = "/",
  image = seoConfig.defaultOgImage,
  imageAlt = seoConfig.defaultOgAlt,
  type = "website",
  noIndex = false,
}: PageMetadataOptions = {}): Metadata {
  const resolvedTitle = title || seoConfig.defaultTitle;
  const canonical = absoluteUrl(path);
  const ogImages = [
    {
      url: image,
      width: 1200,
      height: 630,
      alt: imageAlt,
    },
  ];

  return {
    title: title ? resolvedTitle : { absolute: seoConfig.defaultTitle },
    description,
    authors: [{ name: seoConfig.authorName, url: seoConfig.siteUrl }],
    creator: seoConfig.authorName,
    publisher: seoConfig.siteName,
    alternates: {
      canonical,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type,
      siteName: seoConfig.siteName,
      locale: "en_IN",
      url: canonical,
      title: title ? `${resolvedTitle} | ${seoConfig.authorName}` : seoConfig.defaultTitle,
      description,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: title ? `${resolvedTitle} | ${seoConfig.authorName}` : seoConfig.defaultTitle,
      description,
      images: [image],
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${seoConfig.siteUrl}/#website`,
    name: seoConfig.siteName,
    alternateName: seoConfig.authorName,
    url: seoConfig.siteUrl,
    description: seoConfig.defaultDescription,
    inLanguage: "en-IN",
    publisher: {
      "@id": `${seoConfig.siteUrl}/#person`,
    },
  };
}

export function buildPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${seoConfig.siteUrl}/#person`,
    name: seoConfig.authorName,
    alternateName: seoConfig.siteName,
    url: seoConfig.siteUrl,
    email: `mailto:${seoConfig.email}`,
    jobTitle: "Freelance Full-Stack Software Developer",
    description: seoConfig.defaultDescription,
    homeLocation: {
      "@type": "Place",
      name: "Mangalore, Karnataka, India",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mangalore",
        addressRegion: "Karnataka",
        addressCountry: "IN",
      },
    },
    areaServed: seoConfig.serviceAreas.map((area) => ({
      "@type": "Place",
      name: area,
    })),
    knowsAbout: [...seoConfig.knownTechnologies],
    sameAs: [...seoConfig.socialLinks],
  };
}

export function buildProfilePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${seoConfig.siteUrl}/#profilepage`,
    url: seoConfig.siteUrl,
    name: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
    mainEntity: {
      "@id": `${seoConfig.siteUrl}/#person`,
    },
    isPartOf: {
      "@id": `${seoConfig.siteUrl}/#website`,
    },
  };
}

export function buildServicesJsonLd() {
  const areaServed = seoConfig.serviceAreas.map((area) => ({
    "@type": "Place",
    name: area,
  }));

  const services = [
    {
      name: "Business Website Development",
      description:
        "Fast, SEO-ready responsive websites and custom digital portals for businesses and institutions across Mangalore, Puttur, and coastal Karnataka.",
      serviceType: "Web Development",
    },
    {
      name: "Web & Mobile Application Development",
      description:
        "Full-stack web applications with Next.js, React, Laravel, Node.js, and cross-platform React Native mobile apps.",
      serviceType: "Application Development",
    },
    {
      name: "Custom Management Software & APIs",
      description:
        "Role-based dashboards, booking and registration workflows, payment integration, and MySQL/MongoDB/Firebase backends.",
      serviceType: "Custom Software Development",
    },
  ];

  return services.map((service) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.description,
    serviceType: service.serviceType,
    provider: {
      "@id": `${seoConfig.siteUrl}/#person`,
    },
    areaServed,
  }));
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildProjectJsonLd(work: Work) {
  const url = absoluteUrl(`/projects/${encodeURIComponent(work.id)}`);
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#project`,
    name: work.title,
    headline: work.title,
    description:
      work.description ||
      `${work.title} software engineering case study by ${seoConfig.authorName}.`,
    url,
    author: {
      "@id": `${seoConfig.siteUrl}/#person`,
    },
    creator: {
      "@id": `${seoConfig.siteUrl}/#person`,
    },
    ...(work.category ? { genre: work.category } : {}),
    ...(work.tags && work.tags.length > 0
      ? { keywords: work.tags.join(", ") }
      : {}),
    ...(work.liveUrl ? { sameAs: work.liveUrl } : {}),
  };
}
