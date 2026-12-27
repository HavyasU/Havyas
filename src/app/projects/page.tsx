import type { Metadata } from "next";
import ProjectsClient from "@/components/ProjectsClient";
import JsonLd from "@/components/JsonLd";
import { buildBreadcrumbJsonLd, createPageMetadata } from "@/lib/seo";
import { getWorksServer } from "@/lib/worksServer";

export const revalidate = 300;

export const metadata: Metadata = createPageMetadata({
  title: "Projects & Case Studies",
  description:
    "Portfolio of production websites, SaaS platforms, web applications, and mobile solutions engineered by Havyas U for clients in Mangalore, Puttur, and beyond.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const serverWorks = await getWorksServer();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
        ])}
      />
      <ProjectsClient serverWorks={serverWorks} />
    </>
  );
}
