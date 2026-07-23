import {
  DESCRIPTION_MAX_LENGTH,
  DESCRIPTION_MIN_LENGTH,
  KEYWORD_DENSITY_MAX,
  KEYWORD_DENSITY_MIN,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
} from "@/features/seo/lib/constants";
import type {
  ContentCheckResult,
  GlobalSeoFormValues,
  ImageSeoAuditItem,
  PageSeoItem,
  SeoAnalyzerResult,
  SeoOverviewMetrics,
  SeoRecommendation,
} from "@/features/seo/lib/types";
import type { SeoBrokenLinkRow, UrlRedirectRow } from "@/features/seo/lib/types";

type AnalyzeInput = {
  globalSettings: GlobalSeoFormValues;
  pages: PageSeoItem[];
  brokenLinks: SeoBrokenLinkRow[];
  redirects: UrlRedirectRow[];
  imageAudit: ImageSeoAuditItem[];
  storeSlug: string;
};

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function computeKeywordDensity(text: string, keywords: string): number {
  const words = countWords(text);
  if (words === 0 || !keywords.trim()) return 0;

  const keywordList = keywords
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);
  if (keywordList.length === 0) return 0;

  const lowerText = text.toLowerCase();
  let matches = 0;
  for (const kw of keywordList) {
    const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi");
    const found = lowerText.match(regex);
    matches += found?.length ?? 0;
  }

  return (matches / words) * 100;
}

function buildRecommendations(input: AnalyzeInput): SeoRecommendation[] {
  const recs: SeoRecommendation[] = [];
  const { globalSettings, pages, brokenLinks, imageAudit } = input;

  if (!globalSettings.storeTitle.trim()) {
    recs.push({
      id: "missing-store-title",
      severity: "critical",
      category: "global",
      message: "Store title is missing",
      fix: "Add a store title in Global SEO Settings",
    });
  }

  if (!globalSettings.storeDescription.trim()) {
    recs.push({
      id: "missing-store-description",
      severity: "warning",
      category: "global",
      message: "Store description is missing",
      fix: "Add a meta description for your store",
    });
  }

  if (!globalSettings.canonicalDomain.trim()) {
    recs.push({
      id: "missing-canonical",
      severity: "warning",
      category: "global",
      message: "Canonical domain not configured",
      fix: "Set your canonical domain to avoid duplicate content",
    });
  }

  const missingMeta = pages.filter(
    (p) => p.status === "active" && (!p.seoTitle || !p.seoDescription),
  );
  if (missingMeta.length > 0) {
    recs.push({
      id: "missing-page-meta",
      severity: "warning",
      category: "pages",
      message: `${missingMeta.length} active page(s) missing meta tags`,
      fix: "Complete SEO title and description for all active pages",
    });
  }

  if (brokenLinks.length > 0) {
    recs.push({
      id: "broken-links",
      severity: "critical",
      category: "links",
      message: `${brokenLinks.length} broken link(s) detected`,
      fix: "Review broken links and create redirects or fix URLs",
    });
  }

  const missingAlt = imageAudit.filter((i) => i.missingAlt);
  if (missingAlt.length > 0) {
    recs.push({
      id: "missing-alt",
      severity: "warning",
      category: "images",
      message: `${missingAlt.length} image(s) missing alt text`,
      fix: "Add descriptive alt text to all product images",
    });
  }

  if (!globalSettings.defaultOgImageUrl.trim()) {
    recs.push({
      id: "missing-og-image",
      severity: "info",
      category: "social",
      message: "Default Open Graph image not set",
      fix: "Upload a default social sharing image (1200×630 recommended)",
    });
  }

  return recs;
}

function computeHealthScore(
  recs: SeoRecommendation[],
  pages: PageSeoItem[],
  globalSettings: GlobalSeoFormValues,
): number {
  let score = 100;

  for (const rec of recs) {
    if (rec.severity === "critical") score -= 15;
    else if (rec.severity === "warning") score -= 8;
    else score -= 3;
  }

  const activePages = pages.filter((p) => p.status === "active");
  if (activePages.length > 0) {
    const withMeta = activePages.filter((p) => p.seoTitle && p.seoDescription);
    const metaRatio = withMeta.length / activePages.length;
    score = Math.round(score * 0.6 + metaRatio * 40);
  }

  if (globalSettings.storeTitle && globalSettings.storeDescription) {
    score = Math.min(100, score + 5);
  }

  return Math.max(0, Math.min(100, score));
}

export function analyzeSeoHealth(input: AnalyzeInput): {
  overview: SeoOverviewMetrics;
  analyzer: SeoAnalyzerResult;
  contentCheck: ContentCheckResult;
} {
  const recommendations = buildRecommendations(input);
  const criticalIssues = recommendations.filter((r) => r.severity === "critical");
  const warnings = recommendations.filter((r) => r.severity === "warning");
  const infoRecs = recommendations.filter((r) => r.severity === "info");

  const activePages = input.pages.filter((p) => p.status === "active");
  const indexedPages = activePages.length;
  const missingMetaTags = activePages.filter(
    (p) => !p.seoTitle || !p.seoDescription,
  ).length;
  const missingAltImages = input.imageAudit.filter((i) => i.missingAlt).length;
  const redirectCount = input.redirects.filter((r) => r.is_active).length;
  const pagesWithErrors = missingMetaTags + input.brokenLinks.length;

  const healthScore = computeHealthScore(
    recommendations,
    input.pages,
    input.globalSettings,
  );

  const seoScore = healthScore;
  const performanceScore = Math.max(
    0,
    100 - input.imageAudit.filter((i) => !i.hasWebp).length * 5,
  );
  const accessibilityScore = Math.max(
    0,
    100 - missingAltImages * 8,
  );
  const bestPracticesScore = Math.max(
    0,
    100 - criticalIssues.length * 20 - warnings.length * 10,
  );

  const titleLen = input.globalSettings.storeTitle.trim().length;
  const descLen = input.globalSettings.storeDescription.trim().length;
  const combinedText = `${input.globalSettings.storeTitle} ${input.globalSettings.storeDescription}`;
  const keywordDensity = computeKeywordDensity(
    combinedText,
    input.globalSettings.defaultKeywords,
  );

  const titles = input.pages.map((p) => p.seoTitle?.trim()).filter(Boolean) as string[];
  const descriptions = input.pages
    .map((p) => p.seoDescription?.trim())
    .filter(Boolean) as string[];

  const titleCounts = new Map<string, number>();
  const descCounts = new Map<string, number>();
  for (const t of titles) titleCounts.set(t, (titleCounts.get(t) ?? 0) + 1);
  for (const d of descriptions) descCounts.set(d, (descCounts.get(d) ?? 0) + 1);

  const duplicateTitles = [...titleCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([title]) => title);
  const duplicateDescriptions = [...descCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([desc]) => desc);

  return {
    overview: {
      healthScore,
      indexedPages,
      missingMetaTags,
      brokenLinks: input.brokenLinks.length,
      missingAltImages,
      redirectCount,
      pagesWithErrors,
      searchPerformance: {
        impressions: 0,
        clicks: 0,
        ctr: 0,
        averagePosition: 0,
      },
    },
    analyzer: {
      seoScore,
      performanceScore,
      accessibilityScore,
      bestPracticesScore,
      recommendations: infoRecs,
      warnings,
      criticalIssues,
    },
    contentCheck: {
      titleLength: {
        value: titleLen,
        optimal: titleLen >= TITLE_MIN_LENGTH && titleLen <= TITLE_MAX_LENGTH,
        message:
          titleLen < TITLE_MIN_LENGTH
            ? `Title too short (${titleLen}/${TITLE_MIN_LENGTH} min)`
            : titleLen > TITLE_MAX_LENGTH
              ? `Title too long (${titleLen}/${TITLE_MAX_LENGTH} max)`
              : `Title length optimal (${titleLen} chars)`,
      },
      descriptionLength: {
        value: descLen,
        optimal:
          descLen >= DESCRIPTION_MIN_LENGTH && descLen <= DESCRIPTION_MAX_LENGTH,
        message:
          descLen < DESCRIPTION_MIN_LENGTH
            ? `Description too short (${descLen}/${DESCRIPTION_MIN_LENGTH} min)`
            : descLen > DESCRIPTION_MAX_LENGTH
              ? `Description too long (${descLen}/${DESCRIPTION_MAX_LENGTH} max)`
              : `Description length optimal (${descLen} chars)`,
      },
      keywordDensity: {
        value: Math.round(keywordDensity * 100) / 100,
        optimal:
          keywordDensity >= KEYWORD_DENSITY_MIN &&
          keywordDensity <= KEYWORD_DENSITY_MAX,
        message:
          keywordDensity === 0
            ? "No keywords detected in store meta"
            : keywordDensity < KEYWORD_DENSITY_MIN
              ? `Keyword density low (${keywordDensity.toFixed(1)}%)`
              : keywordDensity > KEYWORD_DENSITY_MAX
                ? `Keyword density high (${keywordDensity.toFixed(1)}%) — avoid stuffing`
                : `Keyword density optimal (${keywordDensity.toFixed(1)}%)`,
      },
      headingStructure: {
        valid: true,
        message: "Heading structure will be validated on storefront pages",
      },
      duplicateTitles,
      duplicateDescriptions,
      missingH1: false,
      missingMeta:
        !input.globalSettings.storeTitle.trim() ||
        !input.globalSettings.storeDescription.trim(),
    },
  };
}
