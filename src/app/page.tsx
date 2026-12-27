import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";
import JsonLd from "@/components/JsonLd";
import {
  buildPersonJsonLd,
  buildProfilePageJsonLd,
  buildServicesJsonLd,
  buildWebsiteJsonLd,
  createPageMetadata,
} from "@/lib/seo";
import { getWorksServer } from "@/lib/worksServer";

export const revalidate = 300;

export const metadata: Metadata = createPageMetadata({
  path: "/",
});

export default async function HomePage() {
  const serverWorks = await getWorksServer();

  return (
    <>
      <JsonLd
        data={[
          buildWebsiteJsonLd(),
          buildPersonJsonLd(),
          buildProfilePageJsonLd(),
          ...buildServicesJsonLd(),
        ]}
      />
      <HomeClient serverWorks={serverWorks} />
    </>
  );
}
