import type { Metadata } from "next";
import ProjectDetailClient from "@/components/ProjectDetailClient";
import JsonLd from "@/components/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildProjectJsonLd,
  createPageMetadata,
  seoConfig,
} from "@/lib/seo";
import { getWorkByIdServer } from "@/lib/worksServer";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ id: string }>;
}

function resolveProjectOgImage(
  title: string,
  liveUrl?: string,
  coverImageUrl?: string
): string {
  const titleLower = title.toLowerCase();
  const liveLower = (liveUrl || "").toLowerCase();
  if (titleLower.includes("hanumagiri") || liveLower.includes("hanumagiri.in")) {
    return "/images/hanumagiri-site-capture.png";
  }
  if (coverImageUrl && coverImageUrl.startsWith("/")) {
    return coverImageUrl;
  }
  return seoConfig.defaultOgImage;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const work = await getWorkByIdServer(decodedId);

  if (!work) {
    return createPageMetadata({
      title: "Project Not Found",
      description: "The requested project case study could not be found.",
      path: `/projects/${encodeURIComponent(decodedId)}`,
      noIndex: true,
    });
  }

  const description =
    work.description ||
    `${work.title} — ${work.category || "software"} case study engineered by ${seoConfig.authorName}.`;
  const ogImage = resolveProjectOgImage(
    work.title,
    work.liveUrl,
    work.coverImageUrl
  );

  return createPageMetadata({
    title: `${work.title} — Case Study`,
    description,
    path: `/projects/${encodeURIComponent(decodedId)}`,
    image: ogImage,
    imageAlt: `${work.title} interface preview`,
    type: "article",
  });
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const work = await getWorkByIdServer(decodedId);

  const jsonLdEntries = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Projects", path: "/projects" },
      {
        name: work?.title || "Project Case Study",
        path: `/projects/${encodeURIComponent(decodedId)}`,
      },
    ]),
    ...(work ? [buildProjectJsonLd(work)] : []),
  ];

  return (
    <>
      <JsonLd data={jsonLdEntries} />
      <ProjectDetailClient id={decodedId} initialWork={work} />
    </>
  );
}
