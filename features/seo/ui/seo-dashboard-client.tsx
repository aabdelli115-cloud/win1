"use client";

import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  Check,
  Download,
  ExternalLink,
  FileText,
  Globe,
  ImageIcon,
  Link2,
  Loader2,
  RefreshCw,
  Search,
  Share2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/shared/i18n/navigation";
import { PageHeader } from "@/shared/ui/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatCard } from "@/features/dashboard/ui/stat-card";
import { SettingsSection } from "@/features/dashboard/ui/settings-section";
import { saveGlobalSeoAction, runSeoScanAction } from "@/features/seo/actions/global-settings-actions";
import {
  deleteRedirectAction,
  exportRedirectsAction,
  importRedirectsAction,
  resolveBrokenLinkAction,
  saveRedirectAction,
} from "@/features/seo/actions/redirect-actions";
import { updateImageAltAction } from "@/features/seo/actions/page-seo-actions";
import { SEO_TABS, type SeoTab } from "@/features/seo/lib/constants";
import { seoErrorMessage } from "@/features/seo/lib/error-message";
import { buildStoreBaseUrl } from "@/features/seo/lib/helpers";
import {
  buildStoreJsonLd,
  serializeJsonLd,
  validateJsonLd,
} from "@/features/seo/lib/structured-data/generator";
import { generateRobotsTxt, serializeSitemapXml, generateSitemapEntries } from "@/features/seo/lib/sitemap/generate-sitemap";
import type { GlobalSeoFormValues, RedirectFormValues, SeoDashboardData } from "@/features/seo/lib/types";
import { SeoScoreRing } from "@/features/seo/ui/components/seo-score-ring";
import { SocialPreviewCard } from "@/features/seo/ui/components/social-preview-card";
import { cn } from "@/shared/lib/utils";

type SeoDashboardClientProps = {
  data: SeoDashboardData;
};

export function SeoDashboardClient({ data: initialData }: SeoDashboardClientProps) {
  const t = useTranslations("seo");
  const [activeTab, setActiveTab] = useState<SeoTab>("overview");
  const [globalSettings, setGlobalSettings] = useState<GlobalSeoFormValues>(
    initialData.globalSettings,
  );
  const [saving, setSaving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [saved, setSaved] = useState(false);

  const [redirectForm, setRedirectForm] = useState<RedirectFormValues>({
    fromPath: "",
    toPath: "",
    statusCode: 301,
    isActive: true,
  });

  const storeUrl = buildStoreBaseUrl(
    initialData.storeSlug,
    globalSettings.canonicalDomain,
  );

  const previewTitle =
    globalSettings.storeTitle || initialData.storeName;
  const previewDescription =
    globalSettings.storeDescription || t("social.defaultDescription");

  const sitemapPreview = useMemo(() => {
    const entries = generateSitemapEntries({
      storeSlug: initialData.storeSlug,
      canonicalDomain: globalSettings.canonicalDomain,
      config: globalSettings.sitemapConfig,
      products: initialData.pages
        .filter((p) => p.pageType === "landing" && p.status === "active")
        .map((p) => ({ slug: p.slug })),
      collections: initialData.pages
        .filter((p) => p.pageType === "collection")
        .map((p) => ({ slug: p.slug })),
      categories: initialData.pages
        .filter((p) => p.pageType === "category")
        .map((p) => p.title),
      pages: initialData.pages
        .filter((p) => p.pageType === "page")
        .map((p) => ({ slug: p.slug })),
      blogPosts: initialData.pages
        .filter((p) => p.pageType === "blog")
        .map((p) => ({ slug: p.slug })),
    });
    return serializeSitemapXml(entries);
  }, [initialData, globalSettings]);

  const robotsPreview = useMemo(
    () =>
      generateRobotsTxt({
        storeSlug: initialData.storeSlug,
        canonicalDomain: globalSettings.canonicalDomain,
        robotsTxt: globalSettings.robotsTxt,
        customRules: globalSettings.robotsRules,
      }),
    [initialData.storeSlug, globalSettings],
  );

  const jsonLdPreview = useMemo(() => {
    const schemas = buildStoreJsonLd({
      storeName: globalSettings.brandName || initialData.storeName,
      storeUrl,
      description: globalSettings.storeDescription,
      logo: globalSettings.defaultOgImageUrl,
      language: globalSettings.language,
      structuredData: globalSettings.structuredData,
    });
    return serializeJsonLd(schemas);
  }, [globalSettings, initialData.storeName, storeUrl]);

  const handleSaveGlobal = useCallback(async () => {
    setSaving(true);
    setSaved(false);
    const result = await saveGlobalSeoAction(globalSettings);
    setSaving(false);

    if (result.success) {
      setSaved(true);
      toast.success(t("toast.saved"));
      setTimeout(() => setSaved(false), 2000);
    } else {
      toast.error(seoErrorMessage(t, result.error));
    }
  }, [globalSettings, t]);

  const handleScan = useCallback(async () => {
    setScanning(true);
    const result = await runSeoScanAction();
    setScanning(false);
    if (result.success) {
      toast.success(t("toast.scanComplete"));
      window.location.reload();
    } else {
      toast.error(seoErrorMessage(t, result.error));
    }
  }, [t]);

  const updateGlobal = useCallback(
    (patch: Partial<GlobalSeoFormValues>) => {
      setGlobalSettings((prev) => ({ ...prev, ...patch }));
    },
    [],
  );

  const tabLabel = (tab: SeoTab) => t(`tabs.${tab}` as Parameters<typeof t>[0]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleScan}
              disabled={scanning}
            >
              {scanning ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <RefreshCw className="size-4" aria-hidden />
              )}
              {t("actions.runScan")}
            </Button>
            <Button size="sm" onClick={handleSaveGlobal} disabled={saving}>
              {saving ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : saved ? (
                <Check className="size-4" aria-hidden />
              ) : null}
              {saved ? t("actions.saved") : t("actions.save")}
            </Button>
          </div>
        }
      />

      <nav
        className="flex gap-1 overflow-x-auto rounded-xl border bg-muted/30 p-1"
        aria-label={t("tabsLabel")}
      >
        {SEO_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={cn(
              "shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-colors sm:text-sm",
              activeTab === tab
                ? "bg-white text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tabLabel(tab)}
          </button>
        ))}
      </nav>

      {activeTab === "overview" && (
        <OverviewSection data={initialData} t={t} />
      )}

      {activeTab === "global" && (
        <GlobalSettingsSection
          values={globalSettings}
          onChange={updateGlobal}
          t={t}
        />
      )}

      {activeTab === "pages" && (
        <PagesSection pages={initialData.pages} t={t} />
      )}

      {activeTab === "social" && (
        <SocialSection
          title={previewTitle}
          description={previewDescription}
          imageUrl={globalSettings.defaultOgImageUrl}
          storeUrl={storeUrl}
          t={t}
        />
      )}

      {activeTab === "structured" && (
        <StructuredDataSection
          values={globalSettings}
          onChange={updateGlobal}
          jsonLdPreview={jsonLdPreview}
          t={t}
        />
      )}

      {activeTab === "sitemap" && (
        <SitemapSection
          values={globalSettings}
          onChange={updateGlobal}
          sitemapPreview={sitemapPreview}
          storeUrl={storeUrl}
          t={t}
        />
      )}

      {activeTab === "robots" && (
        <RobotsSection
          values={globalSettings}
          onChange={updateGlobal}
          robotsPreview={robotsPreview}
          t={t}
        />
      )}

      {activeTab === "redirects" && (
        <RedirectsSection
          redirects={initialData.redirects}
          history={initialData.redirectHistory}
          form={redirectForm}
          onFormChange={setRedirectForm}
          t={t}
        />
      )}

      {activeTab === "brokenLinks" && (
        <BrokenLinksSection links={initialData.brokenLinks} t={t} />
      )}

      {activeTab === "images" && (
        <ImageSeoSection items={initialData.imageAudit} t={t} />
      )}

      {activeTab === "analyzer" && (
        <AnalyzerSection analyzer={initialData.analyzer} t={t} />
      )}

      {activeTab === "content" && (
        <ContentCheckerSection check={initialData.contentCheck} t={t} />
      )}

      {activeTab === "searchConsole" && (
        <SearchConsoleSection
          values={globalSettings}
          onChange={updateGlobal}
          storeUrl={storeUrl}
          t={t}
        />
      )}
    </div>
  );
}

type SectionT = ReturnType<typeof useTranslations<"seo">>;

function OverviewSection({
  data,
  t,
}: {
  data: SeoDashboardData;
  t: SectionT;
}) {
  const { overview, analyzer } = data;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("overview.healthScore")}
          value={`${overview.healthScore}%`}
          icon={Search}
          featured
        />
        <StatCard
          label={t("overview.indexedPages")}
          value={String(overview.indexedPages)}
          icon={Globe}
        />
        <StatCard
          label={t("overview.missingMetaTags")}
          value={String(overview.missingMetaTags)}
          icon={FileText}
        />
        <StatCard
          label={t("overview.brokenLinks")}
          value={String(overview.brokenLinks)}
          icon={Link2}
        />
        <StatCard
          label={t("overview.missingAltImages")}
          value={String(overview.missingAltImages)}
          icon={ImageIcon}
        />
        <StatCard
          label={t("overview.redirectCount")}
          value={String(overview.redirectCount)}
          icon={ExternalLink}
        />
        <StatCard
          label={t("overview.pagesWithErrors")}
          value={String(overview.pagesWithErrors)}
          icon={AlertTriangle}
        />
        <StatCard
          label={t("overview.searchPerformance")}
          value={t("overview.searchConsolePending")}
          icon={Search}
        />
      </div>

      <SettingsSection title={t("analyzer.title")} description={t("analyzer.subtitle")}>
        <div className="flex flex-wrap justify-center gap-8 py-4">
          <SeoScoreRing score={analyzer.seoScore} label={t("analyzer.seoScore")} size="lg" />
          <SeoScoreRing score={analyzer.performanceScore} label={t("analyzer.performanceScore")} />
          <SeoScoreRing score={analyzer.accessibilityScore} label={t("analyzer.accessibilityScore")} />
          <SeoScoreRing score={analyzer.bestPracticesScore} label={t("analyzer.bestPractices")} />
        </div>
      </SettingsSection>
    </div>
  );
}

function GlobalSettingsSection({
  values,
  onChange,
  t,
}: {
  values: GlobalSeoFormValues;
  onChange: (patch: Partial<GlobalSeoFormValues>) => void;
  t: SectionT;
}) {
  return (
    <SettingsSection title={t("global.title")} description={t("global.subtitle")}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("global.storeTitle")}>
          <Input
            value={values.storeTitle}
            onChange={(e) => onChange({ storeTitle: e.target.value })}
          />
        </Field>
        <Field label={t("global.brandName")}>
          <Input
            value={values.brandName}
            onChange={(e) => onChange({ brandName: e.target.value })}
          />
        </Field>
        <Field label={t("global.canonicalDomain")} className="sm:col-span-2">
          <Input
            value={values.canonicalDomain}
            onChange={(e) => onChange({ canonicalDomain: e.target.value })}
            placeholder="https://mystore.winmax.dz"
            dir="ltr"
          />
        </Field>
        <Field label={t("global.storeDescription")} className="sm:col-span-2">
          <Textarea
            value={values.storeDescription}
            onChange={(e) => onChange({ storeDescription: e.target.value })}
            rows={3}
          />
        </Field>
        <Field label={t("global.defaultKeywords")} className="sm:col-span-2">
          <Input
            value={values.defaultKeywords}
            onChange={(e) => onChange({ defaultKeywords: e.target.value })}
            placeholder={t("global.keywordsPlaceholder")}
          />
        </Field>
        <Field label={t("global.defaultOgImage")}>
          <Input
            value={values.defaultOgImageUrl}
            onChange={(e) => onChange({ defaultOgImageUrl: e.target.value })}
            dir="ltr"
          />
        </Field>
        <Field label={t("global.favicon")}>
          <Input
            value={values.faviconUrl}
            onChange={(e) => onChange({ faviconUrl: e.target.value })}
            dir="ltr"
          />
        </Field>
        <Field label={t("global.language")}>
          <select
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={values.language}
            onChange={(e) => onChange({ language: e.target.value })}
          >
            <option value="ar">العربية</option>
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </Field>
        <Field label={t("global.twitterSite")}>
          <Input
            value={values.twitterSite}
            onChange={(e) => onChange({ twitterSite: e.target.value })}
            placeholder="@store"
            dir="ltr"
          />
        </Field>
      </div>
    </SettingsSection>
  );
}

function PagesSection({
  pages,
  t,
}: {
  pages: SeoDashboardData["pages"];
  t: SectionT;
}) {
  const typeLabel = (type: string) =>
    t(`pages.types.${type}` as Parameters<typeof t>[0]);

  return (
    <SettingsSection title={t("pages.title")} description={t("pages.subtitle")}>
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("pages.columns.title")}</TableHead>
              <TableHead>{t("pages.columns.type")}</TableHead>
              <TableHead>{t("pages.columns.seoTitle")}</TableHead>
              <TableHead>{t("pages.columns.meta")}</TableHead>
              <TableHead>{t("pages.columns.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  {t("pages.empty")}
                </TableCell>
              </TableRow>
            ) : (
              pages.map((page) => (
                <TableRow key={`${page.pageType}-${page.id}`}>
                  <TableCell className="font-medium">{page.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{typeLabel(page.pageType)}</Badge>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">
                    {page.seoTitle ?? "—"}
                  </TableCell>
                  <TableCell>
                    {page.seoTitle && page.seoDescription ? (
                      <Badge className="bg-success/10 text-success">
                        {t("pages.complete")}
                      </Badge>
                    ) : (
                      <Badge variant="warning">{t("pages.incomplete")}</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {page.editHref ? (
                      <Link
                        href={page.editHref}
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        {t("pages.edit")}
                      </Link>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </SettingsSection>
  );
}

function SocialSection({
  title,
  description,
  imageUrl,
  storeUrl,
  t,
}: {
  title: string;
  description: string;
  imageUrl: string;
  storeUrl: string;
  t: SectionT;
}) {
  const platforms = [
    "facebook",
    "twitter",
    "linkedin",
    "whatsapp",
    "telegram",
  ] as const;

  return (
    <SettingsSection title={t("social.title")} description={t("social.subtitle")}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {platforms.map((platform) => (
          <SocialPreviewCard
            key={platform}
            platform={platform}
            title={title}
            description={description}
            imageUrl={imageUrl || undefined}
            url={storeUrl}
            label={t(`social.platforms.${platform}` as Parameters<typeof t>[0])}
          />
        ))}
      </div>
    </SettingsSection>
  );
}

function StructuredDataSection({
  values,
  onChange,
  jsonLdPreview,
  t,
}: {
  values: GlobalSeoFormValues;
  onChange: (patch: Partial<GlobalSeoFormValues>) => void;
  jsonLdPreview: string;
  t: SectionT;
}) {
  const schemaKeys = Object.keys(values.structuredData) as Array<
    keyof typeof values.structuredData
  >;

  const validation = (() => {
    try {
      const parsed = JSON.parse(jsonLdPreview || "{}");
      const node = Array.isArray(parsed) ? parsed[0] : parsed;
      return validateJsonLd(node ?? {});
    } catch {
      return { valid: false, errors: ["Invalid JSON"] };
    }
  })();

  return (
    <div className="space-y-4">
      <SettingsSection title={t("structured.title")} description={t("structured.subtitle")}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {schemaKeys.map((key) => (
            <label
              key={key}
              className="flex items-center gap-2 rounded-lg border p-3 text-sm"
            >
              <Checkbox
                checked={values.structuredData[key]}
                onCheckedChange={(checked) =>
                  onChange({
                    structuredData: {
                      ...values.structuredData,
                      [key]: checked === true,
                    },
                  })
                }
              />
              {t(`structured.schemas.${key}` as Parameters<typeof t>[0])}
            </label>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection title={t("structured.preview")} description={t("structured.previewHint")}>
        <pre className="max-h-64 overflow-auto rounded-lg bg-muted p-4 text-xs" dir="ltr">
          {jsonLdPreview}
        </pre>
        <p className="mt-2 text-sm text-muted-foreground">
          {validation.valid
            ? t("structured.valid")
            : t("structured.invalid", { errors: validation.errors.join(", ") })}
        </p>
      </SettingsSection>
    </div>
  );
}

function SitemapSection({
  values,
  onChange,
  sitemapPreview,
  storeUrl,
  t,
}: {
  values: GlobalSeoFormValues;
  onChange: (patch: Partial<GlobalSeoFormValues>) => void;
  sitemapPreview: string;
  storeUrl: string;
  t: SectionT;
}) {
  const configKeys = [
    "includeProducts",
    "includeCollections",
    "includeCategories",
    "includePages",
    "includeImages",
    "includeBlog",
  ] as const;

  return (
    <div className="space-y-4">
      <SettingsSection title={t("sitemap.title")} description={t("sitemap.subtitle")}>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {configKeys.map((key) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={values.sitemapConfig[key]}
                onCheckedChange={(checked) =>
                  onChange({
                    sitemapConfig: {
                      ...values.sitemapConfig,
                      [key]: checked === true,
                    },
                  })
                }
              />
              {t(`sitemap.options.${key}` as Parameters<typeof t>[0])}
            </label>
          ))}
        </div>
        <p className="text-sm text-muted-foreground" dir="ltr">
          {storeUrl}/sitemap.xml
        </p>
      </SettingsSection>

      <SettingsSection title={t("sitemap.preview")}>
        <pre className="max-h-64 overflow-auto rounded-lg bg-muted p-4 text-xs" dir="ltr">
          {sitemapPreview.slice(0, 2000)}
          {sitemapPreview.length > 2000 ? "\n..." : ""}
        </pre>
      </SettingsSection>
    </div>
  );
}

function RobotsSection({
  values,
  onChange,
  robotsPreview,
  t,
}: {
  values: GlobalSeoFormValues;
  onChange: (patch: Partial<GlobalSeoFormValues>) => void;
  robotsPreview: string;
  t: SectionT;
}) {
  return (
    <SettingsSection title={t("robots.title")} description={t("robots.subtitle")}>
      <Field label={t("robots.editor")}>
        <Textarea
          value={values.robotsTxt}
          onChange={(e) => onChange({ robotsTxt: e.target.value })}
          rows={10}
          className="font-mono text-xs"
          dir="ltr"
        />
      </Field>
      <Field label={t("robots.preview")}>
        <pre className="rounded-lg bg-muted p-4 text-xs" dir="ltr">
          {robotsPreview}
        </pre>
      </Field>
    </SettingsSection>
  );
}

function RedirectsSection({
  redirects,
  history,
  form,
  onFormChange,
  t,
}: {
  redirects: SeoDashboardData["redirects"];
  history: SeoDashboardData["redirectHistory"];
  form: RedirectFormValues;
  onFormChange: (form: RedirectFormValues) => void;
  t: SectionT;
}) {
  const handleAdd = async () => {
    const result = await saveRedirectAction(form);
    if (result.success) {
      toast.success(t("toast.redirectSaved"));
      onFormChange({ fromPath: "", toPath: "", statusCode: 301, isActive: true });
      window.location.reload();
    } else {
      toast.error(seoErrorMessage(t, result.error));
    }
  };

  const handleExport = async () => {
    const result = await exportRedirectsAction();
    if (result.success && result.csv) {
      const blob = new Blob([result.csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "redirects.csv";
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".csv,text/csv";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const content = await file.text();
      const result = await importRedirectsAction(content);
      if (result.success) {
        toast.success(t("toast.imported", { count: result.imported ?? 0 }));
        window.location.reload();
      }
    };
    input.click();
  };

  return (
    <div className="space-y-4">
      <SettingsSection title={t("redirects.add")} description={t("redirects.subtitle")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t("redirects.fromPath")}>
            <Input
              value={form.fromPath}
              onChange={(e) => onFormChange({ ...form, fromPath: e.target.value })}
              placeholder="/old-page"
              dir="ltr"
            />
          </Field>
          <Field label={t("redirects.toPath")}>
            <Input
              value={form.toPath}
              onChange={(e) => onFormChange({ ...form, toPath: e.target.value })}
              placeholder="/new-page"
              dir="ltr"
            />
          </Field>
          <Field label={t("redirects.statusCode")}>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={form.statusCode}
              onChange={(e) =>
                onFormChange({
                  ...form,
                  statusCode: Number(e.target.value) as 301 | 302,
                })
              }
            >
              <option value={301}>301 — Permanent</option>
              <option value={302}>302 — Temporary</option>
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={handleAdd}>
            {t("redirects.addButton")}
          </Button>
          <Button size="sm" variant="outline" onClick={handleImport}>
            <Upload className="size-4" aria-hidden />
            {t("redirects.import")}
          </Button>
          <Button size="sm" variant="outline" onClick={handleExport}>
            <Download className="size-4" aria-hidden />
            {t("redirects.export")}
          </Button>
        </div>
      </SettingsSection>

      <SettingsSection title={t("redirects.list")}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("redirects.fromPath")}</TableHead>
              <TableHead>{t("redirects.toPath")}</TableHead>
              <TableHead>{t("redirects.statusCode")}</TableHead>
              <TableHead>{t("redirects.hits")}</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {redirects.map((r) => (
              <TableRow key={r.id}>
                <TableCell dir="ltr">{r.from_path}</TableCell>
                <TableCell dir="ltr">{r.to_path}</TableCell>
                <TableCell>{r.status_code}</TableCell>
                <TableCell>{r.hit_count}</TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      await deleteRedirectAction(r.id);
                      window.location.reload();
                    }}
                  >
                    {t("redirects.delete")}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </SettingsSection>

      {history.length > 0 && (
        <SettingsSection title={t("redirects.history")}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("redirects.fromPath")}</TableHead>
                <TableHead>{t("redirects.toPath")}</TableHead>
                <TableHead>{t("redirects.action")}</TableHead>
                <TableHead>{t("redirects.date")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.slice(0, 10).map((h) => (
                <TableRow key={h.id}>
                  <TableCell dir="ltr">{h.from_path}</TableCell>
                  <TableCell dir="ltr">{h.to_path}</TableCell>
                  <TableCell>{h.action}</TableCell>
                  <TableCell>{new Date(h.changed_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </SettingsSection>
      )}
    </div>
  );
}

function BrokenLinksSection({
  links,
  t,
}: {
  links: SeoDashboardData["brokenLinks"];
  t: SectionT;
}) {
  return (
    <SettingsSection title={t("brokenLinks.title")} description={t("brokenLinks.subtitle")}>
      {links.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("brokenLinks.empty")}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("brokenLinks.url")}</TableHead>
              <TableHead>{t("brokenLinks.type")}</TableHead>
              <TableHead>{t("brokenLinks.status")}</TableHead>
              <TableHead>{t("brokenLinks.suggestion")}</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {links.map((link) => (
              <TableRow key={link.id}>
                <TableCell className="max-w-[200px] truncate" dir="ltr">
                  {link.url}
                </TableCell>
                <TableCell>{link.link_type}</TableCell>
                <TableCell>{link.status_code ?? "—"}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {link.suggestion ?? "—"}
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await resolveBrokenLinkAction(link.id);
                      window.location.reload();
                    }}
                  >
                    {t("brokenLinks.resolve")}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </SettingsSection>
  );
}

function ImageSeoSection({
  items,
  t,
}: {
  items: SeoDashboardData["imageAudit"];
  t: SectionT;
}) {
  const missing = items.filter((i) => i.missingAlt);

  return (
    <SettingsSection title={t("images.title")} description={t("images.subtitle")}>
      <p className="mb-4 text-sm text-muted-foreground">
        {t("images.stats", {
          total: items.length,
          missing: missing.length,
          webp: items.filter((i) => i.hasWebp).length,
        })}
      </p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("images.product")}</TableHead>
            <TableHead>{t("images.alt")}</TableHead>
            <TableHead>{t("images.webp")}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.slice(0, 50).map((item) => (
            <TableRow key={item.id}>
              <TableCell>{item.productName}</TableCell>
              <TableCell>
                {item.missingAlt ? (
                  <Badge variant="warning">{t("images.missing")}</Badge>
                ) : (
                  item.altText
                )}
              </TableCell>
              <TableCell>
                {item.hasWebp ? (
                  <Badge className="bg-success/10 text-success">WebP</Badge>
                ) : (
                  "—"
                )}
              </TableCell>
              <TableCell>
                {item.missingAlt && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await updateImageAltAction({
                        mediaId: item.id,
                        altText: item.productName,
                      });
                      toast.success(t("toast.altUpdated"));
                      window.location.reload();
                    }}
                  >
                    {t("images.autoFix")}
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </SettingsSection>
  );
}

function AnalyzerSection({
  analyzer,
  t,
}: {
  analyzer: SeoDashboardData["analyzer"];
  t: SectionT;
}) {
  const allIssues = [
    ...analyzer.criticalIssues,
    ...analyzer.warnings,
    ...analyzer.recommendations,
  ];

  return (
    <SettingsSection title={t("analyzer.title")} description={t("analyzer.subtitle")}>
      <div className="space-y-3">
        {allIssues.length === 0 ? (
          <p className="text-sm text-success">{t("analyzer.noIssues")}</p>
        ) : (
          allIssues.map((issue) => (
            <div
              key={issue.id}
              className={cn(
                "rounded-lg border p-4",
                issue.severity === "critical" && "border-destructive/30 bg-destructive/5",
                issue.severity === "warning" && "border-amber-300/50 bg-amber-50/50",
                issue.severity === "info" && "border-border bg-muted/20",
              )}
            >
              <div className="flex items-start gap-2">
                <Badge
                  variant={issue.severity === "critical" ? "warning" : "secondary"}
                >
                  {issue.severity}
                </Badge>
                <div>
                  <p className="font-medium">{issue.message}</p>
                  {issue.fix && (
                    <p className="mt-1 text-sm text-muted-foreground">{issue.fix}</p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </SettingsSection>
  );
}

function ContentCheckerSection({
  check,
  t,
}: {
  check: SeoDashboardData["contentCheck"];
  t: SectionT;
}) {
  return (
    <SettingsSection title={t("content.title")} description={t("content.subtitle")}>
      <div className="grid gap-4 sm:grid-cols-2">
        <CheckItem
          label={t("content.titleLength")}
          message={check.titleLength.message}
          optimal={check.titleLength.optimal}
        />
        <CheckItem
          label={t("content.descriptionLength")}
          message={check.descriptionLength.message}
          optimal={check.descriptionLength.optimal}
        />
        <CheckItem
          label={t("content.keywordDensity")}
          message={check.keywordDensity.message}
          optimal={check.keywordDensity.optimal}
        />
        <CheckItem
          label={t("content.headingStructure")}
          message={check.headingStructure.message}
          optimal={check.headingStructure.valid}
        />
      </div>

      {check.duplicateTitles.length > 0 && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/50 p-4">
          <p className="font-medium">{t("content.duplicateTitles")}</p>
          <ul className="mt-2 list-inside list-disc text-sm text-muted-foreground">
            {check.duplicateTitles.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
        </div>
      )}

      {check.duplicateDescriptions.length > 0 && (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/50 p-4">
          <p className="font-medium">{t("content.duplicateDescriptions")}</p>
          <ul className="mt-2 list-inside list-disc text-sm text-muted-foreground">
            {check.duplicateDescriptions.map((desc) => (
              <li key={desc}>{desc}</li>
            ))}
          </ul>
        </div>
      )}
    </SettingsSection>
  );
}

function SearchConsoleSection({
  values,
  onChange,
  storeUrl,
  t,
}: {
  values: GlobalSeoFormValues;
  onChange: (patch: Partial<GlobalSeoFormValues>) => void;
  storeUrl: string;
  t: SectionT;
}) {
  return (
    <SettingsSection
      title={t("searchConsole.title")}
      description={t("searchConsole.subtitle")}
    >
      <Field label={t("searchConsole.verificationToken")}>
        <Input
          value={values.searchConsoleVerificationToken}
          onChange={(e) =>
            onChange({ searchConsoleVerificationToken: e.target.value })
          }
          placeholder="google-site-verification=..."
          dir="ltr"
        />
      </Field>
      <p className="text-sm text-muted-foreground">{t("searchConsole.hint")}</p>
      <div className="rounded-lg border bg-muted/20 p-4">
        <p className="text-sm font-medium">{t("searchConsole.siteUrl")}</p>
        <p className="text-sm text-muted-foreground" dir="ltr">
          {storeUrl}
        </p>
        <p className="mt-2 text-sm font-medium">{t("searchConsole.status")}</p>
        <Badge variant="secondary">{t("searchConsole.pending")}</Badge>
      </div>
    </SettingsSection>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function CheckItem({
  label,
  message,
  optimal,
}: {
  label: string;
  message: string;
  optimal: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4",
        optimal ? "border-success/30 bg-success/5" : "border-amber-200 bg-amber-50/50",
      )}
    >
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
