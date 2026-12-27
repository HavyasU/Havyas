import type { Work } from "@/types";

interface SeedSignature {
  expectedTitleMatch: RegExp;
  staleTextMatch: RegExp;
  staleClientMatch?: RegExp;
}

const SEED_SIGNATURES: SeedSignature[] = [
  {
    expectedTitleMatch: /holistic\s*healer/i,
    staleTextMatch:
      /An elegant, earth-toned editorial landing page for a holistic therapy and wellness practice\.|# Holistic Healer Case Study|Design a calming, premium online home for holistic medicine practitioners\./i,
    staleClientMatch: /^TheraStudio$/i,
  },
  {
    expectedTitleMatch: /wellness\s*retreat/i,
    staleTextMatch:
      /A high-end editorial website layout designed for luxury wellness retreats and nature spas\.|# Wellness Retreat Layout|Establish an immersive, nature-inspired design language for a spa retreat booking portal\./i,
    staleClientMatch: /^Aura Spas$/i,
  },
  {
    expectedTitleMatch: /mr\.?\s*minoru/i,
    staleTextMatch:
      /An artistic and illustrative portfolio showcasing creative developer projects and custom character graphics\.|# Mr\. Minoru Creative Portfolio/i,
    staleClientMatch: /^Minoru Studios$/i,
  },
  {
    expectedTitleMatch: /reseda/i,
    staleTextMatch:
      /A minimalist, photography-centric editorial landing page showcasing LA-based photo shoots and portfolios\.|# Reseda - Fine Art Photography/i,
    staleClientMatch: /^Sona Parazi$/i,
  },
  {
    expectedTitleMatch: /bbq\s*is\s*life/i,
    staleTextMatch:
      /A vibrant, high-energy e-commerce storefront for a premium BBQ restaurant and catering brand\.|# BBQ Is Life E-Commerce/i,
    staleClientMatch: /^Smokehouse Grill$/i,
  },
  {
    expectedTitleMatch: /elevated\s*spatial\s*design/i,
    staleTextMatch:
      /A sleek, high-end portfolio site for a modern luxury interior design and architecture studio\.|# Elevated Spatial Design Portfolio/i,
    staleClientMatch: /^Luxe Spaces$/i,
  },
  {
    expectedTitleMatch: /salon\s*emmeline/i,
    staleTextMatch:
      /A sophisticated editorial booking website for a boutique beauty and hair styling salon\.|# Salon Emmeline Booking/i,
    staleClientMatch: /^Salon Emmeline$/i,
  },
  {
    expectedTitleMatch: /mane\s*maddu/i,
    staleTextMatch: /Herbal\s*-\s*Mane\s*Maddu|\bMane\s*Maddu\b/i,
  },
];

export function hasStaleSeedContent(work: Work): boolean {
  const title = work.title || "";
  const description = work.description || "";
  const caseStudy = work.caseStudy || "";
  const client = work.client || "";

  for (const sig of SEED_SIGNATURES) {
    if (sig.expectedTitleMatch.test(title)) {
      continue;
    }
    if (
      (description && sig.staleTextMatch.test(description)) ||
      (caseStudy && sig.staleTextMatch.test(caseStudy)) ||
      (client &&
        ((sig.staleClientMatch && sig.staleClientMatch.test(client.trim())) ||
          sig.staleTextMatch.test(client)))
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Displays live cloud Firestore project data as-is while guarding against
 * accidentally cloned template strings from earlier seed records.
 */
export function sanitizeWorkForDisplay(work: Work): Work {
  const title = work.title || "";
  let description = work.description || "";
  let caseStudy = work.caseStudy || "";
  let client = work.client || "";
  let tags = work.tags || [];
  let suppressed = false;

  for (const sig of SEED_SIGNATURES) {
    if (sig.expectedTitleMatch.test(title)) {
      continue;
    }

    if (description && sig.staleTextMatch.test(description)) {
      description = "";
      suppressed = true;
    }
    if (caseStudy && sig.staleTextMatch.test(caseStudy)) {
      caseStudy = "";
      suppressed = true;
    }
    if (
      client &&
      ((sig.staleClientMatch && sig.staleClientMatch.test(client.trim())) ||
        sig.staleTextMatch.test(client))
    ) {
      client = "";
      suppressed = true;
    }
  }

  if (suppressed && tags.length > 0 && (!description || !caseStudy)) {
    tags = [];
  }

  return {
    ...work,
    description,
    caseStudy,
    client,
    tags,
  };
}
