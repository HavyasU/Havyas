import { cache } from "react";
import { sanitizeWorkForDisplay } from "@/lib/workSanitizer";
import type { Work } from "@/types";

interface FirestoreFieldValue {
  stringValue?: string;
  integerValue?: string | number;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreFieldValue[] };
}

interface FirestoreDocument {
  name: string;
  fields?: Record<string, FirestoreFieldValue>;
}

function decodeField(val?: FirestoreFieldValue): unknown {
  if (!val) return undefined;
  if (val.stringValue !== undefined) return val.stringValue;
  if (val.integerValue !== undefined) return Number(val.integerValue);
  if (val.doubleValue !== undefined) return Number(val.doubleValue);
  if (val.booleanValue !== undefined) return val.booleanValue;
  if (val.timestampValue !== undefined) return new Date(val.timestampValue);
  if (val.arrayValue?.values) {
    return val.arrayValue.values.map((v) => decodeField(v));
  }
  return undefined;
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Read-only server-side loader for public works metadata, sitemap, and SSR case study lookup.
 */
export const getWorksServer = cache(async (): Promise<Work[]> => {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (!projectId || projectId === "your_project_id") {
    return [];
  }

  try {
    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        projectId
      )}/databases/(default)/documents/works?pageSize=100`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) {
      return [];
    }
    const payload = (await res.json()) as { documents?: FirestoreDocument[] };
    const docs = payload.documents || [];
    if (docs.length === 0) {
      return [];
    }

    const list: Work[] = docs.map((doc) => {
      const f = doc.fields || {};
      const id = doc.name.split("/").pop() || "";
      const tagsRaw = decodeField(f.tags);
      const createdRaw = decodeField(f.createdAt);
      const orderRaw = decodeField(f.order);

      return sanitizeWorkForDisplay({
        id,
        title: String(decodeField(f.title) || ""),
        description: String(decodeField(f.description) || ""),
        category: String(decodeField(f.category) || ""),
        coverImageUrl: String(decodeField(f.coverImageUrl) || ""),
        client: String(decodeField(f.client) || ""),
        specs: String(decodeField(f.specs) || ""),
        tags: Array.isArray(tagsRaw) ? tagsRaw.map(String) : [],
        caseStudy: decodeField(f.caseStudy)
          ? String(decodeField(f.caseStudy))
          : undefined,
        githubUrl: decodeField(f.githubUrl)
          ? String(decodeField(f.githubUrl))
          : undefined,
        liveUrl: decodeField(f.liveUrl)
          ? String(decodeField(f.liveUrl))
          : undefined,
        order: typeof orderRaw === "number" ? orderRaw : undefined,
        createdAt: createdRaw instanceof Date ? createdRaw : undefined,
      });
    });

    list.sort((a, b) => {
      const orderA = a.order !== undefined ? a.order : 999;
      const orderB = b.order !== undefined ? b.order : 999;
      if (orderA !== orderB) return orderA - orderB;
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });

    return list;
  } catch {
    return [];
  }
});

export const getWorkByIdServer = cache(
  async (rawId: string): Promise<Work | null> => {
    const id = decodeURIComponent(rawId || "");
    if (!id) return null;

    const works = await getWorksServer();
    const normalized = id.toLowerCase();
    return (
      works.find(
        (w) =>
          w.id === id ||
          w.id.toLowerCase() === normalized ||
          slugifyTitle(w.title) === normalized
      ) || null
    );
  }
);
